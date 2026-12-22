import axios from 'axios';
import type { CarPricing, PackageType } from '@/types/pricing';

// Base API configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ========== SESSION ==========

const TOKEN_KEY = 'authToken';
export const SESSION_EXPIRED = 'carsgoo:session-expired';

export const authToken = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

api.interceptors.request.use((config) => {
  const token = authToken.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  // A sleeping server needs up to a minute to wake. After that, say so instead of loading forever.
  if (config.method === 'get') config.timeout ||= 60_000;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Without a saved token, a 401 is a failed login rather than an expired session.
    if (error.response?.status === 401 && authToken.get()) {
      authToken.clear();
      window.dispatchEvent(new Event(SESSION_EXPIRED));
    }
    return Promise.reject(error);
  }
);

/** The API's own explanation, or the fallback when it didn't answer. */
export const errorMessage = (error: unknown, fallback: string): string => {
  const message = axios.isAxiosError(error) ? error.response?.data?.message : undefined;
  return (Array.isArray(message) ? message.join('. ') : message) || fallback;
};

// ========== ACCOUNTS API ==========

export type Role = 'CUSTOMER' | 'WORKER' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  role: Role;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

interface Session {
  accessToken: string;
  user: User;
}

export const authApi = {
  login: async (email: string, password: string): Promise<Session> =>
    (await api.post('/auth/login', { email, password })).data,
  register: async (details: RegisterData): Promise<Session> =>
    (await api.post('/auth/register', details)).data,
  me: async (): Promise<User> => (await api.get('/auth/me')).data,
};

// ========== CARS API ==========

export interface Car {
  id: string;
  brand: string;
  model: string;
  year: number;
  category: string;
  cityId: string;
  dailyPrice: number;        // Deprecated - kept for backward compatibility
  weeklyPrice?: number;      // Deprecated - kept for backward compatibility
  monthlyPrice?: number;     // Deprecated - kept for backward compatibility
  pricing?: CarPricing;      // New city-specific pricing structure
  status: 'AVAILABLE' | 'BOOKED' | 'MAINTENANCE' | 'INACTIVE';
  images: string[];
  features: string[];
  description?: string;
  seats: number;
  transmission: string;
  fuelType: string;
  createdAt: string;
  updatedAt: string;
  city?: {
    id: string;
    name: string;
    slug: string;
  };
}

export interface CreateCarData {
  brand: string;
  model: string;
  year: number;
  category: string;
  cityId: string;
  dailyPrice: number;        // Deprecated - provide default for compatibility
  weeklyPrice?: number;
  monthlyPrice?: number;
  pricing?: CarPricing;      // New city-specific pricing
  features?: string[];
  description?: string;
  seats?: number;
  transmission?: string;
  fuelType?: string;
}

export interface CarImportRow {
  brand: string;
  model: string;
  year: number;
  category: string;
  cityName: string;
  pricing: CarPricing;
  seats: number;
  transmission: string;
  fuelType: string;
  description: string;
  features: string;
}

interface ImportIssue {
  row: number;
  field?: string;
  message: string;
}

export interface ImportCheck {
  valid: boolean;
  errors: (ImportIssue & { field: string; value: unknown })[];
  warnings: ImportIssue[];
  duplicates: { row: number; brand: string; model: string; year: number }[];
}

export interface ImportResult {
  success: number;
  failed: number;
  created: number;
  updated: number;
  errors: ImportIssue[];
}

export const carsApi = {
  validateImport: async (rows: CarImportRow[]): Promise<ImportCheck> => (await api.post('/cars/validate-csv', rows)).data,

  importCars: async (rows: CarImportRow[]): Promise<ImportResult> => (await api.post('/cars/bulk-upload', rows)).data,

  // Get all cars with optional filters
  getAll: async (filters?: {
    cityId?: string;
    status?: string;
    minPrice?: number;
    maxPrice?: number;
    transmission?: string;
    fuelType?: string;
    category?: string;
  }): Promise<Car[]> => {
    const response = await api.get('/cars', { params: filters });
    return response.data;
  },

  // Get single car by ID
  getById: async (id: string): Promise<Car> => {
    const response = await api.get(`/cars/${id}`);
    return response.data;
  },

  // Create new car with images
  create: async (carData: CreateCarData, images?: File[]): Promise<Car> => {
    const formData = new FormData();
    
    // Append car data as JSON string or individual fields
    Object.keys(carData).forEach((key) => {
      const value = carData[key as keyof CreateCarData];
      if (value !== undefined) {
        if (Array.isArray(value)) {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, String(value));
        }
      }
    });

    // Append images
    if (images && images.length > 0) {
      images.forEach((image) => {
        formData.append('images', image);
      });
    }

    const response = await api.post('/cars', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Update car with optional new images
  update: async (
    id: string,
    carData: Partial<CreateCarData>,
    images?: File[]
  ): Promise<Car> => {
    const formData = new FormData();

    Object.keys(carData).forEach((key) => {
      const value = carData[key as keyof CreateCarData];
      if (value !== undefined) {
        if (Array.isArray(value)) {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, String(value));
        }
      }
    });

    if (images && images.length > 0) {
      images.forEach((image) => {
        formData.append('images', image);
      });
    }

    const response = await api.patch(`/cars/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Delete car
  delete: async (id: string): Promise<void> => {
    await api.delete(`/cars/${id}`);
  },

  // Check car availability
  checkAvailability: async (
    id: string,
    startDate: string,
    endDate: string
  ): Promise<boolean> => {
    const response = await api.get(`/cars/${id}/availability`, {
      params: { startDate, endDate },
    });
    return response.data;
  },
};

// ========== CITIES API ==========

export interface City {
  id: string;
  name: string;
  slug: string;
  vehicleCount: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export const citiesApi = {
  getAll: async (): Promise<City[]> => {
    const response = await api.get('/cities');
    return response.data;
  },
};

// ========== BOOKINGS API ==========

export interface Booking {
  id: string;
  userId: string;
  carId: string;
  startDate: string;
  endDate: string;
  pickupTime?: string;
  dropoffTime?: string;
  totalPrice: number;
  status: 'PENDING' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  packageType: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  car?: Car;
  user?: {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
  };
}

export interface CreateBookingData {
  carId: string;
  startDate: string;
  endDate: string;
  pickupTime?: string;
  dropoffTime?: string;
  packageType: PackageType;
  notes?: string;
}

export const bookingsApi = {
  // Get all bookings (admin/worker)
  getAll: async (filters?: {
    status?: string;
    carId?: string;
    userId?: string;
  }): Promise<Booking[]> => {
    const response = await api.get('/bookings', { params: filters });
    return response.data;
  },

  // Get user bookings
  getUserBookings: async (userId: string): Promise<Booking[]> => {
    const response = await api.get(`/bookings/user/${userId}`);
    return response.data;
  },

  // Get single booking
  getById: async (id: string): Promise<Booking> => {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
  },

  // Create booking
  create: async (bookingData: CreateBookingData): Promise<Booking> => {
    const response = await api.post('/bookings', bookingData);
    return response.data;
  },

  // Update booking
  update: async (
    id: string,
    bookingData: Partial<CreateBookingData>
  ): Promise<Booking> => {
    const response = await api.patch(`/bookings/${id}`, bookingData);
    return response.data;
  },

  // Update booking status
  updateStatus: async (
    id: string,
    status: Booking['status']
  ): Promise<Booking> => {
    const response = await api.patch(`/bookings/${id}`, { status });
    return response.data;
  },

  // Cancel booking
  cancel: async (id: string): Promise<Booking> => {
    const response = await api.patch(`/bookings/${id}/cancel`);
    return response.data;
  },
};

export const FALLBACK_CAR_IMAGE = '/car-placeholder.svg';

/** Uploaded photos come back as paths on the API server. */
export const getImageUrl = (imagePath: string | undefined): string => {
  if (!imagePath) return FALLBACK_CAR_IMAGE;
  if (imagePath.startsWith('http')) return imagePath;
  return `${API_BASE_URL}/${imagePath}`;
};

export default api;
