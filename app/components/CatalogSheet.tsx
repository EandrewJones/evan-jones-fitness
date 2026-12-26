import { useState, type ReactNode } from 'react'
import { FormGuide } from '~/components/FormSheet'
import { Chips, Dim, Heading, Tap } from '~/components/kit'
import Sheet from '~/components/Sheet'
import { EQUIPMENT, type Move } from '~/lib/moves'
import { setLevel, useStore } from '~/lib/store'
import { blockedBy, levelOf } from '~/lib/training'

/** An exercise to read about, at any level, whatever today's plan is. */
export default function CatalogSheet({
    move,
    trigger,
}: {
    move: Move
    trigger: (open: () => void) => ReactNode
}) {
    const { prefs } = useStore()
    const yours = levelOf(prefs, move)
    const [chosen, setChosen] = useState<number | null>(null)
    const index = chosen ?? yours
    const level = move.levels[index]
    const blocked = blockedBy(prefs, move)
    return (
        <Sheet title={level.name} trigger={trigger}>
            {({ playing }) => (
                <>
                    <Dim className="mt-0">
                        {move.muscles.join(', ')} · {level.min}–{level.max}{' '}
                        {level.unit}
                        {level.needs.length > 0 &&
                            ` · needs ${level.needs.map(n => EQUIPMENT[n].toLowerCase()).join(' and ')}`}
                    </Dim>
                    {blocked && (
                        <p className="my-2 border-l-2 border-input pl-3 text-sm">
                            Not in your workouts now: {blocked}.
                        </p>
                    )}
                    <FormGuide form={level.form} playing={playing} />
                    {move.levels.length > 1 && (
                        <>
                            <Heading className="mt-6">Levels</Heading>
                            <Chips>
                                {move.levels.map((l, i) => (
                                    <Tap
                                        key={l.name}
                                        on={i === index}
                                        onClick={() => setChosen(i)}
                                    >
                                        {i + 1}
                                        {i === yours && ' (yours)'}
                                    </Tap>
                                ))}
                            </Chips>
                            {index !== yours &&
                                !blocked &&
                                level.needs.every(n => prefs.equipment[n]) && (
                                    <Tap
                                        className="mt-3 w-full"
                                        onClick={() => setLevel(move.id, index)}
                                    >
                                        Make this my level
                                    </Tap>
                                )}
                        </>
                    )}
                </>
            )}
        </Sheet>
    )
}
