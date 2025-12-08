// Pricing structure for city-specific car rentals

export interface LocalPackagePricing {
  baseFare: number;           // e.g., ₹8,000 for 8 hours and 80 km
  baseDuration: number;       // Base hours included (e.g., 8)
  baseDistance: number;       // Base kilometers included (e.g., 80)
  extraKmRate: number;        // Per km charge beyond base (e.g., ₹80/km)
  extraHourRate: number;      // Per hour charge beyond base (e.g., ₹800/hr)
  driverBatta: number;        // Late night allowance 10 PM - 6 AM (e.g., ₹400)
}

export interface OutstationPackagePricing {
  perKmRate: number;          // Primary charge per km (e.g., ₹80/km)
  minimumKmPerDay: number;    // Minimum billing per day (e.g., 300 km)
  driverBattaPerDay: number;  // Daily allowance for driver (e.g., ₹400)
}

export interface AirportPackagePricing {
  fixedPrice: number;         // All-inclusive one-way fare (e.g., ₹4,500)
}

export interface CityPricing {
  citySlug: string;           // e.g., "mumbai", "bengaluru"
  cityName: string;           // e.g., "Mumbai", "Bengaluru"
  local: LocalPackagePricing;
  outstation: OutstationPackagePricing;
  airport: AirportPackagePricing;
}

export type PackageType = 'local' | 'outstation' | 'airport';

// Full pricing structure for a car (array of city-specific pricing)
export type CarPricing = CityPricing[];

// Helper type for pricing calculation
export interface PricingCalculation {
  packageType: PackageType;
  basePrice: number;
  extraKmCharges?: number;
  extraHourCharges?: number;
  driverBatta?: number;
  subtotal: number;
  gst: number;
  total: number;
  breakdown: {
    label: string;
    amount: number;
  }[];
}
