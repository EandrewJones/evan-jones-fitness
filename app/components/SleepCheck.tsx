import { useState } from 'react'
import { Card, Dim, Tap } from '~/components/kit'
import { SHORT_NIGHT } from '~/lib/mornings'
import { blankDraft, type Draft } from '~/lib/training'
import { updateDraft, useStore } from '~/lib/store'

/** Offers an easier version of a hard day after a short night. */
export default function SleepCheck({ draft }: { draft: Draft }) {
    const { prefs } = useStore()
    const { date, type } = draft
    const hours = prefs.sleep[date]
    const [closed, setClosed] = useState(false)
    if (draft.finished || draft.startedAt || type === 'off' || closed) {
        return null
    }

    if (hours === undefined) return null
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
