import { Fold, Dim } from '~/components/kit'
import { ROUTINES } from '~/lib/routines'
import { updatePrefs, useStore } from '~/lib/store'
import { TYPES, type Day, type SessionType } from '~/lib/training'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const toDay = (value: string): Day => {
    const [type, routine] = value.split(':')
    return { type: type as SessionType, ...(routine ? { routine } : {}) }
}

/** What each day of the week is for. */
export default function WeekPlan() {
    const { week } = useStore().prefs
    return (
        <Fold
            title="My week"
            hint={`${week.filter(d => d.type !== 'off').length} training days`}
        >
            {[1, 2, 3, 4, 5, 6, 0].map(i => (
                <label
                    key={i}
                    className="flex items-center gap-3 py-1 text-date"
                >
                    <span className="w-10 text-sm">{DAYS[i]}</span>
                    <select
                        aria-label={DAYS[i]}
                        className="h-11 min-w-0 flex-1 border border-input bg-background px-3 text-base text-foreground"
                        value={[week[i].type, week[i].routine]
                            .filter(Boolean)
                            .join(':')}
                        onChange={e =>
                            updatePrefs({
                                week: week.with(i, toDay(e.target.value)),
                            })
                        }
                    >
                        {Object.entries(TYPES).map(([type, name]) => (
                            <option key={type} value={type}>
                                {name}
                            </option>
                        ))}
                        <optgroup label="Always the same strength routine">
                            {ROUTINES.map(({ id, name }) => (
                                <option key={id} value={`strength:${id}`}>
                                    {name}
                                </option>
                            ))}
                        </optgroup>
                    </select>
                </label>
            ))}
            <Dim>Plain “Strength” days take turns through the routines.</Dim>
        </Fold>
    )
}
