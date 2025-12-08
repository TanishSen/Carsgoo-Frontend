import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface LocationContextType {
  selectedCity: string | null;
  setSelectedCity: (city: string) => void;
  hasSelectedLocation: boolean;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const LocationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [selectedCity, setSelectedCityState] = useState<string | null>(null);
  const [hasSelectedLocation, setHasSelectedLocation] = useState(false);

  useEffect(() => {
    // Load from localStorage on mount
    const savedCity = localStorage.getItem('selectedCity');
    const hasSelected = localStorage.getItem('hasSelectedLocation');
    
    if (savedCity) {
      setSelectedCityState(savedCity);
      setHasSelectedLocation(hasSelected === 'true');
    }
  }, []);

  const setSelectedCity = (city: string) => {
    setSelectedCityState(city);
    setHasSelectedLocation(true);
    localStorage.setItem('selectedCity', city);
    localStorage.setItem('hasSelectedLocation', 'true');
  };

  return (
    <LocationContext.Provider value={{ selectedCity, setSelectedCity, hasSelectedLocation }}>
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (context === undefined) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};
