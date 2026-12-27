// Food and water: how much, and when in the day. Sources are in README.md.
// General advice for healthy adults; nothing here counts calories.
import { bedtime, morningOf, toMinutes, toTime } from './mornings'
import type { State } from './training'

export type Diet = 'any' | 'vegetarian' | 'vegan'
export interface Fuel {
    kg: number
    diet: Diet
    /** Drinks coffee, so wants to know when to stop. */
    coffee: boolean
    /** From all drinks, in ml. */
    waterGoal: number
    remind: boolean
}

export const DEFAULT_FUEL: Omit<Fuel, 'kg'> = {
    diet: 'any',
    coffee: true,
    waterGoal: 2500,
    remind: true,
}

/** One day's tally. */
export interface Intake {
    ml: number
    /** Meals and snacks with a full portion of protein. */
    protein: number
}
export const NO_INTAKE: Intake = { ml: 0, protein: 0 }

export const PORTIONS = 4
/** Coffee this long before lights out still costs sleep. */
const COFFEE_HOURS = 9

const round5 = (n: number) => Math.round(n / 5) * 5

/** Grams per portion: 1.6 g per kg a day over four, and never under 20 g. */
export const proteinPortion = (kg: number) =>
    Math.min(50, Math.max(20, round5((1.6 * kg) / PORTIONS)))

export const litres = (ml: number) => `${+(ml / 1000).toFixed(2)} L`

type Meal = 'breakfast' | 'lunch' | 'snack' | 'dinner'

// Each has very roughly 25 to 35 g of protein.
const IDEAS: Record<Diet, Record<Meal, string[]>> = {
    any: {
        breakfast: [
            'Greek yogurt (250 g) with oats and berries',
            'Three eggs on toast with a small Greek yogurt',
            'Smoked salmon and two eggs on toast',
        ],
        lunch: [
            'Chicken (120 g cooked), rice and vegetables',
            'A tin of tuna with beans and salad',
            'Turkey and cheese sandwich with a glass of milk',
        ],
        snack: [
            'Cottage cheese (200 g) and fruit',
            'A protein shake and a banana',
        ],
        dinner: [
            'Salmon (150 g), potatoes and greens',
            'Turkey or lean beef chilli with beans',
            'Chicken stir-fry with noodles',
        ],
    },
    vegetarian: {
        breakfast: [
            'Greek yogurt (250 g) with oats and berries',
            'Three eggs and beans on toast',
        ],
        lunch: [
            'Tofu (200 g) stir-fry with rice',
            'Lentil soup with cheese on toast',
        ],
        snack: [
            'Cottage cheese (200 g) and fruit',
            'A protein shake and a banana',
        ],
        dinner: [
            'Paneer and chickpea curry with rice',
            'Three-egg omelette with cheese and beans',
        ],
    },
    vegan: {
        breakfast: [
            'Tofu (200 g) scramble on toast',
            'Oats with soy milk and a scoop of pea protein',
        ],
        lunch: [
            'Tempeh (150 g) rice bowl',
            'Lentils (a big bowl) with quinoa and vegetables',
        ],
        snack: [
            'Pea-protein shake made with soy milk',
            'Edamame (200 g shelled)',
        ],
        dinner: [
            'Tofu and edamame stir-fry with rice',
            'Seitan with beans and vegetables',
        ],
    },
}

/** A different idea each day. */
export function ideaFor(diet: Diet, meal: Meal, date: string) {
    const ideas = IDEAS[diet][meal]
    return ideas[Number(date.slice(-2)) % ideas.length]
}

export interface FuelStep {
    id: 'wake' | 'before' | 'coffee' | Meal | 'evening'
    at: string
    title: string
    text: string
}

/** The day's food and drink, in order. */
export function fuelPlan(state: State, fuel: Fuel, date: string): FuelStep[] {
    const { reminders } = state.prefs
    const wake = toMinutes(reminders.wakeTo)
    const training = morningOf(state, date)
    const breakfast = training ? toMinutes(reminders.doneBy) : wake + 90
    const lights = toMinutes(bedtime(reminders).lightsOut)
    // Lights out after midnight belongs to this day's evening.
    const night = lights < 720 ? lights + 1440 : lights
    const grams = proteinPortion(fuel.kg)
    const meal = (id: Meal, title: string, at: number, more = '') => ({
        id,
        at,
        title,
        text: `About ${grams} g of protein. ${ideaFor(fuel.diet, id, date)}, for example.${more}`,
    })
    const steps = [
        {
            id: 'wake' as const,
            at: wake,
            title: 'Water first',
            text: 'A big glass, 300 to 500 ml. You wake up a little dry.',
        },
        training && {
            id: 'before' as const,
            at: toMinutes(training.start),
            title: 'Before training',
            text: 'Under an hour, you can train without eating. Hungry? A banana or toast is plenty.',
        },
        meal(
            'breakfast',
            training ? 'Refuel' : 'Breakfast',
            breakfast,
            training ? ' Add oats, bread or fruit, and drink to thirst.' : ''
        ),
        meal('lunch', 'Lunch', breakfast + 240, ' Half the plate vegetables.'),
        fuel.coffee && {
            id: 'coffee' as const,
            at: night - COFFEE_HOURS * 60,
            title: 'Last coffee',
            text: 'Later cups cut into sleep, even if you fall asleep fine.',
        },
        meal('snack', 'Snack and water', breakfast + 420),
        meal(
            'dinner',
            'Dinner',
            // Leaves time to digest before bed.
            Math.min(breakfast + 600, night - 180)
        ),
        {
            id: 'evening' as const,
            at: night - 90,
            title: 'Ease off the drinks',
            text: 'Sip if you are thirsty. Less now means fewer trips at night.',
        },
    ]
    return steps
        .filter(s => !!s)
        .sort((a, b) => a.at - b.at)
        .map(s => ({ ...s, at: toTime(s.at) }))
}
