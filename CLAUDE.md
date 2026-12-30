# CLAUDE.md

Workout tracker for one household at fitness.evanjones.dev. See README.md for commands. Conventions (oxfmt, oxlint, `~/` alias, Conventional Commits, dark-only neon theme) follow the sibling repo `evan-jones-dev`.

- `app/lib/moves.ts`: the exercises. Sessions store a move's id and level **index**, so append levels rather than reordering them. `needs` lists a level's equipment; `levelOf` falls back when it's missing.
- `app/lib/routines.ts`: workout templates. The first strength day of someone's week (`prefs.week`) is Foundation; later ones take the variety routines in turn, unless a day has its own routine. `workoutOf()` in `training.ts` turns a routine into moves, dropping any that equipment, flare mode (`loadsKnee`) or level (`after`) rule out.
- `app/lib/fuel.ts`: food and water plan for a day, from the wake-up, training and bed times. Opt-in (`prefs.fuel`); no calorie counting.
- Exercise from outside the plan is a session of type `other` (`LogActivity.tsx`, `logActivity()`), with an `activity`; `counts: false` keeps a small one out of the weekly goal. Name any session with `sessionName()`.
- `MorningCheck.tsx` asks about sleep, energy and the evening before (`prefs.sleep`, `prefs.mornings`); `energyLinks()` in `stats.ts` compares good and groggy mornings.
- `app/lib/yoga.ts`: YouTube classes by focus, picked by `yogaOf()`. Yoga done as an extra doesn't count toward the weekly goal (`countsForWeek`).
- `app/lib/training.ts`: schedule, progression, knee and logging rules, as pure functions. `stats.ts` derives streaks, records and muscle totals. `mornings.ts` works out bedtime, best start and latest start; `nudges.ts` writes the notifications. All run in the browser and in the Worker, so no browser APIs.
- `app/lib/store.ts`: all app state, with a separate localStorage copy per account. Changes apply to localStorage at once and wait in an outbox until the Worker has them. Sessions sync one by one (idempotent, by client-made id); `prefs` (settings plus today's draft) is one document, last write wins.
- `app/lib/forms.ts`: exercise animations (keyframes) and coaching cues, by form id; `figure.ts` turns keyframes into limbs. `Figure.tsx` draws them, `FormSheet.tsx` is the bottom sheet.
- `app/routes/workout.tsx`: the guided workout, full screen. `lib/timer.ts` (rest and holds) runs outside React; `lib/cues.ts` does sound, vibration, speech and wake lock.
- `app/routes/library.tsx` and `components/DayPlan.tsx`: browse any exercise, routine or date. `blockedBy()` says why a move is out of the workouts for now.
- `public/sw.js`: offline app shell and push display. The build lists the files to cache (`react-router.config.ts`); it is registered only in production builds.
- Push: `worker/push.ts` (RFC 8291 encryption, VAPID), `worker/reminders.ts` (cron every 5 minutes, each nudge once a day). To run the cron locally: `curl "localhost:8787/cdn-cgi/handler/scheduled"`.
- `worker/`: `/api/*` only; everything else is a static asset. `auth.ts`: the owner (`OWNER`) signs in with the `PASSWORD` secret and adds other people in Settings; everyone's rows are keyed by `user`, so every query must filter on it. Changing `PASSWORD` invalidates the others' passphrases.
- Schema changes: add a numbered file in `migrations/`; the deploy applies it.
- Never deploy from a computer: open a pull request, and merging to `main` deploys through GitHub Actions.
- `app/app.css` is copied from evan-jones-dev, minus prose styles.
