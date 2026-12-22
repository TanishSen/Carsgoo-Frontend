import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Check } from "lucide-react";
import { useLocation } from "@/contexts/LocationContext";
import { useState, useEffect } from "react";
import { citiesApi, type City } from "@/lib/api";

interface LocationSelectorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Wait until there are cities to choose from. For opening it without being asked. */
  whenLoaded?: boolean;
}

export function LocationSelectorModal({ open, onOpenChange, whenLoaded = false }: LocationSelectorModalProps) {
  const { setSelectedCity } = useLocation();
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredCity, setHoveredCity] = useState<string | null>(null);

  useEffect(() => {
    loadCities();
  }, []);

  const loadCities = async () => {
    setLoading(true);
    try {
      const data = await citiesApi.getAll();
      setCities(data.filter((city: City) => city.active));
    } catch (error) {
      console.error('Error loading cities:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCitySelect = (citySlug: string) => {
    setSelectedCity(citySlug);
    onOpenChange(false);
  };

  return (
    <Dialog open={open && (!whenLoaded || cities.length > 0)} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card max-w-4xl max-h-[90vh] overflow-y-auto border-border/30">
        <DialogHeader>
          <DialogTitle className="text-3xl font-bold text-center mb-2 bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
            Select Your City
          </DialogTitle>
          <DialogDescription className="text-center text-muted-foreground text-base">
            Choose your location to see available luxury vehicles and accurate pricing in your area
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
            </div>
          ) : cities.length === 0 ? (
            <div role="alert" className="py-8 text-center">
              <p className="text-muted-foreground">We can't load the cities right now.</p>
              <Button variant="outline" className="mt-4" onClick={loadCities}>
                Try again
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {cities.map((city) => (
                <Card
                  key={city.id}
                  className="glass-card cursor-pointer group relative overflow-hidden border-border/20 hover:border-primary/50 transition-all duration-300 hover:shadow-red-glow"
                  onClick={() => handleCitySelect(city.slug)}
                  onMouseEnter={() => setHoveredCity(city.slug)}
                  onMouseLeave={() => setHoveredCity(null)}
                >
                  <CardContent className="p-6 text-center relative">
                    {/* Background gradient on hover */}
                    <div className={`absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${hoveredCity === city.slug ? 'opacity-100' : ''}`} />
                    
                    {/* Icon */}
                    <div className="relative mb-3 flex justify-center">
                      <div className="w-16 h-16 rounded-full bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition-all duration-300 group-hover:scale-110">
                        <MapPin className="w-8 h-8 text-primary group-hover:text-primary transition-colors" />
                      </div>
                    </div>

                    {/* City name */}
                    <h3 className="relative text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                      {city.name}
                    </h3>

                    {/* Vehicle count */}
                    {city.vehicleCount > 0 && (
                      <p className="relative text-sm text-muted-foreground mt-1">
                        {city.vehicleCount} {city.vehicleCount === 1 ? 'vehicle' : 'vehicles'}
                      </p>
                    )}

                    {/* Hover check icon */}
                    <div className={`absolute top-3 right-3 w-6 h-6 rounded-full bg-primary flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 ${hoveredCity === city.slug ? 'scale-100' : 'scale-0'}`}>
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/10">
          <p className="text-sm text-center text-muted-foreground">
            💡 <span className="font-medium">Tip:</span> You can change your location anytime from the header
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
