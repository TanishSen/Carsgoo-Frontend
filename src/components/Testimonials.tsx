import { Card, CardContent } from "@/components/ui/card";
import { Star } from "lucide-react";
import { useEffect, useRef } from "react";

const testimonials = [
  {
    id: 1,
    name: "Rajesh Kumar",
    role: "Business Executive",
    content: "Excellent service! The BMW was spotless and the driver was very professional. Made my business trip to Mumbai stress-free.",
    rating: 5,
    avatar: "RK",
  },
  {
    id: 2,
    name: "Priya Sharma",
    role: "Wedding Planner",
    content: "Used Carsgoo for our destination wedding. The Mercedes fleet was impressive and drivers were punctual throughout the 3-day event.",
    rating: 5,
    avatar: "PS",
  },
  {
    id: 3,
    name: "Amit Patel",
    role: "Tech Entrepreneur",
    content: "Best car booking experience in Bangalore! Transparent pricing and no hidden charges. The Audi was in perfect condition.",
    rating: 5,
    avatar: "AP",
  },
  {
    id: 4,
    name: "Sneha Reddy",
    role: "Marketing Manager",
    content: "Booked for a family trip to Goa. The driver was courteous and the car was comfortable. Highly recommend for outstation trips!",
    rating: 5,
    avatar: "SR",
  },
  {
    id: 5,
    name: "Vikram Singh",
    role: "Corporate Manager",
    content: "Professional service and luxurious cars. Perfect for client meetings and airport transfers. Will definitely use again!",
    rating: 5,
    avatar: "VS",
  },
  {
    id: 6,
    name: "Ananya Gupta",
    role: "Travel Blogger",
    content: "Amazing road trip experience! The car was well-maintained and customer support was available 24/7. Loved it!",
    rating: 5,
    avatar: "AG",
  },
];

const Testimonials = () => {
  return (
    <section className="py-20 relative overflow-hidden">
      {/* Background gradient accent */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-5xl font-bold text-foreground mb-4 tracking-tight">
            Customer Reviews
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Hear what our satisfied customers say about their experience
          </p>
        </div>

        {/* Automatic Scrolling Carousel */}
        <div 
          className="relative overflow-hidden"
          style={{
            maskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
            WebkitMaskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
          }}
        >
          <div className="flex gap-6 animate-scroll">
            {/* Render testimonials three times for seamless infinite loop */}
            {[...testimonials, ...testimonials, ...testimonials].map((testimonial, index) => (
            <div
              key={`${testimonial.id}-${index}`}
              className="group relative p-6 rounded-3xl border border-border/30 hover:border-primary/40 transition-all duration-500 flex-shrink-0 w-80"
              style={{
                background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0.01) 100%)',
                backdropFilter: 'blur(20px)',
                boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3), inset 0 1px 0 0 rgba(255, 255, 255, 0.05)',
              }}
            >
              {/* Subtle glow effect on hover */}
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-primary/0 via-primary/0 to-primary/0 group-hover:from-primary/5 group-hover:via-primary/3 group-hover:to-transparent transition-all duration-500 pointer-events-none" />
              
              <div className="relative">
                {/* Avatar with enhanced styling */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="relative">
                    <div 
                      className="w-12 h-12 rounded-full flex items-center justify-center text-primary-foreground font-semibold transition-all duration-500 group-hover:scale-110"
                      style={{
                        background: 'linear-gradient(135deg, rgba(220, 38, 38, 0.9) 0%, rgba(220, 38, 38, 0.7) 100%)',
                        boxShadow: '0 4px 20px rgba(220, 38, 38, 0.3)',
                      }}
                    >
                      {testimonial.avatar}
                    </div>
                    {/* Soft glow behind avatar */}
                    <div 
                      className="absolute inset-0 rounded-full blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      style={{
                        background: 'radial-gradient(circle, rgba(220, 38, 38, 0.4) 0%, transparent 70%)',
                      }}
                    />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground tracking-tight group-hover:text-primary transition-colors duration-300">
                      {testimonial.name}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      {testimonial.role}
                    </p>
                  </div>
                </div>

                {/* Rating */}
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-primary text-primary group-hover:scale-110 transition-transform duration-300" style={{ transitionDelay: `${i * 30}ms` }} />
                  ))}
                </div>

                {/* Content */}
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {testimonial.content}
                </p>
              </div>

              {/* Bottom accent line */}
              <div className="absolute bottom-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>
          ))}
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-33.333%);
          }
        }
        
        .animate-scroll {
          animation: scroll 30s linear infinite;
        }
        
        .animate-scroll:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
};

export default Testimonials;
