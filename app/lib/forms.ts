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

    wallsit: {
        scenery: [['l', 62, 30, 62, 148]],
        frames: [
            { hip: [74, 88], torso: -90, ankle: [104, 146], hand: [94, 86] },
            { hip: [74, 106], torso: -90, ankle: [104, 146], hand: [98, 104] },
        ],
        cues: [
            'Back flat on the wall, feet far enough out that shins stay vertical.',
            'Slide down only as far as stays pain-free, then hold still and breathe.',
            'Push through the whole foot; knees over the middle toes.',
        ],
    },
    pike: {
        foot: [6, 3],
        elbowBend: -1,
        frames: [
            { hip: [90, 85], torso: 15, ankle: [52, 143], hand: [150, 145] },
            { hip: [90, 85], torso: 40, ankle: [52, 143], hand: [150, 145] },
        ],
        cues: [
            'Hips high, body in an upside-down V, weight over the hands.',
            'Lower the top of the head toward the floor just in front of the hands.',
            'Press the floor away and finish with the ears between the arms.',
        ],
    },
    bandpress: {
        scenery: [['l', 8, 26, 8, 74]],
        props: [['band', 8, 48]],
        frames: [
            {
                hip: [92, 78],
                torso: -88,
                ankle: [96, 146],
                farAnkle: [74, 146],
                hand: [110, 50],
            },
            {
                hip: [94, 78],
                torso: -86,
                ankle: [96, 146],
                farAnkle: [74, 146],
                hand: [142, 42],
            },
        ],
        cues: [
            'Anchor the band behind you at chest height; split your stance for balance.',
            'Ribs down, glutes tight; do not let the band arch your back.',
            'Press out until the arms are straight, then take 2 to 3 seconds to return.',
        ],
    },
    seatpressband: {
        scenery: [['r', 58, 112, 44, 36]],
        props: ['bandfoot'],
        frames: [
            { hip: [84, 106], torso: -90, ankle: [116, 146], hand: [98, 58] },
            { hip: [84, 106], torso: -90, ankle: [116, 146], hand: [90, 18] },
        ],
        cues: [
            'Sit tall with the band under both feet, hands at shoulder height.',
            'Press straight up and finish with the biceps beside the ears.',
            'Keep the ribs down. If the lower back arches, use less band tension.',
        ],
    },
    seatpresskb: {
        scenery: [['r', 58, 112, 44, 36]],
        props: ['kb'],
        frames: [
            {
                hip: [84, 106],
                torso: -90,
                ankle: [116, 146],
                hand: [100, 50],
                farHand: [102, 96],
            },
            {
                hip: [84, 106],
                torso: -90,
                ankle: [116, 146],
                hand: [92, 18],
                farHand: [102, 96],
            },
        ],
        cues: [
            'Sit tall, bell resting on the back of the forearm, wrist straight.',
            'Press up without leaning away; squeeze the glutes and the free fist.',
            'Lower slowly to the shoulder before the next rep.',
        ],
    },
    thrust: {
        foot: [11, 4],
        scenery: [['r', 22, 112, 34, 36]],
        frames: [
            { hip: [90, 135], torso: 214, ankle: [131, 141], hand: [84, 128] },
            { hip: [99, 111], torso: 181, ankle: [131, 141], hand: [92, 106] },
        ],
        cues: [
            'Shoulder blades on the edge of a bench or sofa, chin tucked.',
            'Drive through the heels until the torso is flat like a table.',
            'Squeeze the glutes for a full second; do not arch the lower back.',
        ],
    },
    thrustkb: {
        foot: [11, 4],
        scenery: [['r', 22, 112, 34, 36]],
        props: ['kb'],
        frames: [
            { hip: [90, 135], torso: 214, ankle: [131, 141], hand: [87, 113] },
            { hip: [99, 111], torso: 181, ankle: [131, 141], hand: [96, 88] },
        ],
        cues: [
            'Hold the bell on the crease of the hips, on a folded towel.',
            'Drive through the heels until the torso is flat like a table.',
            'Squeeze the glutes for a full second; lower under control.',
        ],
    },
    pulldown: {
        scenery: [['l', 128, 3, 176, 3]],
        props: [['band', 152, 3]],
        frames: [
            { hip: [88, 80], torso: -82, ankle: [94, 146], hand: [128, 14] },
            { hip: [86, 80], torso: -88, ankle: [94, 146], hand: [102, 62] },
        ],
        cues: [
            'Anchor the band high, over a door or bar. Start with the arms long.',
            'Pull the shoulders down first, then drive the elbows to the back pockets.',
            'Return slowly until you feel a stretch under the arms.',
        ],
    },
    pullapart: {
        farKneeBend: 1,
        elbowBend: 1,
        farElbowBend: -1,
        foot: [8, 0],
        farFoot: [-8, 0],
        props: ['bandhands'],
        frames: [
            {
                hip: [100, 78],
                torso: -90,
                ankle: [108, 146],
                farAnkle: [92, 146],
                hand: [114, 40],
                farHand: [86, 40],
            },
            {
                hip: [100, 78],
                torso: -90,
                ankle: [108, 146],
                farAnkle: [92, 146],
                hand: [145, 38],
                farHand: [55, 38],
            },
        ],
        cues: [
            'Front view. Band at chest height, arms nearly straight.',
            'Pull the band apart by squeezing the shoulder blades together.',
            'Shoulders stay low, ribs stay down. Return slowly.',
        ],
    },
    proney: {
        foot: [-9, 3],
        frames: [
            { hip: [84, 139], torso: -1, ankle: [17, 143], hand: [172, 144] },
            { hip: [84, 139], torso: -15, ankle: [17, 143], hand: [170, 108] },
        ],
        cues: [
            'Lie face down, arms overhead in a Y, thumbs pointing up.',
            'Lift the arms by sliding the shoulder blades down and back.',
            'Look at the floor. Pause for a second at the top.',
        ],
    },
    sideraise: {
        elbowBend: -1,
        foot: [4, -8],
        farFoot: [4, -8],
        frames: [
            {
                hip: [100, 134],
                torso: 180,
                ankle: [169, 136],
                farAnkle: [169, 143],
                hand: [84, 145],
            },
            {
                hip: [100, 134],
                torso: 180,
                ankle: [160, 99],
                farAnkle: [169, 143],
                hand: [84, 145],
            },
        ],
        cues: [
            'Lie on your side, hips stacked, body in one straight line.',
            'Lift the top leg slightly behind you, heel leading and toes level.',
            'Stop before the hips roll. Lower for 2 to 3 seconds.',
        ],
    },
    calf: {
        scenery: [['l', 136, 20, 136, 148]],
        frames: [
            {
                hip: [100, 78],
                torso: -90,
                ankle: [104, 146],
                hand: [133, 52],
                foot: [12, 0],
            },
            {
                hip: [102, 69],
                torso: -90,
                ankle: [106, 137],
                hand: [133, 46],
                foot: [10, 9],
            },
        ],
        cues: [
            'Fingertips on a wall for balance only.',
            'Rise straight up over the big toe; pause for a second at the top.',
            'Lower for 3 seconds until the heel is all the way down.',
        ],
    },
    stepup: {
        scenery: [['r', 102, 137, 54, 11]],
        frames: [
            {
                hip: [94, 88],
                torso: -78,
                ankle: [120, 134],
                farAnkle: [80, 146],
                hand: [104, 80],
            },
            {
                hip: [118, 67],
                torso: -89,
                ankle: [120, 134],
                farAnkle: [112, 134],
                hand: [122, 66],
            },
        ],
        cues: [
            'Whole foot on a low, solid step.',
            'Lean slightly forward and stand up through the front heel, not off the back foot.',
            'Lower for 3 seconds with the knee over the middle toes. Pain-free height only.',
        ],
    },
    deadbug: {
        foot: [3, -11],
        farFoot: [3, -11],
        frames: [
            {
                hip: [104, 139],
                torso: 180,
                knee: [106, 105],
                ankle: [140, 107],
                farKnee: [106, 105],
                farAnkle: [140, 107],
                hand: [62, 94],
                farHand: [62, 94],
            },
            {
                hip: [104, 139],
                torso: 180,
                knee: [137, 131],
                ankle: [170, 125],
                farKnee: [106, 105],
                farAnkle: [140, 107],
                hand: [62, 94],
                farHand: [18, 124],
            },
        ],
        cues: [
            'Press the lower back into the floor and keep it there the whole time.',
            'Slowly extend one leg and the opposite arm while breathing out.',
            'Go only as low as the back stays down. Switch sides each rep.',
        ],
    },
    birddog: {
        foot: [-9, 2],
        farFoot: [-9, 2],
        frames: [
            {
                hip: [86, 107],
                torso: -4,
                knee: [86, 141],
                ankle: [53, 144],
                farKnee: [86, 141],
                farAnkle: [53, 144],
                hand: [131, 146],
                farHand: [131, 146],
            },
            {
                hip: [86, 107],
                torso: -4,
                knee: [52, 105],
                ankle: [18, 102],
                farKnee: [86, 141],
                farAnkle: [53, 144],
                hand: [131, 146],
                farHand: [174, 94],
            },
        ],
        cues: [
            'Hands under shoulders, knees under hips; use a folded mat under the knees.',
            'Reach one leg and the opposite arm long, not high.',
            'Keep the hips level, as if balancing a cup of water. Pause for 2 seconds.',
        ],
    },
    plank: {
        foot: [2, 5],
        frames: [
            {
                hip: [94.5, 134],
                torso: -18,
                ankle: [28, 141],
                elbow: [138, 143],
                hand: [161, 145],
            },
            {
                hip: [94.5, 128],
                torso: -11,
                ankle: [28, 141],
                elbow: [138, 143],
                hand: [161, 145],
            },
        ],
        cues: [
            'Elbows under the shoulders, body in one straight line. Hold there.',
            'Squeeze the glutes and pull the elbows toward the toes.',
            'Stop when the hips sag; quality counts more than seconds.',
        ],
    },
    sideplankarm: {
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
            {
                hip: [102.8, 129],
                torso: -11,
                ankle: [36, 142],
                elbow: [146, 144],
                hand: [169, 144],
                farHand: [147, 72],
            },
        ],
        cues: [
            'Get steady in a normal side plank first, then reach the top arm to the ceiling.',
            'Stack the top shoulder over the bottom one. The chest faces forward, not the floor.',
            'Keep pushing the floor away. If the hips drop, bring the hand back to your side.',
        ],
    },
    sideplankstar: {
        foot: [0, 4],
        frames: [
            {
                hip: [104, 140],
                torso: -24,
                ankle: [36, 142],
                elbow: [146, 144],
                hand: [169, 144],
                farHand: [110, 134],
                farAnkle: [36, 142],
            },
            {
                hip: [102.8, 129],
                torso: -11,
                ankle: [36, 142],
                elbow: [146, 144],
                hand: [169, 144],
                farHand: [147, 72],
                farAnkle: [36, 142],
            },
            {
                hip: [102.8, 129],
                torso: -11,
                ankle: [36, 142],
                elbow: [146, 144],
                hand: [169, 144],
                farHand: [147, 72],
                farAnkle: [40, 99],
            },
        ],
        cues: [
            'Raise the arm, then lift the top leg to about hip height or a little above, knee straight.',
            'Hips stay high and stacked. Do not roll back to get the leg higher.',
            'All your weight is on the bottom leg. If the inside or outside of that knee complains, put the top foot back down.',
        ],
    },
    climberinc: {
        scenery: [['r', 140, 108, 44, 38]],
        frames: [
            {
                hip: [110.9, 93.8],
                torso: -45,
                hand: [150, 108],
                farHand: [150, 108],
                knee: [87, 117.7],
                ankle: [63, 141],
                foot: [2, 5],
                farKnee: [144, 98],
                farAnkle: [122, 124],
                farFoot: [8, 7],
            },
            {
                hip: [110.9, 93.8],
                torso: -45,
                hand: [150, 108],
                farHand: [150, 108],
                knee: [144, 98],
                ankle: [122, 124],
                foot: [8, 7],
                farKnee: [87, 117.7],
                farAnkle: [63, 141],
                farFoot: [2, 5],
            },
        ],
        cues: [
            'Hands on a sturdy bench or step that cannot slide, arms straight, body in one line.',
            'Bring one knee toward the chest over 2 seconds, then swap. Both sides make one rep.',
            'Hips stay level and low. Only bend the knee as far as it feels good.',
        ],
    },
    climber: {
        frames: [
            {
                hip: [100.7, 115.5],
                torso: -20,
                hand: [142, 146],
                farHand: [142, 146],
                knee: [69.3, 128.7],
                ankle: [38, 141],
                foot: [2, 5],
                farKnee: [133.5, 124],
                farAnkle: [102, 136],
                farFoot: [8, 7],
            },
            {
                hip: [100.7, 115.5],
                torso: -20,
                hand: [142, 146],
                farHand: [142, 146],
                knee: [133.5, 124],
                ankle: [102, 136],
                foot: [8, 7],
                farKnee: [69.3, 128.7],
                farAnkle: [38, 141],
                farFoot: [2, 5],
            },
        ],
        cues: [
            'Hands under the shoulders, arms straight, body in one line from head to heels.',
            'Bring one knee toward the chest, then swap. Do not let the hips bounce or pike up.',
            'Slow means 2 seconds a knee. Fast means as quick as you can go with quiet feet and still hips.',
        ],
    },
    innerraise: {
        foot: [4, -8],
        frames: [
            {
                hip: [100, 134],
                torso: 180,
                ankle: [168, 142],
                farKnee: [118, 106],
                farAnkle: [128, 142],
                hand: [84, 145],
            },
            {
                hip: [100, 134],
                torso: 180,
                ankle: [164, 116],
                farKnee: [118, 106],
                farAnkle: [128, 142],
                hand: [84, 145],
            },
        ],
        elbowBend: -1,
        cues: [
            'Lie on your side, top foot planted in front. Lift the bottom leg, knee straight.',
            'Small range, no swinging. Pause at the top for a second.',
            'Keep the hips stacked; do not roll back.',
        ],
    },
    copenhagen: {
        scenery: [['r', 32, 112, 40, 34]],
        foot: [-2, -9],
        frames: [
            {
                hip: [105, 134],
                torso: -17,
                knee: [74, 108],
                ankle: [40, 107],
                farKnee: [82, 142],
                farAnkle: [104, 145],
                elbow: [146, 144],
                hand: [169, 144],
            },
            {
                hip: [103, 114],
                torso: 9,
                knee: [70, 107],
                ankle: [36, 107],
                farKnee: [78, 128],
                farAnkle: [92, 142],
                elbow: [146, 144],
                hand: [169, 144],
            },
        ],
        cues: [
            'Side plank with the inside of the top knee on a bench. Press down through it and lift the hips.',
            'Bench under the knee and thigh, never only the foot; that is far harder on the knee.',
            'Start with 10 seconds. Stop if the inside of the knee or the groin hurts.',
        ],
    },
    tibraise: {
        scenery: [['l', 72, 20, 72, 148]],
        frames: [
            {
                hip: [82, 80],
                torso: -92,
                ankle: [112, 141],
                hand: [84, 84],
                foot: [12, 5],
            },
            {
                hip: [82, 80],
                torso: -92,
                ankle: [112, 141],
                hand: [84, 84],
                foot: [10, -8],
            },
        ],
        cues: [
            'Lean your back on a wall, heels a foot-length or two in front, knees straight.',
            'Pull the toes up toward the shins as high as they go, then lower slowly.',
            'Too hard: move the heels closer to the wall.',
        ],
    },
    cuffside: {
        foot: [4, -8],
        frames: [
            {
                hip: [104, 136],
                torso: 180,
                ankle: [171, 141],
                elbow: [82, 127],
                hand: [97, 144],
            },
            {
                hip: [104, 136],
                torso: 180,
                ankle: [171, 141],
                elbow: [82, 127],
                hand: [84, 104],
            },
        ],
        cues: [
            'Lie on your side, top elbow bent 90 degrees and resting on your ribs, a rolled towel under it.',
            'Turn the forearm up toward the ceiling without the elbow leaving the ribs. Lower slowly.',
            'Light is right: this muscle is small. No pinching in the shoulder.',
        ],
    },
    cuffband: {
        props: [['band', 184, 57]],
        frames: [
            {
                hip: [94, 78],
                torso: -90,
                ankle: [98, 145],
                elbow: [96, 57],
                hand: [119, 58],
            },
            {
                hip: [94, 78],
                torso: -90,
                ankle: [98, 145],
                elbow: [96, 57],
                hand: [104, 60],
            },
        ],
        cues: [
            'Stand side-on to the anchor, band in the far hand, elbow bent 90 degrees at your side.',
            'Turn the forearm outward, away from the anchor. The elbow stays put.',
            'Come back slowly. Use a light band.',
        ],
    },
    towel: {
        props: [['chain', 138, 74]],
        frames: [
            { hip: [98, 78], torso: -90, ankle: [100, 145], hand: [126, 60] },
            { hip: [98, 78], torso: -90, ankle: [100, 145], hand: [125, 57] },
        ],
        cues: [
            'Roll up a small towel and squeeze it as hard as you can, thumb wrapped around.',
            'Keep the wrist straight and keep breathing.',
        ],
    },
    kbhold: {
        props: ['kb'],
        frames: [
            { hip: [98, 78], torso: -89, ankle: [100, 145], hand: [104, 80] },
            { hip: [98, 78], torso: -91, ankle: [100, 145], hand: [103, 79] },
        ],
        cues: [
            'Stand tall with the bell at your side and do not let the fingers open.',
            'Shoulders level; do not lean toward the bell. Put it down before you drop it.',
        ],
    },
    hang: {
        noGround: true,
        scenery: [['l', 56, 8, 144, 8]],
        farKneeBend: 1,
        farElbowBend: -1,
        foot: [0, 0],
        frames: [
            {
                hip: [100, 97],
                torso: -90,
                ankle: [104, 159],
                farAnkle: [96, 159],
                hand: [116, 8],
                farHand: [84, 8],
            },
            {
                hip: [100, 94],
                torso: -90,
                ankle: [104, 156],
                farAnkle: [96, 156],
                hand: [116, 8],
                farHand: [84, 8],
            },
        ],
        cues: [
            'Hang with thumbs around the bar. Pull the shoulders slightly down, away from the ears.',
            'Toes on a chair take some weight if it is too hard.',
            'Step down before the grip gives out.',
        ],
    },
} satisfies Record<string, Form>

export type FormId = keyof typeof FORMS
