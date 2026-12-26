// Yoga classes on YouTube, by what they are good for.

export interface Video {
    title: string
    /** Who teaches it; left out when the title says. */
    by?: string
    minutes: number
    url: string
    note?: string
}

export interface YogaFocus {
    id: string
    name: string
    note: string
    /** The best fit first. */
    videos: Video[]
}

const video = (
    id: string,
    title: string,
    by: string,
    minutes: number,
    note?: string
): Video => ({
    title,
    by,
    minutes,
    url: `https://www.youtube.com/watch?v=${id}`,
    note,
})

const ADRIENE = 'Yoga With Adriene'

export const EASY_ON_KNEES: YogaFocus = {
    id: 'yoga-knee',
    name: 'Easy on the knees',
    note: 'The whole body, off your knees.',
    videos: [
        video(
            'VfSlEgg4ApE',
            'Yoga For Sensitive Knees',
            ADRIENE,
            31,
            'Made for people who do not want to be on all fours.'
        ),
    ],
}

export const YOGA: YogaFocus[] = [
    {
        id: 'yoga-recover',
        name: 'Recovery day',
        note: 'Gentle, for the day after hard work.',
        videos: [
            video('KrUnq66qn_k', 'Yoga Stretch For Recovery Days', ADRIENE, 12),
            video(
                'B4kNiCWTl7M',
                'Give Your Tired Body a Break With This Gentle Yoga Flow',
                'Breathe and Flow',
                22
            ),
            video(
                'WmpYhGn8o2k',
                '30 Min Yoga For Athletes to Improve Mobility & Aid Recovery',
                'Charlie Follows',
                31
            ),
        ],
    },
    {
        id: 'yoga-row',
        name: 'After rowing',
        note: 'Hips, hamstrings and back.',
        videos: [
            video(
                'hnTkqKwPCAk',
                'Stretching Exercises For Rowers',
                'Yoga with Kara',
                13,
                'Made for after a row.'
            ),
            video(
                '_r8RPkprhVM',
                '20 Min Yoga For Athletes to Improve Mobility & Aid Recovery',
                'Charlie Follows',
                21
            ),
            video(
                'KyHnpaQkFCI',
                '20 min Morning Yin Yoga: Hips & Hamstrings',
                'Yoga with Kassandra',
                24,
                'Yin: a few poses, held for a long time.'
            ),
        ],
    },
    {
        id: 'yoga-morning',
        name: 'Morning',
        note: 'Short, to loosen up.',
        videos: [
            video(
                'UEEsdXn8oG8',
                'Wake Up Yoga: 11-Minute Morning Practice',
                ADRIENE,
                12
            ),
            video(
                'sw-UQPz3ggI',
                'Morning Mobility: 12-Minute Practice',
                ADRIENE,
                12
            ),
        ],
    },
    {
        id: 'yoga-back',
        name: 'Back & shoulders',
        note: 'Undo a day at the desk.',
        videos: [
            video(
                'X3-gKPNyrTA',
                'Yoga For Neck, Shoulders, Upper Back',
                ADRIENE,
                11
            ),
            video(
                'lMTyp5npt78',
                'Upper Back Love: Yoga For Back Pain',
                ADRIENE,
                23
            ),
        ],
    },
    {
        id: 'yoga-unwind',
        name: 'Wind down',
        note: 'For the evening, before bed.',
        videos: [
            video(
                'BiWDsfZ3zbo',
                'Wind Down Yoga: 12-Minute Bedtime Yoga',
                ADRIENE,
                12
            ),
            video(
                'v7SN-d4qXx0',
                'Bedtime Yoga: 20 Minute Practice',
                ADRIENE,
                19
            ),
        ],
    },
    EASY_ON_KNEES,
]
