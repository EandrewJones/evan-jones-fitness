// The training rules: pure functions of State and a YYYY-MM-DD date.
import { MOVES, type Move } from './moves'

export const TYPES = {
    strength: 'Strength',
    intervals: '4×4 intervals',
    sprints: 'Sprints',
    easy: 'Easy row',
    off: 'Rest',
} as const
export type SessionType = keyof typeof TYPES

export interface Item {
    id: string
    level: number
    sets: number[]
    /** Kettlebell kg. */
    w?: number
}

export interface Session {
    id: string
    date: string
    type: SessionType
    /** What the schedule said, when something else was done instead. */
    planned?: SessionType
    flare?: boolean
    items?: Item[]
    minutes?: number
    meters?: number
    rounds?: number
}

export interface SetRow {
    v: number
    done: boolean
}

export interface Draft {
    date: string
    type: SessionType
    planned: SessionType
    swapped: boolean
    finished: boolean
    warm: boolean[]
    sets: Record<string, { level: number; rows: SetRow[] }>
    /** null until edited: the type's default length applies. */
    minutes: number | null
    meters: string
}

/** Settings and the unfinished session; saved as one document. */
export interface Prefs {
    sets: number
    flare: boolean
    sprintsOn: boolean
    sprintRounds: number
    easyTarget: number
    levels: Record<string, number>
    weights: Record<string, number>
    draft: Draft | null
}

export interface State {
    prefs: Prefs
    /** Oldest first. */
    log: Session[]
}

export const DEFAULT_PREFS: Prefs = {
    sets: 2,
    flare: false,
    sprintsOn: false,
    sprintRounds: 4,
    easyTarget: 30,
    levels: {},
    weights: {},
    draft: null,
}

// Sunday first, like Date.getDay().
const WEEK: SessionType[] = [
    'off',
    'strength',
    'intervals',
    'strength',
    'easy',
    'strength',
    'easy',
]

export function isoDate(d: Date) {
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function parseDate(date: string) {
    const [y, m, d] = date.split('-').map(Number)
    return new Date(y, m - 1, d)
}

export function niceDate(date: string) {
    return parseDate(date).toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
    })
}

/** Sessions logged since Monday. */
export function weekCount(log: Session[], date: string) {
    const monday = parseDate(date)
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
    const from = isoDate(monday)
    return log.filter(s => s.date >= from).length
}

export function scheduledType({ prefs, log }: State, date: string) {
    const type = WEEK[parseDate(date).getDay()]
    if (type !== 'intervals') return type
    if (prefs.flare) return 'easy'
    if (prefs.sprintsOn) {
        const last = log.findLast(
            s => s.type === 'intervals' || s.type === 'sprints'
        )
        if (last?.type === 'intervals') return 'sprints'
    }
    return type
}

/** The day's draft: the saved one if it is from `date`, else a new one. */
export function draftFor(state: State, date: string): Draft {
    const planned = scheduledType(state, date)
    const saved = state.prefs.draft
    if (saved?.date !== date) {
        return {
            date,
            type: planned,
            planned,
            swapped: false,
            finished: false,
            warm: [false, false],
            sets: {},
            minutes: null,
            meters: '',
        }
    }
    if (saved.finished) return saved
    // Turning on flare mode mid-day, say, changes the plan.
    if (!saved.swapped && saved.type !== planned) {
        return { ...saved, planned, type: planned, minutes: null }
    }
    return { ...saved, planned }
}

export function activeMoves(prefs: Prefs) {
    return MOVES.filter(m => !(prefs.flare && m.id === 'squat'))
}

/** Flare mode pins single-leg work to its easiest level. */
export function levelLocked(prefs: Prefs, move: Move) {
    return prefs.flare && move.id === 'leg'
}

export function levelOf(prefs: Prefs, move: Move) {
    if (levelLocked(prefs, move)) return 0
    return Math.min(prefs.levels[move.id] ?? 0, move.levels.length - 1)
}

/** The latest time a move was done, at one level or at any. */
export function lastDone(log: Session[], moveId: string, level?: number) {
    for (const session of log.toReversed()) {
        const item = session.items?.find(
            i => i.id === moveId && (level === undefined || i.level === level)
        )
        if (item) return { date: session.date, item }
    }
    return null
}

/** A move's sets for the draft, prefilled from last time. */
export function rowsFor(state: State, draft: Draft, move: Move): SetRow[] {
    const level = levelOf(state.prefs, move)
    const saved = draft.sets[move.id]
    const rows = saved?.level === level ? saved.rows : []
    const last = lastDone(state.log, move.id, level)?.item.sets
    return Array.from(
        { length: state.prefs.sets },
        (_, i) =>
            rows[i] ?? {
                v: last?.[i] ?? last?.at(-1) ?? move.levels[level].min,
                done: false,
            }
    )
}

/** Every set hit the top of the range last time. */
export function readyToProgress({ prefs, log }: State, move: Move) {
    if (prefs.flare) return false
    const level = levelOf(prefs, move)
    const sets = lastDone(log, move.id, level)?.item.sets
    return (
        !!sets &&
        sets.length >= prefs.sets &&
        sets.every(v => v >= move.levels[level].max)
    )
}

export interface Phase {
    label: string
    kind: 'easy' | 'hard'
    seconds: number
}

export function phasesFor(type: 'intervals' | 'sprints', rounds: number) {
    const [n, hard, easy, name] =
        type === 'intervals'
            ? [4, 240, 180, 'HARD']
            : [rounds, 30, 150, 'ALL-OUT']
    const phases: Phase[] = [
        { label: 'Warm-up, easy', kind: 'easy', seconds: 600 },
    ]
    for (let i = 1; i <= n; i++) {
        phases.push({
            label: `${name} ${i} of ${n}`,
            kind: 'hard',
            seconds: hard,
        })
        if (i < n) {
            phases.push({
                label: `Easy ${i} of ${n - 1}`,
                kind: 'easy',
                seconds: easy,
            })
        }
    }
    phases.push({ label: 'Cool-down, easy', kind: 'easy', seconds: 300 })
    return phases
}

export function minutesOf(prefs: Prefs, draft: Draft) {
    if (draft.minutes !== null) return draft.minutes
    if (draft.type !== 'intervals' && draft.type !== 'sprints') {
        return prefs.easyTarget
    }
    const seconds = phasesFor(draft.type, prefs.sprintRounds).reduce(
        (sum, p) => sum + p.seconds,
        0
    )
    return Math.round(seconds / 60)
}

/** The session to log for a draft, or null if no set was ticked. */
export function sessionFrom(
    state: State,
    draft: Draft,
    id: string
): Session | null {
    const { prefs } = state
    const session: Session = { id, date: draft.date, type: draft.type }
    if (draft.type !== draft.planned) session.planned = draft.planned
    if (draft.type === 'strength') {
        session.flare = prefs.flare
        session.items = activeMoves(prefs).flatMap(move => {
            const level = levelOf(prefs, move)
            const sets = rowsFor(state, draft, move)
                .filter(r => r.done)
                .map(r => r.v)
            if (!sets.length) return []
            const w = move.levels[level].weighted && prefs.weights[move.id]
            return [{ id: move.id, level, sets, ...(w ? { w } : {}) }]
        })
        return session.items.length ? session : null
    }
    session.minutes = minutesOf(prefs, draft)
    if (Number(draft.meters) > 0) session.meters = Number(draft.meters)
    if (draft.type === 'sprints') session.rounds = prefs.sprintRounds
    return session
}

/**
 * Reads an exported log: this app's, or the original single-file mock's
 * (settings beside `log`, sessions without ids). Ids made up here depend only
 * on the content's order, so importing a file twice adds nothing.
 */
export function parseBackup(text: string): State {
    const raw = JSON.parse(text)
    if (!Array.isArray(raw?.log)) throw new Error('Not a training log')
    const seen: Record<string, number> = {}
    const log = raw.log.map((s: Session) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(s.date) || !(s.type in TYPES)) {
            throw new Error('Not a training log')
        }
        const key = `${s.date}-${s.type}`
        seen[key] = (seen[key] ?? 0) + 1
        return { ...s, id: s.id ?? `${key}-${seen[key]}` }
    })
    const from = raw.prefs ?? raw
    const prefs: Prefs = { ...DEFAULT_PREFS }
    for (const key of Object.keys(prefs) as (keyof Prefs)[]) {
        if (key !== 'draft' && typeof from[key] === typeof prefs[key]) {
            Object.assign(prefs, { [key]: from[key] })
        }
    }
    return { prefs, log }
}
