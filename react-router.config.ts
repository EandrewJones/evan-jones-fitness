import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import type { Config } from '@react-router/dev/config'

/** Lists the built files in the service worker, so the app opens offline. */
function fillServiceWorker(client: string) {
    const assets = fs
        .readdirSync(path.join(client, 'assets'))
        .filter(f => /\.(js|css)$|latin-(wght|400)-normal.*\.woff2$/.test(f))
        .map(f => `/assets/${f}`)
    const files = [
        '/',
        '/favicon.svg',
        '/icon-192.png',
        '/badge-96.png',
        ...assets,
    ]
    const html = fs.readFileSync(path.join(client, 'index.html'))
    const version = createHash('sha256')
        .update(html)
        .update(files.join())
        .digest('hex')
        .slice(0, 12)
    const file = path.join(client, 'sw.js')
    const source = fs.readFileSync(file, 'utf8')
    const filled = source
        .replace('__VERSION__', version)
        .replace("'/*__FILES__*/'", files.map(f => `'${f}'`).join(', '))
    if (filled.includes('__')) throw new Error('sw.js placeholders not filled')
    fs.writeFileSync(file, filled)
}

// A client-rendered SPA: Cloudflare serves build/client as static assets and
// worker/index.ts answers /api/*.
export default {
    ssr: false,
    buildEnd: ({ reactRouterConfig }) =>
        fillServiceWorker(path.join(reactRouterConfig.buildDirectory, 'client')),
} satisfies Config
