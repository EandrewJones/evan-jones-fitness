import { useState } from 'react'
import { Tap } from '~/components/kit'
import { signIn, useStore } from '~/lib/store'

export default function SignIn() {
    const { user } = useStore()
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)

    async function submit(form: FormData) {
        setBusy(true)
        setError('')
        try {
            const ok = await signIn(
                String(form.get('username')),
                String(form.get('password'))
            )
            if (!ok) setError('Wrong name or passphrase')
        } catch {
            setError("Can't reach the server")
        }
        setBusy(false)
    }

    return (
        <main className="mx-auto max-w-sm px-4 pt-16">
            <img src="/favicon.svg" alt="" className="mx-auto mb-5 size-24" />
            <h1 className="logo text-center" aria-label="fitness.evanjones.dev">
                <span className="logo-name">fitness</span>
                <span className="logo-tld">.dev</span>
            </h1>
            <p className="mt-3 mb-8 text-center text-sm text-muted-foreground">
                Train in the morning. Done for the day.
            </p>
            <form
                className="flex flex-col gap-3 border bg-card p-5"
                onSubmit={event => {
                    event.preventDefault()
                    void submit(new FormData(event.currentTarget))
                }}
            >
                <label htmlFor="username">Name</label>
                <input
                    id="username"
                    name="username"
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    defaultValue={user}
                    required
                    className="h-12 border border-input bg-background px-3 text-base"
                />
                <label htmlFor="password">Passphrase</label>
                <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    className="h-12 border border-input bg-background px-3 text-base"
                />
                {error && (
                    <p role="alert" className="text-sm text-destructive">
                        {error}
                    </p>
                )}
                <Tap variant="default" disabled={busy} type="submit">
                    {busy ? 'Signing in…' : 'Sign in'}
                </Tap>
            </form>
        </main>
    )
}
