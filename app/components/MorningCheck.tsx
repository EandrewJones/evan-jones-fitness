import { Card, Choice, Dim, Tap } from '~/components/kit'
import { bedtime, lastCoffee, sayTime } from '~/lib/mornings'
import { updatePrefs, useStore } from '~/lib/store'
import { useNow } from '~/lib/timer'
import { withDay, type Morning } from '~/lib/training'

const HOURS = [
    [4, '<5'],
    [5, '5'],
    [6, '6'],
    [7, '7'],
    [8, '8+'],
] as const
const ENERGY = [
    [1, '1'],
    [2, '2'],
    [3, '3'],
    [4, '4'],
    [5, '5'],
] as const
const YES_NO = [
    ['yes', 'Yes'],
    ['no', 'No'],
] as const

/** A few taps on waking: how the night went, and how much energy it gave. */
export default function MorningCheck({ today }: { today: string }) {
    const { prefs } = useStore()
    const hour = new Date(useNow() * 1000).getHours()
    const morning = prefs.mornings[today] ?? {}
    const hours = prefs.sleep[today]
    // By the afternoon nobody remembers how waking up felt.
    if (hour >= 12 || morning.done) return null

    const { reminders, fuel } = prefs
    const set = (patch: Morning) =>
        updatePrefs({
            mornings: withDay(prefs.mornings, today, { ...morning, ...patch }),
        })
    const questions = [
        ['bedOnTime', `In bed by ${sayTime(bedtime(reminders).lightsOut)}?`],
        ...(fuel?.coffee === false
            ? []
            : [
                  [
                      'lateCoffee',
                      `Coffee after ${sayTime(lastCoffee(reminders))}?`,
                  ] as const,
              ]),
        ['lateDinner', 'Dinner within 3 hours of bed?'],
    ] as const

    return (
        <Card title="This morning">
            <p className="mb-2">Hours of sleep last night?</p>
            <Choice
                label="Hours of sleep"
                options={HOURS}
                value={hours as 4 | undefined}
                onChange={value =>
                    updatePrefs({ sleep: withDay(prefs.sleep, today, value) })
                }
            />
            <p className="mt-4 mb-2">Energy when you got up?</p>
            <Choice
                label="Energy"
                options={ENERGY}
                value={morning.energy}
                onChange={energy => set({ energy })}
            />
            <div className="mt-1 flex justify-between text-xs text-muted-foreground">
                <span>Groggy</span>
                <span>Wide awake</span>
            </div>
            {morning.energy && (
                <>
                    <Dim className="mt-4">
                        Yesterday, to find what helps. Skip any you like.
                    </Dim>
                    {questions.map(([key, text]) => (
                        <div
                            key={key}
                            className="mb-2 flex items-center justify-between gap-3"
                        >
                            <span className="text-sm">{text}</span>
                            <div className="w-28 shrink-0">
                                <Choice
                                    label={text}
                                    options={YES_NO}
                                    value={
                                        morning[key] === undefined
                                            ? undefined
                                            : morning[key]
                                              ? 'yes'
                                              : 'no'
                                    }
                                    onChange={a => set({ [key]: a === 'yes' })}
                                />
                            </div>
                        </div>
                    ))}
                    <Tap
                        on
                        className="mt-2 w-full"
                        onClick={() => set({ done: true })}
                    >
                        Done
                    </Tap>
                </>
            )}
        </Card>
    )
}
