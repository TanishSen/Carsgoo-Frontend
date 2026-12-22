import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Fuel, Settings, Users } from "lucide-react";
import { BookingDialog } from "@/components/BookingDialog";
import { carsApi, citiesApi, getImageUrl, FALLBACK_CAR_IMAGE, type Car, type City } from "@/lib/api";
import { getDisplayPrice } from "@/lib/pricing-utils";
import { useLocation } from "@/contexts/LocationContext";

const Vehicles = () => {
  const navigate = useNavigate();
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [cars, setCars] = useState<Car[]>([]);
  const [allCars, setAllCars] = useState<Car[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const { selectedCity: contextCity } = useLocation();

  useEffect(() => {
    loadCities();
    loadCars();
  }, []);

  useEffect(() => {
    filterCarsByCity();
  }, [contextCity, allCars, cities]);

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
      console.error('Error loading cars:', error);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const filterCarsByCity = () => {
    if (!contextCity) {
      setCars(allCars);
    } else {
      const city = cities.find(c => c.slug === contextCity);
      if (city) {
        const filtered = allCars.filter(car => car.cityId === city.id);
        setCars(filtered);
      } else {
        setCars(allCars);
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
    <div className="min-h-screen">
      <Header />
      <div className="pt-20">
        <div className="bg-primary/5 py-16">
          <div className="container mx-auto px-4">
            <h1 className="text-5xl font-bold text-foreground mb-4 animate-fade-in">
              Our Fleet
            </h1>
            <p className="text-xl text-muted-foreground animate-fade-in">
              Browse our collection of premium vehicles with professional drivers
            </p>
          </div>
        </div>
        
        <section className="py-20">
          <div className="container mx-auto px-4">
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
                <p className="mt-4 text-muted-foreground">Loading vehicles...</p>
              </div>
            ) : failed ? (
              <div role="alert" className="text-center py-12">
                <p className="text-xl text-muted-foreground">We can't load the cars right now.</p>
                <Button variant="outline" className="mt-4" onClick={loadCars}>
                  Try again
                </Button>
              </div>
            ) : cars.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-xl text-muted-foreground">No vehicles available at the moment.</p>
                <p className="text-sm text-muted-foreground mt-2">Please check back later.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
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
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = FALLBACK_CAR_IMAGE;
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        
                        {/* Category Badge */}
                        <div className="absolute top-4 right-4">
                          <span className="bg-primary/90 text-primary-foreground px-3 py-1 rounded-full text-xs font-semibold">
                            {car.category}
                          </span>
                        </div>
                      </div>

                      {/* Details */}
                      <div className="p-6">
                        <h3 className="text-2xl font-bold text-foreground mb-4 tracking-tight">
                          {car.brand} {car.model}
                        </h3>

                        {/* Specs */}
                        <div className="flex items-center gap-4 mb-6 text-muted-foreground flex-wrap">
                          <div className="flex items-center gap-1">
                            <Settings className="w-4 h-4 text-primary" />
                            <span className="text-sm">{car.transmission}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Fuel className="w-4 h-4 text-primary" />
                            <span className="text-sm">{car.fuelType}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Users className="w-4 h-4 text-primary" />
                            <span className="text-sm">{car.seats} seats</span>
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
          </div>
        </section>
      </div>
      <Footer />

      {/* Booking Dialog */}
      <BookingDialog
        open={bookingDialogOpen}
        onOpenChange={setBookingDialogOpen}
        car={selectedCar}
      />
    </div>
  );
};

export default Vehicles;
