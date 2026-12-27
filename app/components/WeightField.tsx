import { useState } from 'react'
import { Choice, NumberField } from '~/components/kit'

const LB = 0.45359237
const UNITS = [
    ['lb', 'lb'],
    ['kg', 'kg'],
] as const

/** Body weight in either unit. Reports kg, or 0 while it can't be right. */
export default function WeightField({
    kg,
    onChange,
}: {
    kg?: number
    onChange: (kg: number) => void
}) {
    const [unit, setUnit] = useState<'lb' | 'kg'>('lb')
    const [text, setText] = useState(kg ? String(Math.round(kg / LB)) : '')

    function report(text: string, unit: 'lb' | 'kg') {
        const value = Number(text) * (unit === 'lb' ? LB : 1)
        onChange(value >= 35 && value <= 250 ? Math.round(value * 10) / 10 : 0)
    }
    return (
        <div className="flex items-end gap-3">
            <NumberField
                label="Body weight"
                inputMode="decimal"
                className="w-24"
                value={text}
                onChange={e => {
                    setText(e.target.value)
                    report(e.target.value, unit)
                }}
            />
            <div className="w-24">
                <Choice
                    label="Unit"
                    options={UNITS}
                    value={unit}
                    onChange={next => {
                        if (next === unit) return
                        const factor = next === 'kg' ? LB : 1 / LB
                        const same =
                            text && String(Math.round(Number(text) * factor))
                        setUnit(next)
                        setText(same)
                    }}
                />
            </div>
        </div>
    )
}
