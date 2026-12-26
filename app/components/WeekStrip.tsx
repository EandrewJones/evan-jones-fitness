import { RiCheckLine } from '@remixicon/react'
import type { Session } from '~/lib/training'
import { addDays, plannedType, TYPES, weekStart } from '~/lib/training'
import { cn } from '~/lib/utils'

/** Monday to Sunday: what was done and what is planned. */
export default function WeekStrip({
    log,
    today,
}: {
    log: Session[]
    today: string
}) {
    return (
        <ol className="my-4 grid grid-cols-7 gap-1">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((letter, i) => {
                const date = addDays(weekStart(today), i)
                const done = log.some(s => s.date === date)
                const planned = plannedType(date)
                return (
                    <li
                        key={date}
                        aria-label={`${date}: ${done ? 'done' : TYPES[planned]}`}
                        aria-current={date === today ? 'date' : undefined}
                        className={cn(
                            'flex h-14 flex-col items-center justify-center gap-1 border text-xs text-muted-foreground',
                            date === today && 'border-neon text-foreground',
                            done && 'bg-primary text-primary-foreground'
                        )}
                    >
                        {letter}
                        {done ? (
                            <RiCheckLine className="size-4" />
                        ) : (
                            <span
                                className={cn(
                                    'm-1 size-2',
                                    planned === 'strength' && 'bg-neon',
                                    planned !== 'strength' &&
                                        planned !== 'off' &&
                                        'rounded-full bg-neon-2',
                                    planned === 'off' && 'h-px bg-border',
                                    date < today && 'opacity-30'
                                )}
                            />
                        )}
                    </li>
                )
            })}
        </ol>
    )
}
