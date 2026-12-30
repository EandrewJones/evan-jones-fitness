// App state, kept in localStorage and synced to the Worker. Changes apply
// locally at once and wait in an outbox until the server has them, so a
// workout can be logged with no signal.
import { useSyncExternalStore } from 'react'
import {
    DEFAULT_PREFS,
    withDefaults,
    draftFor,
    isoDate,
    sessionFrom,
    type Draft,
    type Prefs,
    type Session,
    type State,
    plannedType,
} from './training'

// Each account has its own copy, so switching never mixes them.
const CURRENT = 'fitness.user'
const keyOf = (user: string) => `fitness.v1.${user}`

interface Store extends State {
    auth: 'checking' | 'in' | 'out'
    /** The account's name; empty when none has signed in here. */
    user: string
    /** May add people. */
    owner: boolean
    sync: 'synced' | 'pending' | 'offline'
    /** Unsaved changes; a null session is a deletion. */
    outbox: { prefs: boolean; sessions: Record<string, Session | null> }
}

const EMPTY: Store = {
    auth: 'checking',
    user: '',
    owner: false,
    sync: 'synced',
    prefs: DEFAULT_PREFS,
    log: [],
    outbox: { prefs: false, sessions: {} },
}

const listeners = new Set<() => void>()
let store = load()

function load(): Store {
    // The build renders the shell in Node.
    if (typeof document === 'undefined') return EMPTY
    try {
        adoptOldCopy()
        return loadUser(localStorage.getItem(CURRENT) ?? '')
    } catch {
        return EMPTY
    }
}

/** Before there were accounts, all data here was the owner's. */
function adoptOldCopy() {
    const old = localStorage.getItem('fitness.v1')
    if (!old) return
    const saved = JSON.parse(old)
    saved.prefs.knee = true
    localStorage.setItem(keyOf('evan'), JSON.stringify(saved))
    localStorage.setItem(CURRENT, 'evan')
    localStorage.removeItem('fitness.v1')
}

/** What this device has for an account. */
function loadUser(user: string): Store {
    try {
        const saved = JSON.parse(localStorage.getItem(keyOf(user)) ?? 'null')
        if (!saved) return EMPTY
        return {
            auth: 'in',
            user,
            owner: saved.owner ?? false,
            sync: 'pending',
            prefs: withDefaults(saved.prefs),
            log: saved.log,
            outbox: saved.outbox,
        }
    } catch {
        return EMPTY
    }
}

function set(patch: Partial<Store>) {
    store = { ...store, ...patch }
    if (store.auth === 'in' && store.user) {
        try {
            const { user, owner, prefs, log, outbox } = store
            localStorage.setItem(CURRENT, user)
            localStorage.setItem(
                keyOf(user),
                JSON.stringify({ owner, prefs, log, outbox })
            )
        } catch {
            // Storage full or blocked: the server copy still gets written.
        }
    }
    listeners.forEach(l => l())
}

function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
}

export function useStore() {
    return useSyncExternalStore(
        subscribe,
        () => store,
        () => EMPTY
    )
}

/** Today's date, rechecked whenever the app comes back into view. */
export function useToday() {
    return useSyncExternalStore(
        listener => {
            document.addEventListener('visibilitychange', listener)
            return () =>
                document.removeEventListener('visibilitychange', listener)
        },
        () => isoDate(new Date()),
        () => ''
    )
}

export const getStore = () => store

/* ---------- changes ---------- */

export function updatePrefs(patch: Partial<Prefs>) {
    set({
        prefs: { ...store.prefs, ...patch },
        outbox: { ...store.outbox, prefs: true },
        sync: 'pending',
    })
    scheduleSync()
}

export function updateDraft(patch: (draft: Draft) => Partial<Draft>) {
    const draft = draftFor(store, isoDate(new Date()))
    updatePrefs({ draft: { ...draft, ...patch(draft) } })
}

export function setLevel(moveId: string, level: number) {
    updatePrefs({ levels: { ...store.prefs.levels, [moveId]: level } })
}

function withSessions(log: Session[], changes: Store['outbox']['sessions']) {
    const kept = log.filter(s => !(s.id in changes))
    const added = Object.values(changes).filter(s => s !== null)
    const place = (s: Session) => {
        const i = log.findIndex(old => old.id === s.id)
        return i < 0 ? log.length : i
    }
    // Within a day: the order they were logged in, also after an edit.
    return [...kept, ...added].sort(
        (a, b) => a.date.localeCompare(b.date) || place(a) - place(b)
    )
}

function changeSessions(changes: Store['outbox']['sessions']) {
    set({
        log: withSessions(store.log, changes),
        outbox: {
            ...store.outbox,
            sessions: { ...store.outbox.sessions, ...changes },
        },
        sync: 'pending',
    })
    scheduleSync()
}

export const addSession = (s: Session) => changeSessions({ [s.id]: s })
export function updateSession(id: string, patch: Partial<Session>) {
    const session = store.log.find(s => s.id === id)
    if (session) addSession({ ...session, ...patch })
}
/** Logs exercise from outside the plan. One that counts replaces the day's. */
export function logActivity(done: Omit<Session, 'id' | 'type' | 'planned'>) {
    const { prefs, log } = store
    const planned = plannedType(prefs, done.date)
    const replaces =
        done.counts !== false &&
        planned !== 'off' &&
        !log.some(s => s.date === done.date)
    const session: Session = {
        ...done,
        id: crypto.randomUUID(),
        type: 'other',
        ...(replaces ? { planned } : {}),
    }
    addSession(session)
    const today = isoDate(new Date())
    const draft = draftFor(store, today)
    // Never throws away a workout that is under way or already logged.
    if (
        done.date === today &&
        done.counts !== false &&
        !draft.finished &&
        !draft.startedAt
    ) {
        void navigator.clearAppBadge?.()
        updateDraft(() => ({ finished: true, sessionId: session.id }))
    }
}
export const deleteSession = (id: string) => changeSessions({ [id]: null })

/** Logs today's draft. False if there is nothing to log yet. */
export function finishSession() {
    const draft = draftFor(store, isoDate(new Date()))
    const session = sessionFrom(store, draft, crypto.randomUUID(), Date.now())
    if (!session) return false
    addSession(session)
    void navigator.clearAppBadge?.()
    updateDraft(() => ({ finished: true, sessionId: session.id }))
    return true
}

export function importBackup({ prefs, log }: State) {
    changeSessions(Object.fromEntries(log.map(s => [s.id, s])))
    updatePrefs(prefs)
}

/* ---------- sync ---------- */

class SignedOut extends Error {}

export async function api(method: string, path: string, body?: unknown) {
    const res = await fetch(`/api/${path}`, {
        method,
        headers: {
            ...(body ? { 'Content-Type': 'application/json' } : {}),
            ...(store.user ? { 'X-User': store.user } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
    })
    if (res.status === 401) throw new SignedOut()
    if (!res.ok) throw new Error(`${method} ${path}: ${res.status}`)
    return res.json()
}

async function push() {
    for (const [id, session] of Object.entries(store.outbox.sessions)) {
        if (session) await api('PUT', `sessions/${id}`, session)
        else await api('DELETE', `sessions/${id}`)
        // Unless it changed again while this was in flight.
        if (store.outbox.sessions[id] === session) {
            const sessions = { ...store.outbox.sessions }
            delete sessions[id]
            set({ outbox: { ...store.outbox, sessions } })
        }
    }
    if (store.outbox.prefs) {
        const { prefs } = store
        await api('PUT', 'prefs', prefs)
        if (store.prefs === prefs) {
            set({ outbox: { ...store.outbox, prefs: false } })
        }
    }
}

async function pull() {
    const server: {
        user: string
        owner: boolean
        prefs: Prefs | null
        sessions: Session[]
    } = await api('GET', 'state')
    set({
        auth: 'in',
        user: server.user,
        owner: server.owner,
        log: withSessions(server.sessions, store.outbox.sessions),
        prefs:
            store.outbox.prefs || !server.prefs
                ? store.prefs
                : withDefaults(server.prefs),
    })
}

/** Reminders follow the phone's time zone when it travels. */
function syncTimeZone() {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    const { reminders } = store.prefs
    if (tz && tz !== reminders.tz)
        updatePrefs({ reminders: { ...reminders, tz } })
}

const isDirty = () =>
    store.outbox.prefs || Object.keys(store.outbox.sessions).length > 0

let timer: ReturnType<typeof setTimeout> | undefined
let running: Promise<void> | null = null

function scheduleSync(delay = 800) {
    clearTimeout(timer)
    timer = setTimeout(() => void sync(false), delay)
}

/** Sends local changes, then (with `refresh`) loads other devices' changes. */
export async function sync(refresh = true): Promise<void> {
    if (running) {
        await running
        return sync(refresh)
    }
    running = (async () => {
        try {
            await push()
            if (refresh) {
                await pull()
                syncTimeZone()
            }
            set({ sync: isDirty() ? 'pending' : 'synced' })
            if (isDirty()) scheduleSync()
        } catch (error) {
            if (error instanceof SignedOut) {
                set({ auth: 'out' })
            } else {
                set({ sync: 'offline' })
                if (isDirty()) scheduleSync(15_000)
            }
        }
    })()
    await running
    running = null
}

/** Syncs now, and whenever the app comes back into view or online. */
export function startSync() {
    const onVisible = () => {
        // Leaving: send now, before the phone suspends the page.
        void sync(!document.hidden)
    }
    const onOnline = () => void sync()
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('online', onOnline)
    void sync()
    return () => {
        document.removeEventListener('visibilitychange', onVisible)
        window.removeEventListener('online', onOnline)
    }
}

/* ---------- auth ---------- */

/** Resolves to false for a wrong name or passphrase; throws if unreachable. */
export async function signIn(name: string, password: string) {
    let user: string
    try {
        ;({ user } = await api('POST', 'login', { name, password }))
    } catch (error) {
        if (error instanceof SignedOut) return false
        throw error
    }
    if (user !== store.user) store = loadUser(user)
    set({ auth: 'in', user })
    await sync()
    return true
}

export async function signOut() {
    await api('POST', 'logout')
    clearTimeout(timer)
    localStorage.removeItem(keyOf(store.user))
    localStorage.removeItem(CURRENT)
    store = { ...EMPTY, auth: 'out' }
    set({})
}
