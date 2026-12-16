"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BarChart3, ClipboardList, LayoutDashboard, PlusCircle } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { APP_NAME } from "@/config/brand";
import { Avatar } from "@/components/ui";

const NAV = [
  { href: "/restaurant", label: "Dashboard", icon: LayoutDashboard },
  { href: "/restaurant/post", label: "Post surplus", icon: PlusCircle },
  { href: "/restaurant/orders", label: "Orders", icon: ClipboardList },
  { href: "/restaurant/summary", label: "End of day", icon: BarChart3 },
];

export default function RestaurantLayout({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { restaurants, currentRestaurantId, setRestaurant, orders } = useAppStore();
  const r = restaurants.find((x) => x.id === currentRestaurantId) ?? restaurants[0];
  const newCount = orders.filter((o) => o.restaurantId === r.id && o.status === "placed").length;

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <aside className="border-b border-stone-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-64 lg:flex-col lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between gap-3 p-4 lg:block">
          <Link href="/" className="text-lg font-extrabold text-brand">{APP_NAME}<span className="ml-1 text-xs font-semibold text-stone-500">for restaurants</span></Link>
          <label className="flex items-center gap-2 lg:mt-5 lg:rounded-xl lg:bg-stone-50 lg:p-2 lg:ring-1 lg:ring-stone-200">
            <Avatar r={r} size="sm" />
            <span className="sr-only">Restaurant</span>
            <select value={r.id} onChange={(e) => setRestaurant(e.target.value)} className="min-w-0 flex-1 bg-transparent py-1 font-semibold">
              {restaurants.map((x) => (
                <option key={x.id} value={x.id}>{x.name}</option>
              ))}
            </select>
          </label>
        </div>
        <nav aria-label="Restaurant" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
          {NAV.map((n) => {
            const active = n.href === "/restaurant" ? path === n.href : path.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined} className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold whitespace-nowrap ${active ? "bg-brand-soft text-brand-dark" : "text-stone-600 hover:bg-stone-50 hover:text-ink"}`}>
                <n.icon className="size-5" aria-hidden />
                {n.label}
                {n.href === "/restaurant/orders" && newCount > 0 && <span className="ml-auto rounded-full bg-red-600 px-2 text-xs text-white">{newCount}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto hidden p-4 text-xs text-stone-500 lg:block">
          {r.address}<br />Closes {r.closesAt}
        </div>
      </aside>
      <main className="flex-1 p-5 lg:p-8">{children}</main>
    </div>
  );
}
