// Web Push: payload encryption (RFC 8291) and server identification (VAPID,
// RFC 8292), on WebCrypto.

export interface Subscription {
    endpoint: string
    p256dh: string
    auth: string
}

const CURVE = { name: 'ECDH', namedCurve: 'P-256' }
const utf8 = (text: string) => new TextEncoder().encode(text)

export function toBase64Url(bytes: ArrayBuffer | Uint8Array) {
    return btoa(String.fromCharCode(...new Uint8Array(bytes)))
        .replaceAll('+', '-')
        .replaceAll('/', '_')
        .replace(/=+$/, '')
}

export function fromBase64Url(text: string) {
    const binary = atob(text.replaceAll('-', '+').replaceAll('_', '/'))
    return Uint8Array.from(binary, c => c.charCodeAt(0))
}

function concat(...parts: Uint8Array[]) {
    const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
    let at = 0
    for (const part of parts) {
        out.set(part, at)
        at += part.length
    }
    return out
}

async function hkdf(
    salt: Uint8Array,
    secret: Uint8Array,
    info: Uint8Array,
    length: number
) {
    const key = await crypto.subtle.importKey('raw', secret, 'HKDF', false, [
        'deriveBits',
    ])
    return new Uint8Array(
        await crypto.subtle.deriveBits(
            { name: 'HKDF', hash: 'SHA-256', salt, info },
            key,
            length * 8
        )
    )
}

/** Encrypts for one subscription. `salt` and `keys` are fixed only by tests. */
export async function encrypt(
    payload: string,
    { p256dh, auth }: Pick<Subscription, 'p256dh' | 'auth'>,
    salt = crypto.getRandomValues(new Uint8Array(16)),
    keys?: CryptoKeyPair
) {
    const pair =
        keys ??
        ((await crypto.subtle.generateKey(CURVE, true, [
            'deriveBits',
        ])) as CryptoKeyPair)
    const theirs = fromBase64Url(p256dh)
    const ours = new Uint8Array(
        (await crypto.subtle.exportKey('raw', pair.publicKey)) as ArrayBuffer
    )
    const algorithm = {
        name: 'ECDH',
        public: await crypto.subtle.importKey('raw', theirs, CURVE, false, []),
    }
    const shared = new Uint8Array(
        await crypto.subtle.deriveBits(
            algorithm as unknown as SubtleCryptoDeriveKeyAlgorithm,
            pair.privateKey,
            256
        )
    )
    const secret = await hkdf(
        fromBase64Url(auth),
        shared,
        concat(utf8('WebPush: info\0'), theirs, ours),
        32
    )
    const key = await crypto.subtle.importKey(
        'raw',
        await hkdf(salt, secret, utf8('Content-Encoding: aes128gcm\0'), 16),
        'AES-GCM',
        false,
        ['encrypt']
    )
    const iv = await hkdf(salt, secret, utf8('Content-Encoding: nonce\0'), 12)
    const sealed = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        key,
        // 2 marks the last (only) record.
        concat(utf8(payload), new Uint8Array([2]))
    )
    const recordSize = new Uint8Array([0, 0, 16, 0])
    return concat(
        salt,
        recordSize,
        new Uint8Array([ours.length]),
        ours,
        new Uint8Array(sealed)
    )
}

/** The public half of a private JWK, as browsers want it. */
export function publicKey(privateJwk: string) {
    const { x, y } = JSON.parse(privateJwk) as { x: string; y: string }
    return toBase64Url(
        concat(new Uint8Array([4]), fromBase64Url(x), fromBase64Url(y))
    )
}

async function vapidHeader(endpoint: string, privateJwk: string, site: string) {
    const encode = (value: object) => toBase64Url(utf8(JSON.stringify(value)))
    const claims = {
        aud: new URL(endpoint).origin,
        exp: Math.floor(Date.now() / 1000) + 12 * 60 * 60,
        sub: site,
    }
    const unsigned = `${encode({ typ: 'JWT', alg: 'ES256' })}.${encode(claims)}`
    const key = await crypto.subtle.importKey(
        'jwk',
        JSON.parse(privateJwk) as JsonWebKey,
        { name: 'ECDSA', namedCurve: 'P-256' },
        false,
        ['sign']
    )
    const signature = await crypto.subtle.sign(
        { name: 'ECDSA', hash: 'SHA-256' },
        key,
        utf8(unsigned)
    )
    return `vapid t=${unsigned}.${toBase64Url(signature)}, k=${publicKey(privateJwk)}`
}

/** Sends one notification and returns the push service's response. */
export async function sendPush(
    subscription: Subscription,
    payload: object,
    privateJwk: string,
    site: string
) {
    return fetch(subscription.endpoint, {
        method: 'POST',
        headers: {
            Authorization: await vapidHeader(
                subscription.endpoint,
                privateJwk,
                site
            ),
            'Content-Encoding': 'aes128gcm',
            'Content-Type': 'application/octet-stream',
            // A reminder is no use hours later.
            TTL: String(3 * 60 * 60),
            // Wakes a sleeping Android phone instead of waiting for it.
            Urgency: 'high',
        },
        body: await encrypt(JSON.stringify(payload), subscription),
    })
}
