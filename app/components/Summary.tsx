import type { ReactNode } from 'react'
import { toast } from 'sonner'
import { Card, Choice, Dim, Heading, Tap, Tile } from '~/components/kit'
import { findMove, isWeighted } from '~/lib/moves'
import {
    setLevel,
    updatePrefs,
    updateSession,
    useStore,
    useToday,
} from '~/lib/store'
import {
    pace,
    recordsIn,
    sessionsToGoal,
    totals,
    weekStreak,
} from '~/lib/stats'
import { clock } from '~/lib/timer'
import {
    levelOf,
    nextLevel,
    readyToProgress,
    sessionName,
    stepBackFrom,
    type Session,
} from '~/lib/training'

export const EFFORT = [
    [1, 'Easy'],
    [2, 'Fine'],
    [3, 'Good'],
    [4, 'Hard'],
    [5, 'Max'],
] as const
export const KNEE = [0, 1, 2, 3, 4, 5].map(
    n => [n, n < 5 ? `${n}` : '5+'] as const
)

/** What a finished session came to, and how it felt. */
export default function Summary({ session }: { session: Session }) {
    const state = useStore()
    const today = useToday()
    const { log, prefs } = state
    const streak = weekStreak(log, today, prefs.goal)
    const left = sessionsToGoal(log, today, prefs.goal)
    const records = recordsIn(log, session)
    const ready = (session.items ?? [])
        .flatMap(i => findMove(i.id) ?? [])
        .filter(m => readyToProgress(state, m))
    const { sets, reps } = totals(session)
    const speed = pace(session)

    return (
        <Card className="border-neon/60">
            <p className="logo text-2xl!">
                <span className="logo-name">Nice work</span>
            </p>
            <Dim>
                {sessionName(session)} logged.{' '}
                {left > 0
                    ? `${left} more this week to hit your goal.`
                    : `Goal hit${streak > 1 ? `, ${streak} weeks running` : ''}.`}
            </Dim>
            <div className="my-4 grid grid-cols-3 gap-2">
                {session.type === 'strength' ? (
                    <>
                        <Tile
                            label="time"
                            value={
                                session.seconds ? clock(session.seconds) : '–'
                            }
                        />
                        <Tile label="sets" value={sets} />
                        <Tile label="reps" value={reps} />
                    </>
                ) : session.type === 'yoga' ? (
                    <Tile label="minutes" value={session.minutes} />
                ) : session.type === 'other' ? (
                    <>
                        <Tile label="minutes" value={session.minutes} />
                        {session.miles && (
                            <Tile label="miles" value={session.miles} />
                        )}
                    </>
                ) : (
                    <>
                        <Tile label="minutes" value={session.minutes} />
                        <Tile label="metres" value={session.meters ?? '–'} />
                        <Tile label="per 500 m" value={speed ?? '–'} />
                    </>
                )}
            </div>
            {records.map(item => (
                <Callout key={`${item.id}${item.level}`}>
                    New best:{' '}
                    <b>{findMove(item.id)?.levels[item.level]?.name}</b>,{' '}
                    {Math.max(...item.sets)}{' '}
                    {findMove(item.id)?.levels[item.level]?.unit}
                </Callout>
            ))}
            {ready.map(move => {
                const next = nextLevel(prefs, move, 1)
                return (
                    <Callout key={move.id}>
                        You topped out on {move.label.toLowerCase()}.{' '}
                        {next === null ? (
                            isWeighted(move.levels[levelOf(prefs, move)]) ? (
                                'Next time: use a heavier kettlebell.'
                            ) : (
                                'Next time: add a set, or slow every rep down.'
                            )
                        ) : (
                            <Tap
                                on
                                className="mt-2 flex h-auto min-h-11 w-full py-2 text-left whitespace-normal"
                                onClick={() => {
                                    setLevel(move.id, next)
                                    toast(`${move.label}: moved up`)
                                }}
                            >
                                Move up to {move.levels[next].name}
                            </Tap>
                        )}
                    </Callout>
                )
            })}
            <Heading className="mt-6">How hard was it?</Heading>
            <Choice
                label="Effort"
                options={EFFORT}
                value={session.effort as 1 | undefined}
                onChange={effort => updateSession(session.id, { effort })}
            />
            {prefs.knee && (
                <>
                    <Heading className="mt-6">Worst knee pain, 0 to 10</Heading>
                    <Choice
                        label="Knee pain"
                        options={KNEE}
                        value={session.knee}
                        onChange={knee => updateSession(session.id, { knee })}
                    />
                    {(session.knee ?? 0) > 3 && <StepBack session={session} />}
                </>
            )}
        </Card>
    )
}

export const Callout = ({ children }: { children: ReactNode }) => (
    <div className="my-2 border-l-2 border-neon-2 bg-neon-2/10 p-3 text-sm">
        {children}
    </div>
)

/** Offers what the knee rules say to do after a flare. */
export function StepBack({ session }: { session: Session }) {
    const { prefs } = useStore()
    const { levels, eased } = stepBackFrom(prefs, session)
    return (
        <div className="mt-3 border-l-2 border-destructive bg-destructive/10 p-3 text-sm">
            That is above your limit of 3, or it did not settle in a day. Take
            it easier next time.
            <div className="mt-3 flex flex-wrap gap-2">
                {eased.length > 0 && (
                    <Tap
                        onClick={() => {
                            updatePrefs({ levels })
                            toast(`Eased: ${eased.join(', ')}`)
                        }}
                    >
                        Step back a level
                    </Tap>
                )}
                {!prefs.flare && (
                    <Tap
                        onClick={() => {
                            updatePrefs({ flare: true })
                            toast('Flare-up mode is on')
                        }}
                    >
                        Turn on flare-up mode
                    </Tap>
                )}
            </div>
        </div>
    )
}
