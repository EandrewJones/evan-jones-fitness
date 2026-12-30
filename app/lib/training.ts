// The training rules: pure functions of State and a YYYY-MM-DD date.
import {
    EQUIPMENT,
    findMove,
    isWeighted,
    MOVES,
    SLOTS,
    type Equipment,
    type Move,
    type Slot,
} from './moves'
import type { Fuel, Intake } from './fuel'
import { EASY_ON_KNEES, YOGA, type YogaFocus } from './yoga'
import { FOUNDATION, ROUTINES, VARIETY, type Routine } from './routines'

export const TYPES = {
    strength: 'Strength',
    intervals: '4×4 intervals',
    sprints: 'Sprints',
    easy: 'Easy row',
    yoga: 'Yoga',
    off: 'Rest',
} as const
export type SessionType = keyof typeof TYPES

/** Exercise from outside the plan. */
export const ACTIVITIES = {
    walk: 'Walk',
    hike: 'Hike',
    run: 'Run',
    bike: 'Bike ride',
    swim: 'Swim',
    other: 'Other',
} as const
export type Activity = keyof typeof ACTIVITIES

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
    /** 'other' is an activity from outside the plan. */
    type: SessionType | 'other'
    activity?: Activity
    miles?: number
    note?: string
    /** False for an activity too small to count toward the week. */
    counts?: boolean
    /** What the schedule said, when something else was done instead. */
    planned?: SessionType
    flare?: boolean
    items?: Item[]
    minutes?: number
    meters?: number
    /** The strength routine's or kind of yoga's id. */
    routine?: string
    /** Strength: how long it took. */
    seconds?: number
    /** 1 (easy) to 5 (all out). */
    effort?: number
    /** Worst knee pain during the session, 0 to 10. */
    knee?: number
    /** The knee a day later. */
    kneeNext?: 'ok' | 'sore'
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
    /** By rowsKey(): changing level keeps the sets already done. */
    rows: Record<string, SetRow[]>
    /** A chosen routine's id; null follows the calendar. */
    routine: string | null
    /** Changes which candidates the routine picks. */
    shuffle: number
    /** Moves chosen by hand. */
    swaps: Partial<Record<Slot, string>>
    startedAt: number | null
    /** The logged session, once finished. */
    sessionId: string | null
    /** null until edited: the type's default length applies. */
    minutes: number | null
    meters: string
}

/** The daily rhythm and its push notifications; times are HH:MM in `tz`. */
/** How someone woke up, and the evening before. */
export interface Morning {
    /** 1 (groggy) to 5. */
    energy?: number
    bedOnTime?: boolean
    lateCoffee?: boolean
    lateDinner?: boolean
    /** Finished answering. */
    done?: boolean
}

/** Adds a day to a by-date record, keeping the last three months. */
export const withDay = <T>(
    days: Record<string, T>,
    date: string,
    value: T
): Record<string, T> => ({
    ...Object.fromEntries(Object.entries(days).sort().slice(-90)),
    [date]: value,
})

export interface Reminders {
    /** Getting up happens somewhere between these. */
    wakeFrom: string
    wakeTo: string
    /** Training is over by then. */
    doneBy: string
    /** The least sleep to plan for. */
    sleepHours: number
    wake: boolean
    start: boolean
    last: boolean
    missed: boolean
    bed: boolean
    recap: boolean
    /** How hard a missed workout is taken. */
    tone: 'kind' | 'firm' | 'ruthless'
    /** Nothing is sent before this date; empty when not paused. */
    pausedUntil: string
    tz: string
}

export interface Day {
    type: SessionType
    /** Strength: always this routine, instead of taking turns. */
    routine?: string
}

/** Settings and the unfinished session; saved as one document. */
export interface Prefs {
    /** The plan by weekday, Sunday first, like Date.getDay(). */
    week: Day[]
    /** Asks after a knee and shows how to train around it. */
    knee: boolean
    sets: number
    flare: boolean
    sprintsOn: boolean
    equipment: Record<Equipment, boolean>
    /** Themed routines after the week's first strength day. */
    variety: boolean
    /** Seconds between sets. */
    rest: number
    /** Sessions that make a week count toward the streak. */
    goal: number
    voice: boolean
    reminders: Reminders
    /** Hours slept, by the date of waking. */
    sleep: Record<string, number>
    /** By date. */
    mornings: Record<string, Morning>
    /** Food and water advice; null when off. */
    fuel: Fuel | null
    /** Whether the offer to set it up was answered. */
    fuelAsked: boolean
    /** By date. */
    intake: Record<string, Intake>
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
    week: [
        { type: 'off' },
        { type: 'strength' },
        { type: 'intervals' },
        { type: 'strength' },
        { type: 'easy' },
        { type: 'strength' },
        { type: 'easy' },
    ],
    knee: false,
    sets: 2,
    flare: false,
    sprintsOn: false,
    equipment: { kb: false, bands: true, bar: false },
    variety: true,
    rest: 60,
    goal: 4,
    voice: false,
    sleep: {},
    mornings: {},
    fuel: null,
    fuelAsked: false,
    intake: {},
    reminders: {
        wakeFrom: '05:00',
        wakeTo: '06:00',
        doneBy: '08:30',
        sleepHours: 7,
        wake: true,
        start: true,
        last: true,
        missed: true,
        bed: true,
        recap: true,
        tone: 'firm',
        pausedUntil: '',
        tz: 'America/Los_Angeles',
    },
    levels: {},
    weights: {},
    draft: null,
}

/** Fills in settings added since `saved` was written. */
export const withDefaults = (saved?: Partial<Prefs> | null): Prefs => ({
    ...DEFAULT_PREFS,
    ...saved,
    reminders: { ...DEFAULT_PREFS.reminders, ...saved?.reminders },
})

export function isoDate(d: Date) {
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function parseDate(date: string) {
    const [y, m, d] = date.split('-').map(Number)
    return new Date(y, m - 1, d)
}

export function addDays(date: string, days: number) {
    const d = parseDate(date)
    d.setDate(d.getDate() + days)
    return isoDate(d)
}

/** The Monday on or before `date`. */
export function weekStart(date: string) {
    return addDays(date, -((parseDate(date).getDay() + 6) % 7))
}

export function niceDate(date: string) {
    return parseDate(date).toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
    })
}

export const isSaturday = (date: string) => parseDate(date).getDay() === 6

/** Yoga done as an extra is a bonus, not one of the week's sessions. */
export const countsForWeek = (s: Session) =>
    s.type === 'other' ? s.counts !== false : s.type !== 'yoga' || !s.planned

export function sessionName({ type, activity, note }: Session) {
    if (type !== 'other') return TYPES[type]
    if (activity && activity !== 'other') return ACTIVITIES[activity]
    return note ?? 'Other activity'
}

/** Sessions since Monday that count. */
export function weekCount(log: Session[], date: string) {
    const from = weekStart(date)
    return log.filter(s => s.date >= from && countsForWeek(s)).length
}

/** The plan for a day of the week, before any adjustment. */
export const plannedType = (prefs: Prefs, date: string) =>
    prefs.week[parseDate(date).getDay()].type

export function scheduledType({ prefs, log }: State, date: string) {
    const type = plannedType(prefs, date)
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

export const blankDraft = (date: string, planned: SessionType): Draft => ({
    date,
    type: planned,
    planned,
    swapped: false,
    finished: false,
    warm: [false, false],
    rows: {},
    routine: null,
    shuffle: 0,
    swaps: {},
    startedAt: null,
    sessionId: null,
    minutes: null,
    meters: '',
})

/** The day's draft: the saved one if it is from `date`, else a new one. */
export function draftFor(state: State, date: string): Draft {
    const planned = scheduledType(state, date)
    const saved = state.prefs.draft && {
        ...blankDraft(date, planned),
        ...state.prefs.draft,
    }
    if (saved?.date !== date) return blankDraft(date, planned)
    if (saved.finished) return saved
    // Turning on flare mode mid-day, say, changes the plan.
    if (!saved.swapped && saved.type !== planned) {
        return { ...saved, planned, type: planned, minutes: null }
    }
    return { ...saved, planned }
}

/** Why a move is left out right now, or null if it isn't. */
export function blockedBy(prefs: Prefs, move: Move) {
    if (prefs.flare && move.loadsKnee) return 'flare-up mode is on'
    const { after } = move
    if (after && (prefs.levels[after.move] ?? 0) < after.level) {
        const label = findMove(after.move)?.label.toLowerCase()
        return `unlocks at ${label} level ${after.level + 1}`
    }
    if (move.levels.some((_, i) => hasNeeds(prefs, move, i))) return null
    const needs = move.levels[0].needs.map(e => EQUIPMENT[e].toLowerCase())
    return `needs ${needs.join(' and ')}`
}

/** Every move that could fill a slot, the main one first. */
export const movesFor = (prefs: Prefs, slot: Slot) =>
    MOVES.filter(m => m.slot === slot && !blockedBy(prefs, m))

/** The routine the calendar gives a day. */
export function routineOf(prefs: Prefs, date: string): Routine {
    const day = parseDate(date).getDay()
    const pinned = ROUTINES.find(r => r.id === prefs.week[day].routine)
    if (pinned) return pinned
    // The first of the week is Foundation, so progress is easy to see.
    const [, ...varied] = [1, 2, 3, 4, 5, 6, 0].filter(
        d => prefs.week[d].type === 'strength' && !prefs.week[d].routine
    )
    if (!prefs.variety || !varied.includes(day)) return FOUNDATION
    // Counts variety days, so the routines come round in turn.
    const weeks = Math.round(parseDate(weekStart(date)).getTime() / 604_800_000)
    return VARIETY[
        (weeks * varied.length + varied.indexOf(day)) % VARIETY.length
    ]
}

function hash(text: string) {
    let h = 2166136261
    for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
    return h >>> 0
}

/** The day's routine and the moves it comes to. */
export function workoutOf({ prefs }: State, draft: Draft) {
    const routine =
        ROUTINES.find(r => r.id === draft.routine) ??
        routineOf(prefs, draft.date)
    const moves = SLOTS.flatMap(({ id: slot }) => {
        if (routine.skip?.includes(slot)) return []
        const allowed = movesFor(prefs, slot)
        const swap = allowed.find(m => m.id === draft.swaps[slot])
        const picks = (routine.picks[slot] ?? []).flatMap(
            id => allowed.find(m => m.id === id) ?? []
        )
        const at = hash(`${draft.date}${slot}${draft.shuffle}`) % picks.length
        return swap ?? picks[at] ?? allowed[0] ?? []
    })
    return { routine, moves }
}

/** The day's kind of yoga: the chosen one, else they take turns. */
export function yogaOf(prefs: Prefs, draft: Draft): YogaFocus {
    const chosen = YOGA.find(y => y.id === draft.routine)
    if (chosen) return chosen
    if (prefs.flare) return EASY_ON_KNEES
    // Only the first two suit any time of day.
    const day = Math.round(parseDate(draft.date).getTime() / 86_400_000)
    return YOGA[day % 2]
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

export const rowsKey = (move: Move, level: number) => `${move.id}:${level}`

/** Sets ticked at a move's other levels, which count toward today's total. */
function doneElsewhere(draft: Draft, move: Move, level: number) {
    return move.levels.reduce(
        (sum, _, i) =>
            i === level
                ? sum
                : sum +
                  (draft.rows[rowsKey(move, i)] ?? []).filter(r => r.done)
                      .length,
        0
    )
}

/** A move's sets at its current level, prefilled from last time. */
export function rowsFor(state: State, draft: Draft, move: Move): SetRow[] {
    const level = levelOf(state.prefs, move)
    const rows = draft.rows[rowsKey(move, level)] ?? []
    const last = lastDone(state.log, move.id, level)?.item.sets
    const left = state.prefs.sets - doneElsewhere(draft, move, level)
    // Fewer sets, chosen mid-workout, must not hide ones already done.
    const done = rows.findLastIndex(r => r.done) + 1
    return Array.from(
        { length: Math.max(left, done) },
        (_, i) =>
            rows[i] ?? {
                v: last?.[i] ?? last?.at(-1) ?? move.levels[level].min,
                done: false,
            }
    )
}

export interface Step {
    key: string
    move: Move
    /** Which of the move's sets. */
    index: number
    sets: number
    row: SetRow
}

/** Every set in the order to do them: a pair's moves alternate. */
export function stepsOf(state: State, draft: Draft): Step[] {
    const { moves } = workoutOf(state, draft)
    return [1, 2, 3].flatMap(pair => {
        const slots = SLOTS.filter(s => s.pair === pair).map(s => s.id as Slot)
        const lists = moves
            .filter(m => slots.includes(m.slot))
            .map(move =>
                rowsFor(state, draft, move).map((row, index, all) => ({
                    key: `${move.id}:${index}`,
                    move,
                    index,
                    sets: all.length,
                    row,
                }))
            )
        const rounds = Math.max(0, ...lists.map(l => l.length))
        return Array.from({ length: rounds }, (_, i) =>
            lists.flatMap(l => l[i] ?? [])
        ).flat()
    })
}

/** Rough length: a warm-up, then about 40 s of work and a rest per set. */
export const estimateMinutes = (prefs: Prefs, steps: Step[]) =>
    Math.round(5 + (steps.length * (40 + prefs.rest)) / 60)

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

export function minutesOf(prefs: Prefs, draft: Draft) {
    const { type, date, minutes } = draft
    if (minutes !== null) return minutes
    if (type === 'intervals' || type === 'sprints') return 30
    if (type === 'yoga') return yogaOf(prefs, draft).videos[0].minutes
    return isSaturday(date) ? 45 : 40
}

/** The session to log for a draft, or null if no set was ticked. */
export function sessionFrom(
    state: State,
    draft: Draft,
    id: string,
    now: number
): Session | null {
    const { prefs } = state
    const session: Session = { id, date: draft.date, type: draft.type }
    if (draft.type !== draft.planned) session.planned = draft.planned
    if (draft.type === 'strength') {
        session.flare = prefs.flare
        session.routine = workoutOf(state, draft).routine.id
        if (draft.startedAt) {
            session.seconds = Math.round((now - draft.startedAt) / 1000)
        }
        // Everything ticked, including moves since swapped away.
        session.items = MOVES.flatMap(move =>
            move.levels.flatMap((l, level) => {
                const rows = draft.rows[rowsKey(move, level)] ?? []
                const sets = rows.filter(r => r.done).map(r => r.v)
                if (!sets.length) return []
                const w = isWeighted(l) && prefs.weights[move.id]
                return [{ id: move.id, level, sets, ...(w ? { w } : {}) }]
            })
        )
        return session.items.length ? session : null
    }
    session.minutes = minutesOf(prefs, draft)
    if (draft.type === 'yoga') session.routine = yogaOf(prefs, draft).id
    if (Number(draft.meters) > 0) session.meters = Number(draft.meters)
    return session
}

/* ---------- the knee rules ---------- */

/** The last session, if the knee hasn't been checked since. */
export function kneeCheckFor(log: Session[], today: string) {
    const last = log.at(-1)
    return last &&
        last.date < today &&
        last.date >= addDays(today, -2) &&
        !last.kneeNext
        ? last
        : null
}

/** One level easier for each knee-loading move in a session. */
export function stepBackFrom(prefs: Prefs, session: Session) {
    const levels = { ...prefs.levels }
    const moves = (session.items ?? []).flatMap(i => findMove(i.id) ?? [])
    const eased = new Set<string>()
    for (const move of moves) {
        if (!move.loadsKnee && move.id !== 'leg') continue
        if (eased.has(move.label)) continue
        const easier = nextLevel(prefs, move, -1)
        if (easier === null) continue
        levels[move.id] = easier
        eased.add(move.label)
    }
    return { levels, eased: [...eased] }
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
        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(s.date) ||
            !(s.type in TYPES || s.type === 'other')
        ) {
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
        if (
            key !== 'draft' &&
            from[key] !== null &&
            typeof from[key] === typeof prefs[key]
        ) {
            Object.assign(prefs, { [key]: from[key] })
        }
    }
    return { prefs, log }
}
