// How each exercise looks and its coaching cues. Generated from the mock; edit
// freely. Figures live in a 200×160 box with the floor at y=148; see figure.ts
// for how a pose becomes limbs.
import type { Form } from './figure'

export const FORMS = {
    boxsq: {
        scenery: [['r', 44, 108, 40, 38]],
        frames: [
            { hip: [96, 78], torso: -90, ankle: [104, 146], hand: [138, 40] },
            { hip: [72, 104], torso: -62, ankle: [104, 146], hand: [136, 70] },
        ],
        cues: [
            'Reach your hips back first, as if closing a car door with them.',
            'Shins stay close to vertical; knees track over the middle toes, never caving in.',
            'Touch the box lightly, do not drop onto it, and stand by pushing the floor away.',
        ],
    },
    gobbox: {
        scenery: [['r', 44, 108, 40, 38]],
        props: ['kb'],
        frames: [
            { hip: [96, 78], torso: -90, ankle: [104, 146], hand: [110, 50] },
            { hip: [72, 104], torso: -62, ankle: [104, 146], hand: [104, 80] },
        ],
        cues: [
            'Hold the bell tight against your chest, elbows pointing down.',
            'Hips back first; shins close to vertical; knees over the middle toes.',
            'Chest stays proud. If your back rounds, the box is too low.',
        ],
    },
    goblet: {
        props: ['kb'],
        frames: [
            { hip: [98, 78], torso: -90, ankle: [104, 146], hand: [112, 50] },
            { hip: [84, 122], torso: -65, ankle: [104, 146], hand: [112, 100] },
        ],
        cues: [
            'Bell against the chest, elbows inside the knees at the bottom.',
            'Whole foot stays planted; knees track over the toes without caving in.',
            'Go only as deep as stays pain-free and keeps your lower back flat.',
        ],
    },
    pushinc: {
        scenery: [['r', 128, 112, 44, 34]],
        frames: [
            {
                hip: [103.8, 97.9],
                torso: -40.4,
                ankle: [52, 142],
                hand: [140, 112],
            },
            {
                hip: [114.1, 114.3],
                torso: -24,
                ankle: [52, 142],
                hand: [140, 112],
            },
        ],
        foot: [2, 5],
        cues: [
            'Head, hips and heels in one straight line; squeeze glutes and abs.',
            'Elbows about 45 degrees from the ribs, not flared straight out.',
            'Chest to the edge, then press all the way out.',
        ],
    },
    push: {
        frames: [
            {
                hip: [99.7, 117.2],
                torso: -20.5,
                ankle: [36, 141],
                hand: [140, 146],
            },
            {
                hip: [103.8, 135.5],
                torso: -4.6,
                ankle: [36, 141],
                hand: [140, 146],
            },
        ],
        foot: [2, 5],
        cues: [
            'Head, hips and heels in one straight line; do not let the hips sag or pike.',
            'Elbows about 45 degrees from the ribs.',
            'Chest to within a fist of the floor, then lock out fully.',
        ],
    },
    pushfeet: {
        scenery: [['r', 10, 112, 40, 34]],
        frames: [
            {
                hip: [97.9, 103.7],
                torso: -3.6,
                ankle: [30, 108],
                hand: [142, 146],
            },
            {
                hip: [96.4, 122.6],
                torso: 12.4,
                ankle: [30, 108],
                hand: [142, 146],
            },
        ],
        foot: [2, 5],
        cues: [
            'Feet on a bench or step; brace harder, because the hips want to sag here.',
            'Elbows about 45 degrees from the ribs.',
            'Lower under control; stop before your lower back arches.',
        ],
    },
    kbdl: {
        props: ['kb'],
        frames: [
            { hip: [84, 96], torso: -22, ankle: [104, 146], hand: [112, 124] },
            { hip: [102, 78], torso: -90, ankle: [104, 146], hand: [106, 79] },
        ],
        cues: [
            'Push the hips straight back; knees bend only a little. This is not a squat.',
            'Back stays flat from tailbone to head; bell stays close to the legs.',
            'Stand by driving the hips forward and squeezing the glutes. Do not lean back.',
        ],
    },
    swing: {
        props: ['kbarm'],
        frames: [
            { hip: [82, 94], torso: -25, ankle: [104, 146], hand: [96, 114] },
            { hip: [94, 84], torso: -60, ankle: [104, 146], hand: [138, 78] },
            { hip: [102, 78], torso: -90, ankle: [104, 146], hand: [148, 36] },
        ],
        cues: [
            'It is a hip hinge: hike the bell back high between the thighs.',
            'Snap the hips forward; the arms are ropes and do not lift the bell.',
            'Bell floats to chest height. Stand tall at the top; do not lean back.',
        ],
    },
    banddl: {
        props: ['bandfoot'],
        frames: [
            { hip: [84, 96], torso: -22, ankle: [104, 146], hand: [114, 120] },
            { hip: [102, 78], torso: -90, ankle: [104, 146], hand: [106, 79] },
        ],
        cues: [
            'Stand on the middle of the band; grip it low enough that it is taut at the bottom.',
            'Hips straight back, flat back, knees only slightly bent.',
            'Stand by driving the hips forward; finish tall with glutes squeezed.',
        ],
    },
    slrdl: {
        frames: [
            {
                hip: [100, 78],
                torso: -90,
                ankle: [100, 146],
                farAnkle: [98, 146],
                hand: [102, 79],
                farFoot: [12, 0],
            },
            {
                hip: [94, 80],
                torso: -15,
                ankle: [100, 146],
                farAnkle: [27, 92],
                hand: [138, 114],
                farFoot: [0, 10],
            },
        ],
        cues: [
            'Standing knee stays soft. Torso and back leg move together like a seesaw.',
            'Hips stay square to the floor; do not let the lifted hip open up.',
            'Go only as far as your back stays flat. Touch a wall for balance if needed.',
        ],
    },
    bandrow: {
        scenery: [['l', 192, 30, 192, 74]],
        props: [['band', 192, 52]],
        frames: [
            { hip: [92, 78], torso: -90, ankle: [96, 146], hand: [136, 50] },
            { hip: [92, 78], torso: -90, ankle: [96, 146], hand: [106, 60] },
        ],
        cues: [
            'Anchor the band at chest height (door anchor or a post). Stand tall, ribs down.',
            'Pull elbows back past the ribs and squeeze the shoulder blades together.',
            'Shoulders stay away from the ears. Return slowly; do not let the band snap you forward.',
        ],
    },
    kbrow: {
        scenery: [['r', 136, 112, 44, 34]],
        props: ['kb'],
        frames: [
            {
                hip: [70, 84],
                torso: 0,
                ankle: [84, 146],
                hand: [115, 129],
                farHand: [146, 112],
            },
            {
                hip: [70, 84],
                torso: 0,
                ankle: [84, 146],
                hand: [100, 100],
                farHand: [146, 112],
            },
        ],
        cues: [
            'One hand on a bench, back flat and roughly parallel to the floor.',
            'Pull the bell toward your hip, elbow brushing the ribs.',
            'Do not twist the torso to lift it. Lower all the way until the arm is straight.',
        ],
    },
    pullup: {
        noGround: true,
        scenery: [['l', 56, 8, 144, 8]],
        farKneeBend: 1,
        farElbowBend: -1,
        foot: [0, 0],
        frames: [
            {
                hip: [100, 96],
                torso: -90,
                ankle: [104, 158],
                farAnkle: [96, 158],
                hand: [118, 8],
                farHand: [82, 8],
            },
            {
                hip: [100, 66],
                torso: -90,
                ankle: [104, 128],
                farAnkle: [96, 128],
                hand: [118, 8],
                farHand: [82, 8],
            },
        ],
        cues: [
            'Front view. Start from a full hang, then pull the shoulders down away from the ears first.',
            'Drive the elbows down toward your ribs; chin clears the bar without craning the neck.',
            'No kicking or swinging. Lower for about 3 seconds. For the assisted version, loop a band over the bar and under a knee or foot.',
        ],
    },
    bridge: {
        elbowBend: -1,
        foot: [11, 4],
        frames: [
            { hip: [94, 139], torso: 180, ankle: [127, 141], hand: [95, 142] },
            {
                hip: [92, 120],
                torso: 154.6,
                ankle: [127, 141],
                hand: [95, 142],
            },
        ],
        cues: [
            'Feet flat, heels about a hand from your glutes.',
            'Drive through the heels and squeeze the glutes to lift.',
            'Stop when shoulders, hips and knees line up; do not arch the lower back.',
        ],
    },
    slbridge: {
        elbowBend: -1,
        foot: [11, 4],
        frames: [
            {
                hip: [94, 139],
                torso: 180,
                ankle: [127, 141],
                farAnkle: [153, 105],
                hand: [95, 142],
                farFoot: [3, -11],
            },
            {
                hip: [92, 120],
                torso: 154.6,
                ankle: [127, 141],
                farAnkle: [154, 91],
                hand: [95, 142],
                farFoot: [3, -11],
            },
        ],
        cues: [
            'One foot planted, other leg straight and in line with the working thigh.',
            'Push through the planted heel; keep both hip bones level, no tilting.',
            'Pause one second at the top. If the hamstring cramps, bring the heel closer.',
        ],
    },
    lungesh: {
        frames: [
            {
                hip: [100, 78],
                torso: -90,
                ankle: [104, 146],
                farAnkle: [100, 146],
                hand: [102, 79],
                farFoot: [12, 0],
            },
            {
                hip: [84, 94],
                torso: -86,
                ankle: [104, 146],
                farAnkle: [50, 138],
                hand: [88, 96],
                farFoot: [-2, 9],
            },
        ],
        cues: [
            'Step straight back, feet hip-width apart as if on train tracks.',
            'Lower only part-way. Front shin stays vertical, knee over the middle toes.',
            'Push through the front heel to stand. Stay in the pain-free range.',
        ],
    },
    lunge: {
        frames: [
            {
                hip: [100, 78],
                torso: -90,
                ankle: [104, 146],
                farAnkle: [100, 146],
                hand: [102, 79],
                farFoot: [12, 0],
            },
            {
                hip: [74, 104],
                torso: -84,
                ankle: [104, 146],
                farAnkle: [32, 136],
                hand: [80, 105],
                farFoot: [-2, 10],
            },
        ],
        cues: [
            'Step straight back, feet hip-width apart as if on train tracks.',
            'Front shin stays vertical; back knee lowers to just above the floor.',
            'Torso tall, weight in the front heel; push through it to stand.',
        ],
    },
    lungekb: {
        props: ['kb'],
        frames: [
            {
                hip: [100, 78],
                torso: -90,
                ankle: [104, 146],
                farAnkle: [100, 146],
                hand: [112, 50],
                farFoot: [12, 0],
            },
            {
                hip: [74, 104],
                torso: -84,
                ankle: [104, 146],
                farAnkle: [32, 136],
                hand: [90, 76],
                farFoot: [-2, 10],
            },
        ],
        cues: [
            'Bell held against the chest, elbows down.',
            'Front shin vertical; back knee lowers to just above the floor.',
            'Do not let the bell pull your chest forward. Push through the front heel.',
        ],
    },
    sideplank: {
        foot: [0, 4],
        frames: [
            {
                hip: [104, 140],
                torso: -24,
                ankle: [36, 142],
                elbow: [146, 144],
                hand: [169, 144],
                farHand: [110, 134],
            },
            {
                hip: [102.8, 129],
                torso: -11,
                ankle: [36, 142],
                elbow: [146, 144],
                hand: [169, 144],
                farHand: [108, 122],
            },
        ],
        cues: [
            'Elbow directly under the shoulder, feet stacked.',
            'Lift the hips until ankles, hips and shoulders make one straight line. Hold there.',
            'Do not let the hips sag or roll forward. Push the floor away so the shoulder does not sink.',
        ],
    },
    carry: {
        props: ['kb'],
        frames: [
            {
                hip: [100, 78],
                torso: -90,
                ankle: [116, 146],
                farAnkle: [86, 144],
                hand: [103, 80],
                farHand: [98, 80],
            },
            {
                hip: [100, 78],
                torso: -90,
                ankle: [86, 144],
                farAnkle: [116, 146],
                hand: [103, 80],
                farHand: [98, 80],
            },
        ],
        cues: [
            'Bell in one hand; walk tall as if a string pulls the top of your head up.',
            'Do not lean toward or away from the bell; shoulders stay level.',
            'Slow, even steps. Switch hands at half-time.',
        ],
    },
    clam: {
        elbowBend: -1,
        foot: [8, -4],
        farFoot: [8, -4],
        frames: [
            {
                hip: [100, 134],
                torso: 180,
                farKnee: [128, 143],
                farAnkle: [152, 138],
                knee: [128, 138],
                ankle: [152, 134],
                hand: [84, 145],
            },
            {
                hip: [100, 134],
                torso: 180,
                farKnee: [128, 143],
                farAnkle: [152, 138],
                knee: [122, 110],
                ankle: [152, 133],
                hand: [84, 145],
            },
        ],
        cues: [
            'Lie on your side, hips stacked, knees bent, band just above the knees.',
            'Keep the feet together and lift only the top knee.',
            'Do not let the top hip roll backward. It is a small movement; feel it in the side of the hip.',
        ],
    },
    latstep: {
        farKneeBend: 1,
        elbowBend: -1,
        foot: [8, 0],
        farFoot: [-8, 0],
        props: ['bandfeet'],
        frames: [
            {
                hip: [100, 82],
                torso: -90,
                ankle: [108, 146],
                farAnkle: [92, 146],
                hand: [112, 80],
                farHand: [88, 80],
            },
            {
                hip: [110, 84],
                torso: -90,
                ankle: [128, 146],
                farAnkle: [92, 146],
                hand: [122, 82],
                farHand: [98, 82],
            },
        ],
        cues: [
            'Front view. Band around the ankles or just above the knees, slight knee bend.',
            'Step sideways and follow with the other foot; keep tension on the band the whole time.',
            'Toes point forward, knees do not cave in, and the torso does not rock side to side.',
        ],
    },
    row: {
        scenery: [
            ['l', 56, 136, 176, 136],
            ['c', 184, 106, 15],
            ['l', 146, 142, 160, 124],
        ],
        props: ['seat', ['chain', 184, 94]],
        foot: [7, -12],
        frames: [
            {
                hip: [112, 118],
                torso: -65,
                ankle: [150, 132],
                hand: [172, 84],
                elbow: [151, 81],
            },
            {
                hip: [86, 118],
                torso: -68,
                ankle: [150, 132],
                hand: [146, 84],
                elbow: [124, 80.5],
            },
            {
                hip: [86, 118],
                torso: -105,
                ankle: [150, 132],
                hand: [118, 84],
                elbow: [96, 80],
            },
            {
                hip: [86, 118],
                torso: -105,
                ankle: [150, 132],
                hand: [96, 92],
                elbow: [62, 94],
            },
        ],
        cues: [
            'Drive in order: legs push first, then the hips open and the body swings back, and only then do the arms pull. Recover in reverse: arms, body, legs.',
            'Catch with a three-quarter slide: do not let the knees fold all the way. Back flat, arms straight.',
            'Finish with a slight lean back and the handle to the lower ribs. Glide forward about twice as slowly as you drive.',
        ],
    },
} satisfies Record<string, Form>

export type FormId = keyof typeof FORMS
