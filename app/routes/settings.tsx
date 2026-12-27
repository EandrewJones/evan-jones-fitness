import { useRef, type ReactNode } from 'react'
import { toast } from 'sonner'
import { Fold, Chips, Choice, Dim, Switch, Tap } from '~/components/kit'
import FuelSettings from '~/components/FuelSettings'
import Notifications from '~/components/Notifications'
import People from '~/components/People'
import WeekPlan from '~/components/WeekPlan'
import { EQUIPMENT, type Equipment } from '~/lib/moves'
import {
    importBackup,
    signOut,
    updatePrefs,
    useStore,
    useToday,
} from '~/lib/store'
import { disablePush } from '~/lib/push'
import { parseBackup } from '~/lib/training'

export default function Settings() {
    const { prefs, owner, user } = useStore()
    return (
        <>
            <h1 className="text-2xl font-semibold">Settings</h1>
            <Dim>Signed in as {user}</Dim>
            <Fold
                title="My equipment"
                hint={
                    (Object.keys(EQUIPMENT) as Equipment[])
                        .filter(key => prefs.equipment[key])
                        .map(key => EQUIPMENT[key])
                        .join(', ') || 'None'
                }
            >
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
            </Fold>
            <WeekPlan />
            <Notifications />
            <FuelSettings />
            <Fold
                title="Training"
                hint={`${prefs.sets} sets, ${prefs.rest} s rest`}
            >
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
                    note="Themed routines after the first strength day of the week. The first stays the same, so you can see progress."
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
                    label="Alternate sprints and intervals"
                    note="From week 5: every other interval day becomes sprints."
                    checked={prefs.sprintsOn}
                    onChange={sprintsOn => updatePrefs({ sprintsOn })}
                />
            </Fold>
            <Fold title="Progression">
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
            </Fold>
            <Fold
                title="Knee"
                hint={prefs.flare ? 'Flare-up' : prefs.knee ? 'On' : 'Off'}
            >
                <Switch
                    label="Train around a sore knee"
                    note="Asks how it feels after each session and eases off when it complains."
                    checked={prefs.knee}
                    onChange={knee => updatePrefs({ knee, flare: false })}
                />
                {prefs.knee && (
                    <>
                        <Switch
                            label="Knee flare-up"
                            note="Leaves out everything that loads the knee and makes interval days easy."
                            checked={prefs.flare}
                            onChange={flare => updatePrefs({ flare })}
                        />
                        <List>
                            <li>
                                During exercise: up to about 3 out of 10 is
                                acceptable. Sharper than that: less depth, less
                                load, or skip.
                            </li>
                            <li>
                                After: back to baseline within 24 hours, or step
                                back one level next time.
                            </li>
                            <li>
                                Flare-up: turn on flare mode. Return at the
                                previous level once stairs are pain-free.
                            </li>
                            <li>
                                After 3–4 calm weeks: lower the box a few
                                centimetres at a time; reintroduce shallow
                                reverse lunges.
                            </li>
                            <li>
                                Swelling, locking, catching or giving way: stop
                                and get it examined.
                            </li>
                        </List>
                    </>
                )}
            </Fold>
            {owner && <People />}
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
            // Or this phone would go on getting this person's reminders.
            await disablePush().catch(() => {})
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
        <Fold title="Backup">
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
        </Fold>
    )
}
