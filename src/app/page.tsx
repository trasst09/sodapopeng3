import Link from "next/link";
import { Bike, GraduationCap, Store } from "lucide-react";
import { APP_NAME, TAGLINE } from "@/config/brand";

const ROLES = [
  { href: "/student", title: "I'm a student", body: "Browse tonight's surplus from the Ave and get it dropped at your dorm.", icon: GraduationCap, cls: "bg-brand text-white" },
  { href: "/restaurant", title: "I'm a restaurant", body: "Post what you didn't sell, see orders roll in, get paid instead of tossing it.", icon: Store, cls: "bg-white text-ink ring-1 ring-stone-200" },
  { href: "/ops", title: "Ops & delivery", body: "Batch tonight's orders into drops and run them to campus.", icon: Bike, cls: "bg-accent text-white" },
];

const STEPS = [
  { emoji: "🍜", title: "Restaurants post unsold food", body: "Kitchens on the Ave list today's leftovers at 50–70% off." },
  { emoji: "📱", title: "Students order for a few bucks", body: "Pick a bag, pick a drop time, pay with your Husky Card." },
  { emoji: "🛍️", title: "We drop it at your dorm", body: "Batched deliveries to pickup spots across campus." },
];

export default function Landing() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 py-10 sm:py-16">
      <header className="animate-rise">
        <p className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1 text-sm font-semibold text-brand-dark">🥡 University of Washington · U District</p>
        <h1 className="mt-4 text-5xl font-extrabold tracking-tight text-brand sm:text-6xl">{APP_NAME}</h1>
        <p className="mt-3 max-w-2xl text-xl text-stone-700">{TAGLINE}</p>
      </header>

      <nav aria-label="Choose a view" className="mt-10 grid gap-4 sm:grid-cols-3">
        {ROLES.map((r, i) => (
          <Link key={r.href} href={r.href} style={{ animationDelay: `${i * 70}ms` }} className={`group animate-rise rounded-3xl p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${r.cls}`}>
            <r.icon className="size-9" aria-hidden />
            <h2 className="mt-6 text-2xl font-bold">{r.title}</h2>
            <p className="mt-2 opacity-85">{r.body}</p>
            <span className="mt-6 inline-block font-semibold group-hover:underline">Open →</span>
          </Link>
        ))}
      </nav>

      <section className="mt-14">
        <h2 className="text-sm font-bold tracking-widest text-stone-500 uppercase">How it works</h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-4 rounded-2xl bg-white p-5 ring-1 ring-stone-200/70">
              <span className="text-3xl" aria-hidden>{s.emoji}</span>
              <div>
                <p className="font-semibold"><span className="text-brand">{i + 1}.</span> {s.title}</p>
                <p className="mt-1 text-sm text-stone-600">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <footer className="mt-auto flex items-center justify-between pt-14 text-sm text-stone-500">
        <span>Demo build. Restaurants shown are fictional.</span>
        <Link href="/demo" className="underline hover:text-ink">Demo controls</Link>
      </footer>
    </main>
  );
}
