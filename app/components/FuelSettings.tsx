import { Choice, Dim, Fold, Heading, Switch, Tap } from '~/components/kit'
import WeightField from '~/components/WeightField'
import {
    DEFAULT_FUEL,
    litres,
    PORTIONS,
    proteinPortion,
    type Fuel,
} from '~/lib/fuel'
import { updatePrefs, useStore } from '~/lib/store'

const DIETS = [
    ['any', 'Anything'],
    ['vegetarian', 'Veggie'],
    ['vegan', 'Vegan'],
] as const
const MEALS = [
    ['breakfast', 'Breakfast'],
    ['lunch', 'Lunch'],
    ['snack', 'Snack'],
    ['dinner', 'Dinner'],
] as const
const GOALS = [2000, 2500, 3000, 3500].map(
    ml => [ml, litres(ml)] as [number, string]
)

export default function FuelSettings() {
    const { fuel } = useStore().prefs
    const set = (patch: Partial<Fuel>) =>
        fuel && updatePrefs({ fuel: { ...fuel, ...patch } })
    const portion = fuel && proteinPortion(fuel.kg)
    return (
        <Fold title="Food and water" hint={fuel ? 'On' : 'Off'}>
            <WeightField
                kg={fuel?.kg}
                onChange={kg =>
                    kg &&
                    updatePrefs({
                        fuel: { ...DEFAULT_FUEL, ...fuel, kg },
                        fuelAsked: true,
                    })
                }
            />
            {!fuel && <Dim>Enter your weight to turn this on.</Dim>}
            {fuel && portion && (
                <>
                    <Dim>
                        Protein: {PORTIONS} portions of about {portion} g a day.
                    </Dim>
                    <Heading className="mt-4">I eat</Heading>
                    <Choice
                        label="Diet"
                        options={DIETS}
                        value={fuel.diet}
                        onChange={diet => set({ diet })}
                    />
                    <Switch
                        label="Dairy-free"
                        checked={fuel.dairyFree}
                        onChange={dairyFree => set({ dairyFree })}
                    />
                    <Switch
                        label="Low FODMAP"
                        note="Suitable ideas, and portion tips for your usual meals"
                        checked={fuel.lowFodmap}
                        onChange={lowFodmap => set({ lowFodmap })}
                    />
                    <Heading className="mt-4">My usual meals</Heading>
                    <Dim>
                        Leave one empty to get ideas instead. Reminders show
                        what you write here.
                    </Dim>
                    {MEALS.map(([meal, label]) => (
                        <label
                            key={meal}
                            className="mb-3 block text-sm text-muted-foreground"
                        >
                            {label}
                            <input
                                // Starts over when another device changes it.
                                key={fuel.usual[meal]}
                                defaultValue={fuel.usual[meal]}
                                maxLength={100}
                                onBlur={e => {
                                    const text = e.target.value
                                        .trim()
                                        .replace(/\.+$/, '')
                                    if (text === (fuel.usual[meal] ?? ''))
                                        return
                                    set({
                                        usual: {
                                            ...fuel.usual,
                                            [meal]: text || undefined,
                                        },
                                    })
                                }}
                                className="mt-1 h-11 w-full border border-input bg-background px-3 text-base text-foreground"
                            />
                        </label>
                    ))}
                    <Switch
                        label="Quick lunches"
                        note="Five minutes, no cooking"
                        checked={fuel.quickLunch}
                        onChange={quickLunch => set({ quickLunch })}
                    />
                    <label className="flex items-center justify-between py-2">
                        Afternoon snack at
                        <input
                            type="time"
                            step={900}
                            value={fuel.snackAt}
                            onChange={e =>
                                e.target.value &&
                                set({ snackAt: e.target.value })
                            }
                            className="h-11 border border-input bg-background px-3 text-base"
                        />
                    </label>
                    <Heading className="mt-4">Drinks a day</Heading>
                    <Choice
                        label="Water goal"
                        options={GOALS}
                        value={fuel.waterGoal}
                        onChange={waterGoal => set({ waterGoal })}
                    />
                    <Dim>
                        Typical: about 3 L for men and 2.2 L for women, all
                        drinks included. More when it is hot or you sweat a lot;
                        no need to force it.
                    </Dim>
                    <Switch
                        label="I drink coffee"
                        note="Shows when to have the last one"
                        checked={fuel.coffee}
                        onChange={coffee => set({ coffee })}
                    />
                    <Switch
                        label="Food and water reminders"
                        note="After training, at lunch, and mid-afternoon if you are behind on water"
                        checked={fuel.remind}
                        onChange={remind => set({ remind })}
                    />
                    <Tap
                        className="mt-2 w-full"
                        onClick={() => updatePrefs({ fuel: null })}
                    >
                        Turn off food and water
                    </Tap>
                </>
            )}
        </Fold>
    )
}
