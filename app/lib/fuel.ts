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
    dairyFree: boolean
    lowFodmap: boolean
    /** Lunch has to be ready in five minutes. */
    quickLunch: boolean
    /** HH:MM; worth setting to just before a busy stretch. */
    snackAt: string
    /** What they normally have, in their words. Missing means show ideas. */
    usual: Partial<Record<Meal, string>>
}

export const DEFAULT_FUEL: Omit<Fuel, 'kg'> = {
    diet: 'any',
    coffee: true,
    waterGoal: 2500,
    remind: true,
    dairyFree: false,
    lowFodmap: false,
    quickLunch: false,
    snackAt: '15:30',
    usual: {},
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

export type Meal = 'breakfast' | 'lunch' | 'snack' | 'dinner'

interface Idea {
    text: string
    /** The strictest diet it suits. */
    for: Diet
    dairy?: true
    /** Too much FODMAP in a normal portion. */
    fodmap?: true
    /** Five minutes, no cooking (or cooked ahead). */
    quick?: true
}

// Each has very roughly 25 to 35 g of protein.
const IDEAS: Record<Meal, Idea[]> = {
    breakfast: [
        {
            text: 'Greek yogurt (250 g) with oats and berries',
            for: 'vegetarian',
            dairy: true,
            fodmap: true,
        },
        {
            text: 'Smoked salmon and two eggs on toast',
            for: 'any',
        },
        { text: 'Four eggs with toast', for: 'vegetarian' },
        { text: 'Firm tofu (200 g) scramble on toast', for: 'vegan' },
        {
            text: 'Oats with soy milk and a scoop of pea protein',
            for: 'vegan',
            fodmap: true,
        },
    ],
    lunch: [
        {
            text: 'Leftover chicken (120 g) with microwave rice',
            for: 'any',
            quick: true,
        },
        {
            text: 'A tin of tuna on rice cakes, with cucumber',
            for: 'any',
            quick: true,
        },
        {
            text: 'Turkey and cheese sandwich with a glass of milk',
            for: 'any',
            dairy: true,
            fodmap: true,
            quick: true,
        },
        {
            text: 'Four boiled eggs, made ahead, with rice cakes',
            for: 'vegetarian',
            quick: true,
        },
        {
            text: 'Lentil soup with cheese on toast',
            for: 'vegetarian',
            dairy: true,
            fodmap: true,
        },
        {
            text: 'Cold firm tofu (200 g), soy sauce and microwave rice',
            for: 'vegan',
            quick: true,
        },
        { text: 'Tempeh (150 g) rice bowl', for: 'vegan' },
    ],
    snack: [
        {
            text: 'Cottage cheese (200 g) and fruit',
            for: 'vegetarian',
            dairy: true,
            fodmap: true,
        },
        { text: 'A tin of tuna or salmon with rice cakes', for: 'any' },
        { text: 'Sliced turkey (120 g) and an orange', for: 'any' },
        { text: 'Four boiled eggs, made ahead', for: 'vegetarian' },
        {
            text: 'Pea-protein shake made with soy milk',
            for: 'vegan',
            fodmap: true,
        },
        { text: 'Firm tofu (200 g), cubed, with soy sauce', for: 'vegan' },
    ],
    dinner: [
        { text: 'Salmon (150 g), potatoes and greens', for: 'any' },
        { text: 'Chicken stir-fry with rice', for: 'any' },
        {
            text: 'Turkey or lean beef chilli with beans',
            for: 'any',
            fodmap: true,
        },
        {
            text: 'Paneer and chickpea curry with rice',
            for: 'vegetarian',
            dairy: true,
            fodmap: true,
        },
        { text: 'Four-egg omelette with potatoes', for: 'vegetarian' },
        { text: 'Firm tofu (200 g) stir-fry with rice', for: 'vegan' },
        {
            text: 'Seitan with beans and vegetables',
            for: 'vegan',
            fodmap: true,
        },
    ],
}
const STRICTNESS: Diet[] = ['any', 'vegetarian', 'vegan']

/** The ideas that fit someone's diet and time. */
export function ideasFor(fuel: Fuel, meal: Meal) {
    return IDEAS[meal].filter(
        idea =>
            STRICTNESS.indexOf(idea.for) >= STRICTNESS.indexOf(fuel.diet) &&
            !(fuel.dairyFree && idea.dairy) &&
            !(fuel.lowFodmap && idea.fodmap) &&
            !(fuel.quickLunch && meal === 'lunch' && !idea.quick)
    )
}

/** A different idea each day. */
function ideaFor(fuel: Fuel, meal: Meal, date: string) {
    const ideas = ideasFor(fuel, meal)
    return ideas[Number(date.slice(-2)) % ideas.length].text
}

/** Small additions that lift a light meal's protein. */
const BOOST: Record<Diet, string> = {
    any: 'eggs, a tin of tuna or leftover chicken',
    vegetarian: 'eggs or firm tofu',
    vegan: 'firm tofu or tempeh',
}

// Portion advice for foods people name in their usual meals.
const PORTION_TIPS: [RegExp, string][] = [
    [
        /cashew|pistachio/i,
        'Cashews and pistachios are high FODMAP, so keep them small. Macadamias, walnuts and peanuts are easier.',
    ],
    [
        /raisin|sultana/i,
        'Raisins are fine to about a tablespoon, so stick to one serving.',
    ],
    [
        /banana/i,
        'Pick a firm banana. A ripe one is only low FODMAP up to a third.',
    ],
    [
        /granola|muesli/i,
        'Check the granola label for honey, inulin and chicory root.',
    ],
]

/** Advice on FODMAP portions. Kept out of notifications, which others see. */
function fodmapTip(fuel: Fuel, meal: Meal) {
    if (!fuel.lowFodmap) return undefined
    const usual = fuel.usual[meal] ?? ''
    const tips = PORTION_TIPS.filter(([food]) => food.test(usual)).map(
        ([, tip]) => tip
    )
    if (meal === 'dinner') {
        tips.push(
            'Onion and garlic are the usual culprits. Garlic-infused oil and green onion tops give the flavour without them.'
        )
    }
    return tips.join(' ') || undefined
}

export interface FuelStep {
    id: 'wake' | 'before' | 'coffee' | Meal | 'evening'
    at: string
    title: string
    text: string
    /** Shown in the app only. */
    tip?: string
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
    const meal = (id: Meal, title: string, at: number, more = '') => {
        const usual = fuel.usual[id]
        const boost =
            id === 'breakfast' && fuel.diet !== 'vegan'
                ? 'an extra egg or two'
                : BOOST[fuel.diet]
        return {
            id,
            at,
            title,
            text: usual
                ? `${usual}. For ${grams} g of protein, add ${boost} if it is light.${more}`
                : `About ${grams} g of protein. ${ideaFor(fuel, id, date)}, for example.${more}`,
            tip: fodmapTip(fuel, id),
        }
    }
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
            training ? ' Drink to thirst.' : ''
        ),
        meal(
            'lunch',
            fuel.quickLunch ? 'Quick lunch' : 'Lunch',
            breakfast + 240,
            fuel.quickLunch
                ? ' Refill your water bottle while you are up.'
                : ' Half the plate vegetables.'
        ),
        fuel.coffee && {
            id: 'coffee' as const,
            at: night - COFFEE_HOURS * 60,
            title: 'Last coffee',
            text: 'Later cups cut into sleep, even if you fall asleep fine.',
        },
        meal('snack', 'Snack and water', toMinutes(fuel.snackAt)),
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
