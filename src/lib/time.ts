import { addMinutes, format } from "date-fns";
import type { Bag, DemoClock, DropWindow } from "@/types";

export const COURIER_BUFFER_MIN = 20;
export const DEFAULT_DEMO_TIME = "17:15";

export const todayStr = (d: Date = new Date()) => format(d, "yyyy-MM-dd");
/** Local Date for "HH:mm" on day "yyyy-MM-dd". */
export const atTime = (day: string, hm: string) => new Date(`${day}T${hm}:00`);

export function nowFrom(clock: DemoClock, real: Date = new Date()): Date {
  return clock.mode === "fixed" ? atTime(todayStr(real), clock.fixedTime) : real;
}

export const windowTime = (w: DropWindow, now: Date) => atTime(todayStr(now), w.time);
export const cutoffAt = (w: DropWindow, now: Date) => addMinutes(windowTime(w, now), -w.orderCutoffMinutes);
export const courierArrivesAt = (w: DropWindow, now: Date) => addMinutes(windowTime(w, now), -COURIER_BUFFER_MIN);

// Inclusive: at exactly the cutoff minute you can still order (5:15 PM default keeps the 6:00 drop open).
export const isWindowOpen = (w: DropWindow, now: Date) => now <= cutoffAt(w, now);

/** Courier needs the bag boxed 20 min before the drop, and the bag must be for today. */
export const isWindowReachable = (bag: Bag, w: DropWindow, now: Date) =>
  bag.date === todayStr(now) && windowTime(w, now) >= addMinutes(new Date(bag.readyAt), COURIER_BUFFER_MIN);

export const availableWindows = (bag: Bag, windows: DropWindow[], now: Date) =>
  windows.filter((w) => isWindowOpen(w, now) && isWindowReachable(bag, w, now));

export type Availability = "available" | "sold_out" | "too_late";

export function bagAvailability(bag: Bag, windows: DropWindow[], now: Date): Availability {
  if (bag.quantityLeft <= 0) return "sold_out";
  if (availableWindows(bag, windows, now).length === 0) return "too_late";
  return "available";
}

export const fmtTime = (d: Date | string) => format(new Date(d), "h:mm a");
/** "18:00" -> "6:00 PM" */
export const fmtHM = (hm: string) => fmtTime(atTime("2000-01-01", hm));
