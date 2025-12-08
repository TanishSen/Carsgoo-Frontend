import { Car, FileText, CheckCircle, CalendarCheck } from "lucide-react";

const steps = [
  {
    number: 1,
    icon: Car,
    title: "Choose your vehicle",
    description: "Browse our fleet and pick the car that suits your needs from over 100+ options.",
  },
  {
    number: 2,
    icon: FileText,
    title: "Enter your contact details",
    description: "Provide your name, phone, email, and trip information for booking confirmation.",
  },
  {
    number: 3,
    icon: CheckCircle,
    title: "Confirm details & payment",
    description: "Review your booking details, select package type, and make secure payment.",
  },
  {
    number: 4,
    icon: CalendarCheck,
    title: "Booking confirmation",
    description: "Get instant confirmation via WhatsApp with all your trip details and driver info.",
  },
];

const HowItWorks = () => {
  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            How it works?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Book your perfect ride in just four simple steps — fast, easy, and hassle-free
          </p>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div 
                key={index}
                className="relative group animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Number Badge */}
                <div className="absolute -top-4 -left-4 w-12 h-12 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold text-xl shadow-lg z-10">
                  {step.number}
                </div>

                {/* Card */}
                <div className="bg-secondary border border-border rounded-2xl p-8 h-full hover:shadow-lg transition-shadow">
                  {/* Icon */}
                  <div className="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary transition-colors">
                    <Icon className="w-8 h-8 text-primary group-hover:text-primary-foreground transition-colors" />
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-bold text-foreground mb-3">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground">
                    {step.description}
                  </p>
                </div>

                {/* Connector Line (hidden on last item) */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-12 left-full w-full h-0.5 bg-border -translate-x-1/2" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
