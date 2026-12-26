// The guided workout: one set at a time, readable from the floor.
import {
    RiArrowGoBackLine,
    RiCloseLine,
    RiInformationLine,
} from '@remixicon/react'
import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router'
import Figure, { Thumbnail } from '~/components/Figure'
import FormSheet from '~/components/FormSheet'
import { BigButton, Dim, Tap } from '~/components/kit'
import MoveSheet from '~/components/MoveSheet'
import { doneCue, keepAwake, speak, unlockAudio } from '~/lib/cues'
import { FORMS } from '~/lib/forms'
import { isPerSide, isWeighted, shortName, type Move } from '~/lib/moves'
import {
    finishSession,
    getStore,
    updateDraft,
    updatePrefs,
    useStore,
    useToday,
} from '~/lib/store'
import {
    clock,
    extendRest,
    startHold,
    startRest,
    stopTimer,
    useNow,
    useTimer,
    type TimerView,
} from '~/lib/timer'
import {
    draftFor,
    lastDone,
    levelOf,
    rowsFor,
    rowsKey,
    stepsOf,
    type SetRow,
    type Step,
} from '~/lib/training'
import { cn } from '~/lib/utils'

/** Changes one set, starting from the latest state (timers call this late). */
function setRow(step: Step, patch: Partial<SetRow>) {
    updateDraft(draft => {
        const state = getStore()
        const key = rowsKey(step.move, levelOf(state.prefs, step.move))
        const rows = rowsFor(state, draft, step.move)
        return {
            rows: {
                ...draft.rows,
                [key]: rows.map((r, i) =>
                    i === step.index ? { ...r, ...patch } : r
                ),
            },
        }
    })
}

export default function Workout() {
    const state = useStore()
    const today = useToday()
    const timer = useTimer()
    const draft = draftFor(state, today)
    const steps = stepsOf(state, draft)
    const [skipped, setSkipped] = useState<string[]>([])
    const [warmupSkipped, setWarmupSkipped] = useState(false)
    const [lastKey, setLastKey] = useState<string | null>(null)

    useEffect(keepAwake, [])

    if (draft.finished || draft.type !== 'strength') {
        return <Navigate to="/" replace />
    }

    const undone = steps.filter(s => !s.row.done)
    const current = undone.find(s => !skipped.includes(s.key))
    const last = steps.find(s => s.key === lastKey && s.row.done)
    const warming =
        !warmupSkipped &&
        undone.length === steps.length &&
        !draft.warm.every(Boolean)

    function complete(step: Step, v = step.row.v) {
        doneCue()
        setRow(step, { v, done: true })
        setLastKey(step.key)
        const next = undone.find(
            s => s.key !== step.key && !skipped.includes(s.key)
        )
        if (!next) return
        const { prefs } = getStore()
        const cue = `${shortName(levelNow(next.move))}, ${next.row.v} ${next.row.v === 1 ? 'rep' : levelNow(next.move).unit === 'sec' ? 'seconds' : 'reps'}`
        if (prefs.voice) speak(`Rest. Next: ${cue}`)
        startRest(prefs.rest, () => prefs.voice && speak(`Go. ${cue}`))
    }

    return (
        <main className="mx-auto flex h-dvh max-w-xl flex-col gap-3 px-4 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <TopBar
                steps={steps}
                current={current}
                startedAt={draft.startedAt}
            />
            {warming ? (
                <Warmup
                    rounds={draft.warm}
                    onSkip={() => setWarmupSkipped(true)}
                />
            ) : timer?.kind === 'rest' && current ? (
                <Rest timer={timer} next={current} last={last} />
            ) : current ? (
                <SetView
                    // Slides in anew for each set.
                    key={current.key}
                    step={current}
                    timer={timer}
                    onDone={v => complete(current, v)}
                    onSkip={() => {
                        stopTimer()
                        setSkipped([
                            ...skipped,
                            ...undone
                                .filter(s => s.move.id === current.move.id)
                                .map(s => s.key),
                        ])
                    }}
                />
            ) : (
                <End
                    done={steps.length - undone.length}
                    skipped={undone.length}
                    onReturn={() => setSkipped([])}
                />
            )}
        </main>
    )
}

const levelNow = (move: Move) => move.levels[levelOf(getStore().prefs, move)]

function TopBar({
    steps,
    current,
    startedAt,
}: {
    steps: Step[]
    current: Step | undefined
    startedAt: number | null
}) {
    const now = useNow()
    const done = steps.filter(s => s.row.done).length
    return (
        <header className="flex items-center gap-3">
            <Link
                to="/"
                viewTransition
                aria-label="Leave workout; your sets are kept"
                className="-ml-2 grid size-11 place-items-center text-muted-foreground"
            >
                <RiCloseLine className="size-6" />
            </Link>
            <div
                className="flex flex-1 gap-1"
                role="img"
                aria-label={`${done} of ${steps.length} sets done`}
            >
                {steps.map(s => (
                    <span
                        key={s.key}
                        className={cn(
                            'h-1.5 flex-1 bg-secondary transition-[background-color]',
                            s.key === current?.key && 'bg-foreground',
                            s.row.done && 'bg-neon shadow-[0_0_6px_var(--neon)]'
                        )}
                    />
                ))}
            </div>
            <span className="w-14 text-right text-sm text-muted-foreground tabular-nums">
                {startedAt && clock(Math.max(0, now - startedAt / 1000))}
            </span>
        </header>
    )
}

const WARMUP = [
    { form: 'clam', name: 'Banded clamshells', count: '15 per side' },
    { form: 'bridge', name: 'Glute bridges', count: '10' },
    { form: 'latstep', name: 'Banded lateral steps', count: '10 each way' },
] as const

function Warmup({ rounds, onSkip }: { rounds: boolean[]; onSkip: () => void }) {
    const round = rounds.filter(Boolean).length
    return (
        <>
            <div
                className="slide-in min-h-0 flex-1 overflow-y-auto"
                key={round}
            >
                <h1 className="mt-2 text-3xl font-semibold">Warm-up</h1>
                <Dim>
                    Round {round + 1} of {rounds.length}
                </Dim>
                <ul>
                    {WARMUP.map(move => (
                        <li
                            key={move.form}
                            className="flex items-center gap-4 border-t py-3"
                        >
                            <Figure
                                form={FORMS[move.form]}
                                playing
                                className="h-20 w-25 shrink-0 border bg-background"
                            />
                            <div className="flex-1">
                                <div className="font-semibold">{move.name}</div>
                                <div className="text-lg text-neon tabular-nums">
                                    {move.count}
                                </div>
                            </div>
                            <FormSheet
                                form={move.form}
                                title={move.name}
                                label="Form"
                            />
                        </li>
                    ))}
                </ul>
            </div>
            <BigButton
                onClick={() => {
                    unlockAudio()
                    doneCue()
                    updateDraft(d => ({
                        warm: d.warm.map((w, i) => w || i === round),
                    }))
                }}
            >
                Round {round + 1} done
            </BigButton>
            <Tap variant="ghost" onClick={onSkip}>
                Skip warm-up
            </Tap>
        </>
    )
}

function SetView({
    step,
    timer,
    onDone,
    onSkip,
}: {
    step: Step
    timer: TimerView | null
    onDone: (v?: number) => void
    onSkip: () => void
}) {
    const { prefs, log } = useStore()
    const { move, row } = step
    const index = levelOf(prefs, move)
    const level = move.levels[index]
    const timed = level.unit === 'sec'
    const last = lastDone(log, move.id, index)
    const lastReps = last?.item.sets[step.index] ?? last?.item.sets.at(-1)
    const goal =
        lastReps === undefined
            ? `Aim for ${level.min} to ${level.max}`
            : lastReps >= level.max
              ? `Last time ${lastReps}: top of the range`
              : `Last time ${lastReps}. Try ${Math.min(level.max, lastReps + level.step)}`
    return (
        <>
            <div className="slide-in flex min-h-0 flex-1 flex-col">
                {timer ? (
                    <Ring
                        timer={timer}
                        label={
                            {
                                ready: 'Get ready',
                                hold: 'Hold',
                                switch: 'Switch sides',
                                rest: '',
                            }[timer.kind]
                        }
                    />
                ) : (
                    <Figure
                        form={FORMS[level.form]}
                        playing
                        className="min-h-0 flex-1"
                    />
                )}
                <div className="flex items-end gap-3 pt-2">
                    <div className="flex-1">
                        <div className="text-sm text-muted-foreground">
                            Set {step.index + 1} of {step.sets}
                            {isPerSide(level) && ' · each side'}
                        </div>
                        <h1 className="text-2xl leading-tight font-semibold">
                            {level.name.replace(' (per side)', '')}
                        </h1>
                        <div className="mt-1 text-sm text-neon">{goal}</div>
                    </div>
                    <MoveSheet
                        move={move}
                        trigger={open => (
                            <Tap
                                className="w-11 px-0"
                                aria-label="Form, level and swaps"
                                aria-haspopup="dialog"
                                onClick={open}
                            >
                                <RiInformationLine className="size-5" />
                            </Tap>
                        )}
                    />
                </div>
            </div>
            {isWeighted(level) && <Weight moveId={move.id} />}
            <Amount
                value={row.v}
                step={level.step}
                unit={timed ? 'seconds' : 'reps'}
                disabled={!!timer}
                onChange={v => setRow(step, { v })}
            />
            {timer ? (
                <BigButton
                    variant="outline"
                    onClick={() => {
                        const held =
                            timer.kind === 'hold'
                                ? timer.seconds - timer.left
                                : 0
                        stopTimer()
                        if (held >= 5) onDone(held)
                    }}
                >
                    Stop early
                </BigButton>
            ) : timed ? (
                <BigButton
                    className="h-18 w-full text-xl"
                    onClick={() =>
                        startHold(row.v, isPerSide(level), () => onDone())
                    }
                >
                    Start {row.v} seconds
                </BigButton>
            ) : (
                <BigButton
                    className="h-18 w-full text-xl"
                    onClick={() => onDone()}
                >
                    Done
                </BigButton>
            )}
            <Tap variant="ghost" onClick={onSkip}>
                Skip this exercise
            </Tap>
        </>
    )
}

function Amount({
    value,
    step,
    unit,
    disabled,
    onChange,
}: {
    value: number
    step: number
    unit: string
    disabled?: boolean
    onChange: (value: number) => void
}) {
    const button = 'size-16 px-0 text-3xl'
    return (
        <div className="flex items-center justify-between">
            <Tap
                className={button}
                disabled={disabled}
                aria-label={`Fewer ${unit}`}
                onClick={() => onChange(Math.max(step, value - step))}
            >
                −
            </Tap>
            <div className="text-center" role="status">
                <span className="text-6xl leading-none font-bold tabular-nums">
                    {value}
                </span>
                <span className="block text-sm text-muted-foreground">
                    {unit}
                </span>
            </div>
            <Tap
                className={button}
                disabled={disabled}
                aria-label={`More ${unit}`}
                onClick={() => onChange(value + step)}
            >
                +
            </Tap>
        </div>
    )
}

const BELLS = [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 40, 48]

function Weight({ moveId }: { moveId: string }) {
    const { prefs } = useStore()
    const kg = prefs.weights[moveId]
    const set = (value: number | undefined) =>
        value && updatePrefs({ weights: { ...prefs.weights, [moveId]: value } })
    return (
        <div className="flex items-center justify-between border-y py-2">
            <Tap
                aria-label="Lighter kettlebell"
                onClick={() => set(kg ? BELLS.findLast(b => b < kg) : 12)}
            >
                −
            </Tap>
            <span className="text-sm">
                Kettlebell: <b>{kg ? `${kg} kg` : 'not set'}</b>
            </span>
            <Tap
                aria-label="Heavier kettlebell"
                onClick={() => set(kg ? BELLS.find(b => b > kg) : 16)}
            >
                +
            </Tap>
        </div>
    )
}

function Rest({
    timer,
    next,
    last,
}: {
    timer: TimerView
    next: Step
    last: Step | undefined
}) {
    const { prefs } = useStore()
    const level = next.move.levels[levelOf(prefs, next.move)]
    const lastLevel = last?.move.levels[levelOf(prefs, last.move)]
    return (
        <>
            <Ring timer={timer} label="Rest" />
            <div className="slide-in flex items-center gap-4 border bg-card p-3">
                <Thumbnail form={level.form} />
                <div className="flex-1">
                    <div className="text-xs text-muted-foreground">
                        Next · set {next.index + 1} of {next.sets}
                    </div>
                    <div className="font-semibold">{level.name}</div>
                </div>
            </div>
            {last && lastLevel && (
                <div className="flex items-center gap-2 text-sm">
                    <span className="flex-1 text-muted-foreground">
                        Logged {last.row.v}{' '}
                        {lastLevel.unit === 'sec' ? 's' : 'reps'}
                    </span>
                    <Tap
                        className="w-11 px-0"
                        aria-label="Log fewer"
                        onClick={() =>
                            setRow(last, {
                                v: Math.max(
                                    lastLevel.step,
                                    last.row.v - lastLevel.step
                                ),
                            })
                        }
                    >
                        −
                    </Tap>
                    <Tap
                        className="w-11 px-0"
                        aria-label="Log more"
                        onClick={() =>
                            setRow(last, { v: last.row.v + lastLevel.step })
                        }
                    >
                        +
                    </Tap>
                    <Tap
                        aria-label="Undo that set"
                        onClick={() => {
                            stopTimer()
                            setRow(last, { done: false })
                        }}
                    >
                        <RiArrowGoBackLine /> Undo
                    </Tap>
                </div>
            )}
            <div className="grid grid-cols-[1fr_2fr] gap-2">
                <Tap className="h-18 text-lg" onClick={() => extendRest(15)}>
                    +15 s
                </Tap>
                <BigButton className="h-18 w-full text-xl" onClick={stopTimer}>
                    I'm ready
                </BigButton>
            </div>
        </>
    )
}

/** A big countdown that empties as time runs out. */
function Ring({ timer, label }: { timer: TimerView; label: string }) {
    const around = 2 * Math.PI * 46
    // Aims one tick ahead, so the smoothed ring closes as the count hits 0.
    const left = Math.max(0, timer.left - 1) / timer.seconds
    const work = timer.kind === 'hold'
    return (
        <div className="relative grid min-h-0 flex-1 place-items-center">
            <svg
                viewBox="0 0 100 100"
                className="absolute h-full w-full"
                aria-hidden
            >
                <circle
                    cx="50"
                    cy="50"
                    r="46"
                    className="fill-none stroke-secondary stroke-3"
                />
                <circle
                    // Refills at once when a new phase begins.
                    key={timer.kind}
                    cx="50"
                    cy="50"
                    r="46"
                    transform="rotate(-90 50 50)"
                    className={cn(
                        'ring-progress fill-none stroke-3',
                        work ? 'stroke-neon' : 'stroke-neon-2'
                    )}
                    strokeDasharray={around}
                    strokeDashoffset={around * (1 - left)}
                />
            </svg>
            <div className="text-center" role="timer">
                <div className="text-lg text-muted-foreground">{label}</div>
                <div className="text-8xl leading-none font-bold tabular-nums">
                    {timer.left}
                </div>
            </div>
        </div>
    )
}

function End({
    done,
    skipped,
    onReturn,
}: {
    done: number
    skipped: number
    onReturn: () => void
}) {
    return (
        <>
            <div className="slide-in grid min-h-0 flex-1 place-content-center text-center">
                <p className="logo text-4xl!">
                    <span className="logo-name">
                        {done ? 'Done' : 'Nothing yet'}
                    </span>
                </p>
                <Dim className="mt-4">
                    {done} sets finished
                    {skipped > 0 && `, ${skipped} skipped`}
                </Dim>
            </div>
            {done > 0 && (
                <BigButton
                    className="h-18 w-full text-xl"
                    onClick={() => finishSession()}
                >
                    Log workout
                </BigButton>
            )}
            {skipped > 0 && (
                <Tap onClick={onReturn}>Go back to skipped exercises</Tap>
            )}
        </>
    )
}
