import type { ReactNode } from 'react'
import { FormGuide } from '~/components/FormSheet'
import { Dim, Heading, Tap } from '~/components/kit'
import Sheet from '~/components/Sheet'
import { Thumbnail } from '~/components/Figure'
import type { Move } from '~/lib/moves'
import { setLevel, updateDraft, useStore } from '~/lib/store'
import { levelOf, movesFor, nextLevel } from '~/lib/training'

/** How to do a move, and ways to change it: another level or another move. */
export default function MoveSheet({
    move,
    trigger,
}: {
    move: Move
    trigger: (open: () => void) => ReactNode
}) {
    const { prefs } = useStore()
    const index = levelOf(prefs, move)
    const level = move.levels[index]
    const easier = nextLevel(prefs, move, -1)
    const harder = nextLevel(prefs, move, 1)
    const others = movesFor(prefs, move.slot).filter(m => m.id !== move.id)
    return (
        <Sheet title={level.name} trigger={trigger}>
            {({ playing, close }) => (
                <>
                    <Dim className="mt-0">Works {listOf(move.muscles)}</Dim>
                    <FormGuide form={level.form} playing={playing} />
                    {move.levels.length > 1 && (
                        <>
                            <Heading className="mt-6">
                                Level {index + 1} of {move.levels.length}
                            </Heading>
                            <div className="grid grid-cols-2 gap-2">
                                <Tap
                                    disabled={easier === null}
                                    onClick={() =>
                                        easier !== null &&
                                        setLevel(move.id, easier)
                                    }
                                >
                                    Easier
                                </Tap>
                                <Tap
                                    disabled={harder === null}
                                    onClick={() =>
                                        harder !== null &&
                                        setLevel(move.id, harder)
                                    }
                                >
                                    Harder
                                </Tap>
                            </div>
                        </>
                    )}
                    {others.length > 0 && (
                        <>
                            <Heading className="mt-6">Swap for today</Heading>
                            <ul className="border-y">
                                {others.map(other => {
                                    const option =
                                        other.levels[levelOf(prefs, other)]
                                    return (
                                        <li
                                            key={other.id}
                                            className="border-t first:border-t-0"
                                        >
                                            <button
                                                type="button"
                                                className="flex w-full items-center gap-3 py-2 text-left active:bg-muted"
                                                onClick={() => {
                                                    updateDraft(d => ({
                                                        swaps: {
                                                            ...d.swaps,
                                                            [move.slot]:
                                                                other.id,
                                                        },
                                                    }))
                                                    close()
                                                }}
                                            >
                                                <Thumbnail form={option.form} />
                                                <span>
                                                    <span className="block text-sm font-semibold">
                                                        {option.name}
                                                    </span>
                                                    <span className="text-xs text-muted-foreground">
                                                        {other.muscles.join(
                                                            ', '
                                                        )}
                                                    </span>
                                                </span>
                                            </button>
                                        </li>
                                    )
                                })}
                            </ul>
                        </>
                    )}
                </>
            )}
        </Sheet>
    )
}

function listOf(words: readonly string[]) {
    const lower = words.map(w => w.toLowerCase())
    return lower.length < 2
        ? lower.join()
        : `${lower.slice(0, -1).join(', ')} and ${lower.at(-1)}`
}
