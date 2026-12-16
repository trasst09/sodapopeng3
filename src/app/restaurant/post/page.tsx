"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { format } from "date-fns";
import { AlertTriangle } from "lucide-react";
import { useAppStore, useNow, type NewBag } from "@/store/useAppStore";
import { atTime, bagAvailability, todayStr } from "@/lib/time";
import { discountPercent } from "@/lib/pricing";
import { BagCard } from "@/components/BagCard";
import { Card, DIETARY, btn } from "@/components/ui";
import type { Bag, BagType, DietaryTag } from "@/types";

export default function PostPage() {
  return (
    <Suspense>
      <PostForm />
    </Suspense>
  );
}

const field = "mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5";
const labelCls = "block text-sm font-semibold";

function PostForm() {
  const router = useRouter();
  const editId = useSearchParams().get("edit");
  const { bags, restaurants, currentRestaurantId, dropWindows, postBag, updateBag } = useAppStore();
  const now = useNow();
  const editing = bags.find((b) => b.id === editId);

  const [f, setF] = useState(() => ({
    type: (editing?.type ?? "surprise") as BagType,
    title: editing?.title ?? "",
    description: editing?.description ?? "",
    contents: editing?.contentsHint?.join(", ") ?? "",
    tags: editing?.dietaryTags ?? ([] as DietaryTag[]),
    servings: String(editing?.servings ?? 2),
    originalPrice: String(editing?.originalPrice ?? ""),
    price: String(editing?.price ?? ""),
    quantity: String(editing?.quantityTotal ?? 4),
    readyAt: editing ? format(new Date(editing.readyAt), "HH:mm") : "19:00",
  }));
  const [error, setError] = useState("");
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((s) => ({ ...s, [k]: v }));

  const r = restaurants.find((x) => x.id === (editing?.restaurantId ?? currentRestaurantId))!;
  const price = Number(f.price) || 0;
  const originalPrice = Number(f.originalPrice) || 0;
  const pct = discountPercent({ price, originalPrice });
  const contentsHint = f.type === "surprise" ? f.contents.split(",").map((s) => s.trim()).filter(Boolean) : undefined;
  const data: NewBag = {
    title: f.title.trim(),
    type: f.type,
    description: f.description.trim(),
    contentsHint,
    dietaryTags: f.tags,
    servings: Math.max(1, Math.round(Number(f.servings) || 1)),
    originalPrice,
    price,
    quantityTotal: Math.max(1, Math.round(Number(f.quantity) || 1)),
    readyAt: atTime(todayStr(now), f.readyAt).toISOString(),
  };
  const preview: Bag = { ...data, id: "preview", restaurantId: r.id, quantityLeft: editing ? Math.max(0, data.quantityTotal - (editing.quantityTotal - editing.quantityLeft)) : data.quantityTotal, postedAt: "", date: todayStr(now) };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!data.title) return setError("Give the bag a title.");
    if (!(originalPrice > 0) || !(price > 0)) return setError("Enter both prices.");
    if (price >= originalPrice) return setError("Our price has to be lower than the original price.");
    if (editing) updateBag(editing.id, data);
    else postBag(data);
    router.push("/restaurant");
  };

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-3xl font-extrabold">{editing ? "Edit listing" : "Post surplus"}</h1>
      <p className="mt-1 text-stone-600">Students on campus see it the moment you post.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <form onSubmit={submit} className="space-y-5">
          <Card className="space-y-5">
            <fieldset>
              <legend className={labelCls}>Bag type</legend>
              <div className="mt-1 grid grid-cols-2 gap-2">
                {(["surprise", "exact"] as const).map((t) => (
                  <label key={t} className={`cursor-pointer rounded-xl p-3 ring-2 ${f.type === t ? "bg-brand-soft ring-brand" : "ring-stone-200 hover:ring-stone-300"}`}>
                    <input type="radio" name="type" className="sr-only" checked={f.type === t} onChange={() => set("type", t)} />
                    <span className="block font-semibold">{t === "surprise" ? "🎁 Surprise bag" : "🍽️ Exact items"}</span>
                    <span className="text-xs text-stone-600">{t === "surprise" ? "Mix of whatever's left" : "Students know exactly what they get"}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="title" className={labelCls}>Title</label>
              <input id="title" className={field} value={f.title} onChange={(e) => set("title", e.target.value)} placeholder={f.type === "surprise" ? "Curry Night Surprise Bag" : "2x Pad See Ew"} required />
            </div>
            <div>
              <label htmlFor="desc" className={labelCls}>Description</label>
              <textarea id="desc" rows={2} className={field} value={f.description} onChange={(e) => set("description", e.target.value)} placeholder="Usually 2 entrées + rice." />
            </div>
            {f.type === "surprise" && (
              <div>
                <label htmlFor="contents" className={labelCls}>Likely contents <span className="font-normal text-stone-500">(comma separated)</span></label>
                <input id="contents" className={field} value={f.contents} onChange={(e) => set("contents", e.target.value)} placeholder="Green curry, Jasmine rice, Spring rolls" />
              </div>
            )}

            <fieldset>
              <legend className={labelCls}>Dietary tags</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {(Object.keys(DIETARY) as DietaryTag[]).map((t) => {
                  const on = f.tags.includes(t);
                  return (
                    <label key={t} className={`cursor-pointer rounded-full px-3 py-1.5 text-sm font-semibold ${on ? "bg-brand text-white" : "bg-stone-100 text-stone-700 hover:bg-stone-200"}`}>
                      <input type="checkbox" className="sr-only" checked={on} onChange={() => set("tags", on ? f.tags.filter((x) => x !== t) : [...f.tags, t])} />
                      {DIETARY[t].label}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </Card>

          <Card className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="orig" className={labelCls}>Original price ($)</label>
              <input id="orig" type="number" min="0.5" step="0.01" inputMode="decimal" className={field} value={f.originalPrice} onChange={(e) => set("originalPrice", e.target.value)} required />
            </div>
            <div>
              <label htmlFor="price" className={labelCls}>
                Our price ($) {price > 0 && originalPrice > 0 && <span className="ml-1 rounded bg-brand px-1.5 text-white">-{pct}%</span>}
              </label>
              <input id="price" type="number" min="0.5" step="0.01" inputMode="decimal" className={field} value={f.price} onChange={(e) => set("price", e.target.value)} required />
            </div>
            {price > 0 && originalPrice > 0 && pct < 40 && (
              <p className="flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 sm:col-span-2" role="status">
                <AlertTriangle className="size-4 shrink-0" aria-hidden /> Students respond best to 50%+ off.
              </p>
            )}
            <div>
              <label htmlFor="qty" className={labelCls}>Quantity</label>
              <input id="qty" type="number" min="1" step="1" className={field} value={f.quantity} onChange={(e) => set("quantity", e.target.value)} required />
            </div>
            <div>
              <label htmlFor="servings" className={labelCls}>Servings per bag</label>
              <input id="servings" type="number" min="1" step="1" className={field} value={f.servings} onChange={(e) => set("servings", e.target.value)} />
            </div>
            <div>
              <label htmlFor="ready" className={labelCls}>Ready at</label>
              <input id="ready" type="time" className={field} value={f.readyAt} onChange={(e) => set("readyAt", e.target.value || "19:00")} required />
            </div>
          </Card>

          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}
          <div className="flex gap-3">
            <button type="submit" className={btn("primary")}>{editing ? "Save changes" : "Post to students"}</button>
            <button type="button" className={btn("ghost")} onClick={() => router.push("/restaurant")}>Cancel</button>
          </div>
        </form>

        <aside>
          <div className="lg:sticky lg:top-8">
            <p className="text-sm font-bold tracking-wider text-stone-500 uppercase">Student preview</p>
            <div className="mt-3 rounded-3xl bg-cream p-4 ring-1 ring-stone-200">
              <BagCard bag={preview} restaurant={r} availability={bagAvailability(preview, dropWindows, now)} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
