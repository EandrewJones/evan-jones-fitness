# fitness.evanjones.dev

A single-user workout tracker. React Router SPA + one Cloudflare Worker + D1, sharing the theme and toolchain of [evan-jones-dev](https://github.com/EandrewJones/evan-jones-dev).

## Develop

```sh
pnpm install
echo "PASSWORD=dev" > .dev.vars   # local passphrase, gitignored
pnpm dev                          # http://localhost:5173, API on :8787, local D1
pnpm typecheck && pnpm lint && pnpm test
```

## Deploy

```sh
pnpm run deploy    # build, migrate D1, deploy (`pnpm deploy` is a different, built-in command)
```

Needs `wrangler login` and two Worker secrets: `PASSWORD`, and `VAPID_KEY`, a private P-256 JWK that signs push notifications (replacing it means turning notifications on again on each device). To change the passphrase, which signs out every device: `pnpm exec wrangler secret put PASSWORD`. Use a long random one; login attempts are not rate limited.
