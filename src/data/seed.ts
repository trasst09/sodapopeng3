// Restaurant names are made up for the demo; addresses are realistic U District blocks.
import { subDays } from "date-fns";
import { DEFAULT_DEMO_TIME, atTime, todayStr } from "@/lib/time";
import type { Bag, CartItem, DemoClock, DropWindow, Order, PickupSpot, Restaurant, Student } from "@/types";

export const restaurants: Restaurant[] = [
  { id: "r1", name: "Ave Thai Kitchen", cuisine: "Thai", address: "4214 University Way NE", lat: 47.6585, lng: -122.3131, blurb: "Wok-fired noodles and curries, family run since 2009.", emoji: "🍜", closesAt: "21:30", rating: 4.6 },
  { id: "r2", name: "Seoul Bowl House", cuisine: "Korean", address: "4337 University Way NE", lat: 47.6603, lng: -122.3128, blurb: "Stone bowls, banchan, and big portions.", emoji: "🍲", closesAt: "22:00", rating: 4.5 },
  { id: "r3", name: "Husky Slice Co.", cuisine: "Pizza", address: "4522 University Way NE", lat: 47.6619, lng: -122.3132, blurb: "New York style slices, open late for finals week.", emoji: "🍕", closesAt: "23:00", rating: 4.3 },
  { id: "r4", name: "Morning Rise Bakery", cuisine: "Bakery", address: "4108 University Way NE", lat: 47.657, lng: -122.3132, blurb: "Croissants, sourdough, and muffins baked at 5am.", emoji: "🥐", closesAt: "18:00", rating: 4.8 },
  { id: "r5", name: "Taqueria El Puente", cuisine: "Mexican", address: "4730 University Way NE", lat: 47.6638, lng: -122.313, blurb: "Hand-pressed tortillas and slow-cooked fillings.", emoji: "🌮", closesAt: "22:00", rating: 4.4 },
  { id: "r6", name: "Pho on 45th", cuisine: "Vietnamese", address: "1305 NE 45th St", lat: 47.6612, lng: -122.3142, blurb: "12-hour beef broth and fresh herbs.", emoji: "🍜", closesAt: "21:00", rating: 4.5 },
  { id: "r7", name: "Olive & Za'atar", cuisine: "Mediterranean", address: "4241 Brooklyn Ave NE", lat: 47.6589, lng: -122.3144, blurb: "Falafel, shawarma, and mezze made daily.", emoji: "🥙", closesAt: "21:30", rating: 4.7 },
  { id: "r8", name: "Tokyo Teriyaki Stop", cuisine: "Japanese", address: "4301 Roosevelt Way NE", lat: 47.6597, lng: -122.3176, blurb: "Charbroiled teriyaki the way Seattle likes it.", emoji: "🍱", closesAt: "21:00", rating: 4.1 },
];

export const pickupSpots: PickupSpot[] = [
  { id: "p1", name: "Husky Union Building (HUB), north entrance", area: "Central", lat: 47.6555, lng: -122.305, instructions: "Second Helping cart just inside the north doors. Show your code to the courier." },
  { id: "p2", name: "Lander Hall lobby", area: "West Campus", lat: 47.6553, lng: -122.3152, instructions: "Shelf by the front desk, look for the navy Second Helping bags with your order number." },
  { id: "p3", name: "Maple Hall front desk", area: "West Campus", lat: 47.6561, lng: -122.3143, instructions: "Ask the front desk for the Second Helping shelf, bags are labeled by code." },
  { id: "p4", name: "McCarty Hall lobby", area: "North Campus", lat: 47.6602, lng: -122.3046, instructions: "Rack to the left of the mailroom. Bags are sorted by last digit of your code." },
  { id: "p5", name: "Willow Hall entrance", area: "West Campus", lat: 47.6578, lng: -122.3137, instructions: "Courier waits outside the main entrance for 15 minutes after the drop." },
];

export const dropWindows: DropWindow[] = [
  { id: "d1", label: "6:00 PM drop", time: "18:00", orderCutoffMinutes: 45 },
  { id: "d2", label: "7:30 PM drop", time: "19:30", orderCutoffMinutes: 45 },
  { id: "d3", label: "9:00 PM drop", time: "21:00", orderCutoffMinutes: 45 },
  { id: "d4", label: "10:30 PM late drop", time: "22:30", orderCutoffMinutes: 45 },
];

type BagSeed = Omit<Bag, "readyAt" | "postedAt" | "date" | "quantityTotal"> & { ready: string };

const bagSeeds: BagSeed[] = [
  { id: "b1", restaurantId: "r1", title: "Thai Surprise Bag", type: "surprise", description: "Usually 2 entrées + rice. Packed from today's kitchen.", contentsHint: ["Pad thai", "Green curry", "Jasmine rice"], dietaryTags: [], servings: 2, originalPrice: 18, price: 5.99, quantityLeft: 6, ready: "17:30" },
  { id: "b2", restaurantId: "r1", title: "2x Veggie Pad See Ew", type: "exact", description: "Two full orders of wide rice noodles with tofu and Chinese broccoli.", dietaryTags: ["vegetarian"], servings: 2, originalPrice: 22, price: 7.49, quantityLeft: 3, ready: "18:30" },
  { id: "b3", restaurantId: "r2", title: "Bibimbap Bowl", type: "exact", description: "Rice, seasoned veggies, gochujang, and a fried egg. Tofu instead of beef.", dietaryTags: ["vegetarian"], servings: 1, originalPrice: 15, price: 5.49, quantityLeft: 4, ready: "17:45" },
  { id: "b4", restaurantId: "r2", title: "Korean Surprise Bag", type: "surprise", description: "2–3 servings of whatever's left: stews, bowls, and banchan.", contentsHint: ["Bulgogi", "Kimchi fried rice", "Japchae", "Banchan sides"], dietaryTags: [], servings: 3, originalPrice: 20, price: 6.49, quantityLeft: 5, ready: "19:15" },
  { id: "b5", restaurantId: "r3", title: "3 Slices + Garlic Knots", type: "exact", description: "Three cheese or veggie slices and a half order of garlic knots.", dietaryTags: ["vegetarian"], servings: 2, originalPrice: 11, price: 3.99, quantityLeft: 8, ready: "20:00" },
  { id: "b6", restaurantId: "r3", title: "Whole Pie of the Day", type: "exact", description: "A whole 16\" pie, whatever we made too much of today.", dietaryTags: [], servings: 4, originalPrice: 19, price: 6.99, quantityLeft: 2, ready: "21:30" },
  { id: "b7", restaurantId: "r4", title: "Pastry Box (4)", type: "surprise", description: "Four of today's pastries. Great for breakfast tomorrow.", contentsHint: ["Almond croissant", "Pain au chocolat", "Morning bun", "Scone"], dietaryTags: ["vegetarian", "contains-nuts"], servings: 4, originalPrice: 14, price: 4.49, quantityLeft: 6, ready: "17:30" },
  { id: "b8", restaurantId: "r4", title: "Day's Bread + 2 Muffins", type: "exact", description: "A sourdough loaf (vegan) and two blueberry muffins.", dietaryTags: ["vegetarian"], servings: 3, originalPrice: 10, price: 3.49, quantityLeft: 4, ready: "17:30" },
  { id: "b9", restaurantId: "r5", title: "Burrito Duo", type: "exact", description: "Two carnitas or bean burritos with salsa verde.", dietaryTags: [], servings: 2, originalPrice: 19, price: 6.49, quantityLeft: 3, ready: "19:00" },
  { id: "b10", restaurantId: "r5", title: "Taco Surprise Bag", type: "surprise", description: "Four to six tacos plus chips. Fillings depend on the day.", contentsHint: ["Al pastor tacos", "Chicken tinga tacos", "Chips & salsa"], dietaryTags: [], servings: 2, originalPrice: 15, price: 4.99, quantityLeft: 5, ready: "20:30" },
  { id: "b11", restaurantId: "r6", title: "Pho Kit (broth + noodles, reheat)", type: "exact", description: "A quart of broth, rice noodles, herbs, and sliced beef packed separately.", dietaryTags: ["dairy-free"], servings: 2, originalPrice: 16, price: 5.99, quantityLeft: 4, ready: "18:45" },
  { id: "b12", restaurantId: "r7", title: "Falafel Plate x2", type: "exact", description: "Two plates of falafel, hummus, rice, and salad.", dietaryTags: ["vegan", "vegetarian", "halal"], servings: 2, originalPrice: 20, price: 6.49, quantityLeft: 3, ready: "19:30" },
  { id: "b13", restaurantId: "r7", title: "Mezze Surprise Bag", type: "surprise", description: "A spread of dips, salads, and pita from today's case.", contentsHint: ["Hummus", "Baba ghanoush", "Tabbouleh", "Warm pita"], dietaryTags: ["vegetarian"], servings: 2, originalPrice: 17, price: 5.49, quantityLeft: 4, ready: "20:00" },
  { id: "b14", restaurantId: "r8", title: "Chicken Teriyaki Combo", type: "exact", description: "Charbroiled chicken teriyaki, rice, and salad.", dietaryTags: ["dairy-free"], servings: 1, originalPrice: 13, price: 4.99, quantityLeft: 6, ready: "18:15" },
];

export const DEMO_STUDENT_ID = "s1";

export function makeSeed(real: Date = new Date()) {
  const day = todayStr(real);
  const postedAt = atTime(day, "16:30").toISOString();
  const bags: Bag[] = bagSeeds.map(({ ready, ...b }) => ({
    ...b,
    quantityTotal: b.quantityLeft,
    readyAt: atTime(day, ready).toISOString(),
    postedAt,
    date: day,
  }));

  const pastOrder = (id: string, daysAgo: number, restaurantId: string, unitPrice: number, originalUnitPrice: number, pickupSpotId: string): Order => {
    const d = todayStr(subDays(real, daysAgo));
    const t = (hm: string) => atTime(d, hm).toISOString();
    return {
      id, studentId: DEMO_STUDENT_ID, restaurantId,
      items: [{ bagId: `past-${id}`, qty: 1, unitPrice, originalUnitPrice }],
      dropWindowId: "d2", pickupSpotId,
      subtotal: unitPrice, deliveryFee: 1.49, total: unitPrice + 1.49, savings: originalUnitPrice - unitPrice,
      status: "collected",
      statusHistory: [
        { status: "placed", at: t("17:40") }, { status: "accepted", at: t("17:44") }, { status: "packed", at: t("18:55") },
        { status: "picked_up", at: t("19:10") }, { status: "delivered", at: t("19:28") }, { status: "collected", at: t("19:41") },
      ],
      pickupCode: id === "SH-1182" ? "3391" : "7720",
      createdAt: t("17:40"), date: d,
    };
  };

  const orders: Order[] = [
    pastOrder("SH-1182", 2, "r2", 6.49, 20, "p2"),
    pastOrder("SH-0957", 5, "r3", 3.99, 11, "p2"),
  ];

  const student: Student = {
    id: DEMO_STUDENT_ID, name: "Alex Kim", email: "alexk@uw.edu", defaultPickupSpotId: "p2",
    dietaryPrefs: [], hasPass: false, totalSaved: 37.5, mealsRescued: 6,
  };

  const demoClock: DemoClock = { mode: "fixed", fixedTime: DEFAULT_DEMO_TIME };

  return { restaurants, bags, pickupSpots, dropWindows, orders, student, cart: [] as CartItem[], currentRestaurantId: "r1", demoClock, seedDate: day };
}

// ponytail: past orders reference bags that no longer exist, so their titles live here.
export const pastTitles: Record<string, string> = {
  "past-SH-1182": "Korean Surprise Bag",
  "past-SH-0957": "3 Slices + Garlic Knots",
};

export const itemTitle = (bags: Bag[], bagId: string) => bags.find((b) => b.id === bagId)?.title ?? pastTitles[bagId] ?? "Bag";
