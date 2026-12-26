// Accounts. The owner's passphrase is the PASSWORD secret; the owner adds other
// people in the app, and only a salted HMAC of their passphrase, keyed by
// PASSWORD, is stored. The session cookie is `<name>.<expiry>.<signature>`; the
// signing key includes that hash, so a new passphrase signs its devices out.
// Changing PASSWORD does so for everyone, and the others need new passphrases.
export const OWNER = 'evan'

const COOKIE = '__Host-session'
const YEAR = 365 * 24 * 60 * 60
const encoder = new TextEncoder()

function hmacKey(password: string) {
    return crypto.subtle.importKey(
        'raw',
        encoder.encode(password),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign', 'verify']
    )
}

function toHex(bytes: ArrayBuffer) {
    return [...new Uint8Array(bytes)]
        .map(b => b.toString(16).padStart(2, '0'))
        .join('')
}

function fromHex(hex: string) {
    return new Uint8Array((hex.match(/../g) ?? []).map(b => parseInt(b, 16)))
}

/** Compares digests, so timing says nothing about the passphrase. */
async function matches(given: string, password: string) {
    const [a, b] = await Promise.all(
        [given, password].map(text =>
            crypto.subtle.digest('SHA-256', encoder.encode(text))
        )
    )
    return crypto.subtle.timingSafeEqual(a, b)
}

async function sign(key: string, text: string) {
    return toHex(
        await crypto.subtle.sign(
            'HMAC',
            await hmacKey(key),
            encoder.encode(text)
        )
    )
}

/** Names are typed on phones: capitals and stray spaces don't matter. */
export function cleanName(name: unknown) {
    const clean = typeof name === 'string' ? name.trim().toLowerCase() : ''
    return /^[a-z0-9_-]{1,20}$/.test(clean) ? clean : null
}

const findUser = (db: D1Database, name: string) =>
    db
        .prepare('SELECT salt, hash FROM users WHERE name = ?')
        .bind(name)
        .first<{ salt: string; hash: string }>()

/** What signs a person's cookies, or null if there is no such person. */
async function signingKey(db: D1Database, password: string, name: string) {
    if (name === OWNER) return password
    const user = await findUser(db, name)
    return user && `${password}:${user.hash}`
}

export async function checkPassword(
    db: D1Database,
    password: string,
    name: string,
    given: string
) {
    if (name === OWNER) return matches(given, password)
    const user = await findUser(db, name)
    return (
        !!user &&
        matches(await sign(password, `${user.salt}:${given}`), user.hash)
    )
}

/** Adds a person, or gives them a new passphrase. */
export async function saveUser(
    db: D1Database,
    password: string,
    name: string,
    passphrase: string
) {
    const salt = crypto.randomUUID()
    const hash = await sign(password, `${salt}:${passphrase}`)
    await db
        .prepare(
            'INSERT OR REPLACE INTO users (name, salt, hash) VALUES (?, ?, ?)'
        )
        .bind(name, salt, hash)
        .run()
}

export async function sessionCookie(
    db: D1Database,
    password: string,
    name: string
) {
    const key = await signingKey(db, password, name)
    if (!key) throw new Error('No such user')
    const text = `${name}.${Math.floor(Date.now() / 1000) + YEAR}`
    return `${COOKIE}=${text}.${await sign(key, text)}; Path=/; Max-Age=${YEAR}; HttpOnly; Secure; SameSite=Lax`
}

export const expiredCookie = `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`

/** Who sent a request, or null if signed out. */
export async function currentUser(
    request: Request,
    db: D1Database,
    password: string
) {
    const [, name, expires, signature] =
        (request.headers.get('Cookie') ?? '').match(
            /(?:^|;\s*)__Host-session=([a-z0-9_-]{1,20})\.(\d+)\.([0-9a-f]{64})(?:;|$)/
        ) ?? []
    if (!name || Number(expires) < Date.now() / 1000) return null
    // Another tab may have switched accounts; never mix up their data.
    const expected = request.headers.get('X-User')
    if (expected && expected !== name) return null
    const key = await signingKey(db, password, name)
    if (!key) return null
    const ok = await crypto.subtle.verify(
        'HMAC',
        await hmacKey(key),
        fromHex(signature),
        encoder.encode(`${name}.${expires}`)
    )
    return ok ? name : null
}
