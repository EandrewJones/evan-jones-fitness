import { useState } from 'react'
import { Link } from 'react-router'
import { Card, Dim, Heading, Tap } from '~/components/kit'
import WeightField from '~/components/WeightField'
import {
    DEFAULT_FUEL,
    fuelPlan,
    litres,
    NO_INTAKE,
    PORTIONS,
    proteinPortion,
    type Fuel,
    type Intake,
} from '~/lib/fuel'
import { sayTime } from '~/lib/mornings'
import { updatePrefs, useStore } from '~/lib/store'
import { useNow } from '~/lib/timer'
import { cn } from '~/lib/utils'

/** Food and water for the day: what is next, and a quick tally. */
export default function FuelCard({ today }: { today: string }) {
    const { prefs } = useStore()
    if (prefs.fuel) return <Day today={today} fuel={prefs.fuel} />
    return prefs.fuelAsked ? null : <SetUp />
}

function SetUp() {
    const [kg, setKg] = useState(0)
    return (
        <Card title="Food and water">
            <p>
                What to eat and drink through the day, timed to your training.
            </p>
            <WeightField onChange={setKg} />
            <Dim>
                For healthy adults. If you are pregnant, or have kidney or heart
                trouble or a fluid limit, follow your doctor instead.
            </Dim>
            <div className="grid grid-cols-2 gap-2">
                <Tap
                    on
                    disabled={!kg}
                    onClick={() =>
                        updatePrefs({
                            fuel: { ...DEFAULT_FUEL, kg },
                            fuelAsked: true,
                        })
                    }
                >
                    Turn on
                </Tap>
                <Tap onClick={() => updatePrefs({ fuelAsked: true })}>
                    No thanks
                </Tap>
            </div>
        </Card>
    )
}

function Day({ today, fuel }: { today: string; fuel: Fuel }) {
    const state = useStore()
    const plan = fuelPlan(state, fuel, today)
    const now = new Date(useNow() * 1000).toTimeString().slice(0, 5)
    // The latest thing due, until the next one is.
    const current = plan.findLast(s => s.at <= now) ?? plan[0]
    const intake = state.prefs.intake[today] ?? NO_INTAKE

    function add(change: Partial<Intake>) {
        const kept = Object.entries(state.prefs.intake).sort().slice(-60)
        updatePrefs({
            intake: {
                ...Object.fromEntries(kept),
                [today]: { ...intake, ...change },
            },
        })
    }

    return (
        <Card title="Food and water">
            <p className="font-semibold">{current.title}</p>
            <Dim className="mt-1">{current.text}</Dim>
            {current.tip && <Dim>{current.tip}</Dim>}

            <div className="mt-4 flex items-baseline justify-between text-sm">
                <span>Water and other drinks</span>
                <span className="text-muted-foreground tabular-nums">
                    {litres(intake.ml)} of {litres(fuel.waterGoal)}
                </span>
            </div>
            <div className="my-2 h-2 bg-muted">
                <div
                    className="h-full bg-neon-2 transition-[width]"
                    style={{
                        width: `${Math.min(100, (intake.ml / fuel.waterGoal) * 100)}%`,
                    }}
                />
            </div>
            <div className="grid grid-cols-3 gap-2">
                <Tap onClick={() => add({ ml: intake.ml + 250 })}>+250 ml</Tap>
                <Tap onClick={() => add({ ml: intake.ml + 500 })}>+500 ml</Tap>
                <Tap
                    disabled={!intake.ml}
                    onClick={() => add({ ml: Math.max(0, intake.ml - 250) })}
                >
                    −250 ml
                </Tap>
            </div>

            <div className="mt-4 mb-2 flex items-baseline justify-between text-sm">
                <span>Protein, {proteinPortion(fuel.kg)} g each</span>
                <span className="text-muted-foreground tabular-nums">
                    {intake.protein} of {PORTIONS}
                </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
                {Array.from({ length: PORTIONS }, (_, i) => (
                    <Tap
                        key={i}
                        on={i < intake.protein}
                        aria-label={`Protein portion ${i + 1}`}
                        // Tapping the last one again takes it back.
                        onClick={() =>
                            add({
                                protein: intake.protein === i + 1 ? i : i + 1,
                            })
                        }
                    >
                        {i < intake.protein ? '✓' : i + 1}
                    </Tap>
                ))}
            </div>

            <details className="mt-4">
                <summary className="flex min-h-11 cursor-pointer items-center text-sm text-neon">
                    The whole day
                </summary>
                <Heading className="sr-only">The whole day</Heading>
                <ol className="space-y-3 text-sm">
                    {plan.map(step => (
                        <li
                            key={step.id}
                            className={cn(
                                'grid grid-cols-[5rem_1fr] gap-2',
                                step.at < current.at && 'opacity-50'
                            )}
                        >
                            <span className="text-date tabular-nums">
                                {sayTime(step.at)}
                            </span>
                            <span>
                                <b>{step.title}</b>
                                <span className="block text-muted-foreground">
                                    {step.text}
                                    {step.tip && ` ${step.tip}`}
                                </span>
                            </span>
                        </li>
                    ))}
                </ol>
            </details>
            <Link
                to="/settings"
                className="flex min-h-11 items-center text-sm text-neon"
            >
                Diet, usual meals and times
            </Link>
        </Card>
    )
}
