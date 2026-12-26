import { describe, expect, it } from 'vitest'
import { advance, type Timer } from './clock'
import { MOVES } from './moves'
import {
    DEFAULT_PREFS,
    draftFor,
    minutesOf,
    parseBackup,
    phasesFor,
    readyToProgress,
    rowsFor,
    scheduledType,
    sessionFrom,
    weekCount,
    type Session,
    type State,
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
        expect(sessionFrom(s, draft, 'x')).toBeNull()
        rows[0].done = true
        draft.sets.squat = { level: 0, rows }
        expect(sessionFrom(s, draft, 'x')?.items).toEqual([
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

    it('defaults the logged minutes to the timer length', () => {
        const draft = draftFor(state(), TUE)
        expect(minutesOf(DEFAULT_PREFS, draft)).toBe(40)
        expect(minutesOf(DEFAULT_PREFS, { ...draft, type: 'sprints' })).toBe(25)
    })
})

it('catches a timer up after the phone slept', () => {
    const timer: Timer = {
        kind: 'intervals',
        status: 'running',
        phases: phasesFor('intervals', 4),
        index: 0,
        at: 600_000,
        held: 0,
        targetMs: 0,
        beeped: false,
    }
    expect(advance(timer, 850_000)).toMatchObject({ index: 2, at: 1_020_000 })
    expect(advance(timer, 9e9).status).toBe('done')
})

it("imports the mock's export with stable ids", () => {
    const { id: _, ...entry } = strength([8])
    const text = JSON.stringify({
        sets: 3,
        levels: { push: 1 },
        log: [entry, entry],
    })
    const backup = parseBackup(text)
    expect(backup.prefs).toMatchObject({ sets: 3, levels: { push: 1 } })
    expect(backup.log.map(s => s.id)).toEqual([
        `${MON}-strength-1`,
        `${MON}-strength-2`,
    ])
    expect(() => parseBackup('{}')).toThrow()
})
