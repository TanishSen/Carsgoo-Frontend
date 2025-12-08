import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, IndianRupee, MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { CarPricing, CityPricing } from "@/types/pricing";
import type { City } from "@/lib/api";
import { createDefaultPricing } from "@/lib/pricing-utils";

interface PricingManagerProps {
  pricing: CarPricing;
  availableCities: City[];
  onChange: (pricing: CarPricing) => void;
}

export const PricingManager = ({ pricing, availableCities, onChange }: PricingManagerProps) => {
  const { toast } = useToast();
  const [selectedCityIndex, setSelectedCityIndex] = useState(0);

  const addCityPricing = (city: City) => {
    // Check if city already has pricing
    if (pricing.some(p => p.citySlug === city.slug)) {
      toast({
        title: "City Already Added",
        description: `Pricing for ${city.name} already exists.`,
        variant: "destructive"
      });
      return;
    }

    const newPricing = createDefaultPricing(city.slug, city.name);
    onChange([...pricing, newPricing]);
    setSelectedCityIndex(pricing.length);
  };

  const removeCityPricing = (index: number) => {
    const newPricing = pricing.filter((_, i) => i !== index);
    onChange(newPricing);
    setSelectedCityIndex(Math.max(0, index - 1));
  };

  const updateCityPricing = (index: number, updated: CityPricing) => {
    const newPricing = [...pricing];
    newPricing[index] = updated;
    onChange(newPricing);
  };

  const currentPricing = pricing[selectedCityIndex];

  if (!currentPricing && pricing.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IndianRupee className="w-5 h-5" />
            City-Specific Pricing
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-muted-foreground mb-4">No pricing configured yet.</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {availableCities.map(city => (
                <Button
                  key={city.id}
                  variant="outline"
                  size="sm"
                  onClick={() => addCityPricing(city)}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add {city.name}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="bg-gradient-to-r from-primary/5 to-primary/10">
        <CardTitle className="flex items-center gap-2">
          <IndianRupee className="w-5 h-5" />
          City-Specific Pricing
        </CardTitle>
        <p className="text-sm text-muted-foreground mt-1">
          Configure pricing for different cities and package types
        </p>
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        {/* City Selection Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-base font-semibold flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Select City
            </Label>
            {availableCities.filter(city => !pricing.some(p => p.citySlug === city.slug)).length > 0 && (
              <Select onValueChange={(cityId) => {
                const city = availableCities.find(c => c.id === cityId);
                if (city) addCityPricing(city);
              }}>
                <SelectTrigger className="w-[180px]">
                  <Plus className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Add City" />
                </SelectTrigger>
                <SelectContent>
                  {availableCities
                    .filter(city => !pricing.some(p => p.citySlug === city.slug))
                    .map(city => (
                      <SelectItem key={city.id} value={city.id}>
                        {city.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* City Pills/Chips */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {pricing.map((p, index) => (
              <div
                key={p.citySlug}
                onClick={() => setSelectedCityIndex(index)}
                className={`relative group cursor-pointer rounded-lg border-2 p-3 transition-all hover:shadow-md ${
                  selectedCityIndex === index
                    ? "border-primary bg-primary/5 shadow-sm"
                    : "border-border hover:border-border/80 bg-background"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`font-medium ${selectedCityIndex === index ? "text-primary" : "text-foreground"}`}>
                    {p.cityName}
                  </span>
                  {selectedCityIndex === index && (
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  )}
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeCityPricing(index);
                  }}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:bg-red-600"
                  title="Remove city"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="border-t" />

        {/* Package Pricing Tabs */}
        {currentPricing && (
          <Tabs defaultValue="local" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="local">Local Package</TabsTrigger>
              <TabsTrigger value="outstation">Outstation</TabsTrigger>
              <TabsTrigger value="airport">Airport</TabsTrigger>
            </TabsList>

            {/* Local Package */}
            <TabsContent value="local" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Base Fare (₹) *</Label>
                  <Input
                    type="number"
                    value={currentPricing.local.baseFare}
                    onChange={(e) => updateCityPricing(selectedCityIndex, {
                      ...currentPricing,
                      local: { ...currentPricing.local, baseFare: Number(e.target.value) }
                    })}
                    placeholder="8000"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Fixed price for base package</p>
                </div>
                <div>
                  <Label>Base Duration (hours) *</Label>
                  <Input
                    type="number"
                    value={currentPricing.local.baseDuration}
                    onChange={(e) => updateCityPricing(selectedCityIndex, {
                      ...currentPricing,
                      local: { ...currentPricing.local, baseDuration: Number(e.target.value) }
                    })}
                    placeholder="8"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Hours included in base fare</p>
                </div>
                <div>
                  <Label>Base Distance (km) *</Label>
                  <Input
                    type="number"
                    value={currentPricing.local.baseDistance}
                    onChange={(e) => updateCityPricing(selectedCityIndex, {
                      ...currentPricing,
                      local: { ...currentPricing.local, baseDistance: Number(e.target.value) }
                    })}
                    placeholder="80"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Kilometers included in base fare</p>
                </div>
                <div>
                  <Label>Extra KM Rate (₹/km) *</Label>
                  <Input
                    type="number"
                    value={currentPricing.local.extraKmRate}
                    onChange={(e) => updateCityPricing(selectedCityIndex, {
                      ...currentPricing,
                      local: { ...currentPricing.local, extraKmRate: Number(e.target.value) }
                    })}
                    placeholder="80"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Charge per km beyond base</p>
                </div>
                <div>
                  <Label>Extra Hour Rate (₹/hr) *</Label>
                  <Input
                    type="number"
                    value={currentPricing.local.extraHourRate}
                    onChange={(e) => updateCityPricing(selectedCityIndex, {
                      ...currentPricing,
                      local: { ...currentPricing.local, extraHourRate: Number(e.target.value) }
                    })}
                    placeholder="800"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Charge per hour beyond base</p>
                </div>
                <div>
                  <Label>Driver Batta (₹) *</Label>
                  <Input
                    type="number"
                    value={currentPricing.local.driverBatta}
                    onChange={(e) => updateCityPricing(selectedCityIndex, {
                      ...currentPricing,
                      local: { ...currentPricing.local, driverBatta: Number(e.target.value) }
                    })}
                    placeholder="400"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Late night allowance (10 PM - 6 AM)</p>
                </div>
              </div>
            </TabsContent>

            {/* Outstation Package */}
            <TabsContent value="outstation" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Per KM Rate (₹/km) *</Label>
                  <Input
                    type="number"
                    value={currentPricing.outstation.perKmRate}
                    onChange={(e) => updateCityPricing(selectedCityIndex, {
                      ...currentPricing,
                      outstation: { ...currentPricing.outstation, perKmRate: Number(e.target.value) }
                    })}
                    placeholder="80"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Primary charge per kilometer</p>
                </div>
                <div>
                  <Label>Minimum KM/Day *</Label>
                  <Input
                    type="number"
                    value={currentPricing.outstation.minimumKmPerDay}
                    onChange={(e) => updateCityPricing(selectedCityIndex, {
                      ...currentPricing,
                      outstation: { ...currentPricing.outstation, minimumKmPerDay: Number(e.target.value) }
                    })}
                    placeholder="300"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Minimum billing per day</p>
                </div>
                <div>
                  <Label>Driver Batta/Day (₹) *</Label>
                  <Input
                    type="number"
                    value={currentPricing.outstation.driverBattaPerDay}
                    onChange={(e) => updateCityPricing(selectedCityIndex, {
                      ...currentPricing,
                      outstation: { ...currentPricing.outstation, driverBattaPerDay: Number(e.target.value) }
                    })}
                    placeholder="400"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Daily allowance for driver food & lodging</p>
                </div>
              </div>
            </TabsContent>

            {/* Airport Package */}
            <TabsContent value="airport" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Fixed Price (₹) *</Label>
                  <Input
                    type="number"
                    value={currentPricing.airport.fixedPrice}
                    onChange={(e) => updateCityPricing(selectedCityIndex, {
                      ...currentPricing,
                      airport: { ...currentPricing.airport, fixedPrice: Number(e.target.value) }
                    })}
                    placeholder="4500"
                  />
                  <p className="text-xs text-muted-foreground mt-1">All-inclusive one-way airport transfer</p>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
};
