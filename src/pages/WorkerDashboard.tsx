import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus, Trash2, Edit, X, Upload, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { CSVUploadDialog } from "@/components/CSVUploadDialog";
import { MultiPhotoUpload } from "@/components/MultiPhotoUpload";
import { PricingManager } from "@/components/PricingManager";
import { carsApi, citiesApi, getImageUrl, type Car as ApiCar, type City } from "@/lib/api";
import type { CarPricing } from "@/types/pricing";

const WorkerDashboard = () => {
  const { toast } = useToast();
  const [cars, setCars] = useState<ApiCar[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [csvDialogOpen, setCsvDialogOpen] = useState(false);
  const [editingCarId, setEditingCarId] = useState<string | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [carToDelete, setCarToDelete] = useState<{ id: string; name: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Form states
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [carType, setCarType] = useState("");
  const [seats, setSeats] = useState("");
  const [transmission, setTransmission] = useState("");
  const [fuel, setFuel] = useState("");
  const [specs, setSpecs] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [cityId, setCityId] = useState("");
  const [dailyPrice, setDailyPrice] = useState("");
  const [year, setYear] = useState("");
  const [pricing, setPricing] = useState<CarPricing>([]);

  // Function to load cars from API
  const loadCars = async () => {
    try {
      const carsData = await carsApi.getAll();
      setCars(carsData);
    } catch (error) {
      console.error('Error fetching cars:', error);
      toast({
        title: "Error",
        description: "Failed to load cars. Please refresh the page.",
        variant: "destructive",
      });
    }
  };

  // Fetch cities and cars on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [citiesData, carsData] = await Promise.all([
          citiesApi.getAll(),
          carsApi.getAll(),
        ]);
        setCities(citiesData);
        setCars(carsData);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast({
          title: "Error",
          description: "Failed to load data. Please refresh the page.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate that city-specific pricing is provided
    if (!pricing || pricing.length === 0) {
      toast({
        title: "Error",
        description: "Please add city-specific pricing for at least one city.",
        variant: "destructive",
      });
      return;
    }
    
    // Validate minimum photos (4 required for new cars)
    if (!editingCarId && (images.length < 4 && selectedFiles.length < 4)) {
      toast({
        title: "Error",
        description: "Please add at least 4 car photos.",
        variant: "destructive",
      });
      return;
    }
    
    try {
      setSubmitting(true);
      
      if (editingCarId) {
        // When editing, update the existing car with its current city
        const existingCar = cars.find(c => c.id === editingCarId);
        if (!existingCar) {
          throw new Error('Car not found');
        }
        
        // Find pricing for this car's city
        const cityPricing = pricing.find(p => cities.find(c => c.id === existingCar.cityId)?.slug === p.citySlug);
        const fallbackDailyPrice = cityPricing?.local?.baseFare || 5000;
        
        const carData = {
          brand,
          model,
          year: parseInt(year) || new Date().getFullYear(),
          category: carType,
          cityId: existingCar.cityId,
          dailyPrice: fallbackDailyPrice,
          pricing: pricing, // Keep all city pricing in JSON for reference
          seats: parseInt(seats) || 5,
          transmission,
          fuelType: fuel,
          description: specs,
          features: specs.split(',').map(f => f.trim()).filter(Boolean),
          images: [],
        };
        
        const updated = await carsApi.update(editingCarId, carData, selectedFiles);
        setCars(cars.map(car => car.id === editingCarId ? updated : car));
        
        toast({
          title: "Success",
          description: "Car updated successfully!",
        });
      } else {
        // Create separate car records for each city
        const createdCars: ApiCar[] = [];
        
        for (const cityPricing of pricing) {
          const city = cities.find(c => c.slug === cityPricing.citySlug);
          
          if (!city) {
            console.warn(`City not found for slug: ${cityPricing.citySlug}`);
            continue;
          }
          
          const fallbackDailyPrice = cityPricing.local?.baseFare || 5000;
          
          const carData = {
            brand,
            model,
            year: parseInt(year) || new Date().getFullYear(),
            category: carType,
            cityId: city.id,
            dailyPrice: fallbackDailyPrice,
            pricing: [cityPricing], // Each car record has its own city pricing
            seats: parseInt(seats) || 5,
            transmission,
            fuelType: fuel,
            description: specs,
            features: specs.split(',').map(f => f.trim()).filter(Boolean),
            images: [],
          };
          
          const newCar = await carsApi.create(carData, selectedFiles);
          createdCars.push(newCar);
        }
        
        setCars([...createdCars, ...cars]);
        
        toast({
          title: "Success",
          description: `Car added successfully to ${createdCars.length} ${createdCars.length === 1 ? 'city' : 'cities'}!`,
        });
      }
      
      // Reset form
      handleCancelEdit();
    } catch (error: any) {
      console.error('Error saving car:', error);
      console.error('Error details:', error.response?.data);
      
      const errorMsg = error.response?.data?.message;
      const displayMsg = Array.isArray(errorMsg) 
        ? errorMsg.join(', ') 
        : errorMsg || "Failed to save car. Please try again.";
      
      toast({
        title: "Error",
        description: displayMsg,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditCar = (car: ApiCar) => {
    setEditingCarId(car.id);
    setBrand(car.brand);
    setModel(car.model);
    setCarType(car.category);
    setSeats(car.seats.toString());
    setTransmission(car.transmission);
    setFuel(car.fuelType);
    setSpecs(car.description || car.features.join(', '));
    // Convert image paths to full URLs for display in MultiPhotoUpload
    setImages(car.images.map(img => getImageUrl(img)));
    setCityId(car.cityId);
    setDailyPrice(car.dailyPrice.toString());
    setYear(car.year.toString());
    setPricing(car.pricing || []);
    setSelectedFiles([]);
    
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingCarId(null);
    setBrand("");
    setModel("");
    setCarType("");
    setSeats("");
    setTransmission("");
    setFuel("");
    setSpecs("");
    setImages([]);
    setCityId("");
    setDailyPrice("");
    setYear("");
    setPricing([]);
    setSelectedFiles([]);
  };

  const handleDeleteClick = (car: ApiCar) => {
    setCarToDelete({ id: car.id, name: `${car.brand} ${car.model}` });
    setDeleteDialogOpen(true);
  };

  const handleDeleteCar = async () => {
    if (!carToDelete) return;
    
    try {
      await carsApi.delete(carToDelete.id);
      setCars(cars.filter(car => car.id !== carToDelete.id));
      toast({
        title: "Deleted",
        description: "Car removed from the fleet.",
      });
      setDeleteDialogOpen(false);
      setCarToDelete(null);
    } catch (error) {
      console.error('Error deleting car:', error);
      toast({
        title: "Error",
        description: "Failed to delete car. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleCancelDelete = () => {
    setDeleteDialogOpen(false);
    setCarToDelete(null);
  };

  // Filter cars based on search query
  const filteredCars = cars.filter((car) => {
    if (!searchQuery) return true;
    
    const query = searchQuery.toLowerCase();
    const cityName = cities.find(c => c.id === car.cityId)?.name.toLowerCase() || '';
    
    return (
      car.brand.toLowerCase().includes(query) ||
      car.model.toLowerCase().includes(query) ||
      car.category.toLowerCase().includes(query) ||
      car.transmission.toLowerCase().includes(query) ||
      car.fuelType.toLowerCase().includes(query) ||
      cityName.includes(query) ||
      `${car.brand} ${car.model}`.toLowerCase().includes(query)
    );
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Manage Cars</h1>
            <p className="text-muted-foreground mt-2">
              Add, edit, and manage your vehicle fleet
            </p>
          </div>
          <Button
            onClick={() => setCsvDialogOpen(true)}
            className="gap-2"
            variant="outline"
          >
            <Upload className="w-4 h-4" />
            Upload CSV
          </Button>
        </div>

        <CSVUploadDialog
          open={csvDialogOpen}
          onOpenChange={setCsvDialogOpen}
          onUploadComplete={async () => {
            // Reload cars from backend after CSV upload
            await loadCars();
            toast({
              title: "Upload Complete",
              description: "Cars have been successfully uploaded from CSV.",
            });
          }}
        />

        {/* Add New Car Form */}
        <Card className="glass-card border-border/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{editingCarId ? 'Edit Car' : 'Add New Car'}</CardTitle>
                <CardDescription>
                  {editingCarId 
                    ? 'Update the details of the vehicle'
                    : 'Enter the details of the new vehicle to add to your fleet'}
                </CardDescription>
              </div>
              {editingCarId && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleCancelEdit}
                  className="gap-2"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="brand">Brand</Label>
                  <Input
                    id="brand"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="e.g., Mercedes-Benz"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="model">Model</Label>
                  <Input
                    id="model"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="e.g., S-Class"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="carType">Car Type</Label>
                  <Select value={carType} onValueChange={setCarType} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Luxury Sedan">Luxury Sedan</SelectItem>
                      <SelectItem value="SUV">SUV</SelectItem>
                      <SelectItem value="Sports Car">Sports Car</SelectItem>
                      <SelectItem value="Convertible">Convertible</SelectItem>
                      <SelectItem value="Executive">Executive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="seats">Seats</Label>
                  <Input
                    id="seats"
                    type="number"
                    value={seats}
                    onChange={(e) => setSeats(e.target.value)}
                    placeholder="e.g., 5"
                    min="2"
                    max="8"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="transmission">Transmission</Label>
                  <Select value={transmission} onValueChange={setTransmission} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select transmission" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Automatic">Automatic</SelectItem>
                      <SelectItem value="Manual">Manual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fuel">Fuel Type</Label>
                  <Select value={fuel} onValueChange={setFuel} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select fuel type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Petrol">Petrol</SelectItem>
                      <SelectItem value="Diesel">Diesel</SelectItem>
                      <SelectItem value="Electric">Electric</SelectItem>
                      <SelectItem value="Hybrid">Hybrid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="year">Year</Label>
                  <Input
                    id="year"
                    type="number"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder={`e.g., ${new Date().getFullYear()}`}
                    min="2000"
                    max="2030"
                    required
                  />
                </div>

              </div>

              <div className="space-y-2">
                <Label htmlFor="specs">Specifications / Features</Label>
                <Textarea
                  id="specs"
                  value={specs}
                  onChange={(e) => setSpecs(e.target.value)}
                  placeholder="e.g., Premium leather, Advanced safety features, Ambient lighting (comma separated)"
                  rows={3}
                />
              </div>

              {/* Multi Photo Upload */}
              <MultiPhotoUpload
                photos={images}
                onChange={setImages}
                onFilesChange={(newFiles) => setSelectedFiles(prev => [...prev, ...newFiles])}
                maxPhotos={10}
                minPhotos={4}
              />

              {/* City-Specific Pricing */}
              <PricingManager
                pricing={pricing}
                availableCities={cities}
                onChange={setPricing}
              />

              <div className="flex gap-2">
                {editingCarId && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCancelEdit}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                )}
                <Button type="submit" className="flex-1">
                  {editingCarId ? 'Update Car' : 'Add Car to Fleet'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Car List */}
        <Card className="glass-card border-border/50">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle>Current Fleet</CardTitle>
                <CardDescription>
                  Manage and view all vehicles in your fleet
                </CardDescription>
              </div>
              <div className="w-full sm:w-80">
                <Input
                  placeholder="Search by brand, model, city, type..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {searchQuery && (
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Found {filteredCars.length} {filteredCars.length === 1 ? 'vehicle' : 'vehicles'}
                </p>
                {searchQuery && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSearchQuery("")}
                    className="gap-2"
                  >
                    <X className="w-4 h-4" />
                    Clear search
                  </Button>
                )}
              </div>
            )}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Image</TableHead>
                  <TableHead>Car Details</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Seats</TableHead>
                  <TableHead>City & Price</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                      <p className="text-muted-foreground mt-2">Loading cars...</p>
                    </TableCell>
                  </TableRow>
                ) : filteredCars.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      {searchQuery ? (
                        <div className="flex flex-col items-center gap-2">
                          <p className="text-muted-foreground">No vehicles found matching "{searchQuery}"</p>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSearchQuery("")}
                            className="gap-2"
                          >
                            <X className="w-4 h-4" />
                            Clear search
                          </Button>
                        </div>
                      ) : (
                        <p className="text-muted-foreground">No cars in fleet. Add your first car above!</p>
                      )}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCars.map((car) => (
                    <TableRow key={car.id}>
                      <TableCell>
                        <div className="w-16 h-16 rounded-md overflow-hidden bg-muted">
                          {car.images && car.images.length > 0 ? (
                            <img
                              src={getImageUrl(car.images[0])}
                              alt={`${car.brand} ${car.model}`}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23ddd" width="100" height="100"/%3E%3C/svg%3E';
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                              No image
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {car.brand} {car.model} {car.year}
                        {car.images && car.images.length > 1 && (
                          <Badge variant="secondary" className="ml-2 text-xs">
                            +{car.images.length - 1}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{car.transmission}</Badge>
                      </TableCell>
                      <TableCell>{car.seats}</TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <Badge variant="secondary">
                            {cities.find(c => c.id === car.cityId)?.name || 'Unknown'}
                          </Badge>
                          <span className="text-sm text-muted-foreground">₹{car.dailyPrice}/day</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleEditCar(car)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => handleDeleteClick(car)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete <strong>{carToDelete?.name}</strong> from your fleet. 
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={handleCancelDelete}>Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleDeleteCar}
                className="bg-red-600 hover:bg-red-700"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </DashboardLayout>
  );
};

export default WorkerDashboard;
