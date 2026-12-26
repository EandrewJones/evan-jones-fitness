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

Needs `wrangler login`. To change the passphrase, which signs out every device: `pnpm exec wrangler secret put PASSWORD`. Use a long random one; login attempts are not rate limited.
