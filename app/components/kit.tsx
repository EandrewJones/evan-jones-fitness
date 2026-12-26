// Small pieces shared by the pages, sized for thumbs.
import { RiArrowDownSLine } from '@remixicon/react'
import type { ComponentProps, ReactNode } from 'react'
import { Button } from '~/components/ui/button'
import { cn } from '~/lib/utils'

/** The site's button at phone size. `on` lights it as a selected option. */
export function Tap({
    on,
    className,
    ...props
}: ComponentProps<typeof Button> & { on?: boolean }) {
    return (
        <Button
            type="button"
            variant="outline"
            aria-pressed={on}
            className={cn(
                'h-11 px-3.5 text-sm',
                on &&
                    'border-neon bg-primary text-primary-foreground hover:bg-primary/80',
                className
            )}
            {...props}
        />
    )
}

/** The page's main action. */
export function BigButton(props: ComponentProps<typeof Button>) {
    return (
        <Tap
            variant="default"
            className="h-14 w-full text-base font-semibold shadow-[0_0_18px_color-mix(in_oklch,var(--neon)_35%,transparent)]"
            {...props}
        />
    )
}

export function Heading({ className, ...props }: ComponentProps<'h2'>) {
    return (
        <h2
            className={cn(
                'mb-3 text-xs font-semibold tracking-widest text-muted-foreground uppercase',
                className
            )}
            {...props}
        />
    )
}

export function Card({
    title,
    className,
    children,
}: {
    title?: string
    className?: string
    children: ReactNode
}) {
    return (
        <section className={cn('my-4 border bg-card p-4', className)}>
            {title && <Heading>{title}</Heading>}
            {children}
        </section>
    )
}

/** A card that opens on tap. `hint` says what's set without opening it. */
export function Fold({
    title,
    hint,
    children,
}: {
    title: string
    hint?: string
    children: ReactNode
}) {
    return (
        <details className="group my-2 border bg-card">
            <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-2 active:bg-muted [&::-webkit-details-marker]:hidden">
                <h2 className="font-semibold">{title}</h2>
                <span className="min-w-0 flex-1 truncate text-right text-sm text-muted-foreground">
                    {hint}
                </span>
                <RiArrowDownSLine className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none" />
            </summary>
            <div className="border-t p-4">{children}</div>
        </details>
    )
}

/** One choice from a few, as a row of equal buttons. */
export function Choice<T extends string | number>({
    label,
    options,
    value,
    onChange,
}: {
    label: string
    options: readonly (readonly [T, string])[]
    value: T | undefined
    onChange: (value: T) => void
}) {
    return (
        <div role="group" aria-label={label} className="flex gap-1">
            {options.map(([option, text]) => (
                <Tap
                    key={option}
                    on={option === value}
                    className="min-w-0 flex-1 px-0"
                    onClick={() => onChange(option)}
                >
                    {text}
                </Tap>
            ))}
        </div>
    )
}

/** A labelled on/off setting. */
export function Switch({
    label,
    note,
    checked,
    onChange,
}: {
    label: string
    note?: string
    checked: boolean
    onChange: (checked: boolean) => void
}) {
    return (
        <label className="flex min-h-11 cursor-pointer items-center gap-4 py-2">
            <span className="flex-1">
                {label}
                {note && (
                    <span className="block text-sm text-muted-foreground">
                        {note}
                    </span>
                )}
            </span>
            <input
                type="checkbox"
                role="switch"
                className="switch"
                checked={checked}
                onChange={e => onChange(e.target.checked)}
            />
        </label>
    )
}

export function Tile({ label, value }: { label: string; value: ReactNode }) {
    return (
        <div className="border bg-card p-3">
            <div className="text-2xl font-semibold tabular-nums">{value}</div>
            <div className="text-xs text-muted-foreground">{label}</div>
        </div>
    )
}

export function Dim({ className, ...props }: ComponentProps<'p'>) {
    return (
        <p
            className={cn('my-2 text-sm text-muted-foreground', className)}
            {...props}
        />
    )
}

export function Chips({ children }: { children: ReactNode }) {
    return <div className="flex flex-wrap items-center gap-2">{children}</div>
}

/** − value + */
export function Stepper({
    label,
    value,
    step = 1,
    min = 0,
    onChange,
    children,
}: {
    label: string
    value: number
    step?: number
    min?: number
    onChange: (value: number) => void
    children?: ReactNode
}) {
    const button = 'size-12 px-0 text-xl'
    return (
        <div className="mt-2 flex items-center gap-2">
            <span className="w-12 text-sm text-muted-foreground">{label}</span>
            <Tap
                className={button}
                aria-label={`${label}: less`}
                onClick={() => onChange(Math.max(min, value - step))}
            >
                −
            </Tap>
            <span className="min-w-14 text-center text-2xl font-semibold tabular-nums">
                {value}
            </span>
            <Tap
                className={button}
                aria-label={`${label}: more`}
                onClick={() => onChange(value + step)}
            >
                +
            </Tap>
            <span className="flex-1" />
            {children}
        </div>
    )
}

export function NumberField({
    label,
    className,
    ...props
}: ComponentProps<'input'> & { label: string }) {
    return (
        <label className="mt-3 flex items-center gap-3 text-sm text-muted-foreground">
            {label}
            <input
                type="number"
                min={0}
                className={cn(
                    'h-11 w-28 border border-input bg-background px-3 text-base text-foreground',
                    className
                )}
                {...props}
            />
        </label>
    )
}
