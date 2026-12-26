import { useStore } from '~/lib/store'

const SYNC = { synced: 'Saved', pending: 'Saving…', offline: 'Offline' }

export default function Header() {
    const { auth, sync } = useStore()
    return (
        <header className="mx-auto flex max-w-xl items-center justify-between px-4 pt-[calc(1rem+env(safe-area-inset-top))]">
            <span
                className="logo"
                role="img"
                aria-label="fitness.evanjones.dev"
            >
                <span className="logo-name">fitness</span>
                <span className="logo-tld">.dev</span>
            </span>
            {auth === 'in' && (
                <span role="status" className="text-xs text-muted-foreground">
                    {SYNC[sync]}
                </span>
            )}
        </header>
    )
}
