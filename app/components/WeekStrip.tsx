import {
    RiArrowLeftSLine,
    RiArrowRightSLine,
    RiCheckLine,
} from '@remixicon/react'
import { useState } from 'react'
import DayPlan from '~/components/DayPlan'
import { Tap } from '~/components/kit'
import Sheet from '~/components/Sheet'
import { useStore } from '~/lib/store'
import {
    addDays,
    niceDate,
    plannedType,
    TYPES,
    weekStart,
    type Session,
} from '~/lib/training'
import { cn } from '~/lib/utils'

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

/** Any week, Monday to Sunday; tap a day to see its workout. */
export default function WeekStrip({
    log,
    today,
}: {
    log: Session[]
    today: string
}) {
    const [offset, setOffset] = useState(0)
    const monday = addDays(weekStart(today), offset * 7)
    const title =
        { [-1]: 'Last week', 0: 'This week', 1: 'Next week' }[offset] ??
        `Week of ${niceDate(monday)}`
    return (
        <section className="my-3" aria-label="Week">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
                <Tap
                    variant="ghost"
                    className="w-11 px-0"
                    aria-label="Previous week"
                    onClick={() => setOffset(offset - 1)}
                >
                    <RiArrowLeftSLine className="size-5" />
                </Tap>
                <button
                    type="button"
                    className="h-11 px-3"
                    aria-label={`${title}. Go to this week`}
                    onClick={() => setOffset(0)}
                >
                    {title}
                </button>
                <Tap
                    variant="ghost"
                    className="w-11 px-0"
                    aria-label="Next week"
                    onClick={() => setOffset(offset + 1)}
                >
                    <RiArrowRightSLine className="size-5" />
                </Tap>
            </div>
            <ol className="grid grid-cols-7 gap-1">
                {LETTERS.map((letter, i) => {
                    const date = addDays(monday, i)
                    const done = log.some(s => s.date === date)
                    return (
                        <li key={date}>
                            <Sheet
                                title={niceDate(date)}
                                trigger={open => (
                                    <Day
                                        date={date}
                                        letter={letter}
                                        done={done}
                                        today={today}
                                        onClick={open}
                                    />
                                )}
                            >
                                {() => <DayPlan date={date} />}
                            </Sheet>
                        </li>
                    )
                })}
            </ol>
        </section>
    )
}

function Day({
    date,
    letter,
    done,
    today,
    onClick,
}: {
    date: string
    letter: string
    done: boolean
    today: string
    onClick: () => void
}) {
    const { prefs } = useStore()
    const planned = plannedType(prefs, date)
    return (
        <button
            type="button"
            aria-haspopup="dialog"
            aria-label={`${niceDate(date)}: ${done ? 'done' : TYPES[planned]}`}
            aria-current={date === today ? 'date' : undefined}
            onClick={onClick}
            className={cn(
                'flex h-14 w-full flex-col items-center justify-center gap-1 border text-xs text-muted-foreground active:bg-muted',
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
                        planned === 'off' && 'h-px bg-muted-foreground',
                        date < today && 'opacity-30'
                    )}
                />
            )}
        </button>
    )
}
