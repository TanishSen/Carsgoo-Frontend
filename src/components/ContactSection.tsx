import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Phone, Mail } from "lucide-react";

/** Opens the visitor's own mail app with the form filled in. */
function composeEmail(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const subject = `Call back request from ${form.get("name")}`;
  const body = `${form.get("message")}\n\nPhone: ${form.get("phone")}\nEmail: ${form.get("email")}`;
  window.location.href = `mailto:booking@carsgoo.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

const ContactSection = () => {
  return (
    <section className="py-20 bg-[hsl(var(--dark))] text-[hsl(var(--dark-foreground))] relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)',
          backgroundSize: '40px 40px'
        }} />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-in">
            <h2 className="text-4xl font-bold mb-4">
              Have a question?
            </h2>
            <p className="text-lg text-[hsl(var(--dark-foreground))]/70 max-w-2xl mx-auto">
              We're available every day from 9 AM to 9 PM IST. Get a response within 4 hours!
            </p>
          </div>

          {/* Contact Info */}
          <div className="flex flex-wrap justify-center gap-8 mb-12 animate-fade-in">
            <a 
              href="tel:+919845414007"
              className="flex items-center gap-3 text-[hsl(var(--dark-foreground))] hover:text-primary transition-colors group"
            >
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center group-hover:bg-primary transition-colors">
                <Phone className="w-6 h-6 text-primary group-hover:text-primary-foreground transition-colors" />
              </div>
              <span className="text-lg font-medium">+91 98454 14007</span>
            </a>

            <a 
              href="mailto:booking@carsgoo.com"
              className="flex items-center gap-3 text-[hsl(var(--dark-foreground))] hover:text-primary transition-colors group"
            >
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center group-hover:bg-primary transition-colors">
                <Mail className="w-6 h-6 text-primary group-hover:text-primary-foreground transition-colors" />
              </div>
              <span className="text-lg font-medium">booking@carsgoo.com</span>
            </a>
          </div>

          {/* Contact Form */}
          <div className="bg-[hsl(var(--dark-foreground))]/5 backdrop-blur-sm rounded-2xl p-8 animate-scale-in">
            <form className="space-y-6" onSubmit={composeEmail}>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="contact-name" className="text-sm font-medium mb-2 block">Your name</label>
                  <Input 
                    id="contact-name"
                  name="name"
                  required
                  placeholder="John Doe" 
                    className="h-12 bg-[hsl(var(--dark-foreground))]/10 border-[hsl(var(--dark-foreground))]/20 text-[hsl(var(--dark-foreground))] placeholder:text-[hsl(var(--dark-foreground))]/50"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="text-sm font-medium mb-2 block">Your email</label>
                  <Input 
                    type="email" 
                    id="contact-email"
                  name="email"
                  required
                  placeholder="john@example.com" 
                    className="h-12 bg-[hsl(var(--dark-foreground))]/10 border-[hsl(var(--dark-foreground))]/20 text-[hsl(var(--dark-foreground))] placeholder:text-[hsl(var(--dark-foreground))]/50"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-phone" className="text-sm font-medium mb-2 block">Phone number</label>
                <Input 
                  type="tel" 
                  id="contact-phone"
                  name="phone"
                  required
                  placeholder="+91 98765 43210" 
                  className="h-12 bg-[hsl(var(--dark-foreground))]/10 border-[hsl(var(--dark-foreground))]/20 text-[hsl(var(--dark-foreground))] placeholder:text-[hsl(var(--dark-foreground))]/50"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="text-sm font-medium mb-2 block">Describe your request</label>
                <Textarea 
                  id="contact-message"
                  name="message"
                  required
                  placeholder="Tell us about your requirements..." 
                  className="min-h-32 bg-[hsl(var(--dark-foreground))]/10 border-[hsl(var(--dark-foreground))]/20 text-[hsl(var(--dark-foreground))] placeholder:text-[hsl(var(--dark-foreground))]/50"
                />
              </div>

              <Button 
                type="submit"
                size="lg"
                className="w-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground text-lg"
              >
                Request a call back
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
