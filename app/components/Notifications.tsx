import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Fold, Choice, Dim, Heading, Switch, Tap } from '~/components/kit'
import {
    disablePush,
    enablePush,
    pushStatus,
    testPush,
    type PushStatus,
} from '~/lib/push'
import { bedtime, sayTime } from '~/lib/mornings'
import { updatePrefs, useStore, useToday } from '~/lib/store'
import { addDays, niceDate, type Reminders } from '~/lib/training'

const HELP: Partial<Record<PushStatus, string>> = {
    install:
        'On iPhone, first add this app to your Home Screen: tap Share, then Add to Home Screen. Open it from there and come back to this page.',
    blocked:
        'Notifications are blocked for this site. Allow them in your phone or browser settings, then come back.',
    unsupported: 'This browser does not support push notifications.',
}

const KINDS = [
    ['wake', 'Morning plan', 'What is on, and when to start'],
    ['start', 'Time to train', 'Once you have had time to wake up'],
    ['last', 'Last call', 'The latest start that still finishes on time'],
    ['missed', 'Guilt', 'If you skipped. It gets worse each time.'],
    ['bed', 'Wind down', '45 minutes before lights out'],
    ['recap', 'Sunday recap', undefined],
] as const
const TONES = [
    ['kind', 'Kind'],
    ['firm', 'Firm'],
    ['ruthless', 'Ruthless'],
] as const
const SLEEP = [7, 7.5, 8].map(n => [n, `${n}`] as const)
const PAUSES = [
    [1, 'Today'],
    [3, '3 days'],
    [7, 'A week'],
] as const

export default function Notifications() {
    const { prefs } = useStore()
    const { reminders } = prefs
    const today = useToday()
    const paused = today < reminders.pausedUntil
    const [testing, setTesting] = useState(false)
    const [status, setStatus] = useState<PushStatus | null>(null)

    useEffect(() => {
        const check = () => void pushStatus().then(setStatus)
        check()
        // The answer can change in the phone's settings.
        document.addEventListener('visibilitychange', check)
        return () => document.removeEventListener('visibilitychange', check)
    }, [])

    const set = (patch: Partial<Reminders>) =>
        updatePrefs({ reminders: { ...reminders, ...patch } })

    async function toggle(on: boolean) {
        try {
            setStatus(await (on ? enablePush() : disablePush()))
        } catch {
            toast('Could not change notifications. Try again when online.')
        }
    }

    async function test() {
        setTesting(true)
        // Until the last one is out.
        setTimeout(() => setTesting(false), 30_000)
        try {
            const messages = await testPush()
            toast(
                messages
                    ? `${messages} are coming over the next 30 seconds. Lock your phone now.`
                    : 'Not delivered. Turn notifications off and on again.'
            )
        } catch {
            toast("Can't reach the server")
        }
    }

    const help = status && HELP[status]
    return (
        <>
            <Fold
                title="Mornings"
                hint={`Done by ${sayTime(reminders.doneBy)}`}
            >
                <Time
                    label="Up between"
                    value={reminders.wakeFrom}
                    onChange={wakeFrom => set({ wakeFrom })}
                />
                <Time
                    label="and"
                    value={reminders.wakeTo}
                    onChange={wakeTo => set({ wakeTo })}
                />
                <Time
                    label="Done training by"
                    value={reminders.doneBy}
                    onChange={doneBy => set({ doneBy })}
                />
                <p className="my-2 text-sm text-muted-foreground">
                    Sleep at least, hours
                </p>
                <Choice
                    label="Hours of sleep"
                    options={SLEEP}
                    value={reminders.sleepHours}
                    onChange={sleepHours => set({ sleepHours })}
                />
                <Dim>
                    Lights out by {sayTime(bedtime(reminders).lightsOut)}, so
                    even the earliest wake-up gets enough.
                </Dim>
            </Fold>
            <Fold
                title="Notifications"
                hint={
                    paused
                        ? 'Paused'
                        : status === 'on'
                          ? 'On'
                          : status
                            ? 'Off'
                            : ''
                }
            >
                {help ? (
                    <Dim className="my-0">{help}</Dim>
                ) : (
                    <Switch
                        label="Notify this phone"
                        checked={status === 'on'}
                        onChange={on => void toggle(on)}
                    />
                )}
                {status === 'on' && (
                    <>
                        <Heading className="mt-4 mb-1">Send me</Heading>
                        {KINDS.map(([key, label, note]) => (
                            <Switch
                                key={key}
                                label={label}
                                note={note}
                                checked={reminders[key]}
                                onChange={on => set({ [key]: on })}
                            />
                        ))}
                        {reminders.missed && (
                            <>
                                <Heading className="mt-4">Guilt level</Heading>
                                <Choice
                                    label="Guilt level"
                                    options={TONES}
                                    value={reminders.tone}
                                    onChange={tone => set({ tone })}
                                />
                            </>
                        )}
                        <Heading className="mt-6">Sick or travelling?</Heading>
                        {paused ? (
                            <Tap
                                className="w-full"
                                onClick={() => set({ pausedUntil: '' })}
                            >
                                Paused until {niceDate(reminders.pausedUntil)}.
                                Resume
                            </Tap>
                        ) : (
                            <Choice
                                label="Pause reminders"
                                options={PAUSES}
                                value={undefined as 1 | undefined}
                                onChange={days =>
                                    set({ pausedUntil: addDays(today, days) })
                                }
                            />
                        )}
                        <Tap
                            className="mt-3 w-full"
                            disabled={testing}
                            onClick={() => void test()}
                        >
                            {testing ? 'Sending…' : 'Test all messages'}
                        </Tap>
                    </>
                )}
            </Fold>
        </>
    )
}

function Time({
    label,
    value,
    onChange,
}: {
    label: string
    value: string
    onChange: (value: string) => void
}) {
    return (
        <label className="flex items-center justify-between py-2 text-sm text-muted-foreground">
            {label}
            <input
                type="time"
                step={900}
                value={value}
                onChange={e => e.target.value && onChange(e.target.value)}
                className="h-11 border border-input bg-background px-3 text-base text-foreground"
            />
        </label>
    )
}
