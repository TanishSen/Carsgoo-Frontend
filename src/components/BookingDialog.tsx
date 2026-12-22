import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CalendarIcon, Info, Mail, Phone } from "lucide-react";
import { format, startOfToday } from "date-fns";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { bookingsApi, errorMessage, type Car } from "@/lib/api";
import { estimatePrice, formatPrice } from "@/lib/pricing-utils";
import type { PackageType } from "@/types/pricing";

interface BookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  car: Car | null;
}

const timeSlots = [
  "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM",
  "05:00 PM", "06:00 PM", "07:00 PM", "08:00 PM"
];

export const BookingDialog = ({ open, onOpenChange, car }: BookingDialogProps) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [step, setStep] = useState(1);
  
  // Booking details
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [pickupTime, setPickupTime] = useState("");
  const [dropoffTime, setDropoffTime] = useState("");
  const [packageType, setPackageType] = useState<PackageType>("local");
  
  // Personal details
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    setFirstName(user.firstName ?? "");
    setLastName(user.lastName ?? "");
    setEmail(user.email);
    setPhone(user.phone ?? "");
  }, [user]);
  
  // Each car belongs to one city, so that is where it's picked up.
  const pickupCity = car?.city?.name ?? "";
  const quote = car && startDate && endDate ? estimatePrice(car, startDate, endDate, packageType) : null;

  const handleNext = () => {
    if (!user) {
      toast({ title: "Log in to book", description: "We'll bring you back to this page." });
      navigate("/login", { state: { from: pathname } });
      return;
    }
    if (step === 1) {
      if (!startDate || !endDate || !pickupTime || !dropoffTime) {
        toast({
          title: "Missing Information",
          description: "Please fill in all booking details",
          variant: "destructive",
        });
        return;
      }
    } else if (step === 2) {
      if (!firstName || !lastName || !email || !phone || !address) {
        toast({
          title: "Missing Information",
          description: "Please fill in all personal details",
          variant: "destructive",
        });
        return;
      }
    }
    setStep(step + 1);
  };

  const handleBooking = async () => {
    if (!car || !startDate || !endDate) {
      toast({
        title: "Error",
        description: "Missing booking information",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const bookingData = {
        carId: car.id,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        pickupTime,
        dropoffTime,
        packageType,
        notes: [
          specialRequests,
          `Contact: ${firstName} ${lastName}, ${email}, ${phone}`,
          `Address: ${address}`,
        ]
          .filter(Boolean)
          .join("\n"),
      };

      await bookingsApi.create(bookingData);

      toast({
        title: "Booking requested",
        description: `We'll confirm your ${car.brand} ${car.model} soon. Track it under My Bookings.`,
      });

      onOpenChange(false);
      
      // Reset form
      setStep(1);
      setStartDate(undefined);
      setEndDate(undefined);
      setPickupTime("");
      setDropoffTime("");
      
      // Navigate to customer dashboard
      navigate('/dashboard');
    } catch (error) {
      toast({
        title: "Booking Failed",
        description: errorMessage(error, "We couldn't send your booking. Please try again."),
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!car) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Book {car.brand} {car.model}</DialogTitle>
          <DialogDescription>
            Complete the booking process in {step === 1 ? "3 easy steps" : step === 2 ? "2 more steps" : "1 final step"}
          </DialogDescription>
        </DialogHeader>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all",
                  s === step
                    ? "bg-primary text-primary-foreground"
                    : s < step
                    ? "bg-primary/20 text-primary"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {s}
              </div>
              {s < 3 && (
                <div
                  className={cn(
                    "w-16 h-1 mx-2",
                    s < step ? "bg-primary" : "bg-muted"
                  )}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Booking Details */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Pickup Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !startDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? format(startDate, "PPP") : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={setStartDate}
                      disabled={(date) => date < startOfToday()}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>Return Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !endDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {endDate ? format(endDate, "PPP") : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={setEndDate}
                      disabled={(date) => date < (startDate || startOfToday())}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Pickup Time *</Label>
                <Select value={pickupTime} onValueChange={setPickupTime}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    {timeSlots.map((time) => (
                      <SelectItem key={time} value={time}>
                        {time}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Dropoff Time *</Label>
                <Select value={dropoffTime} onValueChange={setDropoffTime}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    {timeSlots.map((time) => (
                      <SelectItem key={time} value={time}>
                        {time}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pickupCity">Pickup city</Label>
              <Input id="pickupCity" value={pickupCity} readOnly />
            </div>

            <div className="space-y-2">
              <Label>Package Type</Label>
              <RadioGroup value={packageType} onValueChange={(value) => setPackageType(value as PackageType)}>
                <div className="flex items-center space-x-2 p-3 border rounded-lg hover:border-primary/60">
                  <RadioGroupItem value="local" id="local" />
                  <Label htmlFor="local" className="flex-1 cursor-pointer">
                    <div className="font-semibold">Local (8 hours / 80 km)</div>
                    <div className="text-sm text-muted-foreground">For city rides and short trips</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 border rounded-lg hover:border-primary/60">
                  <RadioGroupItem value="outstation" id="outstation" />
                  <Label htmlFor="outstation" className="flex-1 cursor-pointer">
                    <div className="font-semibold">Outstation</div>
                    <div className="text-sm text-muted-foreground">Priced per km, with a daily minimum</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 border rounded-lg hover:border-primary/60">
                  <RadioGroupItem value="airport" id="airport" />
                  <Label htmlFor="airport" className="flex-1 cursor-pointer">
                    <div className="font-semibold">Airport Transfer</div>
                    <div className="text-sm text-muted-foreground">One-way airport pickup or drop</div>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Price Preview */}
            {quote && (
              <div className="bg-primary/5 p-4 rounded-lg space-y-2">
                {(
                  [
                    [packageType === "airport" ? "Airport transfer" : `Car, ${quote.days} ${quote.days === 1 ? "day" : "days"}`, quote.fare],
                    ["GST (5%)", quote.gst],
                  ] as const
                ).map(([item, amount]) => (
                  <div key={item} className="flex justify-between text-sm">
                    <span>{item}</span>
                    <span>{formatPrice(amount)}</span>
                  </div>
                ))}
                <div className="flex justify-between font-bold text-lg pt-2 border-t">
                  <span>Total</span>
                  <span className="text-primary">{formatPrice(quote.total)}</span>
                </div>
                {packageType !== "airport" && (
                  <p className="text-xs text-muted-foreground">
                    Includes the driver. Extra hours and kilometres are billed after the trip.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Step 2: Personal Details */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  placeholder="John"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  placeholder="Doe"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address *</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="john.doe@example.com"
                  className="pl-10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number *</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  className="pl-10"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Full Address *</Label>
              <Textarea
                id="address"
                placeholder="Street address, City, State, PIN"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="requests">Special Requests (Optional)</Label>
              <Textarea
                id="requests"
                placeholder="Any specific requirements or preferences..."
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                rows={3}
              />
            </div>

            <div className="border border-border/50 bg-muted/40 p-4 rounded-lg flex gap-3">
              <Info className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold mb-1">Bring to pickup</p>
                <p>A government photo ID (Aadhaar, passport or voter ID)</p>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Review */}
        {step === 3 && (
          <div className="space-y-6">
            <p className="text-sm text-muted-foreground">
              Nothing is charged online. We confirm your booking first, and you pay at pickup.
            </p>

            {/* Booking Summary */}
            <div className="border rounded-lg p-4 space-y-3">
              <h3 className="font-semibold text-lg">Booking Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Vehicle</span>
                  <span className="font-medium">{car.brand} {car.model}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Duration</span>
                  <span className="font-medium">
                    {quote && `${quote.days} ${quote.days === 1 ? "day" : "days"}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Pickup</span>
                  <span className="font-medium">{pickupCity}, {pickupTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Package</span>
                  <span className="font-medium capitalize">{packageType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Driver</span>
                  <span className="font-medium">Included</span>
                </div>
                <div className="flex justify-between pt-3 border-t">
                  <span className="font-semibold">Total Amount</span>
                  <span className="font-bold text-primary text-lg">{quote && formatPrice(quote.total)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer Buttons */}
        <div className="flex gap-3 pt-4 border-t">
          {step > 1 && (
            <Button variant="outline" onClick={() => setStep(step - 1)} className="flex-1">
              Back
            </Button>
          )}
          {step < 3 ? (
            <Button onClick={handleNext} className="flex-1">
              Continue
            </Button>
          ) : (
            <Button onClick={handleBooking} disabled={submitting} className="flex-1 bg-primary hover:bg-primary/90">
              {submitting ? "Sending…" : "Request booking"}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
