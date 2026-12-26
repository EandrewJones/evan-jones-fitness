import { useState } from 'react'
import { toast } from 'sonner'
import { BigButton, Card, Chips, Dim, Tap } from '~/components/kit'
import FormSheet from '~/components/FormSheet'
import MoveCard from '~/components/MoveCard'
import RowSession from '~/components/RowSession'
import { skipRest } from '~/lib/rest'
import {
    addSession,
    getStore,
    updateDraft,
    useStore,
    useToday,
} from '~/lib/store'
import {
    activeMoves,
    draftFor,
    niceDate,
    sessionFrom,
    TYPES,
    weekCount,
    type Draft,
    type SessionType,
} from '~/lib/training'

export default function Today() {
    const state = useStore()
    const today = useToday()
    const draft = draftFor(state, today)
    const { type, planned } = draft

    return (
        <>
            <h1 className="text-2xl font-semibold">{niceDate(today)}</h1>
            <Dim>
                Today: <b className="text-foreground">{TYPES[type]}</b>
                {type !== planned && ` (planned: ${TYPES[planned]})`} ·{' '}
                {weekCount(state.log, today)} of 6 this week
            </Dim>
            {state.prefs.flare && (
                <div className="my-3 border-l-2 border-destructive bg-destructive/10 p-3 text-sm">
                    <b>Flare-up mode is on.</b> No squats. Keep deadlifts,
                    bridges, upper body and hip work. Row easy at a short slide
                    only if pain-free, otherwise walk on flat ground. No
                    intervals. Turn it off in Settings once stairs are
                    pain-free.
                </div>
            )}
            {draft.finished ? (
                <Card>
                    <h3 className="font-semibold">Session logged ✓</h3>
                    <Dim>{TYPES[type]} saved to your history.</Dim>
                </Card>
            ) : type === 'off' ? (
                <Card>
                    <h3 className="font-semibold">Rest day</h3>
                    <Dim>Nothing scheduled. An easy walk is fine.</Dim>
                </Card>
            ) : (
                <>
                    {type === 'strength' ? (
                        <StrengthSession draft={draft} />
                    ) : (
                        <RowSession key={type} type={type} draft={draft} />
                    )}
                    <BigButton onClick={() => finish(today)}>
                        Finish and log session
                    </BigButton>
                </>
            )}
            <Swap draft={draft} />
        </>
    )
}

function finish(today: string) {
    const state = getStore()
    const draft = draftFor(state, today)
    const session = sessionFrom(state, draft, crypto.randomUUID())
    if (!session) {
        toast('Tick at least one set first')
        return
    }
    addSession(session)
    updateDraft(() => ({ finished: true }))
    skipRest()
    window.scrollTo(0, 0)
    toast('Session logged')
}

function StrengthSession({ draft }: { draft: Draft }) {
    const { prefs } = useStore()
    return (
        <>
            {!prefs.equipment.kb && (
                <Dim>
                    No kettlebell selected, so today uses band and bodyweight
                    versions. Update your equipment in Settings when it arrives.
                </Dim>
            )}
            <Card title="Warm-up · 5 min">
                <p className="mb-3">
                    15 banded clamshells per side, 10 glute bridges, 10 banded
                    lateral steps each way.
                </p>
                <Chips>
                    {draft.warm.map((done, i) => (
                        <Tap
                            key={i}
                            on={done}
                            onClick={() =>
                                updateDraft(d => ({
                                    warm: d.warm.map((w, j) =>
                                        j === i ? !w : w
                                    ),
                                }))
                            }
                        >
                            Round {i + 1}
                            {done && ' ✓'}
                        </Tap>
                    ))}
                </Chips>
                <div className="mt-3">
                    <Chips>
                        <FormSheet
                            form="clam"
                            title="Clamshell"
                            label="Clamshell form"
                        />
                        <FormSheet
                            form="bridge"
                            title="Glute bridge"
                            label="Glute bridge form"
                        />
                        <FormSheet
                            form="latstep"
                            title="Lateral steps"
                            label="Lateral steps form"
                        />
                    </Chips>
                </div>
            </Card>
            {[1, 2, 3].map(pair => {
                const moves = activeMoves(prefs).filter(m => m.pair === pair)
                return (
                    <Card
                        key={pair}
                        title={`Pair ${pair} · ${moves.length > 1 ? 'alternate, ' : ''}rest ~60 s`}
                    >
                        {moves.map(move => (
                            <MoveCard key={move.id} move={move} draft={draft} />
                        ))}
                    </Card>
                )
            })}
            <Dim className="mb-4">
                Stop each set with 1–3 good reps left. Pain above 3 out of 10:
                reduce depth or load, or skip the move.
            </Dim>
        </>
    )
}

function Swap({ draft }: { draft: Draft }) {
    const [open, setOpen] = useState(false)

    function choose(type: SessionType) {
        setOpen(false)
        // A fresh draft. `swapped` keeps the schedule from changing it back.
        updateDraft(() => ({
            type,
            swapped: true,
            finished: false,
            sets: {},
            warm: [false, false],
            minutes: null,
            meters: '',
        }))
        window.scrollTo(0, 0)
    }

    return (
        <>
            <div className="mt-5 text-center">
                <Tap aria-expanded={open} onClick={() => setOpen(!open)}>
                    {open
                        ? 'Close'
                        : draft.finished
                          ? 'Log another session today'
                          : 'Not doing this today?'}
                </Tap>
            </div>
            {open && (
                <Card title="Do this instead">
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
                    <Dim>A swap is logged along with what was planned.</Dim>
                </Card>
            )}
        </>
    )
}
