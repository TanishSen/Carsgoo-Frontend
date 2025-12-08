import Papa from 'papaparse';

export interface CarCSVRow {
  brand: string;
  model: string;
  year: string;
  category: string;
  city: string;
  // Local Package pricing
  localBaseFare: string;
  localBaseDuration: string;
  localBaseDistance: string;
  localExtraKmRate: string;
  localExtraHourRate: string;
  localDriverBatta: string;
  // Outstation Package pricing
  outstationPerKmRate: string;
  outstationMinKmPerDay: string;
  outstationDriverBattaPerDay: string;
  // Airport Package pricing
  airportFixedPrice: string;
  // Other fields
  status?: string;
  seats?: string;
  transmission?: string;
  fuelType?: string;
  description?: string;
  features?: string;
}

export interface ParsedCarData {
  brand: string;
  model: string;
  year: number;
  category: string;
  city: string;
  pricing: {
    citySlug: string;
    cityName: string;
    local: {
      baseFare: number;
      baseDuration: number;
      baseDistance: number;
      extraKmRate: number;
      extraHourRate: number;
      driverBatta: number;
    };
    outstation: {
      perKmRate: number;
      minimumKmPerDay: number;
      driverBattaPerDay: number;
    };
    airport: {
      fixedPrice: number;
    };
  };
  status: string;
  seats: number;
  transmission: string;
  fuelType: string;
  description?: string;
  features: string[];
  images: string[];
}

export interface ValidationError {
  row: number;
  field: string;
  message: string;
}

export interface CSVParseResult {
  data: ParsedCarData[];
  errors: ValidationError[];
  duplicates: ParsedCarData[];
}

const requiredFields = ['brand', 'model', 'year', 'category', 'city', 'localBaseFare', 'localBaseDuration', 'localBaseDistance', 'localExtraKmRate', 'localExtraHourRate', 'localDriverBatta', 'outstationPerKmRate', 'outstationMinKmPerDay', 'outstationDriverBattaPerDay', 'airportFixedPrice'];
const validStatuses = ['AVAILABLE', 'BOOKED', 'MAINTENANCE', 'INACTIVE'];

export const parseCarCSV = (file: File): Promise<CSVParseResult> => {
  return new Promise((resolve, reject) => {
    Papa.parse<CarCSVRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsedData: ParsedCarData[] = [];
        const errors: ValidationError[] = [];

        results.data.forEach((row, index) => {
          const rowErrors = validateRow(row, index + 2); // +2 for 1-based index and header row
          
          if (rowErrors.length > 0) {
            errors.push(...rowErrors);
          } else {
            try {
              const parsed = transformRowToCarData(row);
              parsedData.push(parsed);
            } catch (error) {
              errors.push({
                row: index + 2,
                field: 'general',
                message: error instanceof Error ? error.message : 'Failed to parse row',
              });
            }
          }
        });

        // Check for duplicates within the CSV
        const duplicates = findDuplicates(parsedData);

        resolve({
          data: parsedData,
          errors,
          duplicates,
        });
      },
      error: (error) => {
        reject(new Error(`CSV parsing failed: ${error.message}`));
      },
    });
  });
};

const validateRow = (row: CarCSVRow, rowNumber: number): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Check required fields
  requiredFields.forEach((field) => {
    if (!row[field as keyof CarCSVRow] || row[field as keyof CarCSVRow]?.trim() === '') {
      errors.push({
        row: rowNumber,
        field,
        message: `${field} is required`,
      });
    }
  });

  // Validate year
  if (row.year) {
    const year = parseInt(row.year);
    if (isNaN(year) || year < 1900 || year > new Date().getFullYear() + 1) {
      errors.push({
        row: rowNumber,
        field: 'year',
        message: 'Invalid year',
      });
    }
  }

  // Validate pricing fields
  const pricingFields = [
    { field: 'localBaseFare', label: 'Local Base Fare' },
    { field: 'localBaseDuration', label: 'Local Base Duration' },
    { field: 'localBaseDistance', label: 'Local Base Distance' },
    { field: 'localExtraKmRate', label: 'Local Extra Km Rate' },
    { field: 'localExtraHourRate', label: 'Local Extra Hour Rate' },
    { field: 'localDriverBatta', label: 'Local Driver Batta' },
    { field: 'outstationPerKmRate', label: 'Outstation Per Km Rate' },
    { field: 'outstationMinKmPerDay', label: 'Outstation Min Km Per Day' },
    { field: 'outstationDriverBattaPerDay', label: 'Outstation Driver Batta Per Day' },
    { field: 'airportFixedPrice', label: 'Airport Fixed Price' },
  ];

  pricingFields.forEach(({ field, label }) => {
    const value = row[field as keyof CarCSVRow];
    if (value && (isNaN(parseFloat(value)) || parseFloat(value) < 0)) {
      errors.push({
        row: rowNumber,
        field,
        message: `${label} must be a valid number`,
      });
    }
  });

  // Validate status
  if (row.status && !validStatuses.includes(row.status.toUpperCase())) {
    errors.push({
      row: rowNumber,
      field: 'status',
      message: `Status must be one of: ${validStatuses.join(', ')}`,
    });
  }

  // Validate seats
  if (row.seats && (isNaN(parseInt(row.seats)) || parseInt(row.seats) < 1 || parseInt(row.seats) > 20)) {
    errors.push({
      row: rowNumber,
      field: 'seats',
      message: 'Seats must be a number between 1 and 20',
    });
  }

  return errors;
};

const transformRowToCarData = (row: CarCSVRow): ParsedCarData => {
  const cityName = row.city.trim();
  const citySlug = cityName.toLowerCase().replace(/\s+/g, '-');
  
  return {
    brand: row.brand.trim(),
    model: row.model.trim(),
    year: parseInt(row.year),
    category: row.category.trim(),
    city: cityName,
    pricing: {
      citySlug,
      cityName,
      local: {
        baseFare: parseFloat(row.localBaseFare),
        baseDuration: parseFloat(row.localBaseDuration),
        baseDistance: parseFloat(row.localBaseDistance),
        extraKmRate: parseFloat(row.localExtraKmRate),
        extraHourRate: parseFloat(row.localExtraHourRate),
        driverBatta: parseFloat(row.localDriverBatta),
      },
      outstation: {
        perKmRate: parseFloat(row.outstationPerKmRate),
        minimumKmPerDay: parseFloat(row.outstationMinKmPerDay),
        driverBattaPerDay: parseFloat(row.outstationDriverBattaPerDay),
      },
      airport: {
        fixedPrice: parseFloat(row.airportFixedPrice),
      },
    },
    status: row.status ? row.status.toUpperCase() : 'AVAILABLE',
    seats: row.seats ? parseInt(row.seats) : 5,
    transmission: row.transmission?.trim() || 'Automatic',
    fuelType: row.fuelType?.trim() || 'Petrol',
    description: row.description?.trim() || '',
    features: row.features ? row.features.split('|').map(f => f.trim()).filter(f => f) : [],
    images: [],
  };
};

const findDuplicates = (data: ParsedCarData[]): ParsedCarData[] => {
  const seen = new Set<string>();
  const duplicates: ParsedCarData[] = [];

  data.forEach((car) => {
    const key = `${car.brand}-${car.model}-${car.year}`.toLowerCase();
    if (seen.has(key)) {
      duplicates.push(car);
    } else {
      seen.add(key);
    }
  });

  return duplicates;
};

export const generateSampleCSV = (): string => {
  const headers = [
    'brand',
    'model',
    'year',
    'category',
    'city',
    'localBaseFare',
    'localBaseDuration',
    'localBaseDistance',
    'localExtraKmRate',
    'localExtraHourRate',
    'localDriverBatta',
    'outstationPerKmRate',
    'outstationMinKmPerDay',
    'outstationDriverBattaPerDay',
    'airportFixedPrice',
    'status',
    'seats',
    'transmission',
    'fuelType',
    'description',
    'features',
  ];

  const sampleRows = [
    [
      'BMW',
      '5 Series',
      '2023',
      'Luxury Sedan',
      'Mumbai',
      '8000',  // localBaseFare
      '8',     // localBaseDuration (hours)
      '80',    // localBaseDistance (km)
      '80',    // localExtraKmRate
      '800',   // localExtraHourRate
      '400',   // localDriverBatta (10PM-6AM)
      '80',    // outstationPerKmRate
      '300',   // outstationMinKmPerDay
      '500',   // outstationDriverBattaPerDay
      '4500',  // airportFixedPrice
      'AVAILABLE',
      '5',
      'Automatic',
      'Petrol',
      'Executive luxury sedan with premium features',
      'Premium leather seats|Sunroof|Advanced safety features|Climate control',
    ],
    [
      'Mercedes-Benz',
      'GLC',
      '2023',
      'Luxury SUV',
      'Delhi',
      '10000', // localBaseFare
      '8',     // localBaseDuration
      '80',    // localBaseDistance
      '100',   // localExtraKmRate
      '1000',  // localExtraHourRate
      '500',   // localDriverBatta
      '100',   // outstationPerKmRate
      '300',   // outstationMinKmPerDay
      '600',   // outstationDriverBattaPerDay
      '5500',  // airportFixedPrice
      'AVAILABLE',
      '5',
      'Automatic',
      'Diesel',
      'Versatile luxury SUV perfect for family trips',
      '4MATIC AWD|Panoramic sunroof|MBUX infotainment|360-degree camera',
    ],
  ];

  const csvContent = [headers, ...sampleRows]
    .map((row) => row.map((cell) => `"${cell}"`).join(','))
    .join('\n');

  return csvContent;
};

export const downloadSampleCSV = () => {
  const csv = generateSampleCSV();
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', 'sample_cars.csv');
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
