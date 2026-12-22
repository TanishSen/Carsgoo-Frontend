import { describe, expect, it } from "vitest";
import { estimatePrice } from "@/lib/pricing-utils";
import type { CityPricing, PackageType } from "@/types/pricing";

const tariff: CityPricing = {
  citySlug: "chennai",
  cityName: "Chennai",
  local: { baseFare: 5000, baseDuration: 8, baseDistance: 80, extraKmRate: 15, extraHourRate: 200, driverBatta: 500 },
  outstation: { perKmRate: 18, minimumKmPerDay: 300, driverBattaPerDay: 600 },
  airport: { fixedPrice: 2500 },
};
const city = { id: "1", name: "Chennai", slug: "chennai" };
const start = new Date("2026-01-10T00:00:00Z");
const end = new Date("2026-01-12T00:00:00Z");

describe("estimatePrice", () => {
  // The same trips and totals as src/bookings/pricing.spec.ts in Carsgoo-Backend.
  it.each<[PackageType, number, number]>([
    ["local", 10500, 8400],
    ["outstation", 12600, 12600],
    ["airport", 2625, 1260],
  ])("matches the API for a two-day %s trip", (packageType, published, fallback) => {
    const car = { dailyPrice: 4000, city };
    expect(estimatePrice({ ...car, pricing: [tariff] }, start, end, packageType).total).toBe(published);
    expect(estimatePrice(car, start, end, packageType).total).toBe(fallback);
  });

  it("charges a same-day trip as one day", () => {
    const quote = estimatePrice({ dailyPrice: 4000, city, pricing: [tariff] }, start, start, "local");
    expect(quote).toMatchObject({ days: 1, total: 5250 });
  });
});
