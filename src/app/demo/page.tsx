"use client";
import Link from "next/link";
import { useState } from "react";
import { FastForward, RotateCcw, Zap } from "lucide-react";
import { useAppStore, useNow } from "@/store/useAppStore";
import { DEFAULT_DEMO_TIME, fmtTime } from "@/lib/time";
import { Card, Logo, btn } from "@/components/ui";

const PRESETS = [
  { t: "17:15", label: "5:15 PM" },
  { t: "19:00", label: "7:00 PM" },
  { t: "21:15", label: "9:15 PM" },
];

export default function DemoControls() {
  const { demoClock, setDemoTime, resetDemo, simulateRandomOrders, advanceAll } = useAppStore();
  const now = useNow();
  const [msg, setMsg] = useState("");
  const flash = (m: string) => setMsg(m);

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 p-5 py-10">
      <header>
        <Link href="/" aria-label="Home"><Logo /></Link>
        <h1 className="mt-8 text-6xl text-steel">Demo controls</h1>
        <p className="text-stone-600">Changes sync to every open tab within a second.</p>
      </header>

      <Card className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-3xl leading-none text-brand uppercase">Clock</h2>
          <p className="font-display text-4xl leading-none text-brand">{fmtTime(now)}</p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          {PRESETS.map((p) => (
            <button key={p.t} className={btn(demoClock.mode === "fixed" && demoClock.fixedTime === p.t ? "primary" : "ghost", "sm")} onClick={() => setDemoTime({ mode: "fixed", fixedTime: p.t })}>
              {p.label}
            </button>
          ))}
          <label className="text-sm font-semibold">
            Custom
            <input
              type="time"
              className="ml-2 rounded-lg border border-stone-300 px-2 py-1"
              value={demoClock.fixedTime}
              onChange={(e) => e.target.value && setDemoTime({ mode: "fixed", fixedTime: e.target.value })}
            />
          </label>
          <button className={btn(demoClock.mode === "real" ? "primary" : "ghost", "sm")} onClick={() => setDemoTime({ mode: "real", fixedTime: demoClock.fixedTime || DEFAULT_DEMO_TIME })}>
            Real time
          </button>
        </div>
      </Card>

      <Card className="grid gap-3 sm:grid-cols-3">
        <button className={btn("ghost")} onClick={() => { resetDemo(); flash("Demo data reset to the seed."); }}>
          <RotateCcw className="size-4" aria-hidden /> Reset demo data
        </button>
        <button className={btn("accent")} onClick={() => { const n = simulateRandomOrders(5); flash(n ? `Placed ${n} random order${n === 1 ? "" : "s"}.` : "No bags can make an open drop right now. Try an earlier time."); }}>
          <Zap className="size-4" aria-hidden /> Simulate 5 orders
        </button>
        <button className={btn("primary")} onClick={() => { advanceAll(); flash("Moved every active order one step forward."); }}>
          <FastForward className="size-4" aria-hidden /> Advance all one step
        </button>
      </Card>
      {msg && <p role="status" className="rounded-xl bg-brand-soft p-3 text-sm font-semibold text-brand-dark">{msg}</p>}

      <Card>
        <h2 className="font-display text-3xl leading-none text-brand uppercase">Open the three sides</h2>
        <div className="mt-3 flex flex-wrap gap-3">
          {[["/student", "Student"], ["/restaurant", "Restaurant"], ["/ops", "Ops"]].map(([href, label]) => (
            <Link key={href} href={href} target="_blank" rel="noopener" className={btn("ghost", "sm")}>{label} ↗</Link>
          ))}
        </div>
      </Card>
    </main>
  );
}
