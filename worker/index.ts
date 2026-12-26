import {
    expiredCookie,
    isSignedIn,
    passwordMatches,
    sessionCookie,
} from './auth'
import { publicKey } from './push'
import {
    localTime,
    notify,
    readState,
    removeSubscription,
    sendDueReminders,
} from './reminders'
import { sampleNudges } from '../app/lib/nudges'

const SITE = 'https://fitness.evanjones.dev'

interface Env {
    DB: D1Database
    PASSWORD?: string
    /** Private JWK that signs push notifications. */
    VAPID_KEY?: string
}

const MAX_BODY = 100_000

function reply(body: unknown, status = 200, headers: HeadersInit = {}) {
    return Response.json(body, {
        status,
        headers: { 'Cache-Control': 'no-store', ...headers },
    })
}

/** The request's JSON object, or null if it isn't one or is too large. */
async function readObject(request: Request) {
    const text = await request.text()
    if (text.length > MAX_BODY) return null
    try {
        const value: unknown = JSON.parse(text)
        return value && typeof value === 'object' && !Array.isArray(value)
            ? (value as Record<string, unknown>)
            : null
    } catch {
        return null
    }
}

async function getState(db: D1Database) {
    const [sessions, prefs] = await db.batch<{ data: string }>([
        db.prepare('SELECT data FROM sessions ORDER BY date, rowid'),
        db.prepare('SELECT data FROM prefs WHERE id = 1'),
    ])
    return reply({
        sessions: sessions.results.map(row => JSON.parse(row.data)),
        prefs: prefs.results[0] ? JSON.parse(prefs.results[0].data) : null,
    })
}

async function putPrefs(request: Request, db: D1Database) {
    const prefs = await readObject(request)
    if (!prefs) return reply({ error: 'Bad request' }, 400)
    await db
        .prepare(
            'INSERT INTO prefs (id, data) VALUES (1, ?) ON CONFLICT (id) DO UPDATE SET data = excluded.data'
        )
        .bind(JSON.stringify(prefs))
        .run()
    return reply({ ok: true })
}

// Clients name their sessions, so a retried save can't log one twice.
async function putSession(request: Request, db: D1Database, id: string) {
    const session = await readObject(request)
    if (
        !session ||
        session.id !== id ||
        typeof session.type !== 'string' ||
        typeof session.date !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(session.date)
    ) {
        return reply({ error: 'Bad request' }, 400)
    }
    await db
        .prepare(
            'INSERT INTO sessions (id, date, type, data) VALUES (?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET date = excluded.date, type = excluded.type, data = excluded.data'
        )
        .bind(id, session.date, session.type, JSON.stringify(session))
        .run()
    return reply({ ok: true })
}

async function deleteSession(db: D1Database, id: string) {
    await db.prepare('DELETE FROM sessions WHERE id = ?').bind(id).run()
    return reply({ ok: true })
}

async function pushRoutes(
    route: string,
    request: Request,
    env: Env,
    ctx: ExecutionContext
) {
    if (!env.VAPID_KEY) return reply({ error: 'VAPID_KEY is not set' }, 500)
    if (route === 'GET /api/push') {
        return reply({ key: publicKey(env.VAPID_KEY) })
    }
    if (route === 'POST /api/push/test') {
        const state = await readState(env.DB)
        const { date } = localTime(new Date(), state.prefs.reminders.tz)
        const key = env.VAPID_KEY
        const [first, ...rest] = sampleNudges(state, date)
        const sent = await notify(env.DB, first, key, SITE)
        // Spaced out to be told apart, and done within the 30 seconds that
        // work may go on after the reply.
        if (sent) {
            ctx.waitUntil(
                (async () => {
                    for (const nudge of rest) {
                        await scheduler.wait(5000)
                        await notify(env.DB, nudge, key, SITE)
                    }
                })()
            )
        }
        return reply({ sent })
    }
    const body = await readObject(request)
    const { endpoint, p256dh, auth } = body ?? {}
    if (typeof endpoint !== 'string' || !endpoint.startsWith('https://')) {
        return reply({ error: 'Bad request' }, 400)
    }
    if (route === 'DELETE /api/push') {
        await removeSubscription(env.DB, endpoint)
        return reply({ ok: true })
    }
    if (
        route === 'PUT /api/push' &&
        typeof p256dh === 'string' &&
        typeof auth === 'string'
    ) {
        await env.DB.prepare(
            'INSERT OR REPLACE INTO push_subscriptions (endpoint, p256dh, auth) VALUES (?, ?, ?)'
        )
            .bind(endpoint, p256dh, auth)
            .run()
        return reply({ ok: true })
    }
    return reply({ error: 'Bad request' }, 400)
}

export default {
    async scheduled(controller, env) {
        if (!env.VAPID_KEY) return
        await sendDueReminders(
            env.DB,
            env.VAPID_KEY,
            SITE,
            new Date(controller.scheduledTime)
        )
    },

    async fetch(request, env, ctx) {
        // Fail closed if the secret was never set.
        if (!env.PASSWORD) return reply({ error: 'PASSWORD is not set' }, 500)

        const route = `${request.method} ${new URL(request.url).pathname}`
        if (route === 'POST /api/login') {
            const body = await readObject(request)
            const ok =
                typeof body?.password === 'string' &&
                (await passwordMatches(body.password, env.PASSWORD))
            return ok
                ? reply({ ok }, 200, {
                      'Set-Cookie': await sessionCookie(env.PASSWORD),
                  })
                : reply({ error: 'Wrong passphrase' }, 401)
        }
        if (route === 'POST /api/logout') {
            return reply({ ok: true }, 200, { 'Set-Cookie': expiredCookie })
        }

        if (!(await isSignedIn(request, env.PASSWORD))) {
            return reply({ error: 'Signed out' }, 401)
        }
        if (route === 'GET /api/state') return getState(env.DB)
        if (route === 'PUT /api/prefs') return putPrefs(request, env.DB)
        if (/^\S+ \/api\/push(\/test)?$/.test(route)) {
            return pushRoutes(route, request, env, ctx)
        }
        const session = route.match(
            /^(PUT|DELETE) \/api\/sessions\/([\w-]{1,64})$/
        )
        if (session?.[1] === 'PUT') {
            return putSession(request, env.DB, session[2])
        }
        if (session) return deleteSession(env.DB, session[2])
        return reply({ error: 'Not found' }, 404)
    },
} satisfies ExportedHandler<Env>
