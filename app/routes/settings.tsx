import { useRef, type ReactNode } from 'react'
import { toast } from 'sonner'
import { Card, Chips, Choice, Dim, Switch, Tap } from '~/components/kit'
import Notifications from '~/components/Notifications'
import { EQUIPMENT, type Equipment } from '~/lib/moves'
import {
    importBackup,
    signOut,
    updatePrefs,
    useStore,
    useToday,
} from '~/lib/store'
import { parseBackup } from '~/lib/training'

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
            <Notifications />
            <Card title="Training">
                <Setting label="Sets per exercise">
                    <Choice
                        label="Sets per exercise"
                        options={[
                            [2, '2'],
                            [3, '3'],
                        ]}
                        value={prefs.sets}
                        onChange={sets => updatePrefs({ sets })}
                    />
                </Setting>
                <Setting label="Rest between sets, seconds">
                    <Choice
                        label="Rest between sets"
                        options={[30, 45, 60, 90].map(n => [n, `${n}`])}
                        value={prefs.rest}
                        onChange={rest => updatePrefs({ rest })}
                    />
                </Setting>
                <Setting label="Sessions a week for a streak">
                    <Choice
                        label="Weekly goal"
                        options={[3, 4, 5, 6].map(n => [n, `${n}`])}
                        value={prefs.goal}
                        onChange={goal => updatePrefs({ goal })}
                    />
                </Setting>
                <Switch
                    label="Variety days"
                    note="Themed routines on Wednesday and Friday. Monday stays the same, so you can see progress."
                    checked={prefs.variety}
                    onChange={variety => updatePrefs({ variety })}
                />
                <Switch
                    label="Spoken cues"
                    note="Says what is next while you rest. May pause your music."
                    checked={prefs.voice}
                    onChange={voice => updatePrefs({ voice })}
                />
                <Switch
                    label="Alternate sprints on Tuesdays"
                    note="From week 5: every other interval day becomes sprints."
                    checked={prefs.sprintsOn}
                    onChange={sprintsOn => updatePrefs({ sprintsOn })}
                />
                <Switch
                    label="Knee flare-up"
                    note="Leaves out everything that loads the knee and makes interval days easy."
                    checked={prefs.flare}
                    onChange={flare => updatePrefs({ flare })}
                />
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
            <Backup />
            <SignOut />
        </>
    )
}

function Setting({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="mb-4">
            <div className="mb-2">{label}</div>
            {children}
        </div>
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

function Backup() {
    const { prefs, log } = useStore()
    const today = useToday()
    const input = useRef<HTMLInputElement>(null)

    function download() {
        const blob = new Blob([JSON.stringify({ prefs, log }, null, 1)], {
            type: 'application/json',
        })
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = `training-log-${today}.json`
        a.click()
        URL.revokeObjectURL(a.href)
    }

    async function upload(file: File) {
        try {
            const backup = parseBackup(await file.text())
            importBackup(backup)
            toast(`Imported ${backup.log.length} sessions`)
        } catch {
            toast('That file is not a training log')
        }
    }

    return (
        <Card title="Backup">
            <Dim className="mt-0 mb-3">
                Your log is saved to your account. Import adds sessions from a
                file and replaces your settings.
            </Dim>
            <Chips>
                <Tap onClick={download}>Export</Tap>
                <Tap onClick={() => input.current?.click()}>Import</Tap>
                <input
                    ref={input}
                    type="file"
                    accept="application/json,.json"
                    hidden
                    onChange={e => {
                        const file = e.target.files?.[0]
                        e.target.value = ''
                        if (file) void upload(file)
                    }}
                />
            </Chips>
        </Card>
    )
}
