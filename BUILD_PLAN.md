# Build Plan: Campus Surplus Food App (UW Demo)

> **For Claude Code:** This is the full spec for a clickable demo app. Build it phase by phase, in order (see "Build Phases"). After each phase, run `npm run lint`, `npm run build`, and `npm test`, fix anything that fails, then continue. Don't skip the acceptance checks. Ask before adding dependencies that aren't listed here.

---

## 1. What we're building

An app where restaurants near a college campus sell **food they didn't sell today** to students at a discount, and **we deliver it** in batched drops to pickup spots on campus.

The demo is set at the **University of Washington (Seattle)**. The restaurants are on and around University Way NE ("The Ave") in the U District.

**The problem (from our student interviews):** students are stuck between dining hall food they think is "fine" and takeout that costs too much, isn't healthy, or is a pain to get to. Food from off campus is either too expensive or too far away.

**Our pitch:** *If you use [APP_NAME], you'll get real restaurant food from the Ave for a few dollars, delivered to your dorm, without paying takeout prices.*

**How we're different from Too Good To Go:** they're pickup only and open to everyone. We **deliver**, we're **student-only**, and we batch orders into **drop windows** so delivery stays cheap.

### Three sides of the app
1. **Student app**: mobile-first. Browse today's surplus, order, pick a drop time and spot, track the order.
2. **Restaurant portal**: desktop. Post surplus bags, see incoming orders, mark orders packed.
3. **Ops / courier view**: simple. Moves each batched drop through pickup, then delivery.

Plus a hidden **Demo Control panel** for presenting (fake clock, reset data, simulate orders).

### Goals
- Looks and feels like a real product. Polished enough to present on a projector and on a phone.
- The whole order flow works end to end, across all three sides, **live in separate browser tabs**.
- No backend, no accounts, no real payments. Easy to run with `npm run dev`, easy to deploy to Vercel.

### Non-goals (don't build these)
- Real authentication, real payments, real maps routing, push notifications, a real database.

---

## 2. Tech stack

| Concern | Choice |
|---|---|
| Framework | **Next.js 14+ (App Router) + TypeScript** |
| Styling | **Tailwind CSS** + `lucide-react` icons |
| State | **Zustand** with `persist` middleware (localStorage) |
| Cross-tab sync | Listen for the `storage` event and rehydrate the Zustand store, so an order placed in the student tab shows up in the restaurant tab within about 1 second |
| Map | **react-leaflet + Leaflet** with OpenStreetMap tiles (load dynamically, `ssr: false`) |
| Dates | `date-fns` |
| IDs | `nanoid` |
| Tests | **Vitest** for the business logic (pricing, cutoffs, batching, status changes) |

Config constant: put `APP_NAME`, the tagline, and the brand color in `src/config/brand.ts` so the team can rename the app in one place. **Placeholder name: "Second Helping".** Brand: warm and food-y. Primary color is a deep green (`#1F6F4A`), the accent is UW-adjacent purple (`#4B2E83`), and the background is off-white.

---

## 3. Folder structure

```
src/
  app/
    page.tsx                    # Landing: choose Student / Restaurant / Ops
    student/
      layout.tsx                # mobile frame on desktop (max-w-[420px], centered, phone chrome)
      page.tsx                  # Today feed
      bag/[id]/page.tsx         # Bag detail
      checkout/page.tsx
      orders/page.tsx           # Order list + tracking
      orders/[id]/page.tsx
      profile/page.tsx
    restaurant/
      layout.tsx                # desktop sidebar; restaurant switcher dropdown at top
      page.tsx                  # Dashboard: today's listings + incoming orders
      post/page.tsx             # Post surplus form
      orders/page.tsx
      summary/page.tsx          # End of day stats
    ops/
      page.tsx                  # Drop batches board
    demo/
      page.tsx                  # Demo control panel
  components/                   # shared UI (BagCard, PriceTag, StatusPill, DropPicker, MapView, etc.)
  config/brand.ts
  data/seed.ts                  # restaurants, pickup spots, drop windows, starter bags
  lib/
    pricing.ts
    time.ts                     # demo clock helpers, cutoffs
    batching.ts                 # group orders into drop batches
    orderStatus.ts              # allowed status changes
  store/useAppStore.ts          # Zustand store + persist + cross-tab sync
  types.ts
tests/
  pricing.test.ts
  time.test.ts
  batching.test.ts
  orderStatus.test.ts
```

---

## 4. Data model (`src/types.ts`)

```ts
type Cuisine = "Thai" | "Korean" | "Japanese" | "Mexican" | "Bakery" | "Pizza" | "Mediterranean" | "Vietnamese" | "Chinese" | "Indian";
type DietaryTag = "vegetarian" | "vegan" | "halal" | "gluten-free" | "contains-nuts" | "dairy-free";

interface Restaurant {
  id: string;
  name: string;
  cuisine: Cuisine;
  address: string;          // e.g. "4300 University Way NE"
  lat: number; lng: number;
  blurb: string;            // one line
  emoji: string;            // stands in for a logo, e.g. "🍜"
  closesAt: string;         // "21:30"
  rating: number;           // fake, 4.1–4.8
}

type BagType = "surprise" | "exact";

interface Bag {
  id: string;
  restaurantId: string;
  title: string;            // "Thai Surprise Bag" or "2x Pad See Ew"
  type: BagType;
  description: string;      // "Usually 2 entrées + rice. Packed from today's kitchen."
  contentsHint?: string[];  // for surprise bags: likely items
  dietaryTags: DietaryTag[];
  servings: number;         // rough meal count
  originalPrice: number;    // what it would cost normally
  price: number;            // our price
  quantityTotal: number;
  quantityLeft: number;
  readyAt: string;          // ISO, when the restaurant will have it boxed
  postedAt: string;         // ISO
  date: string;             // YYYY-MM-DD (demo day)
}

interface PickupSpot {
  id: string;
  name: string;             // "Lander Hall lobby"
  area: "West Campus" | "North Campus" | "Central";
  lat: number; lng: number;
  instructions: string;     // "Shelf by the front desk, look for the green bags"
}

interface DropWindow {
  id: string;
  label: string;            // "6:00 PM drop"
  time: string;             // "18:00"
  orderCutoffMinutes: number; // 45 → orders close 45 min before
}

type OrderStatus =
  | "placed"        // student paid (fake)
  | "accepted"      // restaurant saw it
  | "packed"        // restaurant boxed it
  | "picked_up"     // courier has it
  | "delivered"     // at the drop spot
  | "collected"     // student grabbed it
  | "cancelled";

interface OrderItem { bagId: string; qty: number; unitPrice: number; originalUnitPrice: number; }

interface Order {
  id: string;               // short, human readable, e.g. "SH-4821"
  studentId: string;
  restaurantId: string;     // one restaurant per order (keep it simple)
  items: OrderItem[];
  dropWindowId: string;
  pickupSpotId: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  savings: number;          // originalTotal - subtotal
  status: OrderStatus;
  statusHistory: { status: OrderStatus; at: string }[];
  pickupCode: string;       // 4 digits, shown to the student
  createdAt: string;
  date: string;
}

interface Student {
  id: string;
  name: string;             // demo: "Alex Kim"
  email: string;            // "alexk@uw.edu"
  defaultPickupSpotId: string;
  dietaryPrefs: DietaryTag[];
  hasPass: boolean;         // Husky Pass subscription, free delivery
  totalSaved: number;
  mealsRescued: number;
}

interface DropBatch {        // derived, not stored: computed from orders
  dropWindowId: string;
  pickupSpotId: string;
  orders: Order[];
}
```

### Store (`useAppStore`)
State: `restaurants`, `bags`, `pickupSpots`, `dropWindows`, `orders`, `student`, `cart`, `currentRestaurantId` (for the portal), `demoClock` (`{ mode: "real" | "fixed", fixedTime: string }`).

Actions: `addToCart`, `removeFromCart`, `clearCart`, `placeOrder`, `postBag`, `updateBag`, `removeBag`, `advanceOrder(orderId)`, `advanceBatch(dropWindowId, pickupSpotId, to)`, `cancelOrder`, `setDemoTime`, `resetDemo`, `simulateRandomOrders(n)`.

Rules:
- `placeOrder` lowers `quantityLeft` and refuses if there isn't enough left or if the drop window's cutoff has passed (use the demo clock).
- The cart can only hold bags from **one restaurant**. If you add a bag from another restaurant, ask: "Start a new cart?"
- All changes are persisted. The cross-tab `storage` listener rehydrates the store.

---

## 5. Seed data (`src/data/seed.ts`)

> The restaurant names are **made up** for the demo. We haven't partnered with anyone real yet, and we shouldn't show real businesses as partners. The addresses are realistic U District blocks so the map looks right. Swap in real partners once we have them.

### Restaurants (8)
| id | Name | Cuisine | Address | lat, lng (approx) | Emoji | Closes |
|---|---|---|---|---|---|---|
| r1 | Ave Thai Kitchen | Thai | 4214 University Way NE | 47.6585, -122.3131 | 🍜 | 21:30 |
| r2 | Seoul Bowl House | Korean | 4337 University Way NE | 47.6603, -122.3128 | 🍲 | 22:00 |
| r3 | Husky Slice Co. | Pizza | 4522 University Way NE | 47.6619, -122.3132 | 🍕 | 23:00 |
| r4 | Morning Rise Bakery | Bakery | 4108 University Way NE | 47.6570, -122.3132 | 🥐 | 18:00 |
| r5 | Taqueria El Puente | Mexican | 4730 University Way NE | 47.6638, -122.3130 | 🌮 | 22:00 |
| r6 | Pho on 45th | Vietnamese | 1305 NE 45th St | 47.6612, -122.3142 | 🍜 | 21:00 |
| r7 | Olive & Za'atar | Mediterranean | 4241 Brooklyn Ave NE | 47.6589, -122.3144 | 🥙 | 21:30 |
| r8 | Tokyo Teriyaki Stop | Japanese | 4301 Roosevelt Way NE | 47.6597, -122.3176 | 🍱 | 21:00 |

### Pickup spots (5, real UW locations, approximate coordinates)
| id | Name | Area | lat, lng |
|---|---|---|---|
| p1 | Husky Union Building (HUB), north entrance | Central | 47.6555, -122.3050 |
| p2 | Lander Hall lobby | West Campus | 47.6553, -122.3152 |
| p3 | Maple Hall front desk | West Campus | 47.6561, -122.3143 |
| p4 | McCarty Hall lobby | North Campus | 47.6602, -122.3046 |
| p5 | Willow Hall entrance | West Campus | 47.6578, -122.3137 |

Write a short `instructions` string for each spot.

### Drop windows (4)
| id | Label | Time | Cutoff |
|---|---|---|---|
| d1 | 6:00 PM drop | 18:00 | 45 min |
| d2 | 7:30 PM drop | 19:30 | 45 min |
| d3 | 9:00 PM drop | 21:00 | 45 min |
| d4 | 10:30 PM late drop | 22:30 | 45 min |

### Starter bags (about 14, spread across restaurants)
Mix surprise bags and exact-item bags. Discounts should be between 50% and 70% off. Examples:
- r1 **Thai Surprise Bag**: surprise, $5.99 (was $18), 2 servings, likely: pad thai, green curry, jasmine rice. Tags: none. 6 left.
- r1 **2x Veggie Pad See Ew**: exact, $7.49 (was $22), vegetarian. 3 left.
- r2 **Bibimbap Bowl**: exact, $5.49 (was $15), can be vegetarian (tag it), 4 left.
- r2 **Korean Surprise Bag**: surprise, $6.49 (was $20), 2–3 servings, 5 left.
- r3 **3 Slices + Garlic Knots**: exact, $3.99 (was $11), vegetarian, 8 left.
- r3 **Whole Pie of the Day**: exact, $6.99 (was $19), 2 left.
- r4 **Pastry Box (4)**: surprise, $4.49 (was $14), vegetarian, contains-nuts, 6 left. readyAt is early (bakery closes at 6).
- r4 **Day's Bread + 2 Muffins**: exact, $3.49 (was $10), vegan bread, 4 left.
- r5 **Burrito Duo**: exact, $6.49 (was $19), 3 left.
- r5 **Taco Surprise Bag**: surprise, $4.99 (was $15), 5 left.
- r6 **Pho Kit (broth + noodles, reheat)**: exact, $5.99 (was $16), dairy-free, 4 left.
- r7 **Falafel Plate x2**: exact, $6.49 (was $20), vegan, halal, 3 left.
- r7 **Mezze Surprise Bag**: surprise, $5.49 (was $17), vegetarian, 4 left.
- r8 **Chicken Teriyaki Combo**: exact, $4.99 (was $13), 6 left.

Set `readyAt` to times between 5:30 and 9:30 PM on the demo day. Write `contentsHint` for every surprise bag.

### Demo student
Alex Kim, `alexk@uw.edu`, default pickup spot Lander Hall (p2), no pass, `totalSaved: 37.50`, `mealsRescued: 6`. Seed **2 past orders** (status `collected`, dated earlier) so the profile and history aren't empty.

---

## 6. Business rules (`src/lib/`)

### Pricing (`pricing.ts`)
- `subtotal = sum(qty * unitPrice)`
- `deliveryFee`: **$1.49** per order. **$0** if `student.hasPass`. Show "Free with Husky Pass ($4.99/mo)" as an upsell.
- `savings = sum(qty * originalUnitPrice) - subtotal`
- `discountPercent(bag) = round((1 - price/originalPrice) * 100)`
- Money is stored as numbers and shown with `Intl.NumberFormat("en-US", {style:"currency",currency:"USD"})`. Round to cents.
- Restaurant payout shown in the portal: `subtotal * 0.85`. The platform takes 15%. Put the rate in config.

### Time (`time.ts`)
- `now()` returns the demo clock time when `mode === "fixed"`, otherwise the real time.
- `isWindowOpen(window, now)`: true if `now < windowTime - cutoff`.
- `availableWindows(bag, now)`: open windows where `windowTime >= bag.readyAt + 20 min` (the courier needs time to collect it).
- A bag with no available windows shows "Sold out for tonight" or "Too late for today's drops" and can't be added to the cart.
- **Default demo clock: fixed at 5:15 PM** on the demo day, so every window starts out open.

### Batching (`batching.ts`)
- `getBatches(orders)` groups today's non-cancelled orders by `(dropWindowId, pickupSpotId)`.
- Each batch also lists the restaurants the courier has to stop at.

### Order status (`orderStatus.ts`)
- Allowed order: `placed → accepted → packed → picked_up → delivered → collected`. Cancelling is only allowed from `placed` or `accepted`.
- `advance(order)` moves to the next status and adds a `statusHistory` entry stamped with the demo clock time.
- Restaurants can do `placed → accepted → packed`. Ops can do `packed → picked_up → delivered`. The student can do `delivered → collected` by tapping "I got it" (they show their pickup code).

---

## 7. Screens and acceptance criteria

### 7.0 Landing (`/`)
- App name, tagline, and three big cards: **I'm a student** / **I'm a restaurant** / **Ops & delivery**. Plus a small "Demo controls" link.
- A short "How it works" strip: Restaurants post unsold food → Students order for a few bucks → We drop it at your dorm.

### 7.1 Student: Today feed (`/student`)
- On desktop, show it inside a phone-sized frame (420px wide, rounded, phone chrome) so it presents well on a projector.
- Header: "Tonight on the Ave", the demo time, and the chosen pickup spot (tap to change).
- Filter chips: All / Vegetarian / Vegan / Halal / Under $5 / Surprise bags / each cuisine.
- Toggle between **List** and **Map**. The map shows restaurant pins plus the chosen pickup spot. Tapping a pin shows that restaurant's bags.
- **BagCard**: restaurant emoji and name, bag title, `-62%` badge, price with the old price crossed out, "4 left" (red when 2 or fewer left), ready time, dietary tag icons, and "Surprise" label if it is one.
- Sold-out bags sink to the bottom and are greyed out.
- Bottom nav: Today / Orders / Profile. A floating cart button appears when the cart has items.
- **Accept when:** filters work, the map renders without SSR errors, and quantities match the store.

### 7.2 Student: Bag detail (`/student/bag/[id]`)
- Restaurant info, a description, "What might be inside" (for surprise bags), dietary tags, servings, savings, and a quantity stepper (max is how many are left).
- A note: "Packed fresh from today's kitchen. The restaurant decides what's safe to sell, and it should be eaten tonight."
- "Add to cart". Handle the one-restaurant cart rule.

### 7.3 Student: Checkout (`/student/checkout`)
- Cart items, a **drop window picker** (only windows that are still open and make sense for the bag's ready time; closed ones greyed out with "Orders closed"), and a **pickup spot picker** (list plus a small map).
- Price breakdown: subtotal, delivery fee (or "Free with Husky Pass"), total, and "You're saving $X" highlighted.
- A fake payment row: "Husky Card ••• 4417" (nothing to type).
- "Place order" creates the order, clears the cart, and goes to the order tracking page with a small confetti or check animation.
- **Accept when:** you can't order after the cutoff, quantities drop, and the order appears in the restaurant portal **in another tab** within about 1 second.

### 7.4 Student: Orders (`/student/orders`, `/student/orders/[id]`)
- List: active orders on top, past orders below.
- Detail: a **status timeline** (Placed → Restaurant accepted → Packed → On the way → At your pickup spot → Collected) with timestamps, the drop window, the spot with its instructions, and a big **pickup code**.
- When the status is `delivered`, show the "I got it" button, which sets it to `collected`.
- "Cancel" is only available while the order is still placed or accepted.

### 7.5 Student: Profile (`/student/profile`)
- Name, email, a "Total saved" stat, a "Meals rescued from the trash" stat (rough CO₂ figure: 2.5 kg per meal, labeled as an estimate), dietary preferences (which pre-fill the feed filters), default pickup spot, and a Husky Pass toggle (demo only).

### 7.6 Restaurant: Dashboard (`/restaurant`)
- Restaurant switcher at the top (defaults to r1), so the demo can show any restaurant.
- Cards: "Tonight's listings" (each bag with how many left and Edit/Remove), "Incoming orders" (newest first, with a pulse animation when a new one arrives), and "Money recovered today".
- Each order row: order ID, items, drop window, and an action button (**Accept** → **Mark packed**). Show a "Courier arrives ~X:XX" hint (20 min before the drop).

### 7.7 Restaurant: Post surplus (`/restaurant/post`)
- Form fields: bag type (Surprise / Exact), title, description, likely contents (if surprise), dietary tags, servings, original price, our price (with a live "-X%" preview and a warning if it's under 40% off: "Students respond best to 50%+ off"), quantity, ready-at time.
- A live preview of the BagCard as the student will see it.
- Submitting adds it to the store, and it **appears in the student feed in the other tab**.

### 7.8 Restaurant: End of day (`/restaurant/summary`)
- Bags sold vs. posted, money recovered (payout after the 15% fee), meals saved, and food kept out of the trash (estimated). Simple bar chart of sales by drop window (plain divs or SVG, no chart library needed).

### 7.9 Ops board (`/ops`)
- Columns for each drop window. Inside each, a card for each pickup spot with orders.
- Each batch card shows: the spot, order count, restaurants to stop at (with order status chips), and buttons: **Mark picked up** (only once every order in the batch is `packed`) → **Mark delivered**.
- A small map of the route: restaurant pins, then the pickup spot pin (straight lines are fine).

### 7.10 Demo controls (`/demo`)
- Set the demo clock (fixed time picker, or real time). Presets: 5:15 PM, 7:00 PM, 9:15 PM.
- **Reset demo data** (restores the seed).
- **Simulate 5 random orders** (random bags, spots, and windows) so the restaurant and ops screens look busy.
- **Advance all orders one step**.
- Not linked from the main navigation except the small link on the landing page.

---

## 8. Design notes
- Mobile-first student app. Big touch targets, rounded-2xl cards, soft shadows, lots of white space.
- The discount badge and savings are the hero. Make them big and green.
- Restaurant portal: clean desktop dashboard, left sidebar, cards.
- Use the emoji as restaurant avatars inside colored circles. No external images needed.
- Empty states for everything ("No bags right now. Check back after 5pm, when kitchens start posting.").
- Accessible: color contrast at AA level, labels on form fields, visible focus rings.

---

## 9. Build phases

**Phase 1: Setup**
- Scaffold Next.js + TS + Tailwind, add dependencies, set up the brand config, layout shells for `/student`, `/restaurant`, `/ops`, `/demo`, and the landing page.
- ✅ `npm run dev` shows the landing page, and all routes load.

**Phase 2: Data and logic**
- `types.ts`, `seed.ts`, `lib/*`, and the Zustand store with persistence and cross-tab sync.
- Vitest tests for pricing, cutoffs and available windows, batching, and status changes (including invalid ones).
- ✅ `npm test` passes.

**Phase 3: Student app**
- Feed (list and map), bag detail, cart, checkout, orders, profile.
- ✅ The full ordering flow works, and cutoff rules are enforced.

**Phase 4: Restaurant portal**
- Dashboard, post surplus with live preview, order actions, end-of-day summary.
- ✅ A posted bag shows up in the student tab, and orders show up in the restaurant tab.

**Phase 5: Ops board and demo controls**
- ✅ A batch can only be picked up once everything in it is packed. The student sees "At your pickup spot", taps "I got it", and the order completes.

**Phase 6: Polish**
- Animations, empty states, responsive check (375px phone and 1440px desktop), a README with how to run it and the demo script, and Vercel deploy instructions.
- ✅ `npm run build` has no errors or type errors. Lint is clean.

---

## 10. Demo script (put this in the README)
1. Open three tabs: `/student`, `/restaurant`, `/ops`. Go to `/demo`, click **Reset**, and set the time to **5:15 PM**.
2. **Restaurant tab (Ave Thai Kitchen):** post a new "Curry Night Surprise Bag", $5.49, was $17.
3. **Student tab:** it appears in the feed. Filter by Vegetarian, then switch to the map view. Open the Thai bag, add 1, check out for the **6:00 PM drop at Lander Hall**. Point out "You're saving $12.51".
4. **Restaurant tab:** the order pops in. Click **Accept**, then **Mark packed**.
5. **Ops tab:** the 6:00 PM, Lander Hall batch is ready. Click **Mark picked up**, then **Mark delivered**.
6. **Student tab:** the order says "At your pickup spot" with the code. Tap **I got it**. Show the profile stats going up.
7. **Restaurant tab:** open the end-of-day summary to show money recovered from food that would have been thrown out.

---

## 11. Later (not for this build)
Real auth with a UW email check, Stripe payments, a Supabase/Postgres backend, real-time with websockets, a courier app with routing, push notifications ("Seoul Bowl just posted 5 bags"), restaurants posting from a tablet, and paying with Husky Card or meal plan dollars (needs a partnership with UW).
