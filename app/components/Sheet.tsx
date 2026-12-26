import { RiCloseLine } from '@remixicon/react'
import {
    useEffect,
    useId,
    useRef,
    useState,
    type ReactNode,
    type TouchEvent,
} from 'react'
import { Tap } from '~/components/kit'

const SWIPE_TO_CLOSE = 90

/** A modal that slides up from the bottom; swipe it down to close. */
export default function Sheet({
    title,
    trigger,
    children,
}: {
    title: string
    /** Draws whatever opens the sheet. */
    trigger: (open: () => void) => ReactNode
    /** The content; `playing` is false while it's closed. */
    children: (sheet: { playing: boolean; close: () => void }) => ReactNode
}) {
    const dialog = useRef<HTMLDialogElement>(null)
    const titleId = useId()
    const [open, setOpen] = useState(false)
    // Stays drawn after closing, so it can slide away with its content.
    const [drawn, setDrawn] = useState(false)
    const close = () => setOpen(false)

    useEffect(() => {
        if (open) dialog.current?.showModal()
        else dialog.current?.close()
    }, [open])

    // Follows a finger pulling down from the top; a long enough pull closes.
    const drag = useRef<{ from: number | null; by: number }>({
        from: null,
        by: 0,
    })
    function onTouchStart(e: TouchEvent<HTMLDialogElement>) {
        // A sheet can open from another; only the top one moves.
        e.stopPropagation()
        const atTop = e.currentTarget.scrollTop <= 0
        drag.current = { from: atTop ? e.touches[0].clientY : null, by: 0 }
    }
    function onTouchMove(e: TouchEvent<HTMLDialogElement>) {
        e.stopPropagation()
        const { from } = drag.current
        if (from === null) return
        const by = Math.max(0, e.touches[0].clientY - from)
        drag.current.by = by
        e.currentTarget.style.transition = 'none'
        e.currentTarget.style.transform = by ? `translateY(${by}px)` : ''
    }
    function onTouchEnd(e: TouchEvent<HTMLDialogElement>) {
        e.stopPropagation()
        e.currentTarget.style.transition = ''
        e.currentTarget.style.transform = ''
        if (drag.current.by > SWIPE_TO_CLOSE) close()
    }

    return (
        <>
            {trigger(() => {
                setDrawn(true)
                setOpen(true)
            })}
            <dialog
                ref={dialog}
                className="sheet"
                aria-labelledby={titleId}
                // React also reports sheets inside this one closing.
                onClose={e => e.target === e.currentTarget && setOpen(false)}
                // The content fills the dialog, so this is the backdrop.
                onClick={e => e.target === e.currentTarget && close()}
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
                onTouchCancel={onTouchEnd}
            >
                <div className="px-4 pt-2 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
                    <div className="mx-auto mb-2 h-1 w-10 bg-input" />
                    <div className="mb-2 flex items-center gap-3">
                        <h2
                            id={titleId}
                            className="flex-1 text-base font-semibold"
                        >
                            {title}
                        </h2>
                        <Tap
                            variant="ghost"
                            className="w-11 px-0"
                            aria-label="Close"
                            onClick={close}
                        >
                            <RiCloseLine className="size-5" />
                        </Tap>
                    </div>
                    {drawn && children({ playing: open, close })}
                </div>
            </dialog>
        </>
    )
}
