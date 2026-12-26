import { useEffect } from 'react'
import {
    Links,
    Meta,
    Outlet,
    Scripts,
    ScrollRestoration,
    useLocation,
} from 'react-router'
import type { Route } from './+types/root'
import BottomNav from '~/components/BottomNav'
import Header from '~/components/Header'
import SignIn from '~/components/SignIn'
import { Toaster } from '~/components/ui/sonner'
import { startSync, useStore } from '~/lib/store'
import './app.css'

export const links: Route.LinksFunction = () => [
    { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
    { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
    { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
    { rel: 'manifest', href: '/manifest.webmanifest' },
]

export const meta: Route.MetaFunction = () => [
    { title: 'Training' },
    { name: 'robots', content: 'noindex' },
    { name: 'theme-color', content: '#0c090c' },
    { name: 'mobile-web-app-capable', content: 'yes' },
    { name: 'apple-mobile-web-app-capable', content: 'yes' },
]

export function Layout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <head>
                <meta charSet="utf-8" />
                <meta
                    name="viewport"
                    content="width=device-width, initial-scale=1, viewport-fit=cover"
                />
                <Meta />
                <Links />
            </head>
            <body className="text-[15px] leading-relaxed">
                <div className="atmo-fog" aria-hidden />
                <div className="relative">{children}</div>
                <Toaster position="top-center" />
                <ScrollRestoration />
                <Scripts />
            </body>
        </html>
    )
}

/** What the build prerenders: the shell shown until the app starts. */
export function HydrateFallback() {
    return null
}

export default function App() {
    const { auth } = useStore()
    const { pathname } = useLocation()
    useEffect(startSync, [])
    useEffect(() => {
        if (import.meta.env.PROD) {
            void navigator.serviceWorker?.register('/sw.js')
        }
    }, [])
    if (auth === 'checking') return <Checking />
    if (auth === 'out') return <SignIn />
    // The guided workout takes the whole screen.
    if (pathname === '/workout') return <Outlet />
    return (
        <>
            <Header />
            <main className="mx-auto max-w-xl px-4 pt-4 pb-28">
                <Outlet />
            </main>
            <BottomNav />
        </>
    )
}

function Checking() {
    const { sync } = useStore()
    return (
        <p className="p-8 text-center text-muted-foreground">
            {sync === 'offline' ? "Can't reach the server." : 'Loading…'}
        </p>
    )
}

export function ErrorBoundary() {
    return (
        <main className="mx-auto max-w-xl px-4 py-8">
            <h1 className="text-xl font-semibold">Something went wrong</h1>
            <p className="mt-2">
                <a href="/" className="text-neon underline">
                    Back to today
                </a>
            </p>
        </main>
    )
}
