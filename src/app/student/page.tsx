"use client";
import { useMemo, useState } from "react";
import { List, MapPin, Map as MapIcon } from "lucide-react";
import { useAppStore, useNow } from "@/store/useAppStore";
import { bagAvailability, fmtTime, todayStr } from "@/lib/time";
import { BagCard } from "@/components/BagCard";
import { LazyMap, type Pin } from "@/components/Map";
import { EmptyState, LogoMark } from "@/components/ui";
import type { Bag, Restaurant } from "@/types";

type Filter = { key: string; label: string; test: (b: Bag, r: Restaurant) => boolean };

const BASE_FILTERS: Filter[] = [
  { key: "vegetarian", label: "Vegetarian", test: (b) => b.dietaryTags.includes("vegetarian") || b.dietaryTags.includes("vegan") },
  { key: "vegan", label: "Vegan", test: (b) => b.dietaryTags.includes("vegan") },
  { key: "halal", label: "Halal", test: (b) => b.dietaryTags.includes("halal") },
  { key: "under5", label: "Under $5", test: (b) => b.price < 5 },
  { key: "surprise", label: "Surprise bags", test: (b) => b.type === "surprise" },
];

export default function TodayFeed() {
  const { bags, restaurants, pickupSpots, dropWindows, student, updateStudent } = useAppStore();
  const now = useNow();
  const [active, setActive] = useState<Set<string>>(
    () => new Set(student.dietaryPrefs.filter((p) => BASE_FILTERS.some((f) => f.key === p))),
  );
  const [view, setView] = useState<"list" | "map">("list");
  const [pinned, setPinned] = useState<string | null>(null);

  const today = todayStr(now);
  const rById = useMemo(() => Object.fromEntries(restaurants.map((r) => [r.id, r])), [restaurants]);
  const filters = useMemo(() => {
    const cuisines = [...new Set(restaurants.map((r) => r.cuisine))];
    return [...BASE_FILTERS, ...cuisines.map((c) => ({ key: c, label: c, test: (_: Bag, r: Restaurant) => r.cuisine === c }))];
  }, [restaurants]);

  const rows = bags
    .filter((b) => b.date === today && rById[b.restaurantId])
    .filter((b) => filters.every((f) => !active.has(f.key) || f.test(b, rById[b.restaurantId])))
    .map((b) => ({ bag: b, r: rById[b.restaurantId], avail: bagAvailability(b, dropWindows, now) }))
    .sort((a, b) => Number(a.avail !== "available") - Number(b.avail !== "available") || a.bag.readyAt.localeCompare(b.bag.readyAt));

  const spot = pickupSpots.find((p) => p.id === student.defaultPickupSpotId) ?? pickupSpots[0];
  const toggle = (k: string) =>
    setActive((s) => {
      const n = new Set(s);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  const shown = view === "map" && pinned ? rows.filter((x) => x.r.id === pinned) : rows;
  const pins: Pin[] = [
    ...[...new Set(rows.map((x) => x.r.id))].map((id) => {
      const r = rById[id];
      const anyAvail = rows.some((x) => x.r.id === id && x.avail === "available");
      return { id, lat: r.lat, lng: r.lng, glyph: r.emoji, label: r.name, kind: "restaurant" as const, dim: !anyAvail || (pinned !== null && pinned !== id) };
    }),
    { id: `spot-${spot.id}`, lat: spot.lat, lng: spot.lng, glyph: "📍", label: `Your pickup: ${spot.name}`, kind: "spot" },
  ];

  return (
    <div className="pb-36">
      <header className="sticky top-0 z-10 bg-cream/95 px-4 pt-4 pb-3 backdrop-blur">
        <div className="flex items-center justify-between gap-2">
          <h1 className="flex items-center gap-2 text-4xl text-brand"><LogoMark className="size-8" /> Tonight on the Ave</h1>
          <span className="text-sm font-semibold text-stone-600 tabular-nums">{fmtTime(now)}</span>
        </div>
        <label className="mt-1 flex items-center gap-1.5 text-sm text-stone-700">
          <MapPin className="size-4 shrink-0 text-accent" aria-hidden />
          <span className="sr-only">Pickup spot</span>
          <span aria-hidden>Drop at</span>
          <select
            value={spot.id}
            onChange={(e) => updateStudent({ defaultPickupSpotId: e.target.value })}
            className="min-w-0 flex-1 truncate rounded-lg bg-transparent py-1 font-semibold text-accent underline decoration-dotted underline-offset-4"
          >
            {pickupSpots.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </label>

        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]" role="group" aria-label="Filters">
          <Chip on={active.size === 0} onClick={() => setActive(new Set())}>All</Chip>
          {filters.map((f) => (
            <Chip key={f.key} on={active.has(f.key)} onClick={() => toggle(f.key)}>{f.label}</Chip>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-2 rounded-xl bg-stone-200/70 p-1 text-sm font-semibold" role="tablist" aria-label="View">
          {(["list", "map"] as const).map((v) => (
            <button
              key={v}
              role="tab"
              aria-selected={view === v}
              onClick={() => { setView(v); setPinned(null); }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 capitalize ${view === v ? "bg-white shadow-sm" : "text-stone-600"}`}
            >
              {v === "list" ? <List className="size-4" aria-hidden /> : <MapIcon className="size-4" aria-hidden />} {v}
            </button>
          ))}
        </div>
      </header>

      <div className="space-y-3 px-4">
        {view === "map" && (
          <>
            <LazyMap pins={pins} onPinClick={(id) => !id.startsWith("spot-") && setPinned((p) => (p === id ? null : id))} />
            <p className="text-center text-xs text-stone-500">
              {pinned ? <button className="underline" onClick={() => setPinned(null)}>Show all restaurants</button> : "Tap a pin to see that restaurant's bags."}
            </p>
          </>
        )}
        {shown.length === 0 ? (
          <EmptyState icon="🥡" title={active.size ? "Nothing matches those filters" : "No bags right now"}>
            {active.size ? "Try removing a filter." : "Check back after 5pm, when kitchens start posting."}
          </EmptyState>
        ) : (
          shown.map(({ bag, r, avail }) => <BagCard key={bag.id} bag={bag} restaurant={r} availability={avail} href={`/student/bag?id=${bag.id}`} />)
        )}
      </div>
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap transition ${on ? "bg-brand text-white" : "bg-white text-stone-700 ring-1 ring-stone-300 hover:bg-stone-50"}`}
    >
      {children}
    </button>
  );
}
