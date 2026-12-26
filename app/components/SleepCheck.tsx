import { useState } from 'react'
import { Card, Choice, Dim, Tap } from '~/components/kit'
import { SHORT_NIGHT } from '~/lib/mornings'
import { blankDraft, type Draft } from '~/lib/training'
import { updateDraft, updatePrefs, useStore } from '~/lib/store'

const HOURS = [
    [4, '<5'],
    [5, '5'],
    [6, '6'],
    [7, '7'],
    [8, '8+'],
] as const

/** Asks how the night went, and eases a hard day after a short one. */
export default function SleepCheck({ draft }: { draft: Draft }) {
    const { prefs } = useStore()
    const { date, type } = draft
    const hours = prefs.sleep[date]
    const [closed, setClosed] = useState(false)
    if (draft.finished || draft.startedAt || type === 'off' || closed) {
        return null
    }

    function answer(value: number) {
        // Two months is plenty for the trend.
        const kept = Object.entries(prefs.sleep).sort().slice(-60)
        updatePrefs({
            sleep: { ...Object.fromEntries(kept), [date]: value },
        })
    }

    if (hours === undefined) {
        return (
            <Card>
                <p className="mb-3">Hours of sleep last night?</p>
                <Choice
                    label="Hours of sleep"
                    options={HOURS}
                    value={undefined as 4 | undefined}
                    onChange={answer}
                />
            </Card>
        )
    }
    const hard = type === 'intervals' || type === 'sprints'
    const express = type === 'strength' && draft.routine !== 'express'
    if (hours >= SHORT_NIGHT || (!hard && !express)) return null
    return (
        <Card>
            <p className="font-semibold">
                Short night. Still train, but ease off.
            </p>
            <Dim>
                {hard
                    ? 'Hard intervals suffer most after bad sleep. An easy row today keeps the habit going.'
                    : 'Strength holds up fairly well in the morning. Keep 3 reps in reserve, or do the shorter version.'}
            </Dim>
            <div className="grid grid-cols-2 gap-2">
                <Tap
                    on
                    onClick={() =>
                        updateDraft(d =>
                            hard
                                ? {
                                      ...blankDraft(d.date, d.planned),
                                      type: 'easy',
                                      swapped: true,
                                  }
                                : { routine: 'express', swaps: {} }
                        )
                    }
                >
                    {hard ? 'Row easy' : 'Do Express'}
                </Tap>
                <Tap onClick={() => setClosed(true)}>Keep the plan</Tap>
            </div>
        </Card>
    )
}
