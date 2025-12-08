import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { LocationSelectionDialog } from "@/components/LocationSelectionDialog";
import { LocationSelectorModal } from "@/components/LocationSelectorModal";
import { useLocation } from "@/contexts/LocationContext";
import { MapPin, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { citiesApi, type City } from "@/lib/api";

const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [locationDialogOpen, setLocationDialogOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [cities, setCities] = useState<City[]>([]);
  const { selectedCity, setSelectedCity } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    // Check if user is logged in
    const role = localStorage.getItem("userRole");
    setUserRole(role);
  }, []);

  useEffect(() => {
    loadCities();
  }, []);

  const loadCities = async () => {
    try {
      const data = await citiesApi.getAll();
      setCities(data.filter((city: City) => city.active));
    } catch (error) {
      console.error('Error loading cities:', error);
    }
  };

  const getSelectedCityName = () => {
    if (!selectedCity) return "Select City";
    const city = cities.find(c => c.slug === selectedCity);
    return city ? city.name : "Select City";
  };

  const handleCityChange = (citySlug: string) => {
    setSelectedCity(citySlug);
  };

  const handleLogout = () => {
    localStorage.removeItem("userRole");
    setUserRole(null);
    navigate("/login");
  };

  const getDashboardLink = () => {
    switch (userRole) {
      case "customer":
        return "/dashboard";
      case "worker":
        return "/dashboard/worker";
      case "admin":
        return "/dashboard/admin";
      default:
        return "/login";
    }
  };

  const getDashboardLabel = () => {
    switch (userRole) {
      case "customer":
        return "My Bookings";
      case "worker":
        return "Manage";
      case "admin":
        return "Manage";
      default:
        return "Login";
    }
  };

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled 
          ? "glass-dark border-b border-border/20" 
          : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <img src="/logo.png?v=1" alt="Carsgoo" className="h-8 w-auto object-contain" />
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-foreground/80 hover:text-primary transition-colors font-medium">
              Home
            </Link>
            <Link to="/vehicles" className="text-foreground/80 hover:text-primary transition-colors font-medium">
              Vehicles
            </Link>
            <Link to="/contact" className="text-foreground/80 hover:text-primary transition-colors font-medium">
              Contact us
            </Link>
            {userRole === "customer" && (
              <Link to="/dashboard" className="text-foreground/80 hover:text-primary transition-colors font-medium">
                My Bookings
              </Link>
            )}
          </nav>

          {/* City Selector Dropdown & Auth Buttons */}
          <div className="flex items-center gap-3">
            {/* City Selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="outline" 
                  className="glass border-border/30 hover:border-primary/50 transition-all gap-2 min-w-[160px] justify-between"
                >
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">{getSelectedCityName()}</span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="glass-card w-56 border-border/30">
                {cities.map((city) => (
                  <DropdownMenuItem
                    key={city.id}
                    onClick={() => handleCityChange(city.slug)}
                    className={`cursor-pointer ${
                      selectedCity === city.slug 
                        ? 'bg-primary/10 text-primary' 
                        : 'hover:bg-primary/5'
                    }`}
                  >
                    <MapPin className="w-4 h-4 mr-2" />
                    <span>{city.name}</span>
                    {city.vehicleCount > 0 && (
                      <span className="ml-auto text-xs text-muted-foreground">
                        {city.vehicleCount}
                      </span>
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            {userRole ? (
              <>
                {(userRole === "worker" || userRole === "admin") && (
                  <Link to={getDashboardLink()}>
                    <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:shadow-[0_0_30px_rgba(220,38,38,0.5)] transition-all">
                      Manage
                    </Button>
                  </Link>
                )}
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  className="border-red-500/30 text-red-500 hover:bg-red-500/10 hover:text-red-400"
                >
                  Logout
                </Button>
              </>
            ) : (
              <Link to="/login">
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:shadow-[0_0_30px_rgba(220,38,38,0.5)] transition-all">
                  Login
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Location Selection Dialog */}
      <LocationSelectionDialog 
        open={locationDialogOpen}
        onOpenChange={setLocationDialogOpen}
      />

      {/* Location Selector Modal */}
      <LocationSelectorModal
        open={locationModalOpen}
        onOpenChange={setLocationModalOpen}
      />
    </header>
  );
};

export default Header;
