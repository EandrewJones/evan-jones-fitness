import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Fold, Dim, Tap } from '~/components/kit'
import { api } from '~/lib/store'

const FIELD =
    'mt-1 mb-3 block h-12 w-full border border-input bg-background px-3 text-base'

/** For the owner: who else has an account. */
export default function People() {
    const [names, setNames] = useState<string[]>([])
    useEffect(() => {
        api('GET', 'users').then(
            ({ names }) => setNames(names),
            () => {}
        )
    }, [])

    async function save(form: HTMLFormElement) {
        const data = new FormData(form)
        const name = String(data.get('person')).trim().toLowerCase()
        const isNew = !names.includes(name)
        if (!isNew && !confirm(`Give ${name} a new passphrase?`)) return
        try {
            await api('PUT', `users/${name}`, { password: data.get('secret') })
            if (isNew) setNames([...names, name].sort())
            form.reset()
            toast(isNew ? `${name} can sign in now` : 'Passphrase changed')
        } catch {
            toast('Not saved. Check the name and your connection.')
        }
    }

    return (
        <Fold title="People" hint={names.join(', ')}>
            <Dim className="mt-0 mb-3">
                {names.length > 0 && `Also here: ${names.join(', ')}. `}
                Everyone has their own plan, log and reminders. To change a
                passphrase, enter the name again.
            </Dim>
            <form
                autoComplete="off"
                onSubmit={event => {
                    event.preventDefault()
                    void save(event.currentTarget)
                }}
            >
                <label className="text-sm text-muted-foreground">
                    Name
                    <input
                        name="person"
                        required
                        maxLength={20}
                        pattern="\s*[A-Za-z0-9_\-]+\s*"
                        title="Letters, numbers, - and _"
                        autoCapitalize="none"
                        className={FIELD}
                    />
                </label>
                <label className="text-sm text-muted-foreground">
                    Passphrase, 8 characters or more
                    <input
                        name="secret"
                        type="password"
                        autoComplete="new-password"
                        required
                        minLength={8}
                        className={FIELD}
                    />
                </label>
                <Tap type="submit" className="w-full">
                    Add person
                </Tap>
            </form>
        </Fold>
    )
}
