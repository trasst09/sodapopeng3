import Link from "next/link";
import { ArrowUpRight, Bike, GraduationCap, Store } from "lucide-react";
import { APP_NAME, TAGLINE } from "@/config/brand";
import { Logo } from "@/components/ui";

const ROLES = [
  { href: "/student", title: "I'm a student", body: "Browse tonight's surplus from the Ave and get it dropped at your dorm.", icon: GraduationCap, cls: "bg-brand text-white" },
  { href: "/restaurant", title: "I'm a restaurant", body: "Post what you didn't sell, see orders roll in, get paid instead of tossing it.", icon: Store, cls: "bg-white text-brand ring-1 ring-brand/10" },
  { href: "/ops", title: "Ops & delivery", body: "Batch tonight's orders into drops and run them to campus.", icon: Bike, cls: "bg-steel text-brand" },
];

const STEPS = [
  { n: "01", title: "Restaurants post unsold food", body: "Kitchens on the Ave list today's leftovers at 50–70% off." },
  { n: "02", title: "Students order for a few bucks", body: "Pick a bag, pick a drop time, pay with your Husky Card." },
  { n: "03", title: "We drop it at your dorm", body: "Batched deliveries to pickup spots across campus." },
];

export default function Landing() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 py-8 sm:px-10">
      <header className="flex items-center justify-between">
        <Logo />
        <span className="text-sm font-medium tracking-wide text-brand uppercase">UW · U District</span>
      </header>

      <section className="animate-rise py-14 text-center sm:py-20">
        <h1 className="text-[clamp(4rem,13vw,10rem)] leading-[0.85] text-steel">{APP_NAME}</h1>
        <p className="font-display text-[clamp(2.25rem,6vw,4.5rem)] leading-none text-brand uppercase">Tonight on the Ave</p>
        <p className="mx-auto mt-6 max-w-xl text-lg text-ink/80">{TAGLINE}</p>
      </section>

      <nav aria-label="Choose a view" className="grid gap-4 sm:grid-cols-3">
        {ROLES.map((r, i) => (
          <Link key={r.href} href={r.href} style={{ animationDelay: `${i * 70}ms` }} className={`group animate-rise rounded-3xl p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${r.cls}`}>
            <div className="flex items-start justify-between">
              <r.icon className="size-8" aria-hidden />
              <ArrowUpRight className="size-6 opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" aria-hidden />
            </div>
            <h2 className="mt-8 font-display text-4xl leading-none uppercase">{r.title}</h2>
            <p className="mt-2 opacity-85">{r.body}</p>
          </Link>
        ))}
      </nav>

      <section className="mt-16">
        <h2 className="font-display text-3xl text-steel uppercase">How it works</h2>
        <ol className="mt-4 grid gap-6 sm:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="border-t-2 border-brand pt-4">
              <span className="font-display text-5xl leading-none text-steel">{s.n}</span>
              <p className="mt-2 font-semibold text-brand">{s.title}</p>
              <p className="mt-1 text-sm text-ink/70">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <footer className="mt-auto flex items-center justify-between pt-16 text-sm text-ink/60">
        <span>Demo build. Restaurants shown are fictional.</span>
        <Link href="/demo" className="underline hover:text-brand">Demo controls</Link>
      </footer>
    </main>
  );
}
