// What the log adds up to.
import { findMove, MUSCLES, type Muscle } from './moves'
import {
    addDays,
    countsForWeek,
    weekCount,
    weekStart,
    type Item,
    type Session,
    type State,
} from './training'

export const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)

/** Weeks in a row that met the goal. This week adds one once it does. */
export function weekStreak(log: Session[], today: string, goal: number) {
    const counts = new Map<string, number>()
    for (const s of log.filter(countsForWeek)) {
        const week = weekStart(s.date)
        counts.set(week, (counts.get(week) ?? 0) + 1)
    }
    const met = (week: string) => (counts.get(week) ?? 0) >= goal
    const thisWeek = weekStart(today)
    let streak = met(thisWeek) ? 1 : 0
    let week = addDays(thisWeek, -7)
    while (met(week)) {
        streak++
        week = addDays(week, -7)
    }
    return streak
}

/** Sets per muscle since Monday; a helping muscle counts half. */
export function muscleSets(log: Session[], today: string) {
    const from = weekStart(today)
    const totals = Object.fromEntries(MUSCLES.map(m => [m, 0])) as Record<
        Muscle,
        number
    >
    for (const session of log.filter(s => s.date >= from)) {
        for (const item of session.items ?? []) {
            findMove(item.id)?.muscles.forEach((muscle, i) => {
                totals[muscle] += item.sets.length * (i === 0 ? 1 : 0.5)
            })
        }
    }
    return totals
}

/** Items that beat every earlier session at their level and weight or less. */
export function recordsIn(log: Session[], session: Session): Item[] {
    const before = log
        .slice(
            0,
            log.findIndex(s => s.id === session.id)
        )
        .flatMap(s => s.items ?? [])
    return (session.items ?? []).filter(item => {
        const past = before.filter(
            i => i.id === item.id && i.level === item.level
        )
        return (
            past.length > 0 &&
            past.every(
                i =>
                    (i.w ?? 0) <= (item.w ?? 0) &&
                    Math.max(...i.sets) < Math.max(...item.sets)
            )
        )
    })
}

/** Rowing pace as m:ss per 500 m. */
export function pace({ minutes, meters }: Session) {
    if (!minutes || !meters) return null
    const s = Math.round((minutes * 60) / (meters / 500))
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** Rowing minutes in each of the last `n` weeks, oldest first. */
export function rowingByWeek(log: Session[], today: string, n: number) {
    return Array.from({ length: n }, (_, i) => {
        const week = addDays(weekStart(today), -7 * (n - 1 - i))
        const end = addDays(week, 7)
        const minutes = log
            .filter(
                s =>
                    s.date >= week &&
                    s.date < end &&
                    !['yoga', 'other'].includes(s.type)
            )
            .map(s => s.minutes ?? 0)
        return { week, minutes: sum(minutes) }
    })
}

export function totals(session: Session) {
    const items = session.items ?? []
    return {
        sets: sum(items.map(i => i.sets.length)),
        reps: sum(
            items
                .filter(i => findMove(i.id)?.levels[i.level]?.unit === 'reps')
                .flatMap(i => i.sets)
        ),
    }
}

/** What finishing one more session would do for the week. */
export function sessionsToGoal(log: Session[], today: string, goal: number) {
    return Math.max(0, goal - weekCount(log, today))
}

export const ENOUGH_MORNINGS = 10
/** Fewer mornings than this on one side say nothing. */
const ENOUGH_PER_SIDE = 3
/** Smaller gaps in the average (out of 5) are likely chance. */
const CLEAR_GAP = 0.5

export interface EnergyLink {
    name: string
    /** Average energy on mornings with and without it. */
    withIt: number
    without: number
    days: [number, number]
    clear: boolean
}

/** What goes with higher morning energy, biggest difference first. */
export function energyLinks({ log, prefs }: State): EnergyLink[] {
    const mornings = Object.entries(prefs.mornings).filter(([, m]) => m.energy)
    if (mornings.length < ENOUGH_MORNINGS) return []
    const trained = new Set(log.map(s => s.date))
    const not = (answer?: boolean) =>
        answer === undefined ? undefined : !answer
    type Test = (
        date: string,
        morning: (typeof mornings)[number][1]
    ) => boolean | undefined
    const tests: [string, Test][] = [
        [
            '7 or more hours of sleep',
            date =>
                prefs.sleep[date] === undefined
                    ? undefined
                    : prefs.sleep[date] >= 7,
        ],
        ['In bed on time', (_, m) => m.bedOnTime],
        ['No late coffee', (_, m) => not(m.lateCoffee)],
        ['Dinner well before bed', (_, m) => not(m.lateDinner)],
        ['Trained the day before', date => trained.has(addDays(date, -1))],
        [
            'Enough to drink the day before',
            date => {
                const intake = prefs.intake[addDays(date, -1)]
                return prefs.fuel && intake
                    ? intake.ml >= prefs.fuel.waterGoal
                    : undefined
            },
        ],
    ]
    return tests
        .flatMap(([name, test]) => {
            const energy = (wanted: boolean) =>
                mornings
                    .filter(([date, m]) => test(date, m) === wanted)
                    .map(([, m]) => m.energy ?? 0)
            const yes = energy(true)
            const no = energy(false)
            if (Math.min(yes.length, no.length) < ENOUGH_PER_SIDE) return []
            const withIt = sum(yes) / yes.length
            const without = sum(no) / no.length
            return {
                name,
                withIt,
                without,
                days: [yes.length, no.length] as [number, number],
                clear: Math.abs(withIt - without) >= CLEAR_GAP,
            }
        })
        .sort(
            (a, b) =>
                Math.abs(b.withIt - b.without) - Math.abs(a.withIt - a.without)
        )
}
