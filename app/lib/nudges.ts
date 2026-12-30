// What the push notifications say, and when. Runs in the Worker.
import { fuelPlan, litres, type FuelStep } from './fuel'
import { bedtime, morningOf, sayTime, toMinutes, toTime } from './mornings'
import { muscleSets, sessionsToGoal, sum, totals, weekStreak } from './stats'
import {
    addDays,
    draftFor,
    kneeCheckFor,
    parseDate,
    plannedType,
    readyToProgress,
    TYPES,
    weekCount,
    weekStart,
    workoutOf,
    type Reminders,
    type State,
    type Session,
} from './training'

export interface Nudge {
    kind:
        | 'wake'
        | 'start'
        | 'last'
        | 'missed'
        | 'breakfast'
        | 'lunch'
        | 'water'
        | 'bed'
        | 'recap'
        | 'test'
    title: string
    body: string
    url: string
    /** Leaves earlier notifications on screen; for the test. */
    keep?: boolean
}

type Text = [title: string, body: string]

const RECAP_AT = '17:00'
/** The missed-workout message waits this long after the finish time. */
const MISSED_AFTER = 15
/** Late scheduled runs still send within this many minutes. */
const GRACE = 20

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/** A different line each day, the same one if asked twice. */
const pick = <T>(lines: T[], date: string) =>
    lines[Math.round(parseDate(date).getTime() / 86_400_000) % lines.length]

/** The day's session by name: a routine, or a kind of rowing. */
function nameOf(state: State, date: string) {
    const draft = draftFor(state, date)
    return draft.type === 'strength'
        ? workoutOf(state, draft).routine.name
        : TYPES[draft.type]
}

/** Anything but a small activity that wasn't meant to count. */
const isReal = (s: Session) => s.counts !== false

/**
 * Training days in a row that went by with nothing logged, before `date`.
 * Counts back to the last session or pause, so a new log starts at none.
 */
export function missedBefore({ log, prefs }: State, date: string) {
    const last = log.findLast(isReal)?.date
    if (!last) return 0
    const since = [last, prefs.reminders.pausedUntil].sort().at(-1)!
    let missed = 0
    for (let day = addDays(date, -1); day > since; day = addDays(day, -1)) {
        if (plannedType(prefs, day) !== 'off') missed++
    }
    return missed
}

/* ---------- the messages ---------- */

function wake(state: State, date: string): Text {
    const { start } = morningOf(state, date)!
    const draft = draftFor(state, date)
    const ready =
        draft.type === 'strength' &&
        workoutOf(state, draft).moves.find(m => readyToProgress(state, m))
    const knee = state.prefs.knee && kneeCheckFor(state.log, date)
    const extra = knee
        ? 'Tap to log your sleep and how the knee feels.'
        : ready
          ? `You topped out on ${ready.label.toLowerCase()} last time, so go harder today.`
          : 'Tap to log your sleep and energy.'
    return [
        `${nameOf(state, date)} at ${sayTime(start)}`,
        `Water, daylight, walk around a bit. ${extra}`,
    ]
}

function start(state: State, date: string): Text {
    const { length } = morningOf(state, date)!
    const missed = missedBefore(state, date)
    const name = nameOf(state, date)
    if (missed >= 2 && state.prefs.reminders.tone !== 'kind') {
        return [
            'Today is the day you come back',
            `${plural(missed, 'workout')} missed. ${name} is ${length} minutes. Go now, before you negotiate with yourself.`,
        ]
    }
    return [
        `Time to train: ${name}`,
        pick(
            [
                `You're awake, warm enough and out of excuses. ${length} minutes.`,
                `${length} minutes, then it's done for the day.`,
                'Same time every day is how this becomes automatic. Start the warm-up.',
                'Just do the first warm-up round. The rest tends to follow.',
            ],
            date
        ),
    ]
}

function last(state: State, date: string): Text {
    const { doneBy } = state.prefs.reminders
    return [
        `Last call to finish by ${sayTime(doneBy)}`,
        draftFor(state, date).type === 'strength'
            ? 'Start in the next few minutes, or pick Express: four moves, still counts.'
            : 'Start in the next few minutes. A shorter session still counts.',
    ]
}

/** Guilt, rising with each miss. About showing up, never about the body. */
const MISSED: Record<Reminders['tone'], [Text[], Text[], Text[]]> = {
    kind: [
        [
            ['Missed this morning', 'It happens. Tomorrow is a clean start.'],
            [
                'No workout today',
                'One miss changes nothing. Two is a pattern, so be there for the next one.',
            ],
        ],
        [
            [
                'A couple missed now',
                'Make the next one tiny: Express, or ten minutes on the rower.',
            ],
        ],
        [
            [
                'Still here when you are',
                'Ten easy minutes is a real comeback. Pick a day and tell the app.',
            ],
        ],
    ],
    firm: [
        [
            [
                'You skipped it',
                'The time came and went. So did you, apparently, just not to the workout.',
            ],
            [
                'The rower noticed',
                'It was ready this morning. You had one job before breakfast.',
            ],
            [
                "That was today's workout",
                'It passed quietly, without you in it. Be there for the next one.',
            ],
        ],
        [
            [
                'That is two in a row',
                'One is life. Two is a decision. The next one is not optional.',
            ],
            [
                'Your plan is talking about you',
                'You wrote it. You agreed to it. You have now ignored it twice.',
            ],
        ],
        [
            [
                'Remember me?',
                '{n} workouts missed. Past you built this app for exactly this moment.',
            ],
            [
                '{n} missed and counting',
                'You told your phone to guilt you, and it is doing its job. Your turn.',
            ],
        ],
    ],
    ruthless: [
        [
            [
                'Weak excuse, whatever it was',
                'You were awake. You had the time. You chose the phone.',
            ],
            [
                'Skipped. Noted.',
                'You will feel this at bedtime. Good. Remember it when you wake up.',
            ],
        ],
        [
            [
                'Twice now',
                'You are practising quitting, and you are getting good at it.',
            ],
            [
                'Two misses',
                'Nobody is coming to do this for you. Next session, no debate.',
            ],
        ],
        [
            [
                '{n} in a row. Wow.',
                'You built an entire app to avoid this exact outcome. Impressive work.',
            ],
            [
                'Should I delete the workouts?',
                '{n} missed. Prove me wrong at the next one.',
            ],
        ],
    ],
}

function missed(state: State, date: string): Text {
    const { log, prefs } = state
    // A sore knee is a reason, not an excuse.
    const tone = prefs.flare ? 'kind' : prefs.reminders.tone
    const count = missedBefore(state, date) + 1
    const [title, body] = pick(MISSED[tone][Math.min(count, 3) - 1], date)
    const fill = (text: string) => text.replaceAll('{n}', String(count))

    // The streak is at stake while the week can still be saved.
    const streak = weekStreak(log, date, prefs.goal)
    const left = sessionsToGoal(log, date, prefs.goal)
    const daysLeft = Array.from({ length: 6 }, (_, i) => addDays(date, i + 1))
        .filter(day => weekStart(day) === weekStart(date))
        .filter(day => plannedType(prefs, day) !== 'off').length
    const stakes =
        streak > 0 && left > 0
            ? left <= daysLeft
                ? ` Your ${streak}-week streak needs ${left} of the next ${plural(daysLeft, 'training day')}.`
                : ` Your ${streak}-week streak needs an extra session to survive.`
            : ''
    return [fill(title), fill(body) + stakes]
}

function bed(state: State, tomorrow: string): Text {
    const { reminders } = state.prefs
    const { lightsOut } = bedtime(reminders)
    const plan = morningOf(state, tomorrow)
    return [
        `Lights out by ${sayTime(lightsOut)}`,
        plan
            ? `That gives you ${reminders.sleepHours} hours or more before ${nameOf(state, tomorrow)} at ${sayTime(plan.start)}. Put your kit out now.`
            : `Rest day tomorrow. Recovery only works if you sleep, so take the ${reminders.sleepHours} hours.`,
    ]
}

function recap(state: State, date: string): Text {
    const { log, prefs } = state
    const week = log.filter(s => s.date >= weekStart(date))
    if (!week.length) {
        return [
            'Your week: nothing',
            prefs.flare || prefs.reminders.tone === 'kind'
                ? 'New week tomorrow. Start with the smallest session you can.'
                : 'Not one session. A new week starts tomorrow. Be in it.',
        ]
    }
    const sets = sum(week.map(s => totals(s).sets))
    const minutesOf = (sessions: Session[]) =>
        sum(sessions.map(s => s.minutes ?? 0))
    const yoga = minutesOf(week.filter(s => s.type === 'yoga'))
    const other = minutesOf(week.filter(s => s.type === 'other'))
    const rowing = minutesOf(week) - yoga - other
    const top = Object.entries(muscleSets(week, date)).sort(
        (a, b) => b[1] - a[1]
    )[0]
    const parts = [
        sets && `${plural(sets, 'set')}, mostly ${top[0].toLowerCase()}`,
        rowing && `${rowing} min of rowing`,
        yoga && `${yoga} min of yoga`,
        other && `${other} min of other activity`,
    ].filter(Boolean)
    const streak = weekStreak(log, date, prefs.goal)
    return [
        `Your week: ${plural(weekCount(log, date), 'session')}`,
        `${parts.join(', ')}. ${
            streak > 0
                ? `Streak: ${plural(streak, 'week')}.`
                : `Goal is ${prefs.goal}. Next week.`
        }`,
    ]
}

/** The food and drink messages, with their times. */
function fuelTexts(state: State, date: string) {
    const { fuel, intake } = state.prefs
    if (!fuel) return []
    const plan = fuelPlan(state, fuel, date)
    const step = (id: FuelStep['id']) => plan.find(s => s.id === id)
    const breakfast = step('breakfast')!
    const lunch = step('lunch')!
    const snack = step('snack')!
    const coffee = step('coffee')
    const trained = state.log.some(s => s.date === date)
    const ml = intake[date]?.ml ?? 0
    return [
        {
            kind: 'breakfast' as const,
            // After the message about a missed workout, not on top of it.
            at: toTime(toMinutes(breakfast.at) + 30),
            text: [
                trained ? 'Nice work. Now refuel' : 'Breakfast',
                breakfast.text,
            ] as Text,
        },
        {
            kind: 'lunch' as const,
            at: lunch.at,
            text: [
                coffee
                    ? `${lunch.title}. Last coffee by ${sayTime(coffee.at)}`
                    : lunch.title,
                lunch.text,
            ] as Text,
        },
        // Nobody on track needs telling.
        ...(ml < fuel.waterGoal * 0.6
            ? [
                  {
                      kind: 'water' as const,
                      at: snack.at,
                      text: [
                          'Water check',
                          ml
                              ? `${litres(ml)} of ${litres(fuel.waterGoal)} so far. Have a glass now, and a snack with protein.`
                              : 'Have a glass now, and a snack with protein. Pale yellow means you are drinking enough.',
                      ] as Text,
                  },
              ]
            : []),
    ]
}

/* ---------- when ---------- */

/** The nudges to send at a local time (HH:MM). The caller sends each once. */
export function dueNudges(state: State, date: string, time: string): Nudge[] {
    const { log, prefs } = state
    const { reminders } = prefs
    if (date < reminders.pausedUntil) return []

    const nudges: Nudge[] = []
    function offer(
        kind: Nudge['kind'],
        on: boolean,
        at: string,
        write: () => Text
    ) {
        const late = toMinutes(time) - toMinutes(at)
        if (!on || late < 0 || late >= GRACE) return
        const [title, body] = write()
        const url = kind === 'recap' ? '/progress' : '/'
        nudges.push({ kind, title, body, url })
    }

    const plan = morningOf(state, date)
    const draft = draftFor(state, date)
    // Something extra on a rest day is nobody's duty.
    const due = plan && draft.planned !== 'off'
    if (
        due &&
        !draft.finished &&
        !log.some(s => s.date === date && isReal(s))
    ) {
        const { wakeTo, doneBy } = reminders
        const waiting = !draft.startedAt
        // Skipped when it would arrive right after the start message.
        const roomForLast = toMinutes(plan.latest) - toMinutes(plan.start) >= 20
        offer('wake', reminders.wake, wakeTo, () => wake(state, date))
        offer('start', reminders.start && waiting, plan.start, () =>
            start(state, date)
        )
        offer(
            'last',
            reminders.last && waiting && roomForLast,
            toTime(toMinutes(plan.latest) - 5),
            () => last(state, date)
        )
        // Someone who has met the week's goal has earned the day off.
        offer(
            'missed',
            reminders.missed && sessionsToGoal(log, date, prefs.goal) > 0,
            toTime(toMinutes(doneBy) + MISSED_AFTER),
            () => missed(state, date)
        )
    }
    if (prefs.fuel?.remind) {
        for (const { kind, at, text } of fuelTexts(state, date)) {
            offer(kind, true, at, () => text)
        }
    }
    const { windDown } = bedtime(reminders)
    // A wind-down after midnight is already on the morning's date.
    const tomorrow = toMinutes(windDown) < 720 ? date : addDays(date, 1)
    offer('bed', reminders.bed, windDown, () => bed(state, tomorrow))
    offer(
        'recap',
        reminders.recap && parseDate(date).getDay() === 0,
        RECAP_AT,
        () => recap(state, date)
    )
    return nudges
}

/** One of each real message, numbered, as the next training day would have it. */
export function sampleNudges(state: State, today: string): Nudge[] {
    // Whatever is set up or logged today must not hide a message.
    const s = {
        ...state,
        prefs: { ...state.prefs, draft: null, intake: {} },
    }
    let day = today
    while (!morningOf(s, day)) day = addDays(day, 1)
    const messages: [Nudge['kind'], Text][] = [
        ['wake', wake(s, day)],
        ['start', start(s, day)],
        ['last', last(s, day)],
        ['missed', missed(s, day)],
        ...(s.prefs.fuel?.remind
            ? fuelTexts(s, day).map(({ kind, text }): [Nudge['kind'], Text] => [
                  kind,
                  text,
              ])
            : []),
        ['bed', bed(s, day)],
        ['recap', recap(s, today)],
    ]
    return messages.map(([kind, [title, body]], i) => ({
        kind,
        title: `${i + 1}/${messages.length} ${title}`,
        body,
        url: kind === 'recap' ? '/progress' : '/',
        keep: true,
    }))
}
