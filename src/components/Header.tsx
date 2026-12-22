import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { homeFor, useAuth } from "@/contexts/AuthContext";
import { useLocation } from "@/contexts/LocationContext";
import { ChevronDown, MapPin, Menu } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { citiesApi, type City } from "@/lib/api";

/** What the city menu says while it has no cities */
const noCities = {
  loading: "Loading cities...",
  failed: "We can't load the cities. Try again",
  loaded: "No cities yet",
};

const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const { user, logout } = useAuth();
  const [cities, setCities] = useState<City[]>([]);
  const [citiesStatus, setCitiesStatus] = useState<keyof typeof noCities>("loading");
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
    loadCities();
  }, []);

  const loadCities = async () => {
    setCitiesStatus("loading");
    try {
      const data = await citiesApi.getAll();
      setCities(data.filter((city: City) => city.active));
      setCitiesStatus("loaded");
    } catch (error) {
      console.error('Error loading cities:', error);
      setCitiesStatus("failed");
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
    logout();
    navigate("/login");
  };

  const links = [
    { to: "/", label: "Home" },
    { to: "/vehicles", label: "Vehicles" },
    { to: "/contact", label: "Contact us" },
    ...(user?.role === "CUSTOMER" ? [{ to: "/dashboard", label: "My Bookings" }] : []),
  ];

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
            {links.map(({ to, label }) => (
              <Link key={to} to={to} className="text-foreground/80 hover:text-primary transition-colors font-medium">
                {label}
              </Link>
            ))}
          </nav>

          {/* City Selector Dropdown & Auth Buttons */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* City Selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="outline" 
                  className="glass border-border/30 hover:border-primary/50 transition-all gap-2 px-3 md:px-4 md:min-w-[160px] justify-between"
                >
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">{getSelectedCityName()}</span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="glass-card w-56 border-border/30">
                {cities.length === 0 && (
                  <DropdownMenuItem
                    disabled={citiesStatus !== "failed"}
                    onSelect={(event) => {
                      event.preventDefault(); // keep the menu open for the new list
                      loadCities();
                    }}
                  >
                    {noCities[citiesStatus]}
                  </DropdownMenuItem>
                )}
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
            {user ? (
              <>
                {user.role !== "CUSTOMER" && (
                  <Link to={homeFor(user.role)}>
                    <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:shadow-[0_0_30px_rgba(220,38,38,0.5)] transition-all">
                      Manage
                    </Button>
                  </Link>
                )}
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  className="hidden md:inline-flex border-red-500/30 text-red-500 hover:bg-red-500/10 hover:text-red-400"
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
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden" aria-label="Menu">
                  <Menu className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="glass-card w-48 border-border/30">
                {links.map(({ to, label }) => (
                  <DropdownMenuItem key={to} asChild>
                    <Link to={to}>{label}</Link>
                  </DropdownMenuItem>
                ))}
                {user && <DropdownMenuItem onClick={handleLogout}>Logout</DropdownMenuItem>}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
