import { describe, expect, it } from 'vitest'
import { limbs, poseAt, type Form } from './figure'
import { FORMS } from './forms'
import {
    DEFAULT_FUEL,
    fuelPlan,
    ideasFor,
    proteinPortion,
    type Fuel,
} from './fuel'
import { findMove, MOVES, MUSCLES } from './moves'
import { bedtime, toTime } from './mornings'
import { dueNudges, missedBefore, sampleNudges } from './nudges'
import { ROUTINES, VARIETY } from './routines'
import { recordsIn, weekStreak, energyLinks, rowingByWeek } from './stats'
import {
    blockedBy,
    DEFAULT_PREFS,
    draftFor,
    movesFor,
    rowsKey,
    stepBackFrom,
    stepsOf,
    workoutOf,
    yogaOf,
    addDays,
    kneeCheckFor,
    levelOf,
    minutesOf,
    nextLevel,
    parseBackup,
    readyToProgress,
    rowsFor,
    scheduledType,
    sessionFrom,
    weekCount,
    type Reminders,
    type Session,
    type State,
    sessionName,
} from './training'

const MON = '2026-12-21'
const TUE = '2026-12-22'
const squat = MOVES[0]
const state = (prefs = {}, log: Session[] = []): State => ({
    prefs: { ...DEFAULT_PREFS, ...prefs },
    log,
})
const strength = (sets: number[], date = MON): Session => ({
    id: date,
    date,
    type: 'strength',
    items: [{ id: 'squat', level: 0, sets }],
})

describe('schedule', () => {
    it('follows the week, with flare and sprint changes on Tuesday', () => {
        const row = (type: 'intervals' | 'sprints'): Session => ({
            id: type,
            date: '2026-12-15',
            type,
        })
        expect(scheduledType(state(), MON)).toBe('strength')
        expect(scheduledType(state(), TUE)).toBe('intervals')
        expect(scheduledType(state({ flare: true }), TUE)).toBe('easy')
        const on = { sprintsOn: true }
        expect(scheduledType(state(on, [row('intervals')]), TUE)).toBe(
            'sprints'
        )
        expect(scheduledType(state(on, [row('sprints')]), TUE)).toBe(
            'intervals'
        )
    })

    it('counts the week from Monday', () => {
        const log = [strength([8], '2026-12-20'), strength([8], MON)]
        expect(weekCount(log, '2026-12-27')).toBe(1)
    })
})

describe('draft', () => {
    it('starts over on a new day but keeps the same day', () => {
        const draft = { ...draftFor(state(), MON), meters: '5' }
        expect(draftFor(state({ draft }), MON).meters).toBe('5')
        expect(draftFor(state({ draft }), TUE).meters).toBe('')
    })

    it('prefills sets from last time and logs only ticked ones', () => {
        const s = state({ sets: 3 }, [strength([10, 9])])
        const draft = draftFor(s, '2026-12-23')
        const rows = rowsFor(s, draft, squat)
        expect(rows.map(r => r.v)).toEqual([10, 9, 9])
        expect(sessionFrom(s, draft, 'x', 0)).toBeNull()
        rows[0].done = true
        draft.rows['squat:0'] = rows
        expect(sessionFrom(s, draft, 'x', 0)?.items).toEqual([
            { id: 'squat', level: 0, sets: [10] },
        ])
    })

    it('suggests moving up once every set hits the top', () => {
        expect(readyToProgress(state({}, [strength([12, 12])]), squat)).toBe(
            true
        )
        expect(readyToProgress(state({}, [strength([12, 11])]), squat)).toBe(
            false
        )
    })

    it('defaults the logged minutes by type and day', () => {
        const draft = draftFor(state(), TUE)
        expect(minutesOf(DEFAULT_PREFS, draft)).toBe(30)
        expect(minutesOf(DEFAULT_PREFS, { ...draft, type: 'easy' })).toBe(40)
        expect(minutesOf(DEFAULT_PREFS, draftFor(state(), '2026-12-26'))).toBe(
            45
        )
        expect(minutesOf(DEFAULT_PREFS, { ...draft, minutes: 20 })).toBe(20)
    })
})

describe('equipment', () => {
    const move = (id: string) => MOVES.find(m => m.id === id)!
    const own = (kb: boolean, bands: boolean, bar: boolean, levels = {}) => ({
        ...DEFAULT_PREFS,
        levels,
        equipment: { kb, bands, bar },
    })

    it('swaps the hinge to match the kettlebell', () => {
        const main = (kb: boolean) => movesFor(own(kb, true, false), 'hinge')[0]
        expect(main(true).id).toBe('hinge')
        expect(main(false).id).toBe('hinge_nk')
    })

    it('falls back to the nearest level the equipment allows', () => {
        const pull = move('pull')
        expect(levelOf(own(false, true, false, { pull: 3 }), pull)).toBe(0)
        expect(levelOf(own(false, false, true), pull)).toBe(3)
        // Skips the kettlebell row.
        expect(nextLevel(own(false, true, true), pull, 1)).toBe(2)
        expect(nextLevel(own(false, true, false), pull, 1)).toBeNull()
        expect(nextLevel(own(true, true, true), pull, -1)).toBeNull()
    })
})

it('draws every form without a broken joint', () => {
    for (const form of Object.values<Form>(FORMS)) {
        for (let ms = 0; ms < 9000; ms += 100) {
            const body = limbs(form, poseAt(form, ms))
            expect(Object.values(body).flat(2)).not.toContain(NaN)
        }
    }
})

it("imports the mock's export with stable ids", () => {
    const { id: _, ...entry } = strength([8])
    const text = JSON.stringify({
        sets: 3,
        eq: { kb: true, bands: true, bar: false },
        levels: { push: 1 },
        log: [entry, entry],
    })
    const backup = parseBackup(text)
    expect(backup.prefs).toMatchObject({
        sets: 3,
        equipment: { kb: true },
        levels: { push: 1 },
    })
    expect(backup.log.map(s => s.id)).toEqual([
        `${MON}-strength-1`,
        `${MON}-strength-2`,
    ])
    expect(() => parseBackup('{}')).toThrow()
})

describe('workouts', () => {
    const ids = (s: State, date: string, patch = {}) =>
        workoutOf(s, {
            ...draftFor(s, date),
            type: 'strength',
            ...patch,
        }).moves.map(m => m.id)

    it('keeps Monday the same and varies Wednesday and Friday', () => {
        const s = state()
        expect(ids(s, MON)).toEqual(ids(s, addDays(MON, 7)))
        const names = [2, 4, 9, 11, 16].map(
            n => workoutOf(s, draftFor(s, addDays(MON, n))).routine.id
        )
        expect(new Set(names).size).toBe(5)
        const off = state({ variety: false })
        expect(ids(off, addDays(MON, 2))).toEqual(ids(off, MON))
    })

    it('never picks a move that is unsafe, out of reach or impossible', () => {
        for (const flare of [true, false])
            for (const kb of [true, false])
                for (const bands of [true, false])
                    for (const routine of ROUTINES)
                        for (let shuffle = 0; shuffle < 8; shuffle++) {
                            const equipment = { kb, bands, bar: false }
                            const s = state({ flare, equipment })
                            const got = ids(s, MON, {
                                routine: routine.id,
                                shuffle,
                            })
                            const slots = 6 - (routine.skip?.length ?? 0)
                            expect(got).toHaveLength(flare ? slots - 1 : slots)
                            // Both need a level this person hasn't reached.
                            expect(got).not.toContain('pike')
                            expect(got).not.toContain('stepup')
                            if (flare) expect(got).not.toContain('birddog')
                            if (!bands) expect(got).not.toContain('latwalk')
                        }
    })

    it('alternates the moves of a pair', () => {
        const s = state()
        const order = stepsOf(s, draftFor(s, MON)).map(x => x.key)
        expect(order.slice(0, 5)).toEqual([
            'squat:0',
            'push:0',
            'squat:1',
            'push:1',
            'hinge_nk:0',
        ])
        expect(order).toHaveLength(12)
    })

    it('keeps sets already done when the level changes', () => {
        const s = state({ levels: { push: 1 } })
        const push = MOVES.find(m => m.id === 'push')!
        const draft = draftFor(s, MON)
        draft.rows[rowsKey(push, 1)] = [{ v: 6, done: true }]
        const easier = state({ levels: { push: 0 } })
        expect(rowsFor(easier, draft, push)).toHaveLength(1)
        expect(sessionFrom(easier, draft, 'x', 0)?.items).toEqual([
            { id: 'push', level: 1, sets: [6] },
        ])
    })
})

describe('knee rules', () => {
    it('asks once, within two days', () => {
        const s = strength([8])
        expect(kneeCheckFor([s], MON)).toBeNull()
        expect(kneeCheckFor([s], TUE)).toBe(s)
        expect(kneeCheckFor([s], '2026-12-24')).toBeNull()
        expect(kneeCheckFor([{ ...s, kneeNext: 'ok' }], TUE)).toBeNull()
    })

    it('steps back only what was done and loads the knee', () => {
        const equipment = { kb: true, bands: true, bar: false }
        const levels = { squat: 2, push: 2 }
        const { prefs } = state({ equipment, levels })
        expect(stepBackFrom(prefs, strength([8]))).toEqual({
            levels: { squat: 1, push: 2 },
            eased: ['Squat'],
        })
    })
})

describe('stats', () => {
    it('counts weeks in a row that met the goal', () => {
        const week = (n: number, count: number) =>
            Array.from({ length: count }, (_, i) =>
                strength([8], addDays(MON, n * 7 + i))
            )
        const log = [...week(-3, 1), ...week(-2, 4), ...week(-1, 4)]
        expect(weekStreak(log, MON, 4)).toBe(2)
        expect(weekStreak([...log, ...week(0, 4)], addDays(MON, 5), 4)).toBe(3)
    })

    it('finds new bests, but not a first try', () => {
        const [a, b, c] = [
            strength([8, 8], '2026-12-14'),
            strength([9, 7], '2026-12-16'),
            strength([9, 9], '2026-12-18'),
        ]
        const log = [a, b, c]
        expect(log.map(s => recordsIn(log, s).length)).toEqual([0, 1, 0])
    })
})

describe('a personal week', () => {
    const week = DEFAULT_PREFS.week.map((day, i) =>
        i === 1 ? { type: 'strength' as const, routine: 'hips' } : day
    )
    const name = (prefs: object, date: string) => {
        const s = state(prefs)
        return workoutOf(s, draftFor(s, date)).routine.id
    }

    it('keeps the first strength day fixed and rotates the rest', () => {
        const days = [0, 7, 14].map(n => addDays(MON, n))
        expect(days.map(d => name({}, d))).toEqual(days.map(() => 'foundation'))
        // Every themed routine comes round within three weeks.
        const varied = [0, 7, 14].flatMap(n => [
            addDays(MON, n + 2),
            addDays(MON, n + 4),
        ])
        expect(new Set(varied.map(d => name({}, d)))).toEqual(
            new Set(VARIETY.map(r => r.id))
        )
    })

    it('honours a routine chosen for a day, then starts from the next', () => {
        expect(name({ week }, MON)).toBe('hips')
        expect(name({ week }, addDays(MON, 7))).toBe('hips')
        expect(name({ week }, addDays(MON, 2))).toBe('foundation')
    })
})

describe('the library', () => {
    it('trains every muscle, with at least one move that needs nothing', () => {
        for (const muscle of MUSCLES) {
            const free = MOVES.filter(
                m =>
                    m.muscles[0] === muscle &&
                    m.levels.some(l => !l.needs.length)
            )
            expect(free, muscle).not.toEqual([])
        }
    })
})

describe('other activities', () => {
    const walk = (more: Partial<Session> = {}): Session => ({
        id: 'w',
        date: MON,
        type: 'other',
        activity: 'walk',
        minutes: 120,
        miles: 4.5,
        ...more,
    })
    const kinds = (log: Session[], time: string) =>
        dueNudges({ ...state(), log }, MON, time).map(n => n.kind)

    it('count toward the week unless marked too small', () => {
        expect(weekCount([walk()], MON)).toBe(1)
        expect(weekCount([walk({ counts: false })], MON)).toBe(0)
    })

    it("stop the day's reminders only when they count", () => {
        expect(kinds([], '06:45')).toEqual(['start'])
        expect(kinds([walk()], '06:45')).toEqual([])
        expect(kinds([walk({ counts: false })], '06:45')).toEqual(['start'])
    })

    it('are not rowing, and survive a backup', () => {
        expect(rowingByWeek([walk()], MON, 1)[0].minutes).toBe(0)
        const { log } = parseBackup(JSON.stringify({ log: [walk()] }))
        expect(log).toEqual([walk()])
    })

    it('are named by what was done', () => {
        expect(sessionName(walk())).toBe('Walk')
        const other = { activity: 'other', note: 'Climbing' } as const
        expect(sessionName(walk(other))).toBe('Climbing')
    })
})

describe('morning energy', () => {
    const days = (n: number) =>
        Array.from({ length: n }, (_, i) => addDays(MON, i))
    const made = (n: number) =>
        state({
            sleep: Object.fromEntries(
                days(n).map((d, i) => [d, i % 2 ? 8 : 5])
            ),
            mornings: Object.fromEntries(
                days(n).map((d, i) => [
                    d,
                    { energy: i % 2 ? 4 : 2, lateCoffee: i === 0 },
                ])
            ),
        })

    it('waits for enough mornings', () => {
        expect(energyLinks(made(9))).toEqual([])
    })

    it('compares only what has enough days on both sides', () => {
        // Coffee was late once, and nothing was trained: neither can be judged.
        expect(energyLinks(made(10))).toEqual([
            {
                name: '7 or more hours of sleep',
                withIt: 4,
                without: 2,
                days: [5, 5],
                clear: true,
            },
        ])
    })
})

describe('food and water', () => {
    const fuel: Fuel = { ...DEFAULT_FUEL, kg: 80 }
    const on = (more = {}) => state({ fuel, ...more })
    const times = (s: State, date: string) =>
        Object.fromEntries(fuelPlan(s, fuel, date).map(x => [x.id, x.at]))

    it('fits the day around training and bedtime', () => {
        expect(times(on(), MON)).toEqual({
            wake: '06:00',
            before: '06:45',
            breakfast: '08:30',
            lunch: '12:30',
            coffee: '13:00',
            snack: '15:30',
            dinner: '18:30',
            evening: '20:30',
        })
        const rest = times(on(), '2026-12-27')
        expect(rest.before).toBeUndefined()
        expect(rest.breakfast).toBe('07:30')
    })

    it('always has an idea that fits, whatever the diet', () => {
        const yes = [true, false]
        for (const diet of ['any', 'vegetarian', 'vegan'] as const)
            for (const meal of [
                'breakfast',
                'lunch',
                'snack',
                'dinner',
            ] as const)
                for (const dairyFree of yes)
                    for (const lowFodmap of yes)
                        for (const quickLunch of yes) {
                            const ideas = ideasFor(
                                {
                                    ...fuel,
                                    diet,
                                    dairyFree,
                                    lowFodmap,
                                    quickLunch,
                                },
                                meal
                            )
                            expect(ideas.length).toBeGreaterThan(0)
                            if (dairyFree)
                                expect(
                                    ideas.map(i => i.text).join()
                                ).not.toMatch(
                                    /yogurt|cheese|paneer|glass of milk/i
                                )
                        }
    })

    it('uses the usual meals, and keeps FODMAP tips out of notifications', () => {
        const mine: Fuel = {
            ...fuel,
            lowFodmap: true,
            snackAt: '15:15',
            usual: { lunch: 'Granola with cashews' },
        }
        const s = state({ fuel: mine })
        const plan = fuelPlan(s, mine, MON)
        const lunch = plan.find(x => x.id === 'lunch')!
        expect(lunch.text).toContain('Granola with cashews')
        expect(lunch.tip).toMatch(/Macadamias.*inulin/)
        expect(plan.find(x => x.id === 'snack')!.at).toBe('15:15')
        expect(JSON.stringify(sampleNudges(s, MON))).not.toMatch(/fodmap/i)
    })

    it('sizes protein by body weight, within sensible limits', () => {
        expect([40, 60, 80, 100, 200].map(proteinPortion)).toEqual([
            20, 25, 30, 40, 50,
        ])
    })

    it('reminds only when turned on, and about water only when behind', () => {
        const sent = (s: State, time: string) =>
            dueNudges(s, MON, time).map(n => n.kind)
        expect(sent(state(), '12:30')).toEqual([])
        expect(sent(on(), '09:10')).toEqual(['breakfast'])
        expect(sent(on(), '12:30')).toEqual(['lunch'])
        expect(sent(on(), '15:30')).toEqual(['water'])
        const drunk = { intake: { [MON]: { ml: 1500, protein: 2 } } }
        expect(sent(on(drunk), '15:30')).toEqual([])
        const quiet = on({ fuel: { ...fuel, remind: false } })
        expect(sent(quiet, '12:30')).toEqual([])
        expect(sampleNudges(on(), MON)).toHaveLength(9)
    })
})

describe('yoga', () => {
    const yoga = (planned?: 'off'): Session => ({
        id: `y${planned}`,
        date: MON,
        type: 'yoga',
        minutes: 9,
        ...(planned ? { planned } : {}),
    })

    it('counts toward the week only on days planned for it', () => {
        expect(weekCount([yoga('off')], MON)).toBe(0)
        expect(weekCount([yoga()], MON)).toBe(1)
    })

    it('logs the first class of the chosen kind, and spares a sore knee', () => {
        const draft = { ...draftFor(state(), MON), type: 'yoga' as const }
        const chosen = { ...draft, routine: 'yoga-unwind' }
        const session = sessionFrom(state(), chosen, 'a', 0)
        expect(session).toMatchObject({ routine: 'yoga-unwind', minutes: 12 })
        const flare = { ...DEFAULT_PREFS, flare: true }
        expect(yogaOf(flare, draft).id).toBe('yoga-knee')
    })
})

describe('side plank', () => {
    it('gets harder without equipment, and leaves the carry to itself', () => {
        const equipment = { kb: false, bands: false, bar: false }
        const prefs = { ...DEFAULT_PREFS, equipment }
        const core = findMove('core')!
        expect(nextLevel(prefs, core, 1, 0)).toBe(1)
        expect(nextLevel(prefs, core, 1, 1)).toBe(2)
        expect(blockedBy(prefs, findMove('carry')!)).toMatch(/kettlebell/)
        expect(blockedBy(prefs, findMove('climber')!)).toBeNull()
    })
})

describe('nudges', () => {
    const at = (s: State, date: string, time: string) =>
        dueNudges(s, date, time)
    const day = (s: State, date: string) => {
        const sent: string[] = []
        for (let m = 0; m < 1440; m += 5) {
            for (const { kind } of at(s, date, toTime(m))) {
                if (!sent.some(x => x.endsWith(kind))) {
                    sent.push(`${toTime(m)} ${kind}`)
                }
            }
        }
        return sent
    }
    const reminders = (patch: Partial<Reminders>) => ({
        reminders: { ...DEFAULT_PREFS.reminders, ...patch },
    })
    const sunday = '2026-12-27'

    it('follows the morning on a training day', () => {
        expect(day(state(), MON)).toEqual([
            '06:00 wake',
            '06:45 start',
            '07:50 last',
            '08:45 missed',
            '21:15 bed',
        ])
    })

    it('goes quiet once the workout is logged, started or paused', () => {
        const logged = state({}, [strength([8])])
        expect(day(logged, MON)).toEqual(['21:15 bed'])
        const draft = { ...draftFor(state(), MON), startedAt: 1 }
        expect(day(state({ draft }), MON)).not.toContain('06:45 start')
        const paused = state(reminders({ pausedUntil: TUE }))
        expect(day(paused, MON)).toEqual([])
        expect(day(paused, TUE)).not.toEqual([])
    })

    it('leaves rest days alone, apart from the recap and bedtime', () => {
        expect(day(state(), sunday)).toEqual(['17:00 recap', '21:15 bed'])
    })

    it('does not chase yoga picked on a rest day', () => {
        const draft = { ...draftFor(state(), sunday), type: 'yoga' as const }
        expect(
            day(state({ draft: { ...draft, swapped: true } }), sunday)
        ).toEqual(['17:00 recap', '21:15 bed'])
    })

    it('spares anyone who has already hit the week goal', () => {
        const log = [0, 1, 2, 3].map(n => strength([8], addDays(MON, n)))
        expect(day(state({}, log), addDays(MON, 4))).not.toContain(
            '08:45 missed'
        )
    })

    it('counts misses since the last session or pause, skipping rest days', () => {
        const log = [strength([8], '2026-12-18')] // Friday
        const s = state({}, log)
        expect(missedBefore(s, '2026-12-19')).toBe(0)
        expect(missedBefore(s, MON)).toBe(1) // Saturday, not Sunday
        expect(missedBefore(s, addDays(MON, 2))).toBe(3)
        const paused = state(reminders({ pausedUntil: MON }), log)
        expect(missedBefore(paused, addDays(MON, 2))).toBe(1)
        expect(missedBefore(state(), MON)).toBe(0)
    })

    it('always sends finished sentences, whatever the tone and history', () => {
        for (const tone of ['kind', 'firm', 'ruthless'] as const)
            for (let gap = 1; gap < 30; gap++) {
                const log = [strength([12, 12], addDays(sunday, -gap))]
                const s = state(reminders({ tone }), log)
                for (let m = 0; m < 1440; m += 15)
                    for (const n of at(s, sunday, toTime(m)).concat(
                        at(s, addDays(sunday, 1), toTime(m))
                    )) {
                        expect(n.title.length).toBeLessThan(45)
                        expect(`${n.title} ${n.body}`).not.toMatch(
                            /undefined|NaN|\{|null/
                        )
                        expect(n.body).toMatch(/[.!?]$/)
                    }
            }
    })

    it('samples every message, even when today is done, off or paused', () => {
        const done = state(reminders({ pausedUntil: '2027-01-30' }), [
            strength([8]),
        ])
        for (const [s, date] of [
            [done, MON],
            [state(), sunday],
        ] as const) {
            expect(sampleNudges(s, date).map(n => n.kind)).toEqual([
                'wake',
                'start',
                'last',
                'missed',
                'bed',
                'recap',
            ])
        }
    })

    it('leaves the promised sleep before the earliest wake-up', () => {
        expect(bedtime(DEFAULT_PREFS.reminders)).toEqual({
            lightsOut: '22:00',
            windDown: '21:15',
        })
    })
})
