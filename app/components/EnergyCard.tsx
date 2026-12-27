import { TrendChart } from '~/components/charts'
import { Card, Dim, Heading } from '~/components/kit'
import { ENOUGH_MORNINGS, energyLinks } from '~/lib/stats'
import { useStore } from '~/lib/store'
import { niceDate } from '~/lib/training'

/** Morning energy over time, and what the good mornings have in common. */
export default function EnergyCard() {
    const state = useStore()
    const rated = Object.entries(state.prefs.mornings)
        .filter(([, m]) => m.energy)
        .sort()
    if (!rated.length) return null
    const missing = ENOUGH_MORNINGS - rated.length
    const links = energyLinks(state)
    return (
        <Card title="Morning energy">
            {rated.length > 1 && (
                <TrendChart
                    name="Energy"
                    max={5}
                    points={rated.slice(-20).map(([date, { energy = 0 }]) => ({
                        value: energy,
                        label: `${niceDate(date)}: ${energy} of 5`,
                    }))}
                />
            )}
            <Heading className="mt-4">What your good mornings share</Heading>
            {missing > 0 ? (
                <Dim>
                    {missing} more {missing === 1 ? 'morning' : 'mornings'} to
                    log before there is enough to compare.
                </Dim>
            ) : links.length ? (
                <>
                    <ul className="text-sm">
                        {links.map(link => (
                            <li
                                key={link.name}
                                className="border-t py-2 first:border-t-0"
                            >
                                <b>{link.name}</b>
                                <span className="block text-muted-foreground tabular-nums">
                                    {link.clear
                                        ? `${link.withIt.toFixed(1)} with, ${link.without.toFixed(1)} without`
                                        : 'No clear difference so far'}
                                    {` (${link.days[0]} and ${link.days[1]} mornings)`}
                                </span>
                            </li>
                        ))}
                    </ul>
                    <Dim>
                        A pattern, not proof. Change one thing at a time for a
                        week or two to test it.
                    </Dim>
                </>
            ) : (
                <Dim>
                    Your days have been too alike to compare. That changes as
                    you log more.
                </Dim>
            )}
        </Card>
    )
}
