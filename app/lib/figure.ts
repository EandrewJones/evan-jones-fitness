// Stick-figure geometry: turns a form's keyframes into limbs to draw.

export type Point = [x: number, y: number]

/** Where the body's fixed points are; the other joints are solved from them. */
export interface Pose {
    hip: Point
    /** Direction from hip to head in degrees: -90 is upright, 0 faces right. */
    torso: number
    ankle: Point
    hand: Point
    farAnkle?: Point
    farHand?: Point
    /** Foot vectors from the ankles, when they move. */
    foot?: Point
    farFoot?: Point
    /** Joints given outright instead of solved. */
    knee?: Point
    farKnee?: Point
    elbow?: Point
}

/** Things attached to the body, or (with x, y) tied from the hand to a point. */
export type Prop =
    | 'kb'
    | 'kbarm'
    | 'bandfoot'
    | 'bandfeet'
    | 'bandhands'
    | 'seat'
    | ['band' | 'chain', number, number]

/** Fixed objects: a filled box, a line, or a circle. */
export type Scenery =
    | ['r', x: number, y: number, width: number, height: number]
    | ['l', x1: number, y1: number, x2: number, y2: number]
    | ['c', x: number, y: number, radius: number]

export interface Form {
    /** Played forward, then back. */
    frames: Pose[]
    cues: string[]
    scenery?: Scenery[]
    props?: Prop[]
    noGround?: boolean
    /** Foot vectors from the ankle. */
    foot?: Point
    farFoot?: Point
    /** Which way each joint bends: 1 or -1. */
    kneeBend?: number
    farKneeBend?: number
    elbowBend?: number
    farElbowBend?: number
}

const TORSO = 44
const NECK = 14
const LEG = 34
const ARM = 23
const FRAME_MS = 1500

/** Two equal-length bones from `root` toward `target`: the middle and end joints. */
function solve(root: Point, target: Point, bone: number, bend: number) {
    const dx = target[0] - root[0]
    const dy = target[1] - root[1]
    const distance = Math.hypot(dx, dy) || 0.01
    const reach = Math.min(2 * bone - 0.01, Math.max(0.01, distance))
    const angle = Math.atan2(dy, dx) + bend * Math.acos(reach / (2 * bone))
    const middle: Point = [
        root[0] + bone * Math.cos(angle),
        root[1] + bone * Math.sin(angle),
    ]
    const end: Point = [
        root[0] + (dx / distance) * reach,
        root[1] + (dy / distance) * reach,
    ]
    return [middle, end]
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** `b` may leave out a point that stays where `a` has it. */
function mix(a: Pose, b: Pose, t: number): Pose {
    const point = (p: Point, q: Point = p): Point => [
        lerp(p[0], q[0], t),
        lerp(p[1], q[1], t),
    ]
    const maybe = (p?: Point, q?: Point) => p && point(p, q)
    return {
        hip: point(a.hip, b.hip),
        torso: lerp(a.torso, b.torso, t),
        ankle: point(a.ankle, b.ankle),
        hand: point(a.hand, b.hand),
        farAnkle: maybe(a.farAnkle, b.farAnkle),
        farHand: maybe(a.farHand, b.farHand),
        foot: maybe(a.foot, b.foot),
        farFoot: maybe(a.farFoot, b.farFoot),
        knee: maybe(a.knee, b.knee),
        farKnee: maybe(a.farKnee, b.farKnee),
        elbow: maybe(a.elbow, b.elbow),
    }
}

/** The pose `ms` into the loop, easing between frames and pausing at the ends. */
export function poseAt({ frames }: Form, ms: number): Pose {
    const steps = frames.length - 1
    const cycle = (ms / (FRAME_MS * steps)) % 2
    const there = cycle > 1 ? 2 - cycle : cycle
    const at = Math.min(1, Math.max(0, there * 1.24 - 0.12)) * steps
    const i = Math.min(steps - 1, Math.floor(at))
    const t = at - i
    return mix(frames[i], frames[i + 1], t * t * (3 - 2 * t))
}

/** The joints of each limb, in drawing order from the root. */
export function limbs(form: Form, pose: Pose) {
    const angle = (pose.torso * Math.PI) / 180
    const up: Point = [Math.cos(angle), Math.sin(angle)]
    const { hip } = pose
    const shoulder: Point = [hip[0] + TORSO * up[0], hip[1] + TORSO * up[1]]
    const head: Point = [shoulder[0] + NECK * up[0], shoulder[1] + NECK * up[1]]

    function leg(
        ankle: Point,
        knee: Point | undefined,
        foot: Point = [12, 0],
        bend = -1
    ): Point[] {
        const [k, a] = knee ? [knee, ankle] : solve(hip, ankle, LEG, bend)
        return [hip, k, a, [a[0] + foot[0], a[1] + foot[1]]]
    }
    function arm(hand: Point, elbow: Point | undefined, bend = 1): Point[] {
        const [e, h] = elbow ? [elbow, hand] : solve(shoulder, hand, ARM, bend)
        return [shoulder, e, h]
    }

    return {
        head,
        torso: [hip, shoulder],
        leg: leg(pose.ankle, pose.knee, pose.foot ?? form.foot, form.kneeBend),
        arm: arm(pose.hand, pose.elbow, form.elbowBend),
        farLeg:
            pose.farAnkle &&
            leg(
                pose.farAnkle,
                pose.farKnee,
                pose.farFoot ?? form.farFoot ?? form.foot,
                form.farKneeBend
            ),
        farArm: pose.farHand && arm(pose.farHand, undefined, form.farElbowBend),
    }
}
