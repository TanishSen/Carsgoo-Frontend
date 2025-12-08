import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { MapPin, Calendar as CalendarIcon, Clock, ArrowRight } from "lucide-react";
import heroCarImage from "@/assets/hero-car.jpg";
import { useState } from "react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

const HeroSection = () => {
  const navigate = useNavigate();
  const [pickupDate, setPickupDate] = useState<Date>();
  const [dropDate, setDropDate] = useState<Date>();
  const [pickupCity, setPickupCity] = useState<string>("");
  const [pickupTime, setPickupTime] = useState<string>("");
  const [returnTime, setReturnTime] = useState<string>("");
  const [packageType, setPackageType] = useState<string>("local");

  const handleBookCar = () => {
    navigate('/vehicles');
  };

  const handleSearchVehicles = () => {
    // Validate all fields are filled
    if (!pickupCity) {
      alert("Please select a pick-up location");
      return;
    }
    if (!pickupDate) {
      alert("Please select a pick-up date");
      return;
    }
    if (!pickupTime) {
      alert("Please select a pick-up time");
      return;
    }
    if (!dropDate) {
      alert("Please select a return date");
      return;
    }
    if (!returnTime) {
      alert("Please select a return time");
      return;
    }
    if (!packageType) {
      alert("Please select a package type");
      return;
    }

    // All fields are filled, navigate to vehicles page
    navigate('/vehicles');
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Video Background with dark gradient overlay */}
      <div className="absolute inset-0">
        <video 
          autoPlay 
          loop 
          muted 
          playsInline
          className="w-full h-full object-cover brightness-50"
        >
          <source src="/Luxury_Car_Rental_Hero_Video.mp4" type="video/mp4" />
          {/* Fallback image if video fails to load */}
          <img 
            src={heroCarImage} 
            alt="Luxury car" 
            className="w-full h-full object-cover brightness-50"
          />
        </video>
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/40" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/90" />
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 relative z-10 pt-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="text-white animate-fade-in">
            <h1 className="text-6xl lg:text-7xl font-bold mb-6 leading-tight tracking-tight">
              Drive a car you need,
              <br />
              <span className="text-primary drop-shadow-[0_0_30px_rgba(220,38,38,0.5)]">anytime you want</span>
            </h1>
            <p className="text-xl text-white/80 mb-8 max-w-lg leading-relaxed">
              Affordable, reliable, and well-maintained vehicles for every trip. 
              Book in minutes — drive with confidence.
            </p>
            <Button 
              size="lg" 
              onClick={handleBookCar}
              className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-red hover:shadow-red-glow transition-all duration-300 group px-8 py-6 text-lg"
            >
              Book a car
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>

          {/* Booking Form - Glassmorphism */}
          <div className="glass-card rounded-3xl p-8 shadow-glass animate-scale-in">
            <div className="space-y-6">
              {/* Pick-up Location */}
              <div>
                <label className="text-sm font-semibold text-foreground mb-2 block tracking-wide">
                  Pick-up location
                </label>
                <Select value={pickupCity} onValueChange={setPickupCity}>
                  <SelectTrigger className="h-14 border-border/30 bg-background/50 backdrop-blur-sm">
                    <MapPin className="w-5 h-5 text-primary mr-2" />
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                  <SelectContent className="glass-card border-border/30">
                    <SelectItem value="bengaluru">Bengaluru</SelectItem>
                    <SelectItem value="mumbai">Mumbai</SelectItem>
                    <SelectItem value="delhi">Delhi NCR</SelectItem>
                    <SelectItem value="chennai">Chennai</SelectItem>
                    <SelectItem value="hyderabad">Hyderabad</SelectItem>
                    <SelectItem value="kolkata">Kolkata</SelectItem>
                    <SelectItem value="pune">Pune</SelectItem>
                    <SelectItem value="ahmedabad">Ahmedabad</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Date and Time with Calendar Picker */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-foreground mb-2 block tracking-wide">
                    Pick-up date
                  </label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full h-14 justify-start text-left font-normal border-border/30 bg-background/50 backdrop-blur-sm hover:bg-background/70",
                          !pickupDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="w-5 h-5 text-primary mr-2" />
                        {pickupDate ? format(pickupDate, "PPP") : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 glass-card border-border/30" align="start">
                      <Calendar
                        mode="single"
                        selected={pickupDate}
                        onSelect={setPickupDate}
                        initialFocus
                        className="pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div>
                  <label className="text-sm font-semibold text-foreground mb-2 block tracking-wide">
                    Pick-up time
                  </label>
                  <Input 
                    type="time"
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="h-14 border-border/30 bg-background/50 backdrop-blur-sm"
                  />
                </div>
              </div>

              {/* Return Date and Time */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-foreground mb-2 block tracking-wide">
                    Return date
                  </label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full h-14 justify-start text-left font-normal border-border/30 bg-background/50 backdrop-blur-sm hover:bg-background/70",
                          !dropDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="w-5 h-5 text-primary mr-2" />
                        {dropDate ? format(dropDate, "PPP") : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 glass-card border-border/30" align="start">
                      <Calendar
                        mode="single"
                        selected={dropDate}
                        onSelect={setDropDate}
                        initialFocus
                        className="pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div>
                  <label className="text-sm font-semibold text-foreground mb-2 block tracking-wide">
                    Return time
                  </label>
                  <Input 
                    type="time"
                    value={returnTime}
                    onChange={(e) => setReturnTime(e.target.value)}
                    className="h-14 border-border/30 bg-background/50 backdrop-blur-sm"
                  />
                </div>
              </div>

              {/* Package Type */}
              <div>
                <label className="text-sm font-semibold text-foreground mb-2 block tracking-wide">
                  Package type
                </label>
                <Select value={packageType} onValueChange={setPackageType}>
                  <SelectTrigger className="h-14 border-border/30 bg-background/50 backdrop-blur-sm">
                    <Clock className="w-5 h-5 text-primary mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="glass-card border-border/30">
                    <SelectItem value="local">Local (8 hours / 80 KM)</SelectItem>
                    <SelectItem value="outstation">Outstation (per KM)</SelectItem>
                    <SelectItem value="airport">Airport Transfer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Search Button */}
              <Button 
                size="lg" 
                onClick={handleSearchVehicles}
                className="w-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground shadow-red hover:shadow-red-glow transition-all duration-300 text-lg font-semibold"
              >
                Search vehicles
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
