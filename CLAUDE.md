# CLAUDE.md

Single-user workout tracker at fitness.evanjones.dev. See README.md for commands. Conventions (oxfmt, oxlint, `~/` alias, Conventional Commits, dark-only neon theme) follow the sibling repo `evan-jones-dev`.

- `app/lib/moves.ts`: the exercises. Sessions store a move's id and level **index**, so append levels rather than reordering them.
- `app/lib/training.ts`: schedule, progression and logging rules, as pure functions. Tested in `training.test.ts`.
- `app/lib/store.ts`: all app state. Changes apply to localStorage at once and wait in an outbox until the Worker has them. Sessions sync one by one (idempotent, by client-made id); `prefs` (settings plus today's draft) is one document, last write wins.
- `app/lib/clock.ts`: rest countdown and rowing timer, outside React so they run on every tab.
- `app/components/MoveCard.tsx`: one exercise. Demos/animations belong in its "More" panel, keyed by move id and level.
- `worker/`: `/api/*` only; everything else is a static asset. Auth is one passphrase (`PASSWORD` secret) and a stateless signed cookie.
- Schema changes: add a numbered file in `migrations/`; `pnpm run deploy` applies it.
- `app/app.css` is copied from evan-jones-dev, minus prose styles.
