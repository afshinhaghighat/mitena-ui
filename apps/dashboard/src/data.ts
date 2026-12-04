export type OrderStatus = "paid" | "shipped" | "pending" | "refunded";

export interface Order {
  id: string;
  customer: string;
  city: string;
  date: string;
  channel: "Web" | "Market" | "Wholesale";
  status: OrderStatus;
  items: number;
  /** In USD; views convert for display. */
  total: number;
}

// Deterministic pseudo-random data so screenshots and tests are stable.
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const names = ["Leila Ahmadi", "Jonas Weber", "Mina Karimi", "Sofia Rossi", "Omar Haddad", "Hannah Becker", "Arash Tehrani", "Clara Martin", "Yuki Tanaka", "Daniel Okafor", "Nasrin Sadeghi", "Felix Braun", "Amira Nasser", "Lucas Silva", "Parisa Rahimi", "Emma Schulz"];
const cities = ["Berlin", "Tehran", "Lisbon", "Hamburg", "Isfahan", "Vienna", "Lyon", "Shiraz", "Zurich", "Munich"];
const channels: Order["channel"][] = ["Web", "Web", "Web", "Market", "Wholesale"];
const statuses: OrderStatus[] = ["paid", "paid", "shipped", "shipped", "shipped", "pending", "refunded"];

export function makeOrders(count = 64): Order[] {
  const r = rng(7);
  const start = Date.UTC(2026, 10, 30);
  return Array.from({ length: count }, (_, i) => {
    const items = 1 + Math.floor(r() * 6);
    return {
      id: `SR-${(4821 - i).toString()}`,
      customer: names[Math.floor(r() * names.length)]!,
      city: cities[Math.floor(r() * cities.length)]!,
      date: new Date(start - i * 4.3 * 3600_000 - Math.floor(r() * 3600_000)).toISOString(),
      channel: channels[Math.floor(r() * channels.length)]!,
      status: i < 5 ? "pending" : statuses[Math.floor(r() * statuses.length)]!,
      items,
      total: Math.round((items * (14 + r() * 38)) * 100) / 100,
    };
  });
}

export const weeklyRevenue = [3120, 2870, 3540, 4010, 3780, 4630, 5210];
