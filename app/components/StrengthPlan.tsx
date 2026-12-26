import { RiArrowRightSLine, RiShuffleLine } from '@remixicon/react'
import { useNavigate } from 'react-router'
import { Thumbnail } from '~/components/Figure'
import { BigButton, Dim, Tap } from '~/components/kit'
import MoveSheet from '~/components/MoveSheet'
import Sheet from '~/components/Sheet'
import { unlockAudio } from '~/lib/cues'
import type { Move } from '~/lib/moves'
import { ROUTINES, VARIETY } from '~/lib/routines'
import { updateDraft, useStore } from '~/lib/store'
import {
    estimateMinutes,
    lastDone,
    levelOf,
    readyToProgress,
    stepsOf,
    workoutOf,
    type Draft,
} from '~/lib/training'

/** Today's strength workout before it starts: look it over, change it, go. */
export default function StrengthPlan({ draft }: { draft: Draft }) {
    const state = useStore()
    const navigate = useNavigate()
    const { routine, moves } = workoutOf(state, draft)
    const steps = stepsOf(state, draft)
    const done = steps.filter(s => s.row.done).length

    const choose = (id: string) =>
        updateDraft(d => ({ routine: id, shuffle: d.shuffle + 1, swaps: {} }))

    function surprise() {
        const others = VARIETY.filter(r => r.id !== routine.id)
        choose(others[Math.floor(Math.random() * others.length)].id)
    }

    return (
        <>
            <section className="my-4 border border-neon/60 bg-card p-4 shadow-[0_0_24px_color-mix(in_oklch,var(--neon)_18%,transparent)]">
                <Dim className="my-0">
                    Strength · {estimateMinutes(state.prefs, steps)} min ·{' '}
                    {steps.length} sets
                </Dim>
                <h2 className="mt-1 text-2xl font-semibold">{routine.name}</h2>
                <Dim className="mb-4">{routine.note}</Dim>
                <BigButton
                    onClick={() => {
                        unlockAudio()
                        updateDraft(d => ({
                            startedAt: d.startedAt ?? Date.now(),
                        }))
                        void navigate('/workout', { viewTransition: true })
                    }}
                >
                    {done
                        ? `Resume · ${done} of ${steps.length} sets done`
                        : 'Start workout'}
                </BigButton>
                <div className="mt-2 grid grid-cols-2 gap-2">
                    <Tap onClick={surprise}>
                        <RiShuffleLine /> Surprise me
                    </Tap>
                    <Sheet
                        title="Choose a routine"
                        trigger={open => (
                            <Tap aria-haspopup="dialog" onClick={open}>
                                All routines
                            </Tap>
                        )}
                    >
                        {({ close }) => (
                            <ul>
                                {ROUTINES.map(r => (
                                    <li key={r.id}>
                                        <Tap
                                            on={r.id === routine.id}
                                            className="mb-2 h-auto w-full flex-col items-start gap-0 py-3 text-left whitespace-normal"
                                            onClick={() => {
                                                choose(r.id)
                                                close()
                                            }}
                                        >
                                            <b>{r.name}</b>
                                            <span className="font-normal opacity-80">
                                                {r.note}
                                            </span>
                                        </Tap>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Sheet>
                </div>
            </section>
            <ul className="my-4 border bg-card">
                {moves.map(move => (
                    <li key={move.id} className="border-t first:border-t-0">
                        <MoveSheet
                            move={move}
                            trigger={open => <Row move={move} open={open} />}
                        />
                    </li>
                ))}
            </ul>
        </>
    )
}

function Row({ move, open }: { move: Move; open: () => void }) {
    const state = useStore()
    const index = levelOf(state.prefs, move)
    const level = move.levels[index]
    const last = lastDone(state.log, move.id, index)
    return (
        <button
            type="button"
            aria-haspopup="dialog"
            onClick={open}
            className="flex w-full items-center gap-3 p-3 text-left active:bg-muted"
        >
            <Thumbnail form={level.form} />
            <span className="min-w-0 flex-1">
                <span className="block text-sm leading-snug font-semibold">
                    {level.name}
                </span>
                <span className="block text-xs text-muted-foreground">
                    {state.prefs.sets} × {level.min}–{level.max} {level.unit}
                    {last && ` · last ${last.item.sets.join(', ')}`}
                </span>
                {readyToProgress(state, move) && (
                    <span className="block text-xs text-neon-2">
                        ▲ Ready for more
                    </span>
                )}
            </span>
            <RiArrowRightSLine className="size-5 text-muted-foreground" />
        </button>
    )
}
