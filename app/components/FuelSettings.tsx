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
