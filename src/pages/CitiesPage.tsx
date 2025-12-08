import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Cities from "@/components/Cities";

const CitiesPage = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <div className="pt-20">
        <div className="bg-primary/5 py-16">
          <div className="container mx-auto px-4">
            <h1 className="text-5xl font-bold text-foreground mb-4 animate-fade-in">
              Cities We Serve
            </h1>
            <p className="text-xl text-muted-foreground animate-fade-in">
              Premium car booking services across India's tier-1 cities
            </p>
          </div>
        </div>
        <Cities />
      </div>
      <Footer />
    </div>
  );
};

export default CitiesPage;
