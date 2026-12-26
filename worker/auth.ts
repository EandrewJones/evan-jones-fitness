// One user, one passphrase. The session cookie is `<expiry>.<HMAC of expiry>`
// keyed by the passphrase, so nothing is stored and changing the passphrase
// signs every device out.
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
export async function passwordMatches(given: string, password: string) {
    const [a, b] = await Promise.all(
        [given, password].map(text =>
            crypto.subtle.digest('SHA-256', encoder.encode(text))
        )
    )
    return crypto.subtle.timingSafeEqual(a, b)
}

export async function sessionCookie(password: string) {
    const expires = String(Math.floor(Date.now() / 1000) + YEAR)
    const signature = await crypto.subtle.sign(
        'HMAC',
        await hmacKey(password),
        encoder.encode(expires)
    )
    return `${COOKIE}=${expires}.${toHex(signature)}; Path=/; Max-Age=${YEAR}; HttpOnly; Secure; SameSite=Lax`
}

export const expiredCookie = `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`

export async function isSignedIn(request: Request, password: string) {
    const match = (request.headers.get('Cookie') ?? '').match(
        /(?:^|;\s*)__Host-session=(\d+)\.([0-9a-f]{64})(?:;|$)/
    )
    if (!match || Number(match[1]) < Date.now() / 1000) return false
    return crypto.subtle.verify(
        'HMAC',
        await hmacKey(password),
        fromHex(match[2]),
        encoder.encode(match[1])
    )
}
