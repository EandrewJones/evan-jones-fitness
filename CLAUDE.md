# CLAUDE.md

Single-user workout tracker at fitness.evanjones.dev. See README.md for commands. Conventions (oxfmt, oxlint, `~/` alias, Conventional Commits, dark-only neon theme) follow the sibling repo `evan-jones-dev`.

- `app/lib/moves.ts`: the exercises. Sessions store a move's id and level **index**, so append levels rather than reordering them. `needs` lists a level's equipment; `levelOf` falls back when it's missing.
- `app/lib/routines.ts`: workout templates. Monday is always Foundation; Wednesday and Friday take the variety routines in turn. `workoutOf()` in `training.ts` turns a routine into moves, dropping any that equipment, flare mode (`loadsKnee`) or level (`after`) rule out.
- `app/lib/training.ts`: schedule, progression, knee and logging rules, as pure functions. `stats.ts` derives streaks, records and muscle totals. `mornings.ts` works out bedtime, best start and latest start; `nudges.ts` writes the notifications. All run in the browser and in the Worker, so no browser APIs.
- `app/lib/store.ts`: all app state. Changes apply to localStorage at once and wait in an outbox until the Worker has them. Sessions sync one by one (idempotent, by client-made id); `prefs` (settings plus today's draft) is one document, last write wins.
- `app/lib/forms.ts`: exercise animations (keyframes) and coaching cues, by form id; `figure.ts` turns keyframes into limbs. `Figure.tsx` draws them, `FormSheet.tsx` is the bottom sheet.
- `app/routes/workout.tsx`: the guided workout, full screen. `lib/timer.ts` (rest and holds) runs outside React; `lib/cues.ts` does sound, vibration, speech and wake lock.
- `app/routes/library.tsx` and `components/DayPlan.tsx`: browse any exercise, routine or date. `blockedBy()` says why a move is out of the workouts for now.
- `public/sw.js`: offline app shell and push display. The build lists the files to cache (`react-router.config.ts`); it is registered only in production builds.
- Push: `worker/push.ts` (RFC 8291 encryption, VAPID), `worker/reminders.ts` (cron every 5 minutes, each nudge once a day). To run the cron locally: `curl "localhost:8787/cdn-cgi/handler/scheduled"`.
- `worker/`: `/api/*` only; everything else is a static asset. Auth is one passphrase (`PASSWORD` secret) and a stateless signed cookie.
- Schema changes: add a numbered file in `migrations/`; `pnpm run deploy` applies it.
- `app/app.css` is copied from evan-jones-dev, minus prose styles.
