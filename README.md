# Second Helping

Restaurants on the Ave sell tonight's unsold food to UW students at 50–70% off, and we deliver it in batched drops to pickup spots on campus.

This is a clickable demo: no backend, no accounts, no real payments. All data lives in the browser's `localStorage` and syncs live across tabs, so you can run the student app, restaurant portal, and ops board side by side.

The full spec is in [BUILD_PLAN.md](BUILD_PLAN.md).

## Run it

Needs Node 20+.

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # business-logic tests (Vitest)
npm run lint
npm run build
```

| Route | What |
|---|---|
| `/` | Landing: pick a side |
| `/student` | Student app (phone frame on desktop) |
| `/restaurant` | Restaurant portal |
| `/ops` | Drop batches board |
| `/demo` | Demo controls: clock, reset, simulate orders (not linked in nav) |

Rename the app, change colors, the delivery fee, or the platform fee in [src/config/brand.ts](src/config/brand.ts).

## Demo script

1. Open three tabs: `/student`, `/restaurant`, `/ops`. Go to `/demo`, click **Reset demo data**, and set the time to **5:15 PM**.
2. **Restaurant tab (Ave Thai Kitchen):** Post surplus → a "Curry Night Surprise Bag", $5.49, was $17. Point out the live preview and the "-68%" badge.
3. **Student tab:** the bag is in the feed. Filter by Vegetarian, tap All to clear it, then switch to the map view. Open the **Thai Surprise Bag**, add 1, check out for the **6:00 PM drop at Lander Hall**. Point out "You're saving $12.01".
4. **Restaurant tab:** the order pops in with a pulse. Click **Accept**, then **Mark packed**.
5. **Ops tab:** the 6:00 PM / Lander Hall batch is ready. Click **Mark picked up**, then **Mark delivered**.
6. **Student tab:** Orders → the order says "At your pickup spot" with the code. Tap **I got it**. Open Profile to show Total saved and Meals rescued going up.
7. **Restaurant tab:** open **End of day** to show money recovered from food that would have been thrown out.

Tips: **Simulate 5 orders** on `/demo` makes the restaurant and ops screens look busy. Setting the clock to 9:15 PM shows cutoffs in action (only the late drop is still open).

## Live on GitHub Pages

**https://trasst09.github.io/sodapopeng3/** (student app: `/sodapopeng3/student/`, demo controls: `/sodapopeng3/demo/`)

Every push to `main` runs [.github/workflows/pages.yml](.github/workflows/pages.yml): tests, then a static export (`PAGES_BASE_PATH=/<repo name>` turns on `output: "export"` and the base path in `next.config.ts`), then deploys `out/` to Pages. Bag and order pages use query strings (`/student/bag/?id=b1`) because a static site can't have per-ID routes.

## Deploy to Vercel

It's a stock Next.js app, so no config is needed.

- **From GitHub:** push this repo, then at vercel.com → Add New → Project → import the repo → Deploy. Every push to `main` redeploys.
- **From the CLI:** `npm i -g vercel`, then `vercel` (preview) or `vercel --prod` (production).

No environment variables are needed. Each visitor's browser holds its own demo data; reset it from `/demo`. The data also resets itself on a new day so the feed is never stale.

## How it works

- `src/store/useAppStore.ts`: Zustand store persisted to `localStorage`; a `storage` event listener rehydrates other tabs.
- `src/lib/`: pure business rules (pricing, cutoffs and drop windows, batching, order status changes, order creation), covered by `tests/`.
- `src/data/seed.ts`: fictional restaurants on real U District blocks, real UW pickup spots, drop windows, and starter bags.
- Demo clock defaults to 5:15 PM today. Orders close 45 minutes before each drop (at exactly the cutoff minute you can still order), and a bag can only go on a drop that's at least 20 minutes after it's ready.
