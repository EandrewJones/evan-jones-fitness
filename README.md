# fitness.evanjones.dev

A workout tracker for one household. React Router SPA + one Cloudflare Worker + D1, sharing the theme and toolchain of [evan-jones-dev](https://github.com/EandrewJones/evan-jones-dev).

## Develop

```sh
pnpm install
echo "PASSWORD=dev" > .dev.vars   # local passphrase, gitignored
pnpm dev                          # http://localhost:5173, API on :8787, local D1
pnpm typecheck && pnpm lint && pnpm test
```

## Deploy

Open a pull request. GitHub Actions (`.github/workflows/ci.yml`) checks it, and merging to `main` migrates D1 and deploys. That needs two repository secrets:

- `CLOUDFLARE_API_TOKEN`: from Cloudflare's "Edit Cloudflare Workers" template, plus Account > D1 > Edit.
- `CLOUDFLARE_ACCOUNT_ID`

The Worker itself needs two secrets: `PASSWORD`, and `VAPID_KEY`, a private P-256 JWK that signs push notifications (replacing it means turning notifications on again on each device). The owner (`OWNER` in `worker/auth.ts`) signs in with `PASSWORD` and adds other people under Settings. To change it, which signs everyone out and means setting the others' passphrases again: `pnpm exec wrangler secret put PASSWORD`. Use long random ones; login attempts are not rate limited.

## Why the reminders say what they say

- Seven or more hours of sleep: [AASM and SRS consensus, 2015](https://pubmed.ncbi.nlm.nih.gov/26194576/).
- Wait 30 minutes or more after waking: grogginess typically clears in [15 to 30 minutes](https://www.frontiersin.org/articles/10.3389/fphys.2020.00254/full).
- Longer before strength work: bending stress on the lumbar discs is [much higher early in the morning](https://pubmed.ncbi.nlm.nih.gov/3589804). The 45 minutes is a judgement, not a published figure.
- After a bad night, train anyway but ease off intervals: performance drops [about 7.6% overall, mostly later in the day](https://pmc.ncbi.nlm.nih.gov/articles/PMC9584849/), and [high-intensity work suffers most](https://pmc.ncbi.nlm.nih.gov/articles/PMC11246080).
- Same time every day: linked to [stronger exercise habits](https://pmc.ncbi.nlm.nih.gov/articles/PMC8764567), though the evidence is observational.

## Where the food and water advice comes from

- Protein: 1.4 to 2.0 g per kg a day, at least 20 g at a time, every 3 to 4 hours ([ISSN position stand, 2017](https://pubmed.ncbi.nlm.nih.gov/28642676/)). The app uses 1.6 g per kg over four portions.
- Drinks: about [3.7 L of water a day for men and 2.7 L for women](https://www.nationalacademies.org/news/2004/02/report-sets-dietary-intake-levels-for-water-salt-and-potassium-to-maintain-health-and-reduce-chronic-disease-risk), a fifth of it from food.
- Training before breakfast: eating first helps sessions over an hour, [not shorter ones](https://pmc.ncbi.nlm.nih.gov/articles/PMC8794783).
- Coffee: a cup within [8.8 hours of bedtime](https://www.pubmed.gov/36870101/) shortens sleep; the app rounds up to 9.
- Low FODMAP portions: [firm rather than ripe bananas](https://www.monashfodmap.com/blog/update-bananas-re-tested/), [few cashews or pistachios](https://www.monashfodmap.com/about-fodmap-and-ibs/high-and-low-fodmap-foods/), [garlic-infused oil in place of garlic](https://monashfodmap.com/blog/all-about-onion-garlic-and-infused-oils-on-the-low-fodmap-diet) and [2 to 3 hours between meals](https://monashfodmap.com/blog/fodmap-stacking-explained). The raisin and granola tips come from secondary sources. The Monash app has the current serving sizes.
- The glass on waking, the meal times and easing off before bed are judgement, not published figures.
