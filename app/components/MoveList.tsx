import { RiArrowRightSLine } from '@remixicon/react'
import type { ReactNode } from 'react'
import CatalogSheet from '~/components/CatalogSheet'
import { Thumbnail } from '~/components/Figure'
import type { Move } from '~/lib/moves'
import { useStore } from '~/lib/store'
import { levelOf } from '~/lib/training'

/** Exercises to browse; each opens its guide. */
export default function MoveList({
    moves,
    note,
}: {
    moves: Move[]
    /** The small print under each name. */
    note: (move: Move) => ReactNode
}) {
    const { prefs } = useStore()
    return (
        <ul className="border bg-card">
            {moves.map(move => {
                const level = move.levels[levelOf(prefs, move)]
                return (
                    <li key={move.id} className="border-t first:border-t-0">
                        <CatalogSheet
                            move={move}
                            trigger={open => (
                                <button
                                    type="button"
                                    aria-haspopup="dialog"
                                    onClick={open}
                                    className="flex w-full items-center gap-3 p-3 text-left active:bg-muted"
                                >
                                    <Thumbnail form={level.form} />
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-sm leading-snug font-semibold">
                                            {level.name}
                                        </span>
                                        <span className="block text-xs text-muted-foreground">
                                            {note(move)}
                                        </span>
                                    </span>
                                    <RiArrowRightSLine className="size-5 text-muted-foreground" />
                                </button>
                            )}
                        />
                    </li>
                )
            })}
        </ul>
    )
}
