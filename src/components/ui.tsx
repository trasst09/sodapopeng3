import Link from "next/link";
import type { ReactNode } from "react";
import { Leaf, Sprout, Moon, WheatOff, Nut, MilkOff } from "lucide-react";
import { STATUS_LABEL } from "@/lib/orderStatus";
import { APP_NAME } from "@/config/brand";
import type { DietaryTag, OrderStatus, Restaurant } from "@/types";

/** The four-people pinwheel from the pitch deck. */
export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="40 45 400 400" className={className} aria-hidden>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="54">
        <path d="M177 132 237 192 343 92" className="stroke-brand" />
        <path d="M127 393 237 290 297 350" className="stroke-brand" />
        <path d="M82 142 180 240 120 300" className="stroke-steel" />
        <path d="M348 182 288 240 396 342" className="stroke-steel" />
      </g>
      <circle cx="238" cy="78" r="26" className="fill-brand" />
      <circle cx="238" cy="405" r="26" className="fill-brand" />
      <circle cx="72" cy="240" r="26" className="fill-steel" />
      <circle cx="403" cy="240" r="26" className="fill-steel" />
    </svg>
  );
}

export function Logo({ className = "", mark = "size-10", sub }: { className?: string; mark?: string; sub?: string }) {
  const [a, ...rest] = APP_NAME.toUpperCase().split(" ");
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark className={mark} />
      <span className="text-[15px] leading-[0.95] font-extrabold tracking-tight text-brand">
        {a}
        <br />
        {rest.join(" ")}
        {sub && <span className="mt-1 block text-[10px] font-semibold tracking-widest text-accent">{sub}</span>}
      </span>
    </span>
  );
}

export function Avatar({ r, size = "md" }: { r: Pick<Restaurant, "emoji" | "cuisine">; size?: "sm" | "md" | "lg" }) {
  const s = { sm: "size-8 text-base", md: "size-11 text-xl", lg: "size-16 text-3xl" }[size];
  return (
    <span className={`grid shrink-0 place-items-center rounded-full ${s} ${CUISINE_BG[r.cuisine] ?? "bg-amber-100"}`} aria-hidden>
      {r.emoji}
    </span>
  );
}

const CUISINE_BG: Record<string, string> = {
  Thai: "bg-orange-100", Korean: "bg-red-100", Pizza: "bg-yellow-100", Bakery: "bg-amber-100", Mexican: "bg-lime-100",
  Vietnamese: "bg-emerald-100", Mediterranean: "bg-sky-100", Japanese: "bg-rose-100", Chinese: "bg-red-100", Indian: "bg-orange-100",
};

export const DIETARY: Record<DietaryTag, { label: string; icon: typeof Leaf; cls: string }> = {
  vegetarian: { label: "Vegetarian", icon: Leaf, cls: "bg-green-50 text-green-800" },
  vegan: { label: "Vegan", icon: Sprout, cls: "bg-emerald-50 text-emerald-800" },
  halal: { label: "Halal", icon: Moon, cls: "bg-sky-50 text-sky-800" },
  "gluten-free": { label: "Gluten-free", icon: WheatOff, cls: "bg-amber-50 text-amber-800" },
  "contains-nuts": { label: "Contains nuts", icon: Nut, cls: "bg-orange-50 text-orange-800" },
  "dairy-free": { label: "Dairy-free", icon: MilkOff, cls: "bg-blue-50 text-blue-800" },
};

export function DietaryTags({ tags, compact }: { tags: DietaryTag[]; compact?: boolean }) {
  if (!tags.length) return null;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {tags.map((t) => {
        const d = DIETARY[t];
        return (
          <li key={t} className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${d.cls}`} title={d.label}>
            <d.icon className="size-3.5" aria-hidden />
            {compact ? <span className="sr-only">{d.label}</span> : d.label}
          </li>
        );
      })}
    </ul>
  );
}

const STATUS_CLS: Record<OrderStatus, string> = {
  placed: "bg-amber-100 text-amber-900",
  accepted: "bg-sky-100 text-sky-900",
  packed: "bg-indigo-100 text-indigo-900",
  picked_up: "bg-steel text-brand",
  delivered: "bg-brand text-white",
  collected: "bg-stone-100 text-stone-700",
  cancelled: "bg-red-50 text-red-700",
};

export function StatusPill({ status, label }: { status: OrderStatus; label?: string }) {
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${STATUS_CLS[status]}`}>{label ?? STATUS_LABEL[status]}</span>;
}

export function EmptyState({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-stone-300 bg-white/60 px-6 py-10 text-center">
      <div className="text-4xl" aria-hidden>{icon}</div>
      <p className="font-semibold">{title}</p>
      {children && <div className="text-sm text-stone-600">{children}</div>}
    </div>
  );
}

export function Card({ children, className = "", hero }: { children: ReactNode; className?: string; hero?: boolean }) {
  return <section className={`rounded-2xl p-5 shadow-sm ${hero ? "bg-brand text-white" : "bg-white ring-1 ring-stone-200/70"} ${className}`}>{children}</section>;
}

const BTN = {
  primary: "bg-brand text-white hover:bg-brand-dark disabled:bg-stone-300 disabled:text-stone-600",
  accent: "bg-steel text-brand hover:brightness-95 disabled:bg-stone-300 disabled:text-stone-600",
  ghost: "bg-white text-ink ring-1 ring-stone-300 hover:bg-stone-50 disabled:text-stone-400",
  danger: "bg-white text-red-700 ring-1 ring-red-200 hover:bg-red-50",
};

export const btn = (v: keyof typeof BTN = "primary", size: "sm" | "md" | "lg" = "md") =>
  `inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition disabled:cursor-not-allowed ${BTN[v]} ${
    { sm: "px-3 py-1.5 text-sm", md: "px-4 py-2.5", lg: "w-full px-5 py-4 text-lg" }[size]
  }`;

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 text-sm font-medium text-stone-600 hover:text-ink">
      ← {children}
    </Link>
  );
}
