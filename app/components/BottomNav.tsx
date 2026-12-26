import {
    RiBookOpenLine,
    RiLineChartLine,
    RiRunLine,
    RiSettings3Line,
} from '@remixicon/react'
import { NavLink } from 'react-router'
import { cn } from '~/lib/utils'

const TABS = [
    { to: '/', title: 'Today', icon: RiRunLine },
    { to: '/library', title: 'Library', icon: RiBookOpenLine },
    { to: '/progress', title: 'Progress', icon: RiLineChartLine },
    { to: '/settings', title: 'Settings', icon: RiSettings3Line },
]

// Same lit-tab look as the bottom bar on evanjones.dev.
const LIT = [
    'text-neon hover:text-neon [&_svg]:[filter:drop-shadow(0_0_3px_var(--neon))_drop-shadow(0_0_10px_var(--neon))]',
    'before:absolute before:inset-x-3 before:top-0 before:h-0.5 before:bg-neon',
]

export default function BottomNav() {
    return (
        <nav
            aria-label="Site"
            className="fixed inset-x-0 bottom-0 z-30 border-t bg-background pb-[env(safe-area-inset-bottom)]"
        >
            <div className="mx-auto grid max-w-xl grid-cols-4">
                {TABS.map(tab => (
                    <NavLink
                        key={tab.to}
                        to={tab.to}
                        end
                        viewTransition
                        className={({ isActive }) =>
                            cn(
                                'relative flex h-16 flex-col items-center justify-center gap-1 text-xs text-muted-foreground transition-[color] hover:text-foreground',
                                isActive && LIT
                            )
                        }
                    >
                        <tab.icon size={22} />
                        {tab.title}
                    </NavLink>
                ))}
            </div>
        </nav>
    )
}
