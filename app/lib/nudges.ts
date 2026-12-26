// What the push notifications say, and when. Runs in the Worker.
import { shortName } from './moves'
import { muscleSets, sessionsToGoal, sum, totals, weekStreak } from './stats'
import {
    addDays,
    draftFor,
    levelOf,
    parseDate,
    readyToProgress,
    TYPES,
    weekCount,
    weekStart,
    workoutOf,
    type State,
} from './training'

export interface Nudge {
    kind: 'plan' | 'nudge' | 'recap' | 'test'
    title: string
    body: string
    url: string
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/** A different line each day, the same one if asked twice. */
const pick = (lines: string[], date: string) =>
    lines[Math.floor(parseDate(date).getTime() / 86_400_000) % lines.length]

function planFor(state: State, date: string): Nudge | null {
    const draft = draftFor(state, date)
    if (draft.type === 'off') return null
    if (draft.type !== 'strength') {
        const body = {
            easy: 'Easy pace, full sentences. Pick a video and let the legs tick over.',
            intervals:
                'About 16 hard minutes. Warm up properly and it flies by.',
            sprints: 'Short and sharp. Ten easy minutes first, then go.',
        }[draft.type]
        return {
            kind: 'plan',
            title: `Today: ${TYPES[draft.type]}`,
            body,
            url: '/',
        }
    }
    const { routine, moves } = workoutOf(state, draft)
    const ready = moves.find(m => readyToProgress(state, m))
    const names = moves
        .slice(0, 3)
        .map(m => shortName(m.levels[levelOf(state.prefs, m)]).toLowerCase())
    return {
        kind: 'plan',
        title: `Today: ${routine.name}`,
        body: ready
            ? `You topped out on ${ready.label.toLowerCase()} last time. Today, make it harder.`
            : `Starts with ${names.join(', ')}. ${routine.note}`,
        url: '/',
    }
}

function nudgeFor(state: State, date: string): Nudge | null {
    const { log, prefs } = state
    const draft = draftFor(state, date)
    if (draft.type === 'off') return null
    const nudge = (title: string, body: string): Nudge => ({
        kind: 'nudge',
        title,
        body,
        url: '/',
    })
    const last = log.at(-1)
    if (last && last.date < addDays(date, -4)) {
        return nudge(
            'Easy way back in',
            'It has been a few days. Do the Express workout, or ten minutes on the rower. Starting is the whole job.'
        )
    }
    const left = sessionsToGoal(log, date, prefs.goal)
    const streak = weekStreak(log, date, prefs.goal)
    if (left === 1) {
        return nudge(
            'One session to go',
            streak > 0
                ? `Finish today and your streak reaches ${plural(streak + 1, 'week')}.`
                : 'Finish today and this week counts.'
        )
    }
    return nudge(
        pick(
            [
                'Still time today',
                'Ten minutes is enough to start',
                'Your future knees say thanks',
                'Warm up, then decide',
            ],
            date
        ),
        `${TYPES[draft.type]} is waiting. ${
            left > 0
                ? `${plural(left, 'session')} left to hit your week.`
                : 'You already hit your goal; this one is a bonus.'
        }`
    )
}

function recapFor(state: State, date: string): Nudge | null {
    const from = weekStart(date)
    const week = state.log.filter(s => s.date >= from)
    if (!week.length) return null
    const { goal } = state.prefs
    const sets = sum(week.map(s => totals(s).sets))
    const minutes = sum(week.map(s => s.minutes ?? 0))
    const top = Object.entries(muscleSets(week, date)).sort(
        (a, b) => b[1] - a[1]
    )[0]
    const parts = [
        sets && `${plural(sets, 'set')}, mostly ${top[0].toLowerCase()}`,
        minutes && `${minutes} min of rowing`,
    ].filter(Boolean)
    const streak = weekStreak(state.log, date, goal)
    return {
        kind: 'recap',
        title: `Your week: ${plural(weekCount(state.log, date), 'session')}`,
        body: `${parts.join(' and ')}. ${
            streak > 0
                ? `Streak: ${plural(streak, 'week')}.`
                : 'Fresh start tomorrow.'
        }`,
        url: '/progress',
    }
}

const toMinutes = (time: string) => {
    const [h, m] = time.split(':').map(Number)
    return h * 60 + m
}

/** The nudges to send at a local time (HH:MM). The caller sends each once. */
export function dueNudges(state: State, date: string, time: string): Nudge[] {
    const { reminders } = state.prefs
    // An hour of grace, in case a scheduled run is late.
    const due = (at: string) => {
        const late = toMinutes(time) - toMinutes(at)
        return late >= 0 && late < 60
    }
    const trained = state.log.some(s => s.date === date)
    const sunday = parseDate(date).getDay() === 0
    return [
        reminders.plan && !trained && due(reminders.planAt)
            ? planFor(state, date)
            : null,
        reminders.nudge && !trained && due(reminders.nudgeAt)
            ? nudgeFor(state, date)
            : null,
        reminders.recap && sunday && due(reminders.nudgeAt)
            ? recapFor(state, date)
            : null,
    ].filter(n => n !== null)
}
