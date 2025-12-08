import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";
import { citiesApi, type City } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface LocationSelectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const LocationSelectionDialog = ({ open, onOpenChange }: LocationSelectionDialogProps) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [cities, setCities] = useState<City[]>([]);
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (open) {
      loadCities();
    }
  }, [open]);

  const loadCities = async () => {
    try {
      setLoading(true);
      const data = await citiesApi.getAll();
      setCities(data.filter(city => city.active));
    } catch (error) {
      console.error('Error loading cities:', error);
      toast({
        title: "Error",
        description: "Failed to load locations. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (!selectedCity) {
      toast({
        title: "Location Required",
        description: "Please select a location to view available vehicles.",
        variant: "destructive",
      });
      return;
    }

    // Navigate to vehicles page with city filter
    navigate(`/vehicles?city=${selectedCity}`);
    onOpenChange(false);
  };

  const handleViewAll = () => {
    // Navigate to vehicles page without filter
    navigate('/vehicles');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <MapPin className="w-6 h-6 text-primary" />
            Select Your Location
          </DialogTitle>
          <DialogDescription className="text-base">
            Choose your preferred location to view available vehicles in that area.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
              <p className="mt-4 text-muted-foreground">Loading locations...</p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                <label className="text-sm font-semibold text-foreground">
                  Choose Your Location
                </label>
                
                {/* Bento Grid of Cities */}
                <div className="grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2">
                  {cities.map((city) => (
                    <button
                      key={city.id}
                      onClick={() => setSelectedCity(city.id)}
                      className={cn(
                        "relative p-4 rounded-xl border-2 transition-all duration-300 text-left group hover:scale-[1.02]",
                        selectedCity === city.id
                          ? "border-primary bg-primary/10 shadow-[0_0_20px_rgba(220,38,38,0.3)]"
                          : "border-border/30 hover:border-primary/50 hover:bg-accent/50"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-10 h-10 rounded-lg flex items-center justify-center transition-all",
                          selectedCity === city.id
                            ? "bg-primary text-primary-foreground"
                            : "bg-primary/10 text-primary group-hover:bg-primary/20"
                        )}>
                          <MapPin className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">{city.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {city.slug}
                          </p>
                        </div>
                      </div>
                      
                      {selectedCity === city.id && (
                        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                          <svg className="w-3 h-3 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-2">
                <Button 
                  onClick={handleContinue}
                  className="w-full h-12 text-base bg-primary hover:bg-primary/90"
                  disabled={!selectedCity}
                >
                  Continue with Selected Location
                </Button>
                
                <Button 
                  onClick={handleViewAll}
                  variant="outline"
                  className="w-full h-12 text-base"
                >
                  View All Locations
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
