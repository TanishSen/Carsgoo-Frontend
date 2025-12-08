import { Card, CardContent } from "@/components/ui/card";

const cities = [
  { name: "Bengaluru", vehicles: 45, slug: "bengaluru", image: "/CityImgs/BengaluruCityImg.jpg" },
  { name: "Mumbai", vehicles: 52, slug: "mumbai", image: "/CityImgs/MumbaiCityImg.jpg" },
  { name: "Delhi NCR", vehicles: 48, slug: "delhi-ncr", image: "/CityImgs/DelhiCityImg.jpeg" },
  { name: "Chennai", vehicles: 38, slug: "chennai", image: "/CityImgs/ChennaiCityImg.jpg" },
  { name: "Hyderabad", vehicles: 42, slug: "hyderabad", image: "/CityImgs/HyderabadCityImg.jpg" },
  { name: "Kolkata", vehicles: 35, slug: "kolkata", image: "/CityImgs/KolkataCityImg.jpg" },
  { name: "Pune", vehicles: 30, slug: "pune", image: "/CityImgs/PuneCityImg.jpeg" },
  { name: "Ahmedabad", vehicles: 28, slug: "ahmedabad", image: "/CityImgs/AhmedabadCityImg.jpg" },
];

const Cities = () => {
  return (
    <section className="py-20 relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background to-background/50" />
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-5xl font-bold text-foreground mb-4 tracking-tight">
            Explore Our Cities
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            We serve tier-1 cities across India with premium chauffeur-driven cars
          </p>
        </div>

        {/* Cities Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {cities.map((city, index) => (
            <div
              key={city.slug}
              className="group relative rounded-3xl border border-border/30 hover:border-primary/40 transition-all duration-500 animate-fade-in-up cursor-pointer overflow-hidden"
              style={{ 
                animationDelay: `${index * 0.05}s`,
                backdropFilter: 'blur(20px)',
                boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3), inset 0 1px 0 0 rgba(255, 255, 255, 0.05)',
              }}
            >
              {/* City Image */}
              <div className="relative h-48 overflow-hidden">
                <img
                  src={city.image}
                  alt={city.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                {/* Dark overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                
                {/* Hover glow effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/0 via-primary/0 to-primary/0 group-hover:from-primary/20 group-hover:via-primary/10 group-hover:to-transparent transition-all duration-500" />
              </div>

              {/* Content overlay on image */}
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <div className="flex flex-col items-center text-center relative">
                  {/* City Name */}
                  <h3 className="text-xl font-bold text-white mb-2 tracking-tight drop-shadow-lg">
                    {city.name}
                  </h3>

                  {/* Vehicle Count */}
                  <p className="text-sm text-white/90 drop-shadow-md">
                    {city.vehicles} vehicles available
                  </p>
                </div>
              </div>

              {/* Bottom accent line */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Cities;
