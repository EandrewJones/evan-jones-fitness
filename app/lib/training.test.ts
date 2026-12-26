import { describe, expect, it } from 'vitest'
import { limbs, poseAt, type Form } from './figure'
import { FORMS } from './forms'
import { MOVES } from './moves'
import {
    DEFAULT_PREFS,
    draftFor,
    activeMoves,
    levelOf,
    minutesOf,
    nextLevel,
    parseBackup,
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

    it('defaults the logged minutes by type and day', () => {
        const draft = draftFor(state(), TUE)
        expect(minutesOf(draft)).toBe(30)
        expect(minutesOf({ ...draft, type: 'easy' })).toBe(40)
        expect(minutesOf(draftFor(state(), '2026-12-26'))).toBe(45)
        expect(minutesOf({ ...draft, minutes: 20 })).toBe(20)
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
        const ids = (kb: boolean) =>
            activeMoves(own(kb, true, false)).map(m => m.id)
        expect(ids(true)).toContain('hinge')
        expect(ids(true)).not.toContain('hinge_nk')
        expect(ids(false)).toContain('hinge_nk')
        expect(ids(false)).not.toContain('hinge')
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
