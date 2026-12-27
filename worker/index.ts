import {
    checkPassword,
    cleanName,
    currentUser,
    expiredCookie,
    OWNER,
    saveUser,
    sessionCookie,
} from './auth'
import { publicKey } from './push'
import {
    localTime,
    notify,
    readSaved,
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

async function putPrefs(request: Request, db: D1Database, user: string) {
    const prefs = await readObject(request)
    if (!prefs) return reply({ error: 'Bad request' }, 400)
    await db
        .prepare(
            'INSERT INTO prefs (user, data) VALUES (?, ?) ON CONFLICT (user) DO UPDATE SET data = excluded.data'
        )
        .bind(user, JSON.stringify(prefs))
        .run()
    return reply({ ok: true })
}

// Clients name their sessions, so a retried save can't log one twice.
async function putSession(
    request: Request,
    db: D1Database,
    user: string,
    id: string
) {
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
            'INSERT INTO sessions (user, id, date, type, data) VALUES (?, ?, ?, ?, ?) ON CONFLICT (user, id) DO UPDATE SET date = excluded.date, type = excluded.type, data = excluded.data'
        )
        .bind(user, id, session.date, session.type, JSON.stringify(session))
        .run()
    return reply({ ok: true })
}

async function deleteSession(db: D1Database, user: string, id: string) {
    await db
        .prepare('DELETE FROM sessions WHERE user = ? AND id = ?')
        .bind(user, id)
        .run()
    return reply({ ok: true })
}

async function userRoutes(
    route: string,
    request: Request,
    db: D1Database,
    password: string
) {
    if (route === 'GET /api/users') {
        const { results } = await db
            .prepare('SELECT name FROM users ORDER BY name')
            .all<{ name: string }>()
        return reply({ names: results.map(r => r.name) })
    }
    const name = cleanName(route.match(/^PUT \/api\/users\/(.+)$/)?.[1])
    const passphrase = (await readObject(request))?.password
    if (
        !name ||
        name === OWNER ||
        typeof passphrase !== 'string' ||
        passphrase.length < 8
    ) {
        return reply({ error: 'Bad request' }, 400)
    }
    await saveUser(db, password, name, passphrase)
    return reply({ name })
}

async function pushRoutes(
    route: string,
    request: Request,
    env: Env,
    ctx: ExecutionContext,
    user: string
) {
    if (!env.VAPID_KEY) return reply({ error: 'VAPID_KEY is not set' }, 500)
    if (route === 'GET /api/push') {
        return reply({ key: publicKey(env.VAPID_KEY) })
    }
    if (route === 'POST /api/push/test') {
        const state = await readState(env.DB, user)
        const { date } = localTime(new Date(), state.prefs.reminders.tz)
        const key = env.VAPID_KEY
        const [first, ...rest] = sampleNudges(state, date)
        const gap = 25_000 / rest.length
        const sent = await notify(env.DB, user, first, key, SITE)
        // Spaced out to be told apart, and done within the 30 seconds that
        // work may go on after the reply.
        if (sent) {
            ctx.waitUntil(
                (async () => {
                    for (const nudge of rest) {
                        await scheduler.wait(gap)
                        await notify(env.DB, user, nudge, key, SITE)
                    }
                })()
            )
        }
        return reply({ messages: sent ? rest.length + 1 : 0 })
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
            'INSERT OR REPLACE INTO push_subscriptions (user, endpoint, p256dh, auth) VALUES (?, ?, ?, ?)'
        )
            .bind(user, endpoint, p256dh, auth)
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
            // Copies of the app from before there were names send none.
            const user = cleanName(body?.name ?? OWNER)
            const { DB, PASSWORD } = env
            const ok =
                user &&
                typeof body?.password === 'string' &&
                (await checkPassword(DB, PASSWORD, user, body.password))
            return ok
                ? reply({ user }, 200, {
                      'Set-Cookie': await sessionCookie(DB, PASSWORD, user),
                  })
                : reply({ error: 'Wrong name or passphrase' }, 401)
        }
        if (route === 'POST /api/logout') {
            return reply({ ok: true }, 200, { 'Set-Cookie': expiredCookie })
        }

        const user = await currentUser(request, env.DB, env.PASSWORD)
        if (!user) {
            return reply({ error: 'Signed out' }, 401)
        }
        if (route === 'GET /api/state') {
            const saved = await readSaved(env.DB, user)
            return reply({ user, owner: user === OWNER, ...saved })
        }
        if (route === 'PUT /api/prefs') return putPrefs(request, env.DB, user)
        if (/^\S+ \/api\/push(\/test)?$/.test(route)) {
            return pushRoutes(route, request, env, ctx, user)
        }
        if (/^\S+ \/api\/users(\/[^/]+)?$/.test(route)) {
            if (user !== OWNER) return reply({ error: 'Owner only' }, 403)
            return userRoutes(route, request, env.DB, env.PASSWORD)
        }
        const session = route.match(
            /^(PUT|DELETE) \/api\/sessions\/([\w-]{1,64})$/
        )
        if (session?.[1] === 'PUT') {
            return putSession(request, env.DB, user, session[2])
        }
        if (session) return deleteSession(env.DB, user, session[2])
        return reply({ error: 'Not found' }, 404)
    },
} satisfies ExportedHandler<Env>
