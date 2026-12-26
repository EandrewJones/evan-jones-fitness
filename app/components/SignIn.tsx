import { useState } from 'react'
import { Tap } from '~/components/kit'
import { signIn } from '~/lib/store'

export default function SignIn() {
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)

    async function submit(form: FormData) {
        setBusy(true)
        setError('')
        try {
            const ok = await signIn(String(form.get('password')))
            if (!ok) setError('Wrong passphrase')
        } catch {
            setError("Can't reach the server")
        }
        setBusy(false)
    }

    return (
        <main className="mx-auto max-w-sm px-4 pt-24">
            <form
                className="flex flex-col gap-3 border bg-card p-5"
                onSubmit={event => {
                    event.preventDefault()
                    void submit(new FormData(event.currentTarget))
                }}
            >
                {/* gives password managers an account to save under */}
                <input
                    name="username"
                    autoComplete="username"
                    defaultValue="evan"
                    hidden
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
