import { Dim, Heading } from '~/components/kit'
import MoveList from '~/components/MoveList'
import VideoList from '~/components/VideoList'
import { RowPlan } from '~/components/RowSession'
import SessionDetails from '~/components/SessionDetails'
import { morningOf, sayTime } from '~/lib/mornings'
import { useStore, useToday } from '~/lib/store'
import {
    draftFor,
    estimateMinutes,
    levelOf,
    sessionName,
    stepsOf,
    TYPES,
    workoutOf,
    yogaOf,
} from '~/lib/training'

/** Any date: what was logged, or else what is planned. */
export default function DayPlan({ date }: { date: string }) {
    const state = useStore()
    const today = useToday()
    const logged = state.log.filter(s => s.date === date)
    if (logged.length) {
        return logged.map(session => (
            <section key={session.id} className="mb-6">
                <Heading>{sessionName(session)} · done</Heading>
                <SessionDetails session={session} />
            </section>
        ))
    }
    const draft = draftFor(state, date)
    const { type } = draft
    if (date < today) {
        return <Dim>Nothing logged. {TYPES[type]} was planned.</Dim>
    }
    if (type === 'off') {
        return (
            <Dim>
                Rest day. This is when you get stronger. Yoga is a good extra.
            </Dim>
        )
    }
    const morning = morningOf(state, date)
    const when = morning && <Dim>Best start {sayTime(morning.start)}</Dim>
    if (type === 'yoga') {
        const focus = yogaOf(state.prefs, draft)
        return (
            <>
                <h3 className="text-xl font-semibold">{focus.name}</h3>
                <Dim>{focus.note}</Dim>
                {when}
                <VideoList videos={focus.videos} />
            </>
        )
    }
    if (type !== 'strength') {
        return (
            <>
                {when}
                <RowPlan type={type} date={date} />
            </>
        )
    }
    const { routine, moves } = workoutOf(state, draft)
    const steps = stepsOf(state, draft)
    return (
        <>
            <h3 className="text-xl font-semibold">{routine.name}</h3>
            <Dim>{routine.note}</Dim>
            <Dim>
                {estimateMinutes(state.prefs, steps)} min · {steps.length} sets
                {morning && ` · best start ${sayTime(morning.start)}`}
            </Dim>
            <MoveList
                moves={moves}
                note={move => {
                    const level = move.levels[levelOf(state.prefs, move)]
                    return `${state.prefs.sets} × ${level.min}–${level.max} ${level.unit}`
                }}
            />
        </>
    )
}
