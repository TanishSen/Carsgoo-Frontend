import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import WhyChooseUs from "@/components/WhyChooseUs";
import Cities from "@/components/Cities";
import FeaturedCarsHome from "@/components/FeaturedCarsHome";
import Testimonials from "@/components/Testimonials";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import { LocationSelectorModal } from "@/components/LocationSelectorModal";
import { useLocation } from "@/contexts/LocationContext";
import { useState, useEffect } from "react";

const Index = () => {
  const { hasSelectedLocation } = useLocation();
  const [showLocationModal, setShowLocationModal] = useState(false);

  useEffect(() => {
    // Show location modal on first visit
    if (!hasSelectedLocation) {
      // Small delay for better UX
      const timer = setTimeout(() => {
        setShowLocationModal(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [hasSelectedLocation]);

  return (
    <div className="min-h-screen">
      <Header />
      <HeroSection />
      <FeaturedCarsHome />
      <WhyChooseUs />
      <Cities />
      <Testimonials />
      <ContactSection />
      <Footer />

      {/* Location Selector Modal - First Visit */}
      <LocationSelectorModal
        open={showLocationModal && !hasSelectedLocation}
        onOpenChange={setShowLocationModal}
        whenLoaded
      />
    </div>
  );
};

export default Index;
