import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { BookingDialog } from "@/components/BookingDialog";
import { carsApi, type Car } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { getPricingForCity, formatPrice } from "@/lib/pricing-utils";
import { IndianRupee } from "lucide-react";
import {
  Fuel,
  Settings,
  Users,
  Shield,
  Star,
  CheckCircle2,
  Calendar,
  MapPin,
  Info,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';

const VehicleDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [car, setCar] = useState<Car | null>(null);
  const [loading, setLoading] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  // Main carousel with autoplay
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true },
    [Autoplay({ delay: 4000, stopOnInteraction: false })]
  );

  // Lightbox carousel
  const [emblaLightboxRef, emblaLightboxApi] = useEmblaCarousel({ loop: true });

  useEffect(() => {
    if (id) {
      loadCar(id);
    }
  }, [id]);

  const loadCar = async (carId: string) => {
    try {
      setLoading(true);
      const data = await carsApi.getById(carId);
      setCar(data);
    } catch (error) {
      console.error('Error loading car:', error);
      toast({
        title: "Error",
        description: "Failed to load vehicle details.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getCarImage = (car: Car, index: number = 0) => {
    if (car.images && car.images.length > index) {
      return `http://localhost:3000/${car.images[index]}`;
    }
    return 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800';
  };

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const scrollLightboxPrev = useCallback(() => {
    if (emblaLightboxApi) {
      emblaLightboxApi.scrollPrev();
      setLightboxIndex(emblaLightboxApi.selectedScrollSnap());
    }
  }, [emblaLightboxApi]);

  const scrollLightboxNext = useCallback(() => {
    if (emblaLightboxApi) {
      emblaLightboxApi.scrollNext();
      setLightboxIndex(emblaLightboxApi.selectedScrollSnap());
    }
  }, [emblaLightboxApi]);

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
    setTimeout(() => {
      if (emblaLightboxApi) {
        emblaLightboxApi.scrollTo(index);
      }
    }, 0);
  };

  useEffect(() => {
    if (emblaLightboxApi) {
      emblaLightboxApi.on('select', () => {
        setLightboxIndex(emblaLightboxApi.selectedScrollSnap());
      });
    }
  }, [emblaLightboxApi]);

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="container mx-auto px-4 py-20 text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading vehicle details...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!car) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold mb-4">Vehicle not found</h1>
          <Button onClick={() => navigate('/vehicles')}>Back to Vehicles</Button>
        </div>
        <Footer />
      </div>
    );
  }

  // Default features if none provided
  const features = car.features && car.features.length > 0 ? car.features : [
    "Premium leather seats",
    "Climate control",
    "Bluetooth connectivity",
    "Parking sensors",
    "Advanced safety features",
    "Premium sound system"
  ];

  return (
    <div className="min-h-screen">
      <Header />

      <div className="pt-20 pb-12">
        {/* Hero Carousel */}
        <div className="relative h-[400px] md:h-[500px] overflow-hidden group">
          <div className="embla" ref={emblaRef}>
            <div className="embla__container flex">
              {car.images && car.images.length > 0 ? (
                car.images.map((image, index) => (
                  <div
                    key={index}
                    className="embla__slide flex-[0_0_100%] min-w-0 cursor-pointer"
                    onClick={() => openLightbox(index)}
                  >
                    <img
                      src={`http://localhost:3000/${image}`}
                      alt={`${car.brand} ${car.model} - Image ${index + 1}`}
                      className="w-full h-[400px] md:h-[500px] object-cover transition-transform duration-300 hover:scale-105"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800';
                      }}
                    />
                  </div>
                ))
              ) : (
                <div className="embla__slide flex-[0_0_100%] min-w-0 cursor-pointer" onClick={() => openLightbox(0)}>
                  <img
                    src={getCarImage(car)}
                    alt={`${car.brand} ${car.model}`}
                    className="w-full h-[400px] md:h-[500px] object-cover"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Navigation Arrows */}
          {car.images && car.images.length > 1 && (
            <>
              <button
                onClick={scrollPrev}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={scrollNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
                aria-label="Next image"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          {/* Image Counter */}
          {car.images && car.images.length > 1 && (
            <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm z-10">
              {car.images.length} photos
            </div>
          )}

          {/* Gradient Overlay and Info */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent pointer-events-none" />
          <div className="absolute bottom-0 left-0 right-0 p-8 pointer-events-none">
            <div className="container mx-auto">
              <Badge className="mb-2 pointer-events-auto">{car.category}</Badge>
              <h1 className="text-5xl font-bold text-white mb-2">{car.brand} {car.model}</h1>
              <div className="flex items-center gap-4 text-white/80">
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  4.8 (124 reviews)
                </span>
                <span>•</span>
                <span>{car.year} Model</span>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 mt-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <Settings className="w-6 h-6 text-primary mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Transmission</p>
                    <p className="font-semibold">{car.transmission}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <Fuel className="w-6 h-6 text-primary mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Fuel Type</p>
                    <p className="font-semibold">{car.fuelType}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <Users className="w-6 h-6 text-primary mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Seating</p>
                    <p className="font-semibold">{car.seats} Seats</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <Calendar className="w-6 h-6 text-primary mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Year</p>
                    <p className="font-semibold">{car.year}</p>
                  </CardContent>
                </Card>
              </div>

              {/* Package Selector */}
              <Tabs defaultValue="local" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="local">Local Package</TabsTrigger>
                  <TabsTrigger value="outstation">Outstation Package</TabsTrigger>
                  <TabsTrigger value="airport">Airport Transfer</TabsTrigger>
                </TabsList>

                {/* Local Package Tab */}
                <TabsContent value="local" className="space-y-4">
                  {car.pricing && car.pricing.length > 0 ? (
                    (() => {
                      const cityPricing = car.city ? getPricingForCity(car.pricing, car.city.slug) : null;
                      if (!cityPricing) {
                        return (
                          <Card>
                            <CardContent className="p-6 text-center">
                              <p className="text-muted-foreground">Pricing not available for this location.</p>
                            </CardContent>
                          </Card>
                        );
                      }

                      return (
                        <Card>
                          <CardContent className="p-6">
                            <div className="flex items-start justify-between mb-4">
                              <div>
                                <h3 className="text-2xl font-bold flex items-center gap-2">
                                  <IndianRupee className="w-6 h-6 text-primary" />
                                  Local Package
                                </h3>
                                <p className="text-sm text-muted-foreground mt-1">
                                  Perfect for city rides and local travel
                                </p>
                              </div>
                              <div className="text-right">
                                <div className="text-3xl font-bold text-primary">
                                  {formatPrice(cityPricing.local.baseFare)}
                                </div>
                                <p className="text-sm text-muted-foreground">
                                  {cityPricing.local.baseDuration} hrs / {cityPricing.local.baseDistance} km
                                </p>
                              </div>
                            </div>
                            <div className="grid md:grid-cols-2 gap-4 mt-4 pt-4 border-t">
                              <div>
                                <p className="text-sm font-semibold mb-2">Additional Charges:</p>
                                <ul className="space-y-1 text-sm text-muted-foreground">
                                  <li>• Extra KM: {formatPrice(cityPricing.local.extraKmRate)}/km</li>
                                  <li>• Extra Hour: {formatPrice(cityPricing.local.extraHourRate)}/hr</li>
                                  <li>• Driver Batta (Late Night): {formatPrice(cityPricing.local.driverBatta)}</li>
                                </ul>
                              </div>
                              <div className="bg-accent/30 p-3 rounded-lg">
                                <p className="text-xs font-semibold mb-1">Example: 10 hrs, 100 km</p>
                                <p className="text-sm">
                                  Base: {formatPrice(cityPricing.local.baseFare)}<br />
                                  Extra 2 hrs: {formatPrice(cityPricing.local.extraHourRate * 2)}<br />
                                  Extra 20 km: {formatPrice(cityPricing.local.extraKmRate * 20)}<br />
                                  <span className="font-bold">
                                    Total: {formatPrice(
                                      cityPricing.local.baseFare +
                                      cityPricing.local.extraHourRate * 2 +
                                      cityPricing.local.extraKmRate * 20
                                    )}*
                                  </span>
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">*Plus 5% GST</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })()
                  ) : (
                    <Card>
                      <CardContent className="p-6 text-center">
                        <p className="text-muted-foreground mb-2">Pricing information not available.</p>
                        <p className="text-sm text-muted-foreground">Please contact us for rates.</p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                {/* Outstation Package Tab */}
                <TabsContent value="outstation" className="space-y-4">
                  {car.pricing && car.pricing.length > 0 ? (
                    (() => {
                      const cityPricing = car.city ? getPricingForCity(car.pricing, car.city.slug) : null;
                      if (!cityPricing) {
                        return (
                          <Card>
                            <CardContent className="p-6 text-center">
                              <p className="text-muted-foreground">Pricing not available for this location.</p>
                            </CardContent>
                          </Card>
                        );
                      }

                      return (
                        <Card>
                          <CardContent className="p-6">
                            <div className="flex items-start justify-between mb-4">
                              <div>
                                <h3 className="text-2xl font-bold flex items-center gap-2">
                                  <MapPin className="w-6 h-6 text-primary" />
                                  Outstation Package
                                </h3>
                                <p className="text-sm text-muted-foreground mt-1">
                                  For inter-city and long-distance trips
                                </p>
                              </div>
                              <div className="text-right">
                                <div className="text-3xl font-bold text-primary">
                                  {formatPrice(cityPricing.outstation.perKmRate)}/km
                                </div>
                                <p className="text-sm text-muted-foreground">
                                  Min {cityPricing.outstation.minimumKmPerDay} km/day
                                </p>
                              </div>
                            </div>
                            <div className="grid md:grid-cols-2 gap-4 mt-4 pt-4 border-t">
                              <div>
                                <p className="text-sm font-semibold mb-2">Includes:</p>
                                <ul className="space-y-1 text-sm text-muted-foreground">
                                  <li>• Minimum billing: {cityPricing.outstation.minimumKmPerDay} km per day</li>
                                  <li>• Driver Allowance: {formatPrice(cityPricing.outstation.driverBattaPerDay)}/day</li>
                                  <li>• Unlimited kilometers option available</li>
                                </ul>
                              </div>
                              <div className="bg-accent/30 p-3 rounded-lg">
                                <p className="text-xs font-semibold mb-1">Example: 2 days, 500 km</p>
                                <p className="text-sm">
                                  Distance: {formatPrice(cityPricing.outstation.perKmRate * 500)}<br />
                                  Driver Batta (2 days): {formatPrice(cityPricing.outstation.driverBattaPerDay * 2)}<br />
                                  <span className="font-bold">
                                    Total: {formatPrice(
                                      cityPricing.outstation.perKmRate * 500 +
                                      cityPricing.outstation.driverBattaPerDay * 2
                                    )}*
                                  </span>
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">*Plus 5% GST</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })()
                  ) : (
                    <Card>
                      <CardContent className="p-6 text-center">
                        <p className="text-muted-foreground mb-2">Pricing information not available.</p>
                        <p className="text-sm text-muted-foreground">Please contact us for rates.</p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                {/* Airport Transfer Tab */}
                <TabsContent value="airport" className="space-y-4">
                  {car.pricing && car.pricing.length > 0 ? (
                    (() => {
                      const cityPricing = car.city ? getPricingForCity(car.pricing, car.city.slug) : null;
                      if (!cityPricing) {
                        return (
                          <Card>
                            <CardContent className="p-6 text-center">
                              <p className="text-muted-foreground">Pricing not available for this location.</p>
                            </CardContent>
                          </Card>
                        );
                      }

                      return (
                        <Card>
                          <CardContent className="p-6">
                            <div className="flex items-start justify-between mb-4">
                              <div>
                                <h3 className="text-2xl font-bold flex items-center gap-2">
                                  <Calendar className="w-6 h-6 text-primary" />
                                  Airport Transfer
                                </h3>
                                <p className="text-sm text-muted-foreground mt-1">
                                  Fixed rate for airport pickups & drops
                                </p>
                              </div>
                              <div className="text-right">
                                <div className="text-3xl font-bold text-primary">
                                  {formatPrice(cityPricing.airport.fixedPrice)}
                                </div>
                                <p className="text-sm text-muted-foreground">One-way</p>
                              </div>
                            </div>
                            <div className="mt-4 pt-4 border-t">
                              <p className="text-sm font-semibold mb-2">Includes:</p>
                              <ul className="space-y-1 text-sm text-muted-foreground">
                                <li>• Professional chauffeur</li>
                                <li>• Meet & greet service</li>
                                <li>• Luggage assistance</li>
                                <li>• Wait time: Up to 30 minutes free</li>
                                <li>• All-inclusive fixed rate (tolls, parking, etc.)</li>
                              </ul>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })()
                  ) : (
                    <Card>
                      <CardContent className="p-6 text-center">
                        <p className="text-muted-foreground mb-2">Pricing information not available.</p>
                        <p className="text-sm text-muted-foreground">Please contact us for rates.</p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>
              </Tabs>
            </div>

            {/* Booking Sidebar */}
            <div>
              <Card className="sticky top-24">
                <CardContent className="p-6">
                  <div className="mb-6">
                    {(() => {
                      const cityPricing = car.city && car.pricing ? getPricingForCity(car.pricing, car.city.slug) : null;
                      const displayPrice = cityPricing?.local?.baseFare || car.dailyPrice;
                      return (
                        <>
                          <div className="flex items-baseline gap-2 mb-2">
                            <span className="text-4xl font-bold text-primary">{formatPrice(displayPrice)}</span>
                            <span className="text-muted-foreground">
                              {cityPricing ? `/${cityPricing.local.baseDuration}hrs` : '/day'}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {cityPricing 
                              ? `Includes ${cityPricing.local.baseDistance} km • Professional driver`
                              : 'Professional driver included'
                            }
                          </p>
                        </>
                      );
                    })()}
                  </div>

                  <Button
                    size="lg"
                    className="w-full mb-4"
                    onClick={() => setBookingDialogOpen(true)}
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    Book Now
                  </Button>

                  <div className="space-y-3 pt-4 border-t">
                    <div className="flex items-center gap-3 text-sm">
                      <MapPin className="w-4 h-4 text-primary" />
                      <span>Available in 10+ cities</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <Shield className="w-4 h-4 text-primary" />
                      <span>Fully insured</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-primary" />
                      <span>Free cancellation (24h)</span>
                    </div>
                  </div>

                  <div className="mt-6 p-4 bg-primary/5 rounded-lg">
                    <p className="text-sm font-semibold mb-2">Special Offer</p>
                    <p className="text-xs text-muted-foreground">
                      Book for 7+ days and get 15% off on your booking
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <Footer />

      <BookingDialog
        open={bookingDialogOpen}
        onOpenChange={setBookingDialogOpen}
        car={car}
      />

      {/* Lightbox Dialog */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-[95vw] max-h-[95vh] w-auto h-auto p-0 bg-black/95 border-0">
          <div className="relative">
            {/* Close Button */}
            <button
              onClick={() => setLightboxOpen(false)}
              className="absolute top-4 right-4 z-50 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full backdrop-blur-sm transition-colors"
              aria-label="Close lightbox"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Lightbox Carousel */}
            <div className="embla" ref={emblaLightboxRef}>
              <div className="embla__container flex">
                {car.images && car.images.length > 0 ? (
                  car.images.map((image, index) => (
                    <div
                      key={index}
                      className="embla__slide flex-[0_0_100%] min-w-0 flex items-center justify-center"
                      style={{ height: '90vh' }}
                    >
                      <img
                        src={`http://localhost:3000/${image}`}
                        alt={`${car.brand} ${car.model} - Image ${index + 1}`}
                        className="max-w-full max-h-full object-contain"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=1200';
                        }}
                      />
                    </div>
                  ))
                ) : (
                  <div className="embla__slide flex-[0_0_100%] min-w-0 flex items-center justify-center" style={{ height: '90vh' }}>
                    <img
                      src={getCarImage(car)}
                      alt={`${car.brand} ${car.model}`}
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Navigation Arrows */}
            {car.images && car.images.length > 1 && (
              <>
                <button
                  onClick={scrollLightboxPrev}
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-4 rounded-full backdrop-blur-sm transition-colors z-40"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-8 h-8" />
                </button>
                <button
                  onClick={scrollLightboxNext}
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-4 rounded-full backdrop-blur-sm transition-colors z-40"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-8 h-8" />
                </button>
              </>
            )}

            {/* Image Counter */}
            {car.images && car.images.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/70 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm z-40">
                {lightboxIndex + 1} / {car.images.length}
              </div>
            )}

            {/* Image Info */}
            <div className="absolute bottom-4 left-4 bg-black/70 backdrop-blur-sm text-white px-4 py-2 rounded-lg z-40">
              <p className="font-semibold">{car.brand} {car.model}</p>
              <p className="text-sm text-white/70">{car.year} • {car.category}</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VehicleDetails;
