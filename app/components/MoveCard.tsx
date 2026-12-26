import { RiCheckLine } from '@remixicon/react'
import FormSheet from '~/components/FormSheet'
import { Dim, NumberField, Stepper, Tap } from '~/components/kit'
import { startRest } from '~/lib/rest'
import { isWeighted, type Move } from '~/lib/moves'
import { updateDraft, updatePrefs, useStore } from '~/lib/store'
import {
    lastDone,
    levelOf,
    nextLevel,
    niceDate,
    readyToProgress,
    rowsFor,
    type Draft,
    type SetRow,
} from '~/lib/training'

export default function MoveCard({
    move,
    draft,
}: {
    move: Move
    draft: Draft
}) {
    const state = useStore()
    const { prefs, log } = state

    const index = levelOf(prefs, move)
    const level = move.levels[index]
    const weighted = isWeighted(level)
    const easier = nextLevel(prefs, move, -1)
    const harder = nextLevel(prefs, move, 1)
    const last = lastDone(log, move.id, index)
    const rows = rowsFor(state, draft, move)

    function setLevel(value: number | null) {
        if (value === null) return
        updatePrefs({ levels: { ...prefs.levels, [move.id]: value } })
    }

    const setRow = (i: number, patch: Partial<SetRow>) =>
        updateDraft(d => ({
            sets: {
                ...d.sets,
                [move.id]: {
                    level: index,
                    rows: rows.map((r, j) =>
                        j === i ? { ...r, ...patch } : r
                    ),
                },
            },
        }))

    function setWeight(text: string) {
        const weights = { ...prefs.weights }
        const kg = parseFloat(text)
        if (kg > 0) weights[move.id] = kg
        else delete weights[move.id]
        updatePrefs({ weights })
    }

    return (
        <div className="border-t py-4 first-of-type:border-t-0 first-of-type:pt-0 last:pb-0">
            <div className="flex items-start gap-3">
                <div className="flex-1">
                    <div className="text-sm text-muted-foreground">
                        {move.label} · level {index + 1} of {move.levels.length}
                    </div>
                    <h3 className="text-base font-semibold">{level.name}</h3>
                </div>
                <FormSheet form={level.form} title={level.name}>
                    <Dim className="mt-4">
                        {move.label} · level {index + 1} of {move.levels.length}
                    </Dim>
                    <div className="grid grid-cols-2 gap-2">
                        <Tap
                            disabled={easier === null}
                            onClick={() => setLevel(easier)}
                        >
                            Easier level
                        </Tap>
                        <Tap
                            disabled={harder === null}
                            onClick={() => setLevel(harder)}
                        >
                            Harder level
                        </Tap>
                    </div>
                </FormSheet>
            </div>
            <Dim>
                Target: {prefs.sets} × {level.min}–{level.max} {level.unit}
                {last &&
                    ` · Last (${niceDate(last.date)}): ${last.item.sets.join(', ')}`}
                {last?.item.w && ` @ ${last.item.w} kg`}
            </Dim>
            {readyToProgress(state, move) && (
                <div className="my-3 border-l-2 border-neon-2 bg-neon-2/10 p-3 text-sm">
                    You hit {level.max} on every set last time.{' '}
                    {harder !== null ? (
                        <>
                            Move up to <b>{move.levels[harder].name}</b>.
                            <Tap
                                on
                                className="mt-2 flex"
                                onClick={() => setLevel(harder)}
                            >
                                Move up
                            </Tap>
                        </>
                    ) : weighted ? (
                        `Use a heavier kettlebell and restart at ${level.min}.`
                    ) : (
                        'Add a set, or slow each rep down.'
                    )}
                </div>
            )}
            {weighted && (
                <NumberField
                    label="Kettlebell kg"
                    inputMode="decimal"
                    step="any"
                    placeholder="16"
                    defaultValue={prefs.weights[move.id]}
                    onChange={e => setWeight(e.target.value)}
                />
            )}
            {rows.map((row, i) => (
                <Stepper
                    key={i}
                    label={`Set ${i + 1}`}
                    value={row.v}
                    step={level.step}
                    onChange={v => setRow(i, { v })}
                >
                    <Tap
                        aria-label={`Set ${i + 1} done`}
                        aria-pressed={row.done}
                        className={
                            row.done
                                ? 'h-12 w-14 border-neon-2 bg-neon-2 text-background hover:bg-neon-2/80 hover:text-background'
                                : 'h-12 w-14'
                        }
                        onClick={() => {
                            if (!row.done) startRest()
                            setRow(i, { done: !row.done })
                        }}
                    >
                        <RiCheckLine className="size-5" />
                    </Tap>
                </Stepper>
            ))}
        </div>
    )
}
