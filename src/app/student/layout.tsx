"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Home, Receipt, ShoppingBag, User } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { money } from "@/lib/pricing";

const NAV = [
  { href: "/student", label: "Today", icon: Home },
  { href: "/student/orders", label: "Orders", icon: Receipt },
  { href: "/student/profile", label: "Profile", icon: User },
];

export default function StudentLayout({ children }: { children: ReactNode }) {
  const path = usePathname();
  const cart = useAppStore((s) => s.cart);
  const bags = useAppStore((s) => s.bags);
  const count = cart.reduce((n, c) => n + c.qty, 0);
  const total = cart.reduce((n, c) => n + c.qty * (bags.find((b) => b.id === c.bagId)?.price ?? 0), 0);
  const showCart = count > 0 && path !== "/student/checkout";

  return (
    <div className="flex min-h-dvh justify-center bg-gradient-to-br from-brand-soft via-cream to-accent-soft sm:items-center sm:py-6">
      <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-cream sm:h-[880px] sm:max-h-[calc(100dvh-48px)] sm:max-w-[420px] sm:rounded-[48px] sm:border-[10px] sm:border-ink sm:shadow-2xl">
        <div className="pointer-events-none absolute top-0 left-1/2 z-30 hidden h-6 w-32 -translate-x-1/2 rounded-b-2xl bg-ink sm:block" aria-hidden />
        <div className="flex-1 overflow-y-auto sm:pt-5">{children}</div>

        {showCart && (
          <Link
            href="/student/checkout"
            className="absolute right-4 bottom-20 left-4 z-20 flex animate-rise items-center justify-between rounded-2xl bg-brand px-5 py-3.5 font-semibold text-white shadow-lg hover:bg-brand-dark"
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="size-5" aria-hidden /> View cart · {count}
            </span>
            <span>{money(total)}</span>
          </Link>
        )}

        <nav aria-label="Student" className="z-10 grid grid-cols-3 border-t border-stone-200 bg-white pb-[env(safe-area-inset-bottom)] sm:pb-2">
          {NAV.map((n) => {
            const active = n.href === "/student" ? path === "/student" || path.startsWith("/student/bag") : path.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined} className={`flex flex-col items-center gap-0.5 py-2.5 text-xs font-medium ${active ? "text-brand" : "text-stone-500 hover:text-ink"}`}>
                <n.icon className="size-6" aria-hidden />
                {n.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
