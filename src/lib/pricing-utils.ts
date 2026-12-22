import type { Car } from '@/lib/api';
import type { CarPricing, CityPricing, PackageType } from '@/types/pricing';

/**
 * Get pricing for a specific city from car's pricing array
 */
export const getPricingForCity = (
  carPricing: CarPricing | undefined,
  citySlug: string
): CityPricing | null => {
  return carPricing?.find((p) => p.citySlug === citySlug) ?? null;
};

/**
 * What a trip will cost, driver included. The API works out the amount that is
 * actually charged, so keep this in step with src/bookings/pricing.ts in Carsgoo-Backend.
 */
export const estimatePrice = (
  car: Pick<Car, 'dailyPrice' | 'pricing' | 'city'>,
  start: Date,
  end: Date,
  packageType: PackageType
) => {
  const days = Math.max(1, Math.floor((end.getTime() - start.getTime()) / 86_400_000));
  const tariff = car.city ? getPricingForCity(car.pricing, car.city.slug) : null;
  const { local, outstation, airport } = tariff ?? {};
  const fare = {
    local: (local?.baseFare ?? car.dailyPrice) * days,
    outstation:
      days *
      (outstation
        ? outstation.perKmRate * outstation.minimumKmPerDay + outstation.driverBattaPerDay
        : car.dailyPrice * 1.5),
    airport: airport?.fixedPrice ?? car.dailyPrice * 0.3,
  }[packageType];
  const gst = fare * 0.05;
  return { days, fare, gst, total: Math.round((fare + gst) * 100) / 100 };
};

/**
 * Format currency in Indian Rupees
 */
export const formatPrice = (amount: number): string => {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  })}`;
};

/**
 * Get display price for car card (uses local base fare)
 */
export const getDisplayPrice = (
  carPricing: CarPricing | undefined,
  citySlug: string,
  fallbackPrice?: number
): string => {
  const pricing = getPricingForCity(carPricing, citySlug);
  if (pricing?.local?.baseFare) {
    return formatPrice(pricing.local.baseFare);
  }
  return fallbackPrice ? formatPrice(fallbackPrice) : 'Price on request';
};

/**
 * Create default pricing template for a city
 */
export const createDefaultPricing = (citySlug: string, cityName: string): CityPricing => {
  return {
    citySlug,
    cityName,
    local: {
      baseFare: 8000,
      baseDuration: 8,
      baseDistance: 80,
      extraKmRate: 80,
      extraHourRate: 800,
      driverBatta: 400
    },
    outstation: {
      perKmRate: 80,
      minimumKmPerDay: 300,
      driverBattaPerDay: 400
    },
    airport: {
      fixedPrice: 4500
    }
  };
};
