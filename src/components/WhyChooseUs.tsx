import { Car, Shield, Clock, DollarSign, Award, HeadphonesIcon } from "lucide-react";

const features = [
  {
    icon: Car,
    title: "Premium Fleet",
    description: "Access luxury vehicles from top brands including Mercedes, BMW, Audi, and more, meticulously maintained for your comfort.",
  },
  {
    icon: Clock,
    title: "Instant Booking",
    description: "Reserve your dream car in minutes with our seamless booking system. Available 24/7 for your convenience.",
  },
  {
    icon: DollarSign,
    title: "Transparent Pricing",
    description: "No hidden fees or surprises. Get clear pricing with flexible booking plans tailored to your needs.",
  },
  {
    icon: Shield,
    title: "Fully Insured",
    description: "Drive with complete peace of mind. All our vehicles come with comprehensive insurance coverage.",
  },
  {
    icon: Award,
    title: "Verified Drivers",
    description: "Professional chauffeurs and verified self-drive options. Safety and luxury combined.",
  },
  {
    icon: HeadphonesIcon,
    title: "24/7 Support",
    description: "Our dedicated team is always available to assist you throughout your booking journey.",
  },
];

const WhyChooseUs = () => {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Premium background with subtle gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background" />
      
      <div className="container mx-auto px-4 relative z-10 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-20 animate-fade-in">
          <h2 className="text-5xl md:text-6xl font-bold text-foreground mb-6 tracking-tight">
            Why Choose Us?
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Experience luxury car bookings with unmatched service, premium vehicles, and complete peace of mind
          </p>
        </div>

        {/* Features Grid - 2 rows x 3 columns */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div 
                key={index}
                className="group relative p-8 rounded-3xl border border-border/30 hover:border-primary/40 transition-all duration-500 animate-fade-in-up"
                style={{ 
                  animationDelay: `${index * 0.1}s`,
                  background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0.01) 100%)',
                  backdropFilter: 'blur(20px)',
                  boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3), inset 0 1px 0 0 rgba(255, 255, 255, 0.05)',
                }}
              >
                {/* Subtle glow effect on hover */}
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-primary/0 via-primary/0 to-primary/0 group-hover:from-primary/5 group-hover:via-primary/3 group-hover:to-transparent transition-all duration-500 pointer-events-none" />
                
                {/* Icon with glow */}
                <div className="relative mb-6">
                  <div 
                    className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110"
                    style={{
                      background: 'linear-gradient(135deg, rgba(220, 38, 38, 0.15) 0%, rgba(220, 38, 38, 0.05) 100%)',
                      boxShadow: '0 4px 20px rgba(220, 38, 38, 0.2), 0 0 40px rgba(220, 38, 38, 0.1)',
                    }}
                  >
                    <Icon className="w-7 h-7 text-primary transition-all duration-300 group-hover:scale-110" />
                  </div>
                  {/* Soft glow behind icon */}
                  <div 
                    className="absolute inset-0 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{
                      background: 'radial-gradient(circle, rgba(220, 38, 38, 0.3) 0%, transparent 70%)',
                    }}
                  />
                </div>

                {/* Content */}
                <h3 className="text-2xl font-bold text-foreground mb-3 tracking-tight group-hover:text-primary transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed text-base">
                  {feature.description}
                </p>

                {/* Bottom accent line */}
                <div className="absolute bottom-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
