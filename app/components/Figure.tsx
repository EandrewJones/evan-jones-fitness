import { useEffect, useState } from 'react'
import { FORMS, type FormId } from '~/lib/forms'
import { limbs, poseAt, type Form, type Point, type Pose } from '~/lib/figure'

/** An exercise demonstrated by a looping stick figure. */
export default function Figure({
    form,
    playing,
    className,
}: {
    form: Form
    playing: boolean
    /** Sets the size: the figure fills it. */
    className: string
}) {
    const [ms, setMs] = useState(0)

    useEffect(() => {
        if (!playing || matchMedia('(prefers-reduced-motion: reduce)').matches)
            return
        let request = requestAnimationFrame(function draw(now) {
            setMs(now)
            request = requestAnimationFrame(draw)
        })
        return () => cancelAnimationFrame(request)
    }, [playing])

    return (
        <div className={className}>
            <div className="h-full motion-reduce:hidden">
                <Drawing form={form} pose={poseAt(form, ms)} />
            </div>
            {/* Without motion, the start and end positions say the most. */}
            <div className="hidden h-full grid-cols-2 motion-reduce:grid">
                <Drawing form={form} pose={form.frames[0]} />
                <Drawing form={form} pose={form.frames.at(-1)!} />
            </div>
        </div>
    )
}

/** A small still of an exercise at its most telling position. */
export function Thumbnail({ form: id }: { form: FormId }) {
    const form: Form = FORMS[id]
    return (
        <span className="block h-12 w-15 shrink-0 border bg-background">
            <Drawing form={form} pose={form.frames.at(-1)!} />
        </span>
    )
}

const NEAR = 'fill-none stroke-foreground stroke-5'
const FAR = 'fill-none stroke-muted-foreground/60 stroke-5'
const BAND = 'fill-none stroke-neon-2 stroke-[2.5]'
const OBJECT = 'fill-none stroke-muted-foreground stroke-3'

function Line({ points, className }: { points: Point[]; className: string }) {
    return (
        <polyline
            className={className}
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points
                .map(p => p.map(n => n.toFixed(1)).join(','))
                .join(' ')}
        />
    )
}

function Drawing({ form, pose }: { form: Form; pose: Pose }) {
    const body = limbs(form, pose)
    return (
        <svg viewBox="0 0 200 160" className="block h-full w-full" aria-hidden>
            {!form.noGround && (
                <path d="M6 148H194" className="stroke-border stroke-2" />
            )}
            {form.scenery?.map((s, i) =>
                s[0] === 'r' ? (
                    <rect
                        key={i}
                        className="fill-secondary"
                        x={s[1]}
                        y={s[2]}
                        width={s[3]}
                        height={s[4]}
                    />
                ) : s[0] === 'l' ? (
                    <Line
                        key={i}
                        className={OBJECT}
                        points={[
                            [s[1], s[2]],
                            [s[3], s[4]],
                        ]}
                    />
                ) : (
                    <circle
                        key={i}
                        className={OBJECT}
                        cx={s[1]}
                        cy={s[2]}
                        r={s[3]}
                    />
                )
            )}
            {body.farLeg && <Line className={FAR} points={body.farLeg} />}
            {body.farArm && <Line className={FAR} points={body.farArm} />}
            <Line className={NEAR} points={body.torso} />
            <Line className={NEAR} points={body.leg} />
            <Line className={NEAR} points={body.arm} />
            <circle
                className="fill-foreground"
                cx={body.head[0]}
                cy={body.head[1]}
                r={8}
            />
            <Props form={form} pose={pose} arm={body.arm} />
        </svg>
    )
}

function Props({ form, pose, arm }: { form: Form; pose: Pose; arm: Point[] }) {
    const [, elbow, hand] = arm
    return form.props?.map((prop, i) => {
        if (typeof prop !== 'string') {
            const [kind, x, y] = prop
            return (
                <Line
                    key={i}
                    className={kind === 'band' ? BAND : OBJECT}
                    points={[hand, [x, y]]}
                />
            )
        }
        switch (prop) {
            case 'kb':
            case 'kbarm': {
                // Hangs below the hand, or swings in line with the forearm.
                const dx = prop === 'kb' ? 0 : hand[0] - elbow[0]
                const dy = prop === 'kb' ? 1 : hand[1] - elbow[1]
                const length = Math.hypot(dx, dy) || 1
                return (
                    <circle
                        key={i}
                        className="fill-neon"
                        cx={hand[0] + (dx / length) * 11}
                        cy={hand[1] + (dy / length) * 11}
                        r={8}
                    />
                )
            }
            case 'bandfoot':
                return (
                    <Line
                        key={i}
                        className={BAND}
                        points={[hand, [pose.ankle[0] + 4, pose.ankle[1]]]}
                    />
                )
            case 'bandhands':
                return (
                    <Line
                        key={i}
                        className={BAND}
                        points={[hand, pose.farHand ?? hand]}
                    />
                )
            case 'bandfeet': {
                const other = pose.farAnkle ?? pose.ankle
                return (
                    <Line
                        key={i}
                        className={BAND}
                        points={[
                            [pose.ankle[0], pose.ankle[1] - 6],
                            [other[0], other[1] - 6],
                        ]}
                    />
                )
            }
            case 'seat':
                return (
                    <rect
                        key={i}
                        className="fill-muted-foreground"
                        x={pose.hip[0] - 9}
                        y={pose.hip[1] + 5}
                        width={18}
                        height={6}
                    />
                )
        }
    })
}
