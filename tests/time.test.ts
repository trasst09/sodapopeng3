import { describe, expect, it } from "vitest";
import { atTime, availableWindows, bagAvailability, isWindowOpen, nowFrom } from "@/lib/time";
import { dropWindows } from "@/data/seed";
import type { Bag } from "@/types";

const day = "2026-03-10";
const bag = (ready: string, quantityLeft = 3): Bag => ({
  id: "x", restaurantId: "r1", title: "T", type: "exact", description: "", dietaryTags: [], servings: 1,
  originalPrice: 10, price: 4, quantityTotal: 3, quantityLeft, readyAt: atTime(day, ready).toISOString(), postedAt: "", date: day,
});
const d1 = dropWindows[0]; // 18:00, 45 min cutoff

describe("time", () => {
  it("fixed demo clock uses today's date with the fixed time", () => {
    const n = nowFrom({ mode: "fixed", fixedTime: "17:15" }, atTime(day, "09:00"));
    expect(n.getHours()).toBe(17);
    expect(n.getMinutes()).toBe(15);
  });

  it("window closes at the cutoff", () => {
    expect(isWindowOpen(d1, atTime(day, "17:15"))).toBe(true);
    expect(isWindowOpen(d1, atTime(day, "17:16"))).toBe(false);
  });

  it("needs ready + 20 min before the drop", () => {
    const now = atTime(day, "17:00");
    expect(availableWindows(bag("17:40"), dropWindows, now).map((w) => w.id)).toEqual(["d1", "d2", "d3", "d4"]);
    expect(availableWindows(bag("17:41"), dropWindows, now).map((w) => w.id)).toEqual(["d2", "d3", "d4"]);
    expect(availableWindows(bag("21:30"), dropWindows, now).map((w) => w.id)).toEqual(["d4"]);
  });

  it("reports availability", () => {
    expect(bagAvailability(bag("17:30"), dropWindows, atTime(day, "17:15"))).toBe("available");
    expect(bagAvailability(bag("17:30", 0), dropWindows, atTime(day, "17:15"))).toBe("sold_out");
    expect(bagAvailability(bag("17:30"), dropWindows, atTime(day, "21:50"))).toBe("too_late");
  });

  it("yesterday's bag is too late", () => {
    expect(bagAvailability(bag("17:30"), dropWindows, atTime("2026-03-11", "12:00"))).toBe("too_late");
  });
});
