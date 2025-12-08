import { Link } from "react-router-dom";
import { Car, Phone, Mail, MapPin, Instagram, Facebook, Twitter } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-[hsl(var(--dark))] text-[hsl(var(--dark-foreground))]">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Car className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-2xl font-bold">Carsgoo</span>
            </div>
            <p className="text-[hsl(var(--dark-foreground))]/70 mb-4">
              Premium chauffeur-driven car booking service across India's major cities.
            </p>
            <div className="flex gap-3">
              <a href="#" className="w-9 h-9 rounded-full bg-[hsl(var(--dark-foreground))]/10 hover:bg-primary flex items-center justify-center transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-[hsl(var(--dark-foreground))]/10 hover:bg-primary flex items-center justify-center transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-[hsl(var(--dark-foreground))]/10 hover:bg-primary flex items-center justify-center transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Useful Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Useful Links</h3>
            <ul className="space-y-2">
              <li><Link to="/" className="text-[hsl(var(--dark-foreground))]/70 hover:text-primary transition-colors">Home</Link></li>
              <li><Link to="/vehicles" className="text-[hsl(var(--dark-foreground))]/70 hover:text-primary transition-colors">Vehicles</Link></li>
              <li><Link to="/cities" className="text-[hsl(var(--dark-foreground))]/70 hover:text-primary transition-colors">Cities</Link></li>
              <li><Link to="/booking-terms" className="text-[hsl(var(--dark-foreground))]/70 hover:text-primary transition-colors">Booking Terms</Link></li>
            </ul>
          </div>

          {/* Working Hours */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Working Hours</h3>
            <ul className="space-y-2 text-[hsl(var(--dark-foreground))]/70">
              <li>Monday - Friday: 9 AM - 9 PM</li>
              <li>Saturday - Sunday: 9 AM - 9 PM</li>
              <li className="text-primary">Reply within 4 hours</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-[hsl(var(--dark-foreground))]/70">
                <Phone className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <span>+91 98454 14007</span>
              </li>
              <li className="flex items-start gap-2 text-[hsl(var(--dark-foreground))]/70">
                <Mail className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <div className="flex flex-col">
                  <span>booking@carsgoo.com</span>
                  <span>info@carsgoo.com</span>
                </div>
              </li>
              <li className="flex items-start gap-2 text-[hsl(var(--dark-foreground))]/70">
                <MapPin className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <span>HRBR Layout, Kalyan Nagar, Bengaluru 560043</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-[hsl(var(--dark-foreground))]/10 pt-8 text-center text-[hsl(var(--dark-foreground))]/70">
          <p>© 2024 Carsgoo. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
