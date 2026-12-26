import FormSheet from '~/components/FormSheet'
import { Card, Dim, Heading, NumberField, Stepper } from '~/components/kit'
import { updateDraft } from '~/lib/store'
import { isSaturday, minutesOf, type Draft } from '~/lib/training'

const VIDEOS = {
    chill: {
        title: '30 Minute Rowing Machine Workout - Chill Distance Row',
        length: '39 min',
        url: 'https://app.darkhorserowing.com/on-demand-workouts/30-minute-rowing-machine-workout---chill-distance-row',
        note: 'Relaxing recovery row. This opens the Dark Horse page; the same video is on their YouTube channel.',
    },
    lofi: {
        title: 'Lofi Hip Hop Workout - Beats to Row Along to',
        length: '60 min',
        url: 'https://www.youtube.com/watch?v=UpuuQjeyr6Y',
        note: 'Gentle distance row. Stop at 40 minutes if you are short on time.',
    },
    lap: {
        title: '20 Minute Sprint Intervals - Lap Yourself!',
        length: '29 min',
        url: 'https://www.youtube.com/watch?v=ibhwSNsREhI',
        note: 'Twelve sprints of 45 s on, 1 min off. Do 6 to 8 of the 12 at first.',
    },
    power: {
        title: '30 Minute ADVANCED Rowing Workout w/ Power Intervals',
        length: '32 min',
        url: 'https://www.youtube.com/watch?v=RQScgtOsY_c',
        note: 'Closest hard-interval video found. It is not a 4×4, so treat its hard blocks as your hard efforts.',
    },
}

type RowType = 'easy' | 'intervals' | 'sprints'

function planFor(type: RowType, saturday: boolean) {
    if (type === 'intervals') {
        return {
            title: 'Hard intervals',
            text: "Goal: about 16 minutes of hard rowing in blocks, at an effort where you can only say a few words. The plan's own version is 10 min easy, 4 × (4 min hard, 3 min easy), 5 min easy.",
            videos: [VIDEOS.power],
        }
    }
    if (type === 'sprints') {
        return {
            title: 'Sprints · from week 5',
            text: 'Short all-out efforts with easy rowing between. Warm up for 10 minutes first if the video does not.',
            videos: [VIDEOS.lap],
        }
    }
    const steady = 'Steady, conversational pace the whole way.'
    return saturday
        ? {
              title: 'Easy row',
              text: `${steady} Aim for 40 to 60 minutes; a hike or easy trail run also counts today.`,
              videos: [VIDEOS.lofi, VIDEOS.chill],
          }
        : {
              title: 'Easy row',
              text: `${steady} Aim for 30 to 45 minutes.`,
              videos: [VIDEOS.chill, VIDEOS.lofi],
          }
}

/** What to row and which video to follow. */
export function RowPlan({ type, date }: { type: RowType; date: string }) {
    const plan = planFor(type, isSaturday(date))
    return (
        <>
            <Heading>{plan.title}</Heading>
            <p>{plan.text}</p>
            {plan.videos.map(video => (
                <a
                    key={video.url}
                    href={video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="my-3 block border border-input bg-background p-3 text-sm transition-[border-color] hover:border-neon"
                >
                    <b className="text-neon">▶ {video.title}</b>
                    <span className="text-muted-foreground">
                        {' '}
                        · {video.length}
                        <br />
                        {video.note}
                    </span>
                </a>
            ))}
        </>
    )
}

export default function RowSession({
    type,
    draft,
}: {
    type: RowType
    draft: Draft
}) {
    return (
        <>
            <Card>
                <RowPlan type={type} date={draft.date} />
                <Dim className="mb-3">
                    Knee: three-quarter slide, lower damper, whatever the coach
                    cues. Shorten the slide further if the deep bend irritates
                    it.
                </Dim>
                <FormSheet
                    form="row"
                    title="Rowing stroke"
                    label="Stroke form"
                />
            </Card>
            <Card title="Log it">
                <Stepper
                    label="Min"
                    value={minutesOf(draft)}
                    step={5}
                    min={5}
                    onChange={minutes => updateDraft(() => ({ minutes }))}
                />
                <NumberField
                    label="Metres (optional)"
                    inputMode="numeric"
                    defaultValue={draft.meters}
                    onChange={e => {
                        const meters = e.target.value
                        updateDraft(() => ({ meters }))
                    }}
                />
            </Card>
        </>
    )
}
