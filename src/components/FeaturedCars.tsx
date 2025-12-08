import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Fuel, Gauge, Settings, ArrowRight, Users } from "lucide-react";
import { BookingDialog } from "@/components/BookingDialog";
import { carsApi, type Car } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { getDisplayPrice } from "@/lib/pricing-utils";

const FeaturedCars = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCars();
  }, []);

  const loadCars = async () => {
    try {
      setLoading(true);
      const data = await carsApi.getAll({ status: 'AVAILABLE' });
      setCars(data);
    } catch (error) {
      console.error('Error loading cars:', error);
      toast({
        title: "Error",
        description: "Failed to load vehicles. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getCarImage = (car: Car) => {
    if (car.images && car.images.length > 0) {
      return `http://localhost:3000/${car.images[0]}`;
    }
    return 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=600';
  };

  const handleBookNow = (car: Car) => {
    setSelectedCar(car);
    setBookingDialogOpen(true);
  };

  const handleViewDetails = (carId: string) => {
    navigate(`/vehicle/${carId}`);
  };

  if (loading) {
    return (
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
            <p className="mt-4 text-muted-foreground">Loading vehicles...</p>
          </div>
        </div>
      </section>
    );
  }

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

        {cars.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-xl text-muted-foreground">No vehicles available at the moment.</p>
            <p className="text-sm text-muted-foreground mt-2">Please check back later.</p>
          </div>
        ) : (
          <>
            {/* Cars Grid */}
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
                        src={getCarImage(car)} 
                        alt={`${car.brand} ${car.model}`}
                        className="w-full h-56 object-cover transition-all duration-700 group-hover:scale-110 group-hover:brightness-110"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=600';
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
          </>
        )}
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

export default FeaturedCars;
