// Workout templates. A routine names moves for some slots; the others keep
// their main move.
import type { Slot } from './moves'

export interface Routine {
    id: string
    name: string
    note: string
    /** Candidates by slot; which one comes up varies by day. */
    picks: Partial<Record<Slot, string[]>>
    /** Slots left out, for a shorter workout. */
    skip?: Slot[]
}

export const FOUNDATION: Routine = {
    id: 'foundation',
    name: 'Foundation',
    note: 'Your main lifts. The same every time, so progress is easy to see.',
    picks: {},
}

/** Taken in turn on variety days. */
export const VARIETY: Routine[] = [
    {
        id: 'hips',
        name: 'Hips & glutes',
        note: 'Strong hips take load off the knee.',
        picks: {
            hinge: ['thrust'],
            leg: ['latwalk', 'sideraise', 'adductor'],
            core: ['birddog', 'deadbug'],
        },
    },
    {
        id: 'posture',
        name: 'Shoulders & upper back',
        note: 'Undo the desk: press overhead, pull wide, stand taller.',
        picks: {
            push: ['press', 'pike'],
            pull: ['pullapart', 'proney', 'pulldown', 'cuff'],
            core: ['climber', 'deadbug'],
        },
    },
    {
        id: 'control',
        name: 'Slow & controlled',
        note: 'Lighter work, slower reps. Tendons like time under tension.',
        picks: {
            squat: ['tempo', 'wallsit'],
            push: ['closepush'],
            leg: ['stepup', 'calf'],
            core: ['plank'],
        },
    },
    {
        id: 'pushpull',
        name: 'Push & pull',
        note: 'Extra attention for chest, back and arms.',
        picks: {
            push: ['bandpress', 'closepush'],
            pull: ['pulldown', 'proney'],
            leg: ['calf', 'sideraise'],
            core: ['climber', 'carry'],
        },
    },
    {
        id: 'armor',
        name: 'Knee support',
        note: 'Quads, hips and calves, all in a comfortable range.',
        picks: {
            squat: ['wallsit'],
            hinge: ['thrust', 'hinge_nk'],
            leg: ['calf', 'stepup', 'sideraise'],
            core: ['birddog', 'plank'],
        },
    },
    {
        id: 'small',
        name: 'Small muscles',
        note: 'Inner thighs, shins, rotator cuff and grip: what the big lifts miss.',
        picks: {
            pull: ['cuff'],
            leg: ['adductor', 'tibialis', 'copenhagen'],
            core: ['grip', 'carry'],
        },
    },
]

export const EXPRESS: Routine = {
    id: 'express',
    name: 'Express',
    note: 'Short on time? Four moves. It still counts.',
    picks: {},
    skip: ['leg', 'core'],
}

export const ROUTINES = [FOUNDATION, ...VARIETY, EXPRESS]
