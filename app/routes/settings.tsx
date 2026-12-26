import type { ReactNode } from 'react'
import { toast } from 'sonner'
import { Card, Chips, Dim, Tap } from '~/components/kit'
import { EQUIPMENT, type Equipment } from '~/lib/moves'
import { signOut, updatePrefs, useStore } from '~/lib/store'

const WEEK = [
    ['Mon', 'Strength'],
    ['Tue', 'Row: 4×4 intervals'],
    ['Wed', 'Strength'],
    ['Thu', 'Row: easy 30–45 min'],
    ['Fri', 'Strength'],
    ['Sat', 'Row: easy 40–60 min, or hike'],
    ['Sun', 'Off'],
]

export default function Settings() {
    const { prefs } = useStore()
    return (
        <>
            <h1 className="text-2xl font-semibold">Settings</h1>
            <Card title="My equipment">
                <Chips>
                    {(Object.keys(EQUIPMENT) as Equipment[]).map(key => (
                        <Tap
                            key={key}
                            on={prefs.equipment[key]}
                            onClick={() =>
                                updatePrefs({
                                    equipment: {
                                        ...prefs.equipment,
                                        [key]: !prefs.equipment[key],
                                    },
                                })
                            }
                        >
                            {prefs.equipment[key] && '✓ '}
                            {EQUIPMENT[key]}
                        </Tap>
                    ))}
                </Chips>
                <Dim>
                    Tap what you have. Sessions switch to the matching exercises
                    automatically, and each movement keeps its own progress.
                </Dim>
            </Card>
            <Card title="Sets per movement">
                <Chips>
                    <Tap
                        on={prefs.sets === 2}
                        onClick={() => updatePrefs({ sets: 2 })}
                    >
                        2 sets (weeks 1–2)
                    </Tap>
                    <Tap
                        on={prefs.sets === 3}
                        onClick={() => updatePrefs({ sets: 3 })}
                    >
                        3 sets
                    </Tap>
                </Chips>
            </Card>
            <Card title="Options">
                <Chips>
                    <Tap
                        on={prefs.flare}
                        onClick={() => updatePrefs({ flare: !prefs.flare })}
                    >
                        Knee flare-up: {prefs.flare ? 'ON' : 'off'}
                    </Tap>
                    <Tap
                        on={prefs.sprintsOn}
                        onClick={() =>
                            updatePrefs({ sprintsOn: !prefs.sprintsOn })
                        }
                    >
                        Alternate sprints Tuesdays:{' '}
                        {prefs.sprintsOn ? 'ON' : 'off'}
                    </Tap>
                </Chips>
                <Dim>
                    Flare-up mode removes squats and replaces intervals with an
                    easy row. Turn sprints on from week 5; Tuesdays then
                    alternate between 4×4 intervals and sprints.
                </Dim>
            </Card>
            <Card title="Week">
                <dl className="grid grid-cols-[4rem_1fr] gap-y-2 text-sm">
                    {WEEK.map(([day, plan]) => (
                        <div key={day} className="contents">
                            <dt className="text-date">{day}</dt>
                            <dd>{plan}</dd>
                        </div>
                    ))}
                </dl>
                <Dim>Short week: drop Saturday first, then Friday.</Dim>
            </Card>
            <Card title="Progression">
                <List>
                    <li>Stop each set with 1–3 good reps left.</li>
                    <li>Add reps until every set hits the top of the range.</li>
                    <li>
                        Then move up one level (or to a heavier bell) and
                        restart at the bottom of the range.
                    </li>
                    <li>Change one thing at a time.</li>
                    <li>
                        Sprints replace every other interval day from week 5.
                    </li>
                </List>
            </Card>
            <Card title="Knee">
                <List>
                    <li>
                        During exercise: up to about 3 out of 10 is acceptable.
                        Sharper than that: less depth, less load, or skip.
                    </li>
                    <li>
                        After: back to baseline within 24 hours, or step back
                        one level next time.
                    </li>
                    <li>
                        Flare-up: turn on flare mode. Return at the previous
                        level once stairs are pain-free.
                    </li>
                    <li>
                        After 3–4 calm weeks: lower the box a few centimetres at
                        a time; reintroduce shallow reverse lunges.
                    </li>
                    <li>
                        Swelling, locking, catching or giving way: stop and get
                        it examined.
                    </li>
                </List>
            </Card>
            <SignOut />
        </>
    )
}

function List({ children }: { children: ReactNode }) {
    return (
        <ul className="list-disc space-y-1.5 pl-5 text-sm marker:text-neon">
            {children}
        </ul>
    )
}

function SignOut() {
    const { sync } = useStore()
    async function onClick() {
        const unsaved = sync !== 'synced'
        if (unsaved && !confirm('Unsaved changes will be lost. Sign out?')) {
            return
        }
        try {
            await signOut()
        } catch {
            toast("Can't reach the server")
        }
    }
    return (
        <div className="text-center">
            <Tap onClick={onClick}>Sign out</Tap>
        </div>
    )
}
