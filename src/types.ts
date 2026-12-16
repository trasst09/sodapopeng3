export type Cuisine = "Thai" | "Korean" | "Japanese" | "Mexican" | "Bakery" | "Pizza" | "Mediterranean" | "Vietnamese" | "Chinese" | "Indian";
export type DietaryTag = "vegetarian" | "vegan" | "halal" | "gluten-free" | "contains-nuts" | "dairy-free";

export interface Restaurant {
  id: string;
  name: string;
  cuisine: Cuisine;
  address: string;
  lat: number;
  lng: number;
  blurb: string;
  emoji: string;
  closesAt: string;
  rating: number;
}

export type BagType = "surprise" | "exact";

export interface Bag {
  id: string;
  restaurantId: string;
  title: string;
  type: BagType;
  description: string;
  contentsHint?: string[];
  dietaryTags: DietaryTag[];
  servings: number;
  originalPrice: number;
  price: number;
  quantityTotal: number;
  quantityLeft: number;
  readyAt: string;
  postedAt: string;
  date: string;
}

export interface PickupSpot {
  id: string;
  name: string;
  area: "West Campus" | "North Campus" | "Central";
  lat: number;
  lng: number;
  instructions: string;
}

export interface DropWindow {
  id: string;
  label: string;
  time: string;
  orderCutoffMinutes: number;
}

export type OrderStatus = "placed" | "accepted" | "packed" | "picked_up" | "delivered" | "collected" | "cancelled";

export interface OrderItem {
  bagId: string;
  qty: number;
  unitPrice: number;
  originalUnitPrice: number;
}

export interface Order {
  id: string;
  studentId: string;
  restaurantId: string;
  items: OrderItem[];
  dropWindowId: string;
  pickupSpotId: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  savings: number;
  status: OrderStatus;
  statusHistory: { status: OrderStatus; at: string }[];
  pickupCode: string;
  createdAt: string;
  date: string;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  defaultPickupSpotId: string;
  dietaryPrefs: DietaryTag[];
  hasPass: boolean;
  totalSaved: number;
  mealsRescued: number;
}

export interface DropBatch {
  dropWindowId: string;
  pickupSpotId: string;
  orders: Order[];
}

export interface CartItem {
  bagId: string;
  qty: number;
}

export interface DemoClock {
  mode: "real" | "fixed";
  fixedTime: string; // "HH:mm" on today's date
}
