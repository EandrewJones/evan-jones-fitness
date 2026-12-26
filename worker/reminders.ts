import { dueNudges, type Nudge } from '../app/lib/nudges'
import { withDefaults, type State } from '../app/lib/training'
import { sendPush, type Subscription } from './push'

/** Someone's saved data; prefs are null until first saved. */
export async function readSaved(db: D1Database, user: string) {
    const [sessions, prefs] = await db.batch<{ data: string }>([
        db
            .prepare(
                'SELECT data FROM sessions WHERE user = ? ORDER BY date, rowid'
            )
            .bind(user),
        db.prepare('SELECT data FROM prefs WHERE user = ?').bind(user),
    ])
    return {
        sessions: sessions.results.map(row => JSON.parse(row.data)),
        prefs: prefs.results[0] ? JSON.parse(prefs.results[0].data) : null,
    }
}

export async function readState(db: D1Database, user: string): Promise<State> {
    const { sessions, prefs } = await readSaved(db, user)
    return { log: sessions, prefs: withDefaults(prefs) }
}

/** The date (YYYY-MM-DD) and time (HH:MM) somewhere. */
export function localTime(now: Date, timeZone: string) {
    const text = now.toLocaleString('sv-SE', { timeZone })
    return { date: text.slice(0, 10), time: text.slice(11, 16) }
}

/** Sends to all of someone's devices; returns how many accepted it. */
export async function notify(
    db: D1Database,
    user: string,
    nudge: Nudge,
    key: string,
    site: string
) {
    const { results } = await db
        .prepare(
            'SELECT endpoint, p256dh, auth FROM push_subscriptions WHERE user = ?'
        )
        .bind(user)
        .all<Subscription>()
    const sent = await Promise.all(
        results.map(async subscription => {
            try {
                const res = await sendPush(subscription, nudge, key, site)
                if (res.ok) return true
                console.error('push', res.status, await res.text())
                // The browser dropped the subscription.
                if (res.status === 404 || res.status === 410) {
                    await removeSubscription(db, subscription.endpoint)
                }
            } catch (error) {
                console.error('push', error)
            }
            return false
        })
    )
    return sent.filter(Boolean).length
}

export function removeSubscription(db: D1Database, endpoint: string) {
    return db
        .prepare('DELETE FROM push_subscriptions WHERE endpoint = ?')
        .bind(endpoint)
        .run()
}

export async function sendDueReminders(
    db: D1Database,
    key: string,
    site: string,
    now: Date
) {
    const { results } = await db
        .prepare('SELECT DISTINCT user FROM push_subscriptions')
        .all<{ user: string }>()
    for (const { user } of results) {
        try {
            await remind(db, user, key, site, now)
        } catch (error) {
            // One person's trouble must not cost another their reminder.
            console.error('reminders', error)
        }
    }
}

async function remind(
    db: D1Database,
    user: string,
    key: string,
    site: string,
    now: Date
) {
    const state = await readState(db, user)
    const { date, time } = localTime(now, state.prefs.reminders.tz)
    for (const nudge of dueNudges(state, date, time)) {
        // Claim it first: a repeat run must not send it again.
        const claim = await db
            .prepare(
                'INSERT OR IGNORE INTO nudges_sent (user, date, kind) VALUES (?, ?, ?)'
            )
            .bind(user, date, nudge.kind)
            .run()
        if (claim.meta.changes) await notify(db, user, nudge, key, site)
    }
}
