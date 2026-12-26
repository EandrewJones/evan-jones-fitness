import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Choice, Chips, Dim, Tap } from '~/components/kit'
import MoveList from '~/components/MoveList'
import Sheet from '~/components/Sheet'
import VideoList from '~/components/VideoList'
import { YOGA, type YogaFocus } from '~/lib/yoga'
import { MOVES, MUSCLES, type Muscle } from '~/lib/moves'
import { ROUTINES, type Routine } from '~/lib/routines'
import { updateDraft, useStore, useToday } from '~/lib/store'
import { blankDraft, blockedBy, workoutOf } from '~/lib/training'

const VIEWS = [
    ['exercises', 'Exercises'],
    ['routines', 'Routines'],
    ['yoga', 'Yoga'],
] as const

export default function Library() {
    const [view, setView] = useState<(typeof VIEWS)[number][0]>('exercises')
    return (
        <>
            <h1 className="mb-4 text-2xl font-semibold">Library</h1>
            <Choice
                label="Show"
                options={VIEWS}
                value={view}
                onChange={setView}
            />
            {view === 'exercises' && <Exercises />}
            {view === 'routines' && <Routines />}
            {view === 'yoga' && <Yoga />}
        </>
    )
}

function Exercises() {
    const { prefs } = useStore()
    const [muscle, setMuscle] = useState<Muscle | null>(null)
    const moves = MOVES.filter(m => !muscle || m.muscles.includes(muscle))
    return (
        <>
            <div className="my-4">
                <Chips>
                    <Tap on={!muscle} onClick={() => setMuscle(null)}>
                        All
                    </Tap>
                    {MUSCLES.map(m => (
                        <Tap
                            key={m}
                            on={m === muscle}
                            onClick={() => setMuscle(m)}
                        >
                            {m}
                        </Tap>
                    ))}
                </Chips>
            </div>
            <MoveList
                moves={moves}
                note={move => {
                    const blocked = blockedBy(prefs, move)
                    return blocked
                        ? `Not now: ${blocked}`
                        : `${move.muscles.join(', ')}${move.levels.length > 1 ? ` · ${move.levels.length} levels` : ''}`
                }}
            />
        </>
    )
}

function Routines() {
    return (
        <ul className="my-4 space-y-2">
            {ROUTINES.map(routine => (
                <li key={routine.id}>
                    <RoutineSheet routine={routine} />
                </li>
            ))}
        </ul>
    )
}

function RoutineSheet({ routine }: { routine: Routine }) {
    const state = useStore()
    const today = useToday()
    const navigate = useNavigate()
    const { moves } = workoutOf(state, {
        ...blankDraft(today, 'strength'),
        routine: routine.id,
    })
    return (
        <Sheet
            title={routine.name}
            trigger={open => (
                <Tap
                    aria-haspopup="dialog"
                    className="h-auto w-full flex-col items-start gap-0 bg-card py-3 text-left whitespace-normal"
                    onClick={open}
                >
                    <b>{routine.name}</b>
                    <span className="font-normal text-muted-foreground">
                        {routine.note}
                    </span>
                </Tap>
            )}
        >
            {() => (
                <>
                    <Dim className="mt-0">{routine.note}</Dim>
                    <MoveList
                        moves={moves}
                        note={move => move.muscles.join(', ')}
                    />
                    <Tap
                        on
                        className="mt-4 h-12 w-full"
                        onClick={() => {
                            updateDraft(d => ({
                                ...blankDraft(d.date, d.planned),
                                // Keeps sets already done today.
                                ...(d.type === 'strength' && !d.finished
                                    ? { rows: d.rows, warm: d.warm }
                                    : {}),
                                type: 'strength',
                                swapped: true,
                                routine: routine.id,
                            }))
                            void navigate('/', { viewTransition: true })
                        }}
                    >
                        Do this today
                    </Tap>
                </>
            )}
        </Sheet>
    )
}

function Yoga() {
    return (
        <ul className="my-4 space-y-2">
            {YOGA.map(focus => (
                <li key={focus.id}>
                    <YogaSheet focus={focus} />
                </li>
            ))}
        </ul>
    )
}

function YogaSheet({ focus }: { focus: YogaFocus }) {
    const navigate = useNavigate()
    return (
        <Sheet
            title={focus.name}
            trigger={open => (
                <Tap
                    aria-haspopup="dialog"
                    className="h-auto w-full flex-col items-start gap-0 bg-card py-3 text-left whitespace-normal"
                    onClick={open}
                >
                    <b>{focus.name}</b>
                    <span className="font-normal text-muted-foreground">
                        {focus.note}{' '}
                        {focus.videos.map(v => v.minutes).join(', ')} min.
                    </span>
                </Tap>
            )}
        >
            {() => (
                <>
                    <Dim className="mt-0">{focus.note}</Dim>
                    <VideoList videos={focus.videos} />
                    <Tap
                        on
                        className="mt-4 h-12 w-full"
                        onClick={() => {
                            updateDraft(d => ({
                                ...blankDraft(d.date, d.planned),
                                type: 'yoga',
                                swapped: d.planned !== 'yoga',
                                routine: focus.id,
                            }))
                            void navigate('/', { viewTransition: true })
                        }}
                    >
                        Do this today
                    </Tap>
                </>
            )}
        </Sheet>
    )
}
