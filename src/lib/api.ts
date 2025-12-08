import axios from 'axios';

// Base API configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// ========== CARS API ==========

import type { CarPricing } from '@/types/pricing';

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

export const carsApi = {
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

  validateCities: async (cityNames: string[]): Promise<any> => {
    const response = await api.post('/cities/validate', { cities: cityNames });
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
  userId: string;
  carId: string;
  startDate: string;
  endDate: string;
  pickupTime?: string;
  dropoffTime?: string;
  totalPrice: number;
  packageType: string;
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

// Helper function to get full image URL
export const getImageUrl = (imagePath: string): string => {
  if (!imagePath) return '/placeholder-car.jpg';
  if (imagePath.startsWith('http')) return imagePath;
  return `${API_BASE_URL}/${imagePath}`;
};

export default api;
