import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Fuel, Gauge, Settings, ArrowRight, Loader2 } from "lucide-react";
import { BookingDialog } from "@/components/BookingDialog";
import { carsApi, citiesApi, getImageUrl, FALLBACK_CAR_IMAGE, type Car, type City } from "@/lib/api";
import { getDisplayPrice } from "@/lib/pricing-utils";
import { useLocation } from "@/contexts/LocationContext";
import bmwImage from "@/assets/bmw-car.jpg";
import mercedesImage from "@/assets/mercedes-car.jpg";
import audiImage from "@/assets/audi-car.jpg";
import jaguarImage from "@/assets/jaguar-car.jpg";
import rangeRoverImage from "@/assets/range-rover-car.jpg";
import porscheImage from "@/assets/porsche-car.jpg";
import volvoImage from "@/assets/volvo-car.jpg";
import lexusImage from "@/assets/lexus-car.jpg";
import teslaImage from "@/assets/tesla-car.jpg";

const FeaturedCarsHome = () => {
  const navigate = useNavigate();
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [cars, setCars] = useState<Car[]>([]);
  const [allCars, setAllCars] = useState<Car[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const { selectedCity } = useLocation();

  // Load cars and cities from API
  useEffect(() => {
    loadCities();
    loadCars();
  }, []);

  useEffect(() => {
    filterCarsByCity();
  }, [selectedCity, allCars, cities]);

  const loadCities = async () => {
    try {
      const data = await citiesApi.getAll();
      setCities(data.filter(city => city.active));
    } catch (error) {
      console.error('Error loading cities:', error);
    }
  };

  const loadCars = async () => {
    try {
      setLoading(true);
      setFailed(false);
      const data = await carsApi.getAll({ status: 'AVAILABLE' });
      setAllCars(data);
    } catch (error) {
      console.error('Failed to load cars:', error);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const filterCarsByCity = () => {
    if (!selectedCity) {
      // Show random 6 cars if no city selected
      setCars(allCars.slice(0, 6));
    } else {
      // Find city by slug
      const city = cities.find(c => c.slug === selectedCity);
      if (city) {
        const filtered = allCars.filter(car => car.cityId === city.id);
        setCars(filtered.slice(0, 6)); // Show max 6 cars
      } else {
        setCars(allCars.slice(0, 6));
      }
    }
  };

  const handleBookNow = (car: Car) => {
    setSelectedCar(car);
    setBookingDialogOpen(true);
  };

  const handleViewDetails = (carId: string) => {
    navigate(`/vehicle/${carId}`);
  };

  return (
    <section className="py-20 relative overflow-hidden">
      {/* Background gradient accent */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background/50 to-background opacity-50" />
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="text-5xl font-bold text-foreground mb-4 tracking-tight">
            Featured Vehicles
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Choose from our premium fleet of modern luxury vehicles
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
          </div>
        )}

        {/* Empty State */}
        {failed && (
          <div role="alert" className="text-center py-20">
            <p className="text-lg text-muted-foreground">We can't load the cars right now.</p>
            <Button variant="outline" className="mt-4" onClick={loadCars}>
              Try again
            </Button>
          </div>
        )}
        {!loading && !failed && cars.length === 0 && (
          <div className="text-center py-20">
            <p className="text-lg text-muted-foreground">No vehicles available at the moment.</p>
          </div>
        )}

        {/* Cars Grid */}
        {!loading && cars.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {cars.map((car, index) => (
              <Card 
                key={car.id} 
                onClick={() => handleViewDetails(car.id)}
                className="glass-card group overflow-hidden border-border/20 hover:border-primary/30 hover:shadow-red transition-all duration-500 animate-fade-in-up cursor-pointer"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <CardContent className="p-0">
                  {/* Image */}
                  <div className="relative overflow-hidden bg-gradient-to-br from-background/50 to-background/30">
                    <img 
                      src={getImageUrl(car.images[0])} 
                      alt={`${car.brand} ${car.model}`}
                      className="w-full h-56 object-cover transition-all duration-700 group-hover:scale-110 group-hover:brightness-110"
                      onError={(event) => {
                        event.currentTarget.src = FALLBACK_CAR_IMAGE;
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    
                    {/* Category Badge */}
                    <div className="absolute top-4 right-4">
                      <span className="bg-primary/90 text-primary-foreground px-3 py-1 rounded-full text-xs font-semibold">
                        {car.category}
                      </span>
                    </div>
                    
                    {/* Year Badge */}
                    <div className="absolute top-4 left-4">
                      <span className="bg-background/90 text-foreground px-3 py-1 rounded-full text-xs font-semibold">
                        {car.year}
                      </span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-6">
                    <h3 className="text-2xl font-bold text-foreground mb-4 tracking-tight">
                      {car.brand} {car.model}
                    </h3>

                    {/* Specs */}
                    <div className="flex items-center gap-4 mb-6 text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Settings className="w-4 h-4 text-primary" />
                        <span className="text-sm">{car.transmission}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Fuel className="w-4 h-4 text-primary" />
                        <span className="text-sm">{car.fuelType}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Gauge className="w-4 h-4 text-primary" />
                        <span className="text-sm">{car.seats} Seats</span>
                      </div>
                    </div>

                    {/* Price and Button */}
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-3xl font-bold text-foreground tracking-tight">
                          {car.city ? getDisplayPrice(car.pricing, car.city.slug, car.dailyPrice) : `₹${car.dailyPrice.toLocaleString()}`}
                          <span className="text-sm text-muted-foreground font-normal">/8hrs</span>
                        </p>
                      </div>
                      <Button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleBookNow(car);
                        }}
                        className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-red hover:shadow-red-glow transition-all"
                      >
                        Book now
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* See All Button */}
        <div className="text-center animate-fade-in">
          <Button 
            variant="outline" 
            size="lg"
            onClick={() => navigate('/vehicles')}
            className="glass border-primary/30 text-primary hover:bg-primary hover:text-primary-foreground hover:border-primary hover:shadow-red transition-all duration-300 group"
          >
            See all vehicles
            <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>

      {/* Booking Dialog */}
      <BookingDialog
        open={bookingDialogOpen}
        onOpenChange={setBookingDialogOpen}
        car={selectedCar}
      />
    </section>
  );
};

export default FeaturedCarsHome;
