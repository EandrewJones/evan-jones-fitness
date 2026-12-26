// Charts in one hue, so nothing depends on telling colours apart.
import { useState, type PointerEvent } from 'react'
import { addDays, weekStart } from '~/lib/training'
import { cn } from '~/lib/utils'

export interface Point {
    value: number
    /** What the readout says when this point is chosen. */
    label: string
}

const W = 320
const H = 120

/** A trend; touch or drag along it to read any point. */
export function TrendChart({
    points,
    name,
    max,
}: {
    points: Point[]
    name: string
    /** Fixes the top of the scale. */
    max?: number
}) {
    const [chosen, setChosen] = useState<number | null>(null)
    const at = Math.min(chosen ?? points.length - 1, points.length - 1)
    const top = max ?? Math.max(1, ...points.map(p => p.value))
    const x = (i: number) =>
        points.length < 2 ? W / 2 : 8 + (i * (W - 16)) / (points.length - 1)
    const y = (value: number) => H - 8 - (value / top) * (H - 20)

    function choose(e: PointerEvent<SVGSVGElement>) {
        const box = e.currentTarget.getBoundingClientRect()
        const share = (e.clientX - box.left) / box.width
        const i = Math.round(((share * W - 8) / (W - 16)) * (points.length - 1))
        setChosen(Math.max(0, Math.min(points.length - 1, i)))
    }

    return (
        <figure>
            <figcaption className="mb-1 text-sm" aria-live="polite">
                {points[at].label}
            </figcaption>
            <svg
                viewBox={`0 0 ${W} ${H}`}
                className="w-full touch-pan-y"
                role="img"
                aria-label={`${name}: ${points.map(p => p.label).join('; ')}`}
                onPointerDown={choose}
                onPointerMove={choose}
            >
                <path
                    d={`M0 ${y(0)}H${W}M0 ${y(top)}H${W}`}
                    className="stroke-border"
                />
                <path
                    d={`M${x(at)} ${y(0)}V${y(top)}`}
                    className="stroke-input"
                />
                <polyline
                    className="fill-none stroke-neon stroke-2"
                    strokeLinejoin="round"
                    points={points
                        .map((p, i) => `${x(i)},${y(p.value)}`)
                        .join(' ')}
                />
                {points.map((p, i) => (
                    <circle
                        key={i}
                        cx={x(i)}
                        cy={y(p.value)}
                        r={i === at ? 6 : 4}
                        className="fill-neon stroke-card stroke-2"
                    />
                ))}
            </svg>
        </figure>
    )
}

/** Labelled horizontal bars. */
export function Bars({ rows }: { rows: [label: string, value: number][] }) {
    const top = Math.max(1, ...rows.map(([, v]) => v))
    return (
        <dl className="grid grid-cols-[6.5rem_1fr_2rem] items-center gap-y-2 text-sm">
            {rows.map(([label, value]) => (
                <div key={label} className="contents">
                    <dt className="text-muted-foreground">{label}</dt>
                    <div className="h-3">
                        <div
                            className="h-full rounded-r-sm bg-neon"
                            style={{ width: `${(value / top) * 100}%` }}
                        />
                    </div>
                    <dd className="text-right tabular-nums">
                        {Number.isInteger(value) ? value : value.toFixed(1)}
                    </dd>
                </div>
            ))}
        </dl>
    )
}

/** Labelled columns over time. */
export function Columns({ rows }: { rows: [label: string, value: number][] }) {
    const top = Math.max(1, ...rows.map(([, v]) => v))
    return (
        <ol className="flex gap-1.5">
            {rows.map(([label, value]) => (
                <li key={label} className="flex-1 text-center text-xs">
                    <div className="flex h-24 flex-col justify-end">
                        <span className="tabular-nums">{value || ''}</span>
                        <div
                            className="rounded-t-sm bg-neon"
                            style={{ height: `${(value / top) * 75}%` }}
                        />
                    </div>
                    <div className="border-t pt-1 text-[10px] text-muted-foreground">
                        {label}
                    </div>
                </li>
            ))}
        </ol>
    )
}

/** Weeks as columns, Monday at the top; lit days were trained. */
export function Calendar({
    dates,
    today,
    weeks,
}: {
    dates: string[]
    today: string
    weeks: number
}) {
    const start = addDays(weekStart(today), -7 * (weeks - 1))
    const trained = new Set(dates)
    const days = Array.from({ length: weeks * 7 }, (_, i) => addDays(start, i))
    const count = days.filter(d => trained.has(d)).length
    return (
        <div
            role="img"
            aria-label={`Trained on ${count} days in the last ${weeks} weeks`}
            className="grid grid-flow-col grid-rows-7 gap-1"
        >
            {days.map(day => (
                <span
                    key={day}
                    title={day}
                    className={cn(
                        'aspect-square bg-secondary',
                        trained.has(day) && 'bg-neon',
                        day > today && 'opacity-30',
                        day === today && 'outline outline-foreground'
                    )}
                />
            ))}
        </div>
    )
}
