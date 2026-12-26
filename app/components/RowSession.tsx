import {
    BigButton,
    Card,
    Chips,
    Dim,
    NumberField,
    Stepper,
    Tap,
} from '~/components/kit'
import {
    formatMs,
    pauseTimer,
    resetTimer,
    resumeTimer,
    setTimerTarget,
    startTimer,
    timerMs,
    useClock,
    type RowType,
} from '~/lib/clock'
import { updateDraft, updatePrefs, useStore } from '~/lib/store'
import { minutesOf, phasesFor, type Draft } from '~/lib/training'
import { cn } from '~/lib/utils'

export default function RowSession({
    type,
    draft,
}: {
    type: RowType
    draft: Draft
}) {
    const { prefs } = useStore()
    const minutes = minutesOf(prefs, draft)
    return (
        <>
            <Card title={TITLES[type]}>
                <Instructions type={type} />
                <Dim>
                    Knee: three-quarter slide, lower damper. Shorten the slide
                    further if the deep bend irritates it.
                </Dim>
                <TimerPanel type={type} />
            </Card>
            <Card title="Log it">
                <Stepper
                    label="Min"
                    value={minutes}
                    min={1}
                    onChange={v => updateDraft(() => ({ minutes: v }))}
                />
                <NumberField
                    label="Metres (optional)"
                    inputMode="numeric"
                    defaultValue={draft.meters}
                    onChange={e => {
                        const meters = e.target.value
                        updateDraft(() => ({ meters }))
                    }}
                />
            </Card>
        </>
    )
}

const TITLES = {
    easy: 'Easy row',
    intervals: '4×4 intervals',
    sprints: 'Sprints · from week 5',
}

function Instructions({ type }: { type: RowType }) {
    const { prefs } = useStore()
    if (type === 'intervals') {
        return (
            <p>
                10 min easy, then 4 × (4 min hard, 3 min easy), then 5 min easy.
                Hard means 90–95% of max heart rate: only a few words at a time.
            </p>
        )
    }
    if (type === 'sprints') {
        return (
            <>
                <p className="mb-3">
                    10 min easy, then rounds of 30 s all-out and 2:30 easy, then
                    5 min easy. Swap for every other interval day.
                </p>
                <Chips>
                    <span className="text-sm text-muted-foreground">
                        Rounds
                    </span>
                    {[4, 5, 6, 7, 8].map(n => (
                        <Tap
                            key={n}
                            on={prefs.sprintRounds === n}
                            onClick={() => {
                                resetTimer()
                                updateDraft(() => ({ minutes: null }))
                                updatePrefs({ sprintRounds: n })
                            }}
                        >
                            {n}
                        </Tap>
                    ))}
                </Chips>
            </>
        )
    }
    return (
        <>
            <p className="mb-3">
                Steady, conversational pace (roughly 60–70% of max heart rate).
                A hike or easy trail run also counts on Saturday.
            </p>
            <Chips>
                <span className="text-sm text-muted-foreground">
                    Target min
                </span>
                {[30, 45, 60].map(n => (
                    <Tap
                        key={n}
                        on={prefs.easyTarget === n}
                        onClick={() => {
                            setTimerTarget(n * 60_000)
                            updateDraft(() => ({ minutes: null }))
                            updatePrefs({ easyTarget: n })
                        }}
                    >
                        {n}
                    </Tap>
                ))}
            </Chips>
        </>
    )
}

function TimerPanel({ type }: { type: RowType }) {
    const { prefs } = useStore()
    const { timer: current, now } = useClock()
    const timer = current?.kind === type ? current : null
    const easy = type === 'easy'

    const phase = timer?.phases[timer.index]
    const next = timer?.phases[timer.index + 1]
    let label = 'Ready'
    let detail = ''
    if (timer?.status === 'done') label = 'Done'
    else if (timer && easy) {
        label = timer.status === 'running' ? 'Rowing' : 'Paused'
        detail = `Target ${prefs.easyTarget} min`
    } else if (timer && phase) {
        label = phase.label + (timer.status === 'paused' ? ' (paused)' : '')
        detail = next ? `Next: ${next.label}` : 'Last block'
    }

    const start = () =>
        startTimer(
            type,
            type === 'easy' ? [] : phasesFor(type, prefs.sprintRounds),
            prefs.easyTarget * 60_000
        )

    function pause() {
        if (timer && easy) {
            const minutes = Math.max(
                1,
                Math.round(timerMs(timer, Date.now()) / 60_000)
            )
            updateDraft(() => ({ minutes }))
        }
        pauseTimer()
    }

    const hard = phase?.kind === 'hard' && timer?.status !== 'done'
    return (
        <div className="mt-4 text-center">
            <div
                className={cn(
                    'text-lg font-semibold',
                    timer && (hard ? 'text-chart-2' : 'text-neon-2')
                )}
            >
                {label}
            </div>
            <div className="text-7xl font-bold tabular-nums" role="timer">
                {timer
                    ? formatMs(timerMs(timer, now), easy)
                    : easy
                      ? '0:00'
                      : '10:00'}
            </div>
            <Dim className="min-h-6">{detail}</Dim>
            {!timer || timer.status === 'done' ? (
                <BigButton onClick={start}>
                    {timer ? 'Restart timer' : 'Start timer'}
                </BigButton>
            ) : (
                <div className="flex gap-2">
                    {timer.status === 'running' ? (
                        <Tap className="flex-1" onClick={pause}>
                            Pause
                        </Tap>
                    ) : (
                        <Tap className="flex-1" onClick={resumeTimer}>
                            Resume
                        </Tap>
                    )}
                    <Tap onClick={resetTimer}>Reset</Tap>
                </div>
            )}
        </div>
    )
}
