import type { 
  CarPricing, 
  CityPricing, 
  PackageType, 
  PricingCalculation,
  LocalPackagePricing,
  OutstationPackagePricing,
  AirportPackagePricing
} from '@/types/pricing';

/**
 * Get pricing for a specific city from car's pricing array
 */
export const getPricingForCity = (
  carPricing: CarPricing | undefined,
  citySlug: string
): CityPricing | null => {
  if (!carPricing) return null;
  return carPricing.find(p => p.citySlug === citySlug) || null;
};

/**
 * Calculate total price for local package
 */
export const calculateLocalPrice = (
  pricing: LocalPackagePricing,
  hours: number,
  kilometers: number,
  isLateNight: boolean = false
): PricingCalculation => {
  const breakdown: { label: string; amount: number }[] = [];
  
  // Base fare
  let basePrice = pricing.baseFare;
  breakdown.push({
    label: `Base Fare (${pricing.baseDuration}hrs / ${pricing.baseDistance}km)`,
    amount: basePrice
  });

  // Extra kilometers
  const extraKm = Math.max(0, kilometers - pricing.baseDistance);
  const extraKmCharges = extraKm * pricing.extraKmRate;
  if (extraKm > 0) {
    breakdown.push({
      label: `Extra Kilometers (${extraKm} km × ₹${pricing.extraKmRate})`,
      amount: extraKmCharges
    });
  }

  // Extra hours
  const extraHours = Math.max(0, hours - pricing.baseDuration);
  const extraHourCharges = extraHours * pricing.extraHourRate;
  if (extraHours > 0) {
    breakdown.push({
      label: `Extra Hours (${extraHours} hr × ₹${pricing.extraHourRate})`,
      amount: extraHourCharges
    });
  }

  // Driver batta (late night)
  let driverBatta = 0;
  if (isLateNight) {
    driverBatta = pricing.driverBatta;
    breakdown.push({
      label: 'Driver Allowance (Late Night 10 PM - 6 AM)',
      amount: driverBatta
    });
  }

  const subtotal = basePrice + extraKmCharges + extraHourCharges + driverBatta;
  const gst = subtotal * 0.05; // 5% GST
  const total = subtotal + gst;

  breakdown.push({
    label: 'GST (5%)',
    amount: gst
  });

  return {
    packageType: 'local',
    basePrice,
    extraKmCharges: extraKm > 0 ? extraKmCharges : undefined,
    extraHourCharges: extraHours > 0 ? extraHourCharges : undefined,
    driverBatta: isLateNight ? driverBatta : undefined,
    subtotal,
    gst,
    total,
    breakdown
  };
};

/**
 * Calculate total price for outstation package
 */
export const calculateOutstationPrice = (
  pricing: OutstationPackagePricing,
  days: number,
  estimatedKilometers: number
): PricingCalculation => {
  const breakdown: { label: string; amount: number }[] = [];
  
  // Minimum billing per day
  const minimumKm = days * pricing.minimumKmPerDay;
  const billedKm = Math.max(estimatedKilometers, minimumKm);
  
  const basePrice = billedKm * pricing.perKmRate;
  breakdown.push({
    label: `Distance Charge (${billedKm} km × ₹${pricing.perKmRate})`,
    amount: basePrice
  });

  if (billedKm > estimatedKilometers) {
    breakdown.push({
      label: `Minimum Billing Applied (${minimumKm} km for ${days} day${days > 1 ? 's' : ''})`,
      amount: 0
    });
  }

  // Driver batta
  const driverBatta = days * pricing.driverBattaPerDay;
  breakdown.push({
    label: `Driver Allowance (${days} day${days > 1 ? 's' : ''} × ₹${pricing.driverBattaPerDay})`,
    amount: driverBatta
  });

  const subtotal = basePrice + driverBatta;
  const gst = subtotal * 0.05; // 5% GST
  const total = subtotal + gst;

  breakdown.push({
    label: 'GST (5%)',
    amount: gst
  });

  return {
    packageType: 'outstation',
    basePrice,
    driverBatta,
    subtotal,
    gst,
    total,
    breakdown
  };
};

/**
 * Calculate price for airport package
 */
export const calculateAirportPrice = (
  pricing: AirportPackagePricing
): PricingCalculation => {
  const breakdown: { label: string; amount: number }[] = [];
  
  const basePrice = pricing.fixedPrice;
  breakdown.push({
    label: 'Airport Transfer (Fixed Rate)',
    amount: basePrice
  });

  const gst = basePrice * 0.05; // 5% GST
  const total = basePrice + gst;

  breakdown.push({
    label: 'GST (5%)',
    amount: gst
  });

  return {
    packageType: 'airport',
    basePrice,
    subtotal: basePrice,
    gst,
    total,
    breakdown
  };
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
