// When to sleep, train and stop, from the wake-up window and the finish time.
//
// The reasoning (sources in README.md): adults need 7 or more hours of sleep;
// grogginess mostly clears within 30 minutes of waking; the back is stiffer
// and takes more bending stress early, so strength and hard rowing wait
// longer; a fixed time builds the habit. After a short night, morning
// training holds up well, but hard intervals suffer most.
import {
    draftFor,
    estimateMinutes,
    minutesOf,
    stepsOf,
    type Reminders,
    type State,
} from './training'

const DAY = 1440
const WIND_DOWN = 45
const COOL_DOWN = 10
/** Nights shorter than this change the advice. */
export const SHORT_NIGHT = 6

export const toMinutes = (time: string) => {
    const [h, m] = time.split(':').map(Number)
    return h * 60 + m
}

export function toTime(minutes: number) {
    const m = ((minutes % DAY) + DAY) % DAY
    return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

/** 06:45 as 6:45 AM. */
export function sayTime(time: string) {
    const [h, m] = time.split(':').map(Number)
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}

/** Lights out leaves enough sleep even on the earliest wake-up. */
export function bedtime({ wakeFrom, sleepHours }: Reminders) {
    const lightsOut = toMinutes(wakeFrom) - sleepHours * 60
    return {
        lightsOut: toTime(lightsOut),
        windDown: toTime(lightsOut - WIND_DOWN),
    }
}

/** Coffee this long before lights out still costs sleep. */
const COFFEE_HOURS = 9
export const lastCoffee = (reminders: Reminders) =>
    toTime(toMinutes(bedtime(reminders).lightsOut) - COFFEE_HOURS * 60)

/** The day's training times, or null on a rest day. */
export function morningOf(state: State, date: string) {
    const draft = draftFor(state, date)
    if (draft.type === 'off') return null
    const { wakeTo, doneBy } = state.prefs.reminders
    const length =
        draft.type === 'strength'
            ? estimateMinutes(state.prefs, stepsOf(state, draft))
            : minutesOf(state.prefs, draft)
    const latest = toMinutes(doneBy) - length - COOL_DOWN
    const afterWaking = draft.type === 'easy' || draft.type === 'yoga' ? 30 : 45
    const best = Math.min(toMinutes(wakeTo) + afterWaking, latest)
    return { length, start: toTime(best), latest: toTime(latest) }
}
