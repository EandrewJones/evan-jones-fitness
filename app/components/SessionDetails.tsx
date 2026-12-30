import { Dim } from '~/components/kit'
import { findMove, type Move } from '~/lib/moves'
import { pace, sum, totals } from '~/lib/stats'
import { clock } from '~/lib/timer'
import { sessionName, TYPES, type Item, type Session } from '~/lib/training'

export const describe = (move: Move, item: Item) =>
    `${item.sets.join(', ')} ${move.levels[item.level]?.unit ?? ''}${item.w ? ` at ${item.w} kg` : ''}`

const EFFORT = ['', 'easy', 'fine', 'good', 'hard', 'max']

/** A session in a few words, the most useful first. */
export function factsOf(session: Session) {
    const { sets } = totals(session)
    const speed = pace(session)
    return [
        session.items ? `${sets} sets` : `${session.minutes} min`,
        session.seconds && clock(session.seconds),
        session.miles && `${session.miles} mi`,
        session.meters && `${session.meters} m`,
        speed && `${speed} per 500 m`,
        session.effort && `felt ${EFFORT[session.effort]}`,
        session.flare && 'flare-up mode',
        // Unnamed activities already use it as their name.
        session.note !== sessionName(session) && session.note,
        session.counts === false && 'not counted toward the week',
        session.planned && `instead of ${TYPES[session.planned].toLowerCase()}`,
    ].filter(Boolean)
}

/** Everything a session recorded. */
export default function SessionDetails({ session }: { session: Session }) {
    return (
        <>
            <Dim className="mt-0">{factsOf(session).join(' · ')}</Dim>
            {session.items?.map(item => {
                const move = findMove(item.id)
                return (
                    <div
                        key={`${item.id}${item.level}`}
                        className="border-t py-2 text-sm"
                    >
                        {move?.levels[item.level]?.name ?? item.id}
                        <div className="text-muted-foreground">
                            {move ? describe(move, item) : sum(item.sets)}
                        </div>
                    </div>
                )
            })}
        </>
    )
}
