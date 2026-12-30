import { RiFireLine } from '@remixicon/react'
import { useState } from 'react'
import { BigButton, Card, Chips, Dim, Tap } from '~/components/kit'
import FuelCard from '~/components/FuelCard'
import LogActivity from '~/components/LogActivity'
import MorningCheck from '~/components/MorningCheck'
import SleepCheck from '~/components/SleepCheck'
import RowSession from '~/components/RowSession'
import StrengthPlan from '~/components/StrengthPlan'
import Summary, { StepBack } from '~/components/Summary'
import YogaSession from '~/components/YogaSession'
import WeekStrip from '~/components/WeekStrip'
import {
    finishSession,
    updateDraft,
    updateSession,
    useStore,
    useToday,
} from '~/lib/store'
import { morningOf, sayTime } from '~/lib/mornings'
import { weekStreak } from '~/lib/stats'
import { stopTimer } from '~/lib/timer'
import {
    blankDraft,
    draftFor,
    kneeCheckFor,
    niceDate,
    TYPES,
    type Draft,
    type Session,
    type SessionType,
} from '~/lib/training'

export default function Today() {
    const state = useStore()
    const today = useToday()
    const draft = draftFor(state, today)
    const { type, planned } = draft
    const streak = weekStreak(state.log, today, state.prefs.goal)
    const morning =
        draft.finished || planned === 'off' ? null : morningOf(state, today)
    const logged = state.log.find(s => s.id === draft.sessionId)

    return (
        <>
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">{niceDate(today)}</h1>
                {streak > 0 && (
                    <span className="flex items-center gap-1 text-sm text-neon">
                        <RiFireLine className="size-4" />
                        {streak}-week streak
                    </span>
                )}
            </div>
            <WeekStrip log={state.log} today={today} />
            {state.prefs.knee && <KneeCheck today={today} />}
            <MorningCheck today={today} />
            <SleepCheck draft={draft} />
            {state.prefs.flare && (
                <div className="my-3 border-l-2 border-destructive bg-destructive/10 p-3 text-sm">
                    <b>Flare-up mode is on.</b> Nothing here loads the knee. Row
                    easy at a short slide only if pain-free, otherwise walk on
                    flat ground. Turn it off in Settings once stairs are
                    pain-free.
                </div>
            )}
            {morning && (
                <Dim>
                    Best start {sayTime(morning.start)}. Latest{' '}
                    {sayTime(morning.latest)} to finish by{' '}
                    {sayTime(state.prefs.reminders.doneBy)}.
                </Dim>
            )}
            {type !== planned && !draft.finished && (
                <Dim>Instead of {TYPES[planned].toLowerCase()}</Dim>
            )}
            {draft.finished ? (
                logged ? (
                    <>
                        <Summary session={logged} />
                        {logged.type !== 'yoga' && (
                            <YogaOffer label="Cool down with yoga" />
                        )}
                    </>
                ) : (
                    <Card>
                        <h2 className="font-semibold">Done for today</h2>
                    </Card>
                )
            ) : type === 'off' ? (
                <Card>
                    <h2 className="text-2xl font-semibold">Rest day</h2>
                    <Dim>
                        This is when you get stronger. An easy walk is fine, and
                        so is gentle yoga.
                    </Dim>
                    <YogaOffer label="Do some yoga" />
                </Card>
            ) : type === 'strength' ? (
                <StrengthPlan draft={draft} />
            ) : (
                <>
                    {type === 'yoga' ? (
                        <YogaSession draft={draft} />
                    ) : (
                        <RowSession key={type} type={type} draft={draft} />
                    )}
                    <BigButton
                        onClick={() => {
                            finishSession()
                            window.scrollTo(0, 0)
                        }}
                    >
                        Finish and log session
                    </BigButton>
                </>
            )}
            <LogActivity />
            <FuelCard today={today} />
            <Swap draft={draft} />
        </>
    )
}

function YogaOffer({ label }: { label: string }) {
    return (
        <Tap
            className="w-full"
            onClick={() => {
                updateDraft(d => ({
                    ...blankDraft(d.date, d.planned),
                    type: 'yoga',
                    swapped: true,
                }))
                window.scrollTo(0, 0)
            }}
        >
            {label}
        </Tap>
    )
}

/** Asks once, the day after: the knee rules hang on that answer. */
function KneeCheck({ today }: { today: string }) {
    const { log } = useStore()
    const due = kneeCheckFor(log, today)
    const [sore, setSore] = useState<Session | null>(null)
    if (sore) return <StepBack session={sore} />
    if (!due) return null
    const answer = (kneeNext: 'ok' | 'sore') =>
        updateSession(due.id, { kneeNext })
    return (
        <Card>
            <p className="mb-3">How is the knee since {niceDate(due.date)}?</p>
            <div className="grid grid-cols-2 gap-2">
                <Tap onClick={() => answer('ok')}>Back to normal</Tap>
                <Tap
                    onClick={() => {
                        answer('sore')
                        setSore(due)
                    }}
                >
                    Still sore
                </Tap>
            </div>
        </Card>
    )
}

function Swap({ draft }: { draft: Draft }) {
    const [open, setOpen] = useState(false)

    function choose(type: SessionType) {
        setOpen(false)
        stopTimer()
        // A fresh draft. `swapped` keeps the schedule from changing it back.
        updateDraft(d => ({
            ...blankDraft(d.date, d.planned),
            type,
            swapped: true,
        }))
        window.scrollTo(0, 0)
    }

    return (
        <>
            <div className="mt-5 text-center">
                <Tap
                    variant="ghost"
                    aria-expanded={open}
                    onClick={() => setOpen(!open)}
                >
                    {open
                        ? 'Close'
                        : draft.finished
                          ? 'Log another session today'
                          : 'Do something else today'}
                </Tap>
            </div>
            {open && (
                <Card>
                    <Chips>
                        {(Object.keys(TYPES) as SessionType[]).map(type => (
                            <Tap
                                key={type}
                                on={!draft.finished && draft.type === type}
                                onClick={() => choose(type)}
                            >
                                {TYPES[type]}
                            </Tap>
                        ))}
                    </Chips>
                </Card>
            )}
        </>
    )
}
