import Figure from '~/components/Figure'
import { Tap } from '~/components/kit'
import Sheet from '~/components/Sheet'
import type { Form } from '~/lib/figure'
import { FORMS, type FormId } from '~/lib/forms'

/** The animation and coaching cues for one exercise. */
export function FormGuide({
    form: id,
    playing,
}: {
    form: FormId
    playing: boolean
}) {
    const form: Form = FORMS[id]
    return (
        <>
            <Figure
                form={form}
                playing={playing}
                className="my-3 h-52 border bg-background"
            />
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground marker:text-neon">
                {form.cues.map(cue => (
                    <li key={cue}>{cue}</li>
                ))}
            </ul>
        </>
    )
}

/** A button that opens a form guide. */
export default function FormSheet({
    form,
    title,
    label,
}: {
    form: FormId
    title: string
    label: string
}) {
    return (
        <Sheet
            title={title}
            trigger={open => (
                <Tap aria-haspopup="dialog" onClick={open}>
                    {label}
                </Tap>
            )}
        >
            {({ playing }) => <FormGuide form={form} playing={playing} />}
        </Sheet>
    )
}
