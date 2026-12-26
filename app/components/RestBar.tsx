import { Tap } from '~/components/kit'
import { formatMs, skipRest, useClock } from '~/lib/clock'

export default function RestBar() {
    const { restEndsAt, now } = useClock()
    if (restEndsAt === null) return null
    return (
        <div className="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 px-4">
            <div className="mx-auto flex max-w-xl items-center justify-between border border-neon bg-primary py-2 pr-2 pl-4 text-lg font-semibold text-primary-foreground tabular-nums shadow-[0_0_18px_color-mix(in_oklch,var(--neon)_45%,transparent)]">
                Rest {formatMs(restEndsAt - now)}
                <Tap variant="ghost" onClick={skipRest}>
                    Skip
                </Tap>
            </div>
        </div>
    )
}
