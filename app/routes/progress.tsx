import { RiArrowRightSLine } from '@remixicon/react'
import { toast } from 'sonner'
import {
    Bars,
    Calendar,
    Columns,
    TrendChart,
    type Point,
} from '~/components/charts'
import EnergyCard from '~/components/EnergyCard'
import LogActivity from '~/components/LogActivity'
import { Thumbnail } from '~/components/Figure'
import { Card, Dim, Heading, Tap, Tile } from '~/components/kit'
import SessionDetails, { describe, factsOf } from '~/components/SessionDetails'
import Sheet from '~/components/Sheet'
import { litres } from '~/lib/fuel'
import { MOVES, type Move } from '~/lib/moves'
import { ROUTINES } from '~/lib/routines'
import { YOGA } from '~/lib/yoga'
import { muscleSets, recordsIn, rowingByWeek, weekStreak } from '~/lib/stats'
import { addSession, deleteSession, useStore, useToday } from '~/lib/store'
import {
    levelOf,
    niceDate,
    sessionName,
    weekCount,
    type Session,
} from '~/lib/training'

export default function Progress() {
    const { log, prefs } = useStore()
    const today = useToday()
    if (!log.length) {
        return (
            <>
                <h1 className="text-2xl font-semibold">Progress</h1>
                <Card>
                    <h2 className="font-semibold">Nothing logged yet</h2>
                    <Dim>
                        Finish a session and your streak, records and trends
                        start here.
                    </Dim>
                </Card>
                <LogActivity />
            </>
        )
    }
    const muscles = Object.entries(muscleSets(log, today))
    const rowing = rowingByWeek(log, today, 8)
    const knee = log.filter(s => s.knee !== undefined).slice(-20)
    const drinks = Object.entries(prefs.intake).sort().slice(-20)
    const nights = Object.entries(prefs.sleep).sort().slice(-20)
    const strength = MOVES.filter(m =>
        log.some(s => s.items?.some(i => i.id === m.id))
    )
    return (
        <>
            <h1 className="text-2xl font-semibold">Progress</h1>
            <div className="my-4 grid grid-cols-3 gap-2">
                <Tile
                    label="week streak"
                    value={weekStreak(log, today, prefs.goal)}
                />
                <Tile
                    label="this week"
                    value={`${weekCount(log, today)}/${prefs.goal}`}
                />
                <Tile label="sessions" value={log.length} />
            </div>
            <Card title="Last 16 weeks">
                <Calendar
                    dates={log.map(s => s.date)}
                    today={today}
                    weeks={16}
                />
            </Card>
            {muscles.some(([, n]) => n > 0) && (
                <Card title="Sets per muscle this week">
                    <Bars rows={muscles} />
                    <Dim>A helping muscle counts as half a set.</Dim>
                </Card>
            )}
            {strength.length > 0 && (
                <Card title="Exercises">
                    <ul>
                        {strength.map(move => (
                            <li
                                key={move.id}
                                className="border-t first:border-t-0"
                            >
                                <MoveProgress move={move} />
                            </li>
                        ))}
                    </ul>
                </Card>
            )}
            {rowing.some(w => w.minutes > 0) && (
                <Card title="Rowing minutes per week">
                    <Columns
                        rows={rowing.map(({ week, minutes }) => [
                            `${Number(week.slice(5, 7))}/${Number(week.slice(8))}`,
                            minutes,
                        ])}
                    />
                </Card>
            )}
            <EnergyCard />
            {prefs.fuel && drinks.length > 1 && (
                <Card title="Drinks per day">
                    <TrendChart
                        name="Drinks"
                        max={prefs.fuel.waterGoal}
                        points={drinks.map(([date, { ml }]) => ({
                            value: ml,
                            label: `${niceDate(date)}: ${litres(ml)}`,
                        }))}
                    />
                </Card>
            )}
            {nights.length > 1 && (
                <Card title="Hours of sleep">
                    <TrendChart
                        name="Sleep"
                        max={8}
                        points={nights.map(([date, hours]) => ({
                            value: hours,
                            label: `${niceDate(date)}: ${hours === 4 ? 'under 5' : hours === 8 ? '8 or more' : hours} hours`,
                        }))}
                    />
                </Card>
            )}
            {knee.length > 1 && (
                <Card title="Worst knee pain per session">
                    <TrendChart
                        name="Knee pain"
                        max={5}
                        points={knee.map(s => ({
                            value: s.knee ?? 0,
                            label: `${niceDate(s.date)}: ${s.knee === 5 ? '5 or more' : s.knee}${s.kneeNext === 'sore' ? ', still sore next day' : ''}`,
                        }))}
                    />
                </Card>
            )}
            <LogActivity />
            <Card title="Recent sessions">
                <ul>
                    {log
                        .slice(-20)
                        .toReversed()
                        .map(session => (
                            <li
                                key={session.id}
                                className="border-t first:border-t-0"
                            >
                                <SessionRow session={session} />
                            </li>
                        ))}
                </ul>
            </Card>
        </>
    )
}

const ROW =
    'flex min-h-14 w-full items-center gap-3 py-2 text-left active:bg-muted'

function MoveProgress({ move }: { move: Move }) {
    const { log, prefs } = useStore()
    const history = log.flatMap(s =>
        (s.items ?? [])
            .filter(i => i.id === move.id)
            .map(item => ({ date: s.date, item }))
    )
    const latest = history[history.length - 1]
    const level = levelOf(prefs, move)
    // Reps at one level don't compare with reps at another.
    const levels = [...new Set(history.map(h => h.item.level))].sort(
        (a, b) => b - a
    )
    return (
        <Sheet
            title={move.label}
            trigger={open => (
                <button type="button" className={ROW} onClick={open}>
                    <Thumbnail form={move.levels[level].form} />
                    <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">
                            {move.label}
                            {move.levels.length > 1 &&
                                ` · level ${level + 1} of ${move.levels.length}`}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                            {describe(move, latest.item)} ·{' '}
                            {niceDate(latest.date)}
                        </span>
                    </span>
                    <RiArrowRightSLine className="size-5 text-muted-foreground" />
                </button>
            )}
        >
            {() =>
                levels.map(l => {
                    const points: Point[] = history
                        .filter(h => h.item.level === l)
                        .slice(-20)
                        .map(h => ({
                            value: Math.max(...h.item.sets),
                            label: `${niceDate(h.date)}: ${describe(move, h.item)}`,
                        }))
                    return (
                        <section key={l} className="mb-6">
                            <Heading>{move.levels[l]?.name}</Heading>
                            <TrendChart name="Best set" points={points} />
                        </section>
                    )
                })
            }
        </Sheet>
    )
}

function SessionRow({ session }: { session: Session }) {
    const { log } = useStore()
    const records = recordsIn(log, session).length
    const routine = [...ROUTINES, ...YOGA].find(r => r.id === session.routine)
    const facts = factsOf(session)

    return (
        <Sheet
            title={`${sessionName(session)}, ${niceDate(session.date)}`}
            trigger={open => (
                <button type="button" className={ROW} onClick={open}>
                    <span className="flex-1 text-sm">
                        <span className="block font-semibold">
                            {routine?.name ?? sessionName(session)}
                            {records > 0 && (
                                <span className="font-normal text-neon-2">
                                    {' '}
                                    · {records} new best
                                </span>
                            )}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                            {niceDate(session.date)} ·{' '}
                            {facts.slice(0, 2).join(' · ')}
                        </span>
                    </span>
                    <RiArrowRightSLine className="size-5 text-muted-foreground" />
                </button>
            )}
        >
            {({ close }) => (
                <>
                    <SessionDetails session={session} />
                    <Tap
                        variant="destructive"
                        className="mt-4 w-full"
                        onClick={() => {
                            close()
                            deleteSession(session.id)
                            toast('Session deleted', {
                                action: {
                                    label: 'Undo',
                                    onClick: () => addSession(session),
                                },
                            })
                        }}
                    >
                        Delete session
                    </Tap>
                </>
            )}
        </Sheet>
    )
}
