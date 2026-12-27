// The exercise library.
import type { FormId } from './forms'

export const EQUIPMENT = {
    kb: 'Kettlebell',
    bands: 'Resistance bands',
    bar: 'Pull-up bar',
}
export type Equipment = keyof typeof EQUIPMENT

export const MUSCLES = [
    'Quads',
    'Glutes',
    'Hamstrings',
    'Calves',
    'Chest',
    'Shoulders',
    'Back',
    'Arms',
    'Core',
    'Inner thighs',
    'Shins',
    'Rotator cuff',
    'Grip',
] as const
export type Muscle = (typeof MUSCLES)[number]

/** The places in a workout; paired slots alternate. */
export const SLOTS = [
    { id: 'squat', pair: 1 },
    { id: 'push', pair: 1 },
    { id: 'hinge', pair: 2 },
    { id: 'pull', pair: 2 },
    { id: 'leg', pair: 3 },
    { id: 'core', pair: 3 },
] as const
export type Slot = (typeof SLOTS)[number]['id']

export interface Level {
    name: string
    form: FormId
    /** Everything the level can't be done without. */
    needs: Equipment[]
    min: number
    max: number
    unit: 'reps' | 'sec'
    /** How much − and + change a set by. */
    step: number
}

export interface Move {
    id: string
    slot: Slot
    label: string
    /** The first muscle does most of the work. */
    muscles: Muscle[]
    /** Bends or presses on the knee under load: left out in flare mode. */
    loadsKnee?: boolean
    /** Offered only once another move is at this level. */
    after?: { move: string; level: number }
    levels: Level[]
}

type Options = Partial<Pick<Level, 'min' | 'max' | 'needs'>>

const reps = (name: string, form: FormId, options: Options = {}): Level => ({
    name,
    form,
    min: 8,
    max: 12,
    unit: 'reps',
    step: 1,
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

// The first doable move of each slot is its main one, done on foundation days;
// the rest come from routines and swaps. Each keeps its own progress. Sessions
// store a move's id and level index: append levels, don't reorder them.
export const MOVES: Move[] = [
    {
        id: 'squat',
        slot: 'squat',
        label: 'Squat',
        muscles: ['Quads', 'Glutes'],
        loadsKnee: true,
        levels: [
            reps('Box squat, high box, bodyweight', 'boxsq'),
            reps('Box squat, high box, holding kettlebell', 'gobbox', KB),
            reps('Box squat, lower box, holding kettlebell', 'gobbox', KB),
            reps('Goblet squat, full depth', 'goblet', KB),
        ],
    },
    {
        id: 'tempo',
        slot: 'squat',
        label: 'Tempo squat',
        muscles: ['Quads', 'Glutes'],
        loadsKnee: true,
        levels: [
            reps('Slow box squat, 4 seconds down', 'boxsq', {
                min: 6,
                max: 10,
            }),
            reps('Slow box squat with kettlebell, 4 seconds down', 'gobbox', {
                ...KB,
                min: 6,
                max: 10,
            }),
        ],
    },
    {
        id: 'wallsit',
        slot: 'squat',
        label: 'Wall sit',
        muscles: ['Quads'],
        loadsKnee: true,
        levels: [
            hold('Wall sit, high', 'wallsit', 20, 45),
            hold('Wall sit, thighs near parallel', 'wallsit', 20, 45),
        ],
    },
    {
        id: 'push',
        slot: 'push',
        label: 'Push',
        muscles: ['Chest', 'Arms', 'Shoulders'],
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
        id: 'closepush',
        slot: 'push',
        label: 'Close-grip push-up',
        muscles: ['Arms', 'Chest'],
        levels: [
            reps('Close-grip incline push-up', 'pushinc', { min: 6 }),
            reps('Close-grip push-up (floor)', 'push', { min: 6 }),
        ],
    },
    {
        id: 'pike',
        slot: 'push',
        label: 'Pike push-up',
        muscles: ['Shoulders', 'Arms'],
        after: { move: 'push', level: 1 },
        levels: [reps('Pike push-up', 'pike', { min: 5, max: 10 })],
    },
    {
        id: 'bandpress',
        slot: 'push',
        label: 'Chest press',
        muscles: ['Chest', 'Shoulders', 'Arms'],
        levels: [
            reps('Standing band chest press', 'bandpress', {
                ...BANDS,
                min: 10,
                max: 15,
            }),
        ],
    },
    {
        id: 'press',
        slot: 'push',
        label: 'Overhead press',
        muscles: ['Shoulders', 'Arms'],
        levels: [
            reps('Seated band overhead press', 'seatpressband', BANDS),
            reps('Seated kettlebell press (per side)', 'seatpresskb', {
                ...KB,
                min: 5,
                max: 8,
            }),
        ],
    },
    {
        id: 'hinge',
        slot: 'hinge',
        label: 'Hinge',
        muscles: ['Hamstrings', 'Glutes', 'Back'],
        levels: [
            reps('Kettlebell deadlift', 'kbdl', KB),
            reps('Kettlebell swing', 'swing', { ...KB, min: 10, max: 15 }),
        ],
    },
    {
        id: 'hinge_nk',
        slot: 'hinge',
        label: 'Hinge (no kettlebell)',
        muscles: ['Hamstrings', 'Glutes', 'Back'],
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
        id: 'thrust',
        slot: 'hinge',
        label: 'Hip thrust',
        muscles: ['Glutes', 'Hamstrings'],
        levels: [
            reps('Hip thrust, shoulders on bench', 'thrust', {
                min: 10,
                max: 15,
            }),
            reps('Hip thrust with kettlebell', 'thrustkb', KB),
        ],
    },
    {
        id: 'pull',
        slot: 'pull',
        label: 'Pull',
        muscles: ['Back', 'Arms'],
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
        id: 'pulldown',
        slot: 'pull',
        label: 'Pulldown',
        muscles: ['Back', 'Arms'],
        levels: [
            reps('Band pulldown', 'pulldown', { ...BANDS, min: 10, max: 15 }),
        ],
    },
    {
        id: 'pullapart',
        slot: 'pull',
        label: 'Pull-apart',
        muscles: ['Shoulders', 'Back'],
        levels: [
            reps('Band pull-apart', 'pullapart', {
                ...BANDS,
                min: 12,
                max: 20,
            }),
        ],
    },
    {
        id: 'proney',
        slot: 'pull',
        label: 'Y raise',
        muscles: ['Back', 'Shoulders'],
        levels: [reps('Face-down Y raise', 'proney')],
    },
    {
        id: 'cuff',
        slot: 'pull',
        label: 'Outward rotation',
        muscles: ['Rotator cuff', 'Shoulders'],
        levels: [
            reps(
                'Side-lying arm rotation, empty hand or water bottle (per side)',
                'cuffside',
                { min: 12, max: 20 }
            ),
            reps('Band outward rotation (per side)', 'cuffband', {
                ...BANDS,
                min: 12,
                max: 20,
            }),
        ],
    },
    {
        id: 'leg',
        slot: 'leg',
        label: 'Single leg',
        muscles: ['Glutes', 'Quads', 'Hamstrings'],
        levels: [
            reps('Single-leg glute bridge (per side)', 'slbridge'),
            reps('Shallow reverse lunge (per side)', 'lungesh'),
            reps('Reverse lunge (per side)', 'lunge'),
            reps('Reverse lunge holding kettlebell (per side)', 'lungekb', KB),
        ],
    },
    {
        id: 'latwalk',
        slot: 'leg',
        label: 'Lateral walk',
        muscles: ['Glutes'],
        levels: [
            reps('Banded lateral walk (per side)', 'latstep', {
                ...BANDS,
                min: 10,
                max: 15,
            }),
        ],
    },
    {
        id: 'sideraise',
        slot: 'leg',
        label: 'Side leg raise',
        muscles: ['Glutes'],
        levels: [
            reps('Side-lying leg raise (per side)', 'sideraise', {
                min: 10,
                max: 15,
            }),
        ],
    },
    {
        id: 'calf',
        slot: 'leg',
        label: 'Calf raise',
        muscles: ['Calves'],
        levels: [
            reps('Calf raise, both legs', 'calf', { min: 12, max: 20 }),
            reps('Single-leg calf raise (per side)', 'calf', { max: 15 }),
        ],
    },
    {
        id: 'stepup',
        slot: 'leg',
        label: 'Step-up',
        muscles: ['Quads', 'Glutes'],
        loadsKnee: true,
        after: { move: 'leg', level: 1 },
        levels: [reps('Low step-up (per side)', 'stepup')],
    },
    {
        id: 'adductor',
        slot: 'leg',
        label: 'Inner-thigh raise',
        muscles: ['Inner thighs'],
        levels: [
            reps('Side-lying inner-thigh raise (per side)', 'innerraise', {
                min: 10,
                max: 20,
            }),
        ],
    },
    {
        id: 'copenhagen',
        slot: 'leg',
        label: 'Copenhagen plank',
        muscles: ['Inner thighs', 'Core'],
        loadsKnee: true,
        after: { move: 'core', level: 1 },
        levels: [
            hold(
                'Copenhagen plank, knee on bench (per side)',
                'copenhagen',
                10,
                30
            ),
        ],
    },
    {
        id: 'tibialis',
        slot: 'leg',
        label: 'Shin raise',
        muscles: ['Shins'],
        levels: [
            reps('Shin raise, back against a wall', 'tibraise', {
                min: 12,
                max: 25,
            }),
        ],
    },
    {
        id: 'core',
        slot: 'core',
        label: 'Side plank',
        muscles: ['Core', 'Shoulders', 'Glutes'],
        levels: [
            hold('Side plank (per side)', 'sideplank', 20, 40),
            hold('Side plank, arm raised (per side)', 'sideplankarm', 20, 40),
            hold(
                'Star side plank, arm and leg raised (per side)',
                'sideplankstar',
                10,
                30
            ),
        ],
    },
    {
        id: 'climber',
        slot: 'core',
        label: 'Mountain climber',
        muscles: ['Core', 'Shoulders'],
        // The knee isn't loaded, but it bends deep and often.
        loadsKnee: true,
        levels: [
            reps(
                'Slow mountain climber, hands on bench (per side)',
                'climberinc'
            ),
            reps('Slow mountain climber (per side)', 'climber'),
            hold('Fast mountain climber', 'climber', 20, 40),
        ],
    },
    {
        id: 'carry',
        slot: 'core',
        label: 'Suitcase carry',
        muscles: ['Core', 'Grip'],
        levels: [hold('Suitcase carry (per side)', 'carry', 30, 60, ['kb'])],
    },
    {
        id: 'grip',
        slot: 'core',
        label: 'Grip',
        muscles: ['Grip', 'Arms'],
        levels: [
            hold('Towel squeeze (per side)', 'towel', 15, 30),
            hold('Kettlebell hold (per side)', 'kbhold', 20, 45, ['kb']),
            hold('Dead hang', 'hang', 15, 45, ['bar']),
        ],
    },
    {
        id: 'plank',
        slot: 'core',
        label: 'Plank',
        muscles: ['Core', 'Shoulders'],
        levels: [hold('Forearm plank', 'plank', 20, 60)],
    },
    {
        id: 'deadbug',
        slot: 'core',
        label: 'Dead bug',
        muscles: ['Core'],
        levels: [reps('Dead bug (per side)', 'deadbug', { min: 6, max: 10 })],
    },
    {
        id: 'birddog',
        slot: 'core',
        label: 'Bird dog',
        muscles: ['Core', 'Glutes', 'Back'],
        loadsKnee: true,
        levels: [reps('Bird dog (per side)', 'birddog', { min: 6, max: 10 })],
    },
]

export const findMove = (id: string) => MOVES.find(m => m.id === id)
export const isWeighted = (level: Level) => level.needs.includes('kb')
export const isPerSide = (level: Level) => level.name.includes('(per side)')
/** The name without its notes, for tight spaces and speech. */
export const shortName = (level: Level) =>
    level.name.replace(/ \(.*\)$/, '').replace(/, .*$/, '')
