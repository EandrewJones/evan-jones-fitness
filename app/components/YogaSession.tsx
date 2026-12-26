import { Card, Chips, Dim, Stepper, Tap } from '~/components/kit'
import VideoList from '~/components/VideoList'
import { updateDraft, useStore } from '~/lib/store'
import { minutesOf, yogaOf, type Draft } from '~/lib/training'
import { YOGA } from '~/lib/yoga'

/** Today's yoga: pick a focus, follow a class. */
export default function YogaSession({ draft }: { draft: Draft }) {
    const { prefs } = useStore()
    const focus = yogaOf(prefs, draft)
    return (
        <>
            <Card>
                <h2 className="text-2xl font-semibold">{focus.name}</h2>
                <Dim>{focus.note}</Dim>
                <VideoList videos={focus.videos} />
                <Chips>
                    {YOGA.map(({ id, name }) => (
                        <Tap
                            key={id}
                            on={id === focus.id}
                            onClick={() =>
                                updateDraft(() => ({
                                    routine: id,
                                    minutes: null,
                                }))
                            }
                        >
                            {name}
                        </Tap>
                    ))}
                </Chips>
                {prefs.knee && (
                    <Dim>
                        Knee: kneel on a cushion, and skip any pose that pinches
                        it.
                    </Dim>
                )}
            </Card>
            <Card title="Log it">
                <Stepper
                    label="Min"
                    value={minutesOf(prefs, draft)}
                    min={1}
                    onChange={minutes => updateDraft(() => ({ minutes }))}
                />
            </Card>
        </>
    )
}
