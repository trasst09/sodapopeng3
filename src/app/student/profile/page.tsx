"use client";
import { useAppStore } from "@/store/useAppStore";
import { money } from "@/lib/pricing";
import { PASS_NAME, PASS_PRICE } from "@/config/brand";
import { DIETARY } from "@/components/ui";
import type { DietaryTag } from "@/types";

const CO2_PER_MEAL_KG = 2.5;

export default function Profile() {
  const { student, pickupSpots, updateStudent } = useAppStore();
  const togglePref = (t: DietaryTag) =>
    updateStudent({ dietaryPrefs: student.dietaryPrefs.includes(t) ? student.dietaryPrefs.filter((p) => p !== t) : [...student.dietaryPrefs, t] });

  return (
    <div className="space-y-6 p-4 pb-28">
      <header className="flex items-center gap-4">
        <span className="grid size-16 place-items-center rounded-full bg-accent text-2xl font-bold text-white" aria-hidden>
          {student.name.split(" ").map((n) => n[0]).join("")}
        </span>
        <div>
          <h1 className="text-4xl">{student.name}</h1>
          <p className="text-stone-600">{student.email}</p>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-brand p-4 text-white">
          <p className="text-sm opacity-90">Total saved</p>
          <p className="font-display text-5xl leading-none">{money(student.totalSaved)}</p>
        </div>
        <div className="rounded-2xl bg-white p-4 ring-1 ring-stone-200/70">
          <p className="text-sm text-stone-600">Meals rescued from the trash</p>
          <p className="font-display text-5xl leading-none text-brand">{student.mealsRescued}</p>
          <p className="text-xs text-stone-500">≈ {(student.mealsRescued * CO2_PER_MEAL_KG).toFixed(1)} kg CO₂ avoided (estimate)</p>
        </div>
      </div>

      <section className="rounded-2xl bg-white p-4 ring-1 ring-stone-200/70">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-bold">{PASS_NAME}</p>
            <p className="text-sm text-stone-600">Free delivery on every drop. {money(PASS_PRICE)}/mo (demo only).</p>
          </div>
          <button
            role="switch"
            aria-checked={student.hasPass}
            aria-label={PASS_NAME}
            onClick={() => updateStudent({ hasPass: !student.hasPass })}
            className={`relative h-8 w-14 shrink-0 rounded-full transition ${student.hasPass ? "bg-brand" : "bg-stone-300"}`}
          >
            <span className={`absolute top-1 size-6 rounded-full bg-white shadow transition-all ${student.hasPass ? "left-7" : "left-1"}`} />
          </button>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-4 ring-1 ring-stone-200/70">
        <h2 className="font-bold">Dietary preferences</h2>
        <p className="text-sm text-stone-600">We&apos;ll pre-filter tonight&apos;s feed for you.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {(Object.keys(DIETARY) as DietaryTag[]).filter((t) => t !== "contains-nuts").map((t) => {
            const on = student.dietaryPrefs.includes(t);
            return (
              <button key={t} aria-pressed={on} onClick={() => togglePref(t)} className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${on ? "bg-brand text-white" : "bg-stone-100 text-stone-700 hover:bg-stone-200"}`}>
                {DIETARY[t].label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-4 ring-1 ring-stone-200/70">
        <label htmlFor="spot" className="font-bold">Default pickup spot</label>
        <select id="spot" value={student.defaultPickupSpotId} onChange={(e) => updateStudent({ defaultPickupSpotId: e.target.value })} className="mt-2 w-full rounded-xl border border-stone-300 bg-white p-3">
          {pickupSpots.map((p) => (
            <option key={p.id} value={p.id}>{p.name} ({p.area})</option>
          ))}
        </select>
      </section>
    </div>
  );
}
