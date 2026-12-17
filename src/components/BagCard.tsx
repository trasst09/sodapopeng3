import Link from "next/link";
import { Clock, Gift } from "lucide-react";
import { discountPercent, money } from "@/lib/pricing";
import { fmtTime, type Availability } from "@/lib/time";
import type { Bag, Restaurant } from "@/types";
import { Avatar, DietaryTags } from "./ui";

export function BagCard({ bag, restaurant, availability = "available", href }: { bag: Bag; restaurant: Restaurant; availability?: Availability; href?: string }) {
  const off = availability === "available" ? null : availability === "sold_out" ? "Sold out for tonight" : "Too late for today's drops";
  const low = bag.quantityLeft <= 2;
  const body = (
    <article className={`relative flex gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200/70 transition ${off ? "opacity-60 grayscale" : "hover:-translate-y-0.5 hover:shadow-md"}`}>
      <Avatar r={restaurant} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-stone-500">{restaurant.name}</p>
        <h3 className="font-semibold leading-snug">{bag.title || "Untitled bag"}</h3>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-600">
          {bag.type === "surprise" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 font-semibold text-accent">
              <Gift className="size-3.5" aria-hidden /> Surprise
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden /> Ready {fmtTime(bag.readyAt)}
          </span>
          {off ? (
            <span className="font-semibold text-stone-700">{off}</span>
          ) : (
            <span className={low ? "font-semibold text-red-700" : ""}>{bag.quantityLeft} left</span>
          )}
        </div>
        <div className="mt-2">
          <DietaryTags tags={bag.dietaryTags} compact />
        </div>
      </div>
      <div className="flex flex-col items-end justify-between">
        <span className="rounded-lg bg-steel px-2 py-0.5 font-display text-xl leading-none text-brand">-{discountPercent(bag)}%</span>
        <div className="text-right">
          <p className="font-display text-3xl leading-none text-brand">{money(bag.price)}</p>
          <p className="text-xs text-stone-500 line-through">{money(bag.originalPrice)}</p>
        </div>
      </div>
    </article>
  );
  return href ? (
    <Link href={href} className="block rounded-2xl" aria-label={`${bag.title} from ${restaurant.name}, ${money(bag.price)}`}>
      {body}
    </Link>
  ) : (
    body
  );
}
