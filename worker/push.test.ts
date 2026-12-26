import { expect, it } from 'vitest'
import { encrypt, fromBase64Url, toBase64Url } from './push'

it('matches the RFC 8291 example', async () => {
    const point =
        'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8'
    const raw = fromBase64Url(point)
    const curve = { name: 'ECDH', namedCurve: 'P-256' }
    const jwk = {
        kty: 'EC',
        crv: 'P-256',
        x: toBase64Url(raw.slice(1, 33)),
        y: toBase64Url(raw.slice(33)),
    }
    const body = await encrypt(
        'When I grow up, I want to be a watermelon',
        {
            p256dh: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4',
            auth: 'BTBZMqHH6r4Tts7J_aSIgg',
        },
        fromBase64Url('DGv6ra1nlYgDCS1FRnbzlw'),
        {
            publicKey: await crypto.subtle.importKey(
                'jwk',
                jwk,
                curve,
                true,
                []
            ),
            privateKey: await crypto.subtle.importKey(
                'jwk',
                { ...jwk, d: 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw' },
                curve,
                true,
                ['deriveBits']
            ),
        }
    )
    expect(toBase64Url(body)).toBe(
        'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN'
    )
})
