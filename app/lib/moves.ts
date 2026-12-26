export interface Level {
    name: string
    min: number
    max: number
    unit: 'reps' | 'sec'
    /** How much − and + change a set by. */
    step?: number
    /** Uses a kettlebell, so the card asks for its weight. */
    weighted?: boolean
}

export interface Move {
    id: string
    pair: 1 | 2 | 3
    label: string
    cue: string
    levels: Level[]
}

const reps = (name: string, min = 8, max = 12): Level => ({
    name,
    min,
    max,
    unit: 'reps',
})
const bell = (level: Level): Level => ({ ...level, weighted: true })

// Sessions store a move's id and level index: append levels, don't reorder.
export const MOVES: Move[] = [
    {
        id: 'squat',
        pair: 1,
        label: 'Squat',
        cue: 'Sit back, shins near vertical. Pain-free depth only.',
        levels: [
            reps('Box squat, high box, bodyweight'),
            bell(reps('Box squat, high box, holding kettlebell')),
            bell(reps('Box squat, lower box, holding kettlebell')),
            bell(reps('Goblet squat, full depth')),
        ],
    },
    {
        id: 'push',
        pair: 1,
        label: 'Push',
        cue: 'Body in one line, elbows about 45 degrees from the ribs.',
        levels: [
            reps('Incline push-up (hands on bench or step)'),
            reps('Push-up (floor)'),
            reps('Feet-elevated push-up'),
            reps('Band-resisted push-up (band across upper back)'),
        ],
    },
    {
        id: 'hinge',
        pair: 2,
        label: 'Hinge',
        cue: 'Hips back, flat back, push the floor away.',
        levels: [
            bell(reps('Kettlebell deadlift')),
            bell(reps('Kettlebell swing', 10, 15)),
        ],
    },
    {
        id: 'pull',
        pair: 2,
        label: 'Pull',
        cue: 'Pull elbows to the ribs, pause, lower slowly.',
        levels: [
            reps('Band row'),
            bell(reps('One-arm kettlebell row (per side)')),
            reps('Band-assisted pull-up', 5, 10),
            reps('Pull-up', 3, 8),
        ],
    },
    {
        id: 'leg',
        pair: 3,
        label: 'Single leg',
        cue: 'Slow and controlled. Knee tracks over the toes.',
        levels: [
            reps('Single-leg glute bridge (per side)'),
            reps('Shallow reverse lunge (per side)'),
            reps('Reverse lunge (per side)'),
            bell(reps('Reverse lunge holding kettlebell (per side)')),
        ],
    },
    {
        id: 'core',
        pair: 3,
        label: 'Core',
        cue: 'Hips stacked and high; do not let them sag.',
        levels: [
            {
                name: 'Side plank (per side)',
                min: 20,
                max: 40,
                unit: 'sec',
                step: 5,
            },
            {
                name: 'Suitcase carry (per side)',
                min: 30,
                max: 60,
                unit: 'sec',
                step: 5,
                weighted: true,
            },
        ],
    },
]
