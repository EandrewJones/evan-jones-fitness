import type { Config } from '@react-router/dev/config'

// A client-rendered SPA: Cloudflare serves build/client as static assets and
// worker/index.ts answers /api/*.
export default { ssr: false } satisfies Config
