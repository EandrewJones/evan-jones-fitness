import { useState } from 'react'
import { toast } from 'sonner'
import {
    BigButton,
    Chips,
    Choice,
    Dim,
    Heading,
    NumberField,
    Stepper,
    Switch,
    Tap,
} from '~/components/kit'
import Sheet from '~/components/Sheet'
import { EFFORT, KNEE } from '~/components/Summary'
import { logActivity, useStore, useToday } from '~/lib/store'
import { ACTIVITIES, niceDate, type Activity } from '~/lib/training'

/** Shorter outings don't count toward the week unless someone says so. */
const COUNTS_FROM = 30
const FIELD =
    'mt-1 h-11 w-full border border-input bg-background px-3 text-base text-foreground'

/** Logs exercise that was never in the plan, today or on an earlier day. */
export default function LogActivity() {
    return (
        <Sheet
            title="Log another activity"
            trigger={open => (
                <Tap className="mt-4 w-full" onClick={open}>
                    Log a walk, hike or other activity
                </Tap>
            )}
        >
            {({ playing, close }) => playing && <Form close={close} />}
        </Sheet>
    )
}

function Form({ close }: { close: () => void }) {
    const { prefs } = useStore()
    const today = useToday()
    const [activity, setActivity] = useState<Activity>('walk')
    const [date, setDate] = useState(today)
    const [minutes, setMinutes] = useState(30)
    const [miles, setMiles] = useState('')
    const [note, setNote] = useState('')
    const [effort, setEffort] = useState<number>()
    const [knee, setKnee] = useState<number>()
    const [chosen, setChosen] = useState<boolean>()
    const counts = chosen ?? minutes >= COUNTS_FROM

    function save() {
        logActivity({
            date,
            activity,
            minutes,
            counts,
            miles: Number(miles) > 0 ? Number(miles) : undefined,
            note: note.trim() || undefined,
            effort,
            knee,
        })
        toast(`${ACTIVITIES[activity]} logged for ${niceDate(date)}`)
        close()
        if (date === today) window.scrollTo(0, 0)
    }

    return (
        <>
            <Chips>
                {(Object.keys(ACTIVITIES) as Activity[]).map(id => (
                    <Tap
                        key={id}
                        on={id === activity}
                        aria-pressed={id === activity}
                        onClick={() => setActivity(id)}
                    >
                        {ACTIVITIES[id]}
                    </Tap>
                ))}
            </Chips>
            <label className="mt-4 block text-sm text-muted-foreground">
                Day
                <input
                    type="date"
                    max={today}
                    value={date}
                    onChange={e => {
                        const day = e.target.value
                        if (day && day <= today) setDate(day)
                    }}
                    className={FIELD}
                />
            </label>
            <Stepper
                label="Min"
                value={minutes}
                step={5}
                min={5}
                onChange={setMinutes}
            >
                <Tap onClick={() => setMinutes(minutes + 30)}>+30</Tap>
            </Stepper>
            <NumberField
                label="Miles (optional)"
                inputMode="decimal"
                step="any"
                value={miles}
                onChange={e => setMiles(e.target.value)}
            />
            <label className="mt-3 block text-sm text-muted-foreground">
                Details (optional)
                <input
                    value={note}
                    maxLength={100}
                    placeholder="With the dog, lots of hills"
                    onChange={e => setNote(e.target.value)}
                    className={FIELD}
                />
            </label>
            <Heading className="mt-5">How hard was it?</Heading>
            <Choice
                label="Effort"
                options={EFFORT}
                value={effort as 1 | undefined}
                onChange={setEffort}
            />
            {prefs.knee && (
                <>
                    <Heading className="mt-5">Worst knee pain, 0 to 10</Heading>
                    <Choice
                        label="Knee pain"
                        options={KNEE}
                        value={knee}
                        onChange={setKnee}
                    />
                </>
            )}
            <Switch
                label="Counts toward my week"
                note="Adds to your weekly goal and streak"
                checked={counts}
                onChange={setChosen}
            />
            {counts && date === today && (
                <Dim>
                    Marks today as done and stops today's workout reminders.
                </Dim>
            )}
            <BigButton onClick={save}>Log it</BigButton>
        </>
    )
}
