import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ContactSection from "@/components/ContactSection";

const Contact = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <div className="pt-20">
        <div className="bg-primary/5 py-16">
          <div className="container mx-auto px-4">
            <h1 className="text-5xl font-bold text-foreground mb-4 animate-fade-in">
              Get In Touch
            </h1>
            <p className="text-xl text-muted-foreground animate-fade-in">
              We're here to help you with your car booking needs
            </p>
          </div>
        </div>
        <ContactSection />
      </div>
      <Footer />
    </div>
  );
};

export default Contact;
