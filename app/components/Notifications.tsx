import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Card, Dim, Switch, Tap } from '~/components/kit'
import {
    disablePush,
    enablePush,
    pushStatus,
    testPush,
    type PushStatus,
} from '~/lib/push'
import { updatePrefs, useStore } from '~/lib/store'
import type { Reminders } from '~/lib/training'

const HELP: Partial<Record<PushStatus, string>> = {
    install:
        'On iPhone, first add this app to your Home Screen: tap Share, then Add to Home Screen. Open it from there and come back to this page.',
    blocked:
        'Notifications are blocked for this site. Allow them in your phone or browser settings, then come back.',
    unsupported: 'This browser does not support push notifications.',
}

export default function Notifications() {
    const { prefs } = useStore()
    const { reminders } = prefs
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
        try {
            const sent = await testPush()
            toast(sent ? 'Sent. It should arrive in seconds.' : 'Not delivered')
        } catch {
            toast("Can't reach the server")
        }
    }

    const help = status && HELP[status]
    return (
        <Card title="Notifications">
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
                    <Switch
                        label="Today's plan"
                        note="What is on, each training morning"
                        checked={reminders.plan}
                        onChange={plan => set({ plan })}
                    />
                    {reminders.plan && (
                        <Time
                            label="Plan at"
                            value={reminders.planAt}
                            onChange={planAt => set({ planAt })}
                        />
                    )}
                    <Switch
                        label="Nudge me"
                        note="Only if you haven't trained yet"
                        checked={reminders.nudge}
                        onChange={nudge => set({ nudge })}
                    />
                    <Switch
                        label="Sunday recap"
                        checked={reminders.recap}
                        onChange={recap => set({ recap })}
                    />
                    {(reminders.nudge || reminders.recap) && (
                        <Time
                            label="Nudge and recap at"
                            value={reminders.nudgeAt}
                            onChange={nudgeAt => set({ nudgeAt })}
                        />
                    )}
                    <Tap className="mt-3 w-full" onClick={() => void test()}>
                        Send a test
                    </Tap>
                </>
            )}
        </Card>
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
