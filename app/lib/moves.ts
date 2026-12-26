import type { FormId } from './forms'

export const EQUIPMENT = {
    kb: 'Kettlebell',
    bands: 'Resistance bands',
    bar: 'Pull-up bar',
}
export type Equipment = keyof typeof EQUIPMENT

export interface Level {
    name: string
    form: FormId
    /** Everything the level can't be done without. */
    needs: Equipment[]
    min: number
    max: number
    unit: 'reps' | 'sec'
    /** How much − and + change a set by. */
    step?: number
}

export interface Move {
    id: string
    pair: 1 | 2 | 3
    label: string
    /** Shown only with a kettlebell (true) or only without one (false). */
    kettlebell?: boolean
    levels: Level[]
}

type Options = Partial<Pick<Level, 'min' | 'max' | 'needs'>>

const reps = (name: string, form: FormId, options: Options = {}): Level => ({
    name,
    form,
    min: 8,
    max: 12,
    unit: 'reps',
    needs: [],
    ...options,
})
const hold = (
    name: string,
    form: FormId,
    min: number,
    max: number,
    needs: Equipment[] = []
): Level => ({ name, form, min, max, unit: 'sec', step: 5, needs })

const KB: Options = { needs: ['kb'] }
const BANDS: Options = { needs: ['bands'] }

// Sessions store a move's id and level index: append levels, don't reorder.
export const MOVES: Move[] = [
    {
        id: 'squat',
        pair: 1,
        label: 'Squat',
        levels: [
            reps('Box squat, high box, bodyweight', 'boxsq'),
            reps('Box squat, high box, holding kettlebell', 'gobbox', KB),
            reps('Box squat, lower box, holding kettlebell', 'gobbox', KB),
            reps('Goblet squat, full depth', 'goblet', KB),
        ],
    },
    {
        id: 'push',
        pair: 1,
        label: 'Push',
        levels: [
            reps('Incline push-up (hands on bench or step)', 'pushinc'),
            reps('Push-up (floor)', 'push'),
            reps('Feet-elevated push-up', 'pushfeet'),
            reps(
                'Band-resisted push-up (band across upper back)',
                'push',
                BANDS
            ),
        ],
    },
    {
        id: 'hinge',
        pair: 2,
        label: 'Hinge',
        kettlebell: true,
        levels: [
            reps('Kettlebell deadlift', 'kbdl', KB),
            reps('Kettlebell swing', 'swing', { ...KB, min: 10, max: 15 }),
        ],
    },
    {
        id: 'hinge_nk',
        pair: 2,
        label: 'Hinge (no kettlebell)',
        kettlebell: false,
        levels: [
            reps('Band deadlift (stand on the band)', 'banddl', {
                ...BANDS,
                min: 10,
                max: 15,
            }),
            reps(
                'Single-leg Romanian deadlift, bodyweight (per side)',
                'slrdl'
            ),
        ],
    },
    {
        id: 'pull',
        pair: 2,
        label: 'Pull',
        levels: [
            reps('Band row', 'bandrow', BANDS),
            reps('One-arm kettlebell row (per side)', 'kbrow', KB),
            reps('Band-assisted pull-up', 'pullup', {
                min: 5,
                max: 10,
                needs: ['bar', 'bands'],
            }),
            reps('Pull-up', 'pullup', { min: 3, max: 8, needs: ['bar'] }),
        ],
    },
    {
        id: 'leg',
        pair: 3,
        label: 'Single leg',
        levels: [
            reps('Single-leg glute bridge (per side)', 'slbridge'),
            reps('Shallow reverse lunge (per side)', 'lungesh'),
            reps('Reverse lunge (per side)', 'lunge'),
            reps('Reverse lunge holding kettlebell (per side)', 'lungekb', KB),
        ],
    },
    {
        id: 'core',
        pair: 3,
        label: 'Core',
        levels: [
            hold('Side plank (per side)', 'sideplank', 20, 40),
            hold('Suitcase carry (per side)', 'carry', 30, 60, ['kb']),
        ],
    },
]

export const isWeighted = (level: Level) => level.needs.includes('kb')
