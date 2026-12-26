import { RiCloseLine } from '@remixicon/react'
import { useId, useRef, useState, type ReactNode, type TouchEvent } from 'react'
import Figure from '~/components/Figure'
import { Tap } from '~/components/kit'
import type { Form } from '~/lib/figure'
import { FORMS, type FormId } from '~/lib/forms'

const SWIPE_TO_CLOSE = 90

/** A button that opens a bottom sheet showing how to do an exercise. */
export default function FormSheet({
    form: id,
    title,
    label = 'Form',
    children,
}: {
    form: FormId
    title: string
    label?: string
    children?: ReactNode
}) {
    const form: Form = FORMS[id]
    const dialog = useRef<HTMLDialogElement>(null)
    const titleId = useId()
    const [open, setOpen] = useState(false)
    const close = () => dialog.current?.close()

    // Follows a finger pulling down from the top; a long enough pull closes.
    const drag = useRef<{ from: number | null; by: number }>({
        from: null,
        by: 0,
    })
    function onTouchStart(e: TouchEvent<HTMLDialogElement>) {
        const atTop = e.currentTarget.scrollTop <= 0
        drag.current = { from: atTop ? e.touches[0].clientY : null, by: 0 }
    }
    function onTouchMove(e: TouchEvent<HTMLDialogElement>) {
        const { from } = drag.current
        if (from === null) return
        const by = Math.max(0, e.touches[0].clientY - from)
        drag.current.by = by
        e.currentTarget.style.transition = 'none'
        e.currentTarget.style.transform = by ? `translateY(${by}px)` : ''
    }
    function onTouchEnd(e: TouchEvent<HTMLDialogElement>) {
        e.currentTarget.style.transition = ''
        e.currentTarget.style.transform = ''
        if (drag.current.by > SWIPE_TO_CLOSE) close()
    }

    return (
        <>
            <Tap
                aria-haspopup="dialog"
                onClick={() => {
                    dialog.current?.showModal()
                    setOpen(true)
                }}
            >
                {label}
            </Tap>
            <dialog
                ref={dialog}
                className="sheet"
                aria-labelledby={titleId}
                onClose={() => setOpen(false)}
                // The content fills the dialog, so this is the backdrop.
                onClick={e => e.target === e.currentTarget && close()}
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
                onTouchCancel={onTouchEnd}
            >
                <div className="px-4 pt-2 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
                    <div className="mx-auto mb-2 h-1 w-10 bg-input" />
                    <div className="flex items-center gap-3">
                        <h3
                            id={titleId}
                            className="flex-1 text-base font-semibold"
                        >
                            {title}
                        </h3>
                        <Tap
                            variant="ghost"
                            className="w-11 px-0"
                            aria-label="Close"
                            onClick={close}
                        >
                            <RiCloseLine className="size-5" />
                        </Tap>
                    </div>
                    <Figure form={form} playing={open} />
                    <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground marker:text-neon">
                        {form.cues.map(cue => (
                            <li key={cue}>{cue}</li>
                        ))}
                    </ul>
                    {children}
                </div>
            </dialog>
        </>
    )
}
