// The training rules: pure functions of State and a YYYY-MM-DD date.
import { isWeighted, MOVES, type Equipment, type Move } from './moves'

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
    equipment: Record<Equipment, boolean>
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
    equipment: { kb: false, bands: true, bar: false },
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

export const isSaturday = (date: string) => parseDate(date).getDay() === 6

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

/** Whether a move suits the kettlebell situation: see Move.kettlebell. */
export function fitsEquipment(prefs: Prefs, move: Move) {
    return (
        move.kettlebell === undefined || move.kettlebell === prefs.equipment.kb
    )
}

export function activeMoves(prefs: Prefs) {
    return MOVES.filter(
        m => fitsEquipment(prefs, m) && !(prefs.flare && m.id === 'squat')
    )
}

const hasNeeds = (prefs: Prefs, move: Move, level: number) =>
    move.levels[level].needs.every(e => prefs.equipment[e])

/** Flare mode pins single-leg work to its easiest level. */
export function levelLocked(prefs: Prefs, move: Move) {
    return prefs.flare && move.id === 'leg'
}

/**
 * The level to do now: the chosen one, else the nearest easier one the
 * equipment allows, else the nearest harder one.
 */
export function levelOf(prefs: Prefs, move: Move): number {
    if (levelLocked(prefs, move)) return 0
    const chosen = Math.min(prefs.levels[move.id] ?? 0, move.levels.length - 1)
    for (let i = chosen; i >= 0; i--) if (hasNeeds(prefs, move, i)) return i
    return nextLevel(prefs, move, 1, chosen) ?? 0
}

/** The closest harder (1) or easier (-1) level the equipment allows. */
export function nextLevel(
    prefs: Prefs,
    move: Move,
    direction: 1 | -1,
    from = levelOf(prefs, move)
): number | null {
    if (levelLocked(prefs, move)) return null
    for (let i = from + direction; move.levels[i]; i += direction) {
        if (hasNeeds(prefs, move, i)) return i
    }
    return null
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

export function minutesOf({ type, date, minutes }: Draft) {
    if (minutes !== null) return minutes
    if (type === 'intervals' || type === 'sprints') return 30
    return isSaturday(date) ? 45 : 40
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
            const w = isWeighted(move.levels[level]) && prefs.weights[move.id]
            return [{ id: move.id, level, sets, ...(w ? { w } : {}) }]
        })
        return session.items.length ? session : null
    }
    session.minutes = minutesOf(draft)
    if (Number(draft.meters) > 0) session.meters = Number(draft.meters)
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
    // The mock called equipment `eq`.
    const from = raw.prefs ?? { ...raw, equipment: raw.eq }
    const prefs: Prefs = { ...DEFAULT_PREFS }
    for (const key of Object.keys(prefs) as (keyof Prefs)[]) {
        if (key !== 'draft' && typeof from[key] === typeof prefs[key]) {
            Object.assign(prefs, { [key]: from[key] })
        }
    }
    return { prefs, log }
}
