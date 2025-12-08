import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { CalendarIcon, Clock, MapPin, User, Phone, Mail, CreditCard, Info } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { type Car } from "@/lib/api";

interface BookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  car: Car | null;
}

const cities = [
  "Mumbai",
  "Delhi",
  "Bangalore",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Pune",
  "Ahmedabad",
];

const timeSlots = [
  "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM",
  "05:00 PM", "06:00 PM", "07:00 PM", "08:00 PM"
];

export const BookingDialog = ({ open, onOpenChange, car }: BookingDialogProps) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  
  // Booking details
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [pickupTime, setPickupTime] = useState("");
  const [dropoffTime, setDropoffTime] = useState("");
  const [pickupLocation, setPickupLocation] = useState("");
  const [packageType, setPackageType] = useState("local");
  const [withDriver, setWithDriver] = useState(true);
  const [needsInsurance, setNeedsInsurance] = useState(false);
  
  // Personal details
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  
  // Payment details
  const [paymentMethod, setPaymentMethod] = useState("card");

  const calculatePrice = () => {
    if (!car || !startDate || !endDate) return 0;
    
    const days = Math.max(1, differenceInDays(endDate, startDate));
    let basePrice = car.dailyPrice * days;
    
    // Package adjustments
    if (packageType === "outstation") {
      basePrice *= 1.5;
    } else if (packageType === "airport") {
      basePrice = car.dailyPrice * 0.3; // Flat rate for airport transfer
    }
    
    // Driver cost
    if (withDriver) {
      basePrice += 500 * days;
    }
    
    // Insurance
    if (needsInsurance) {
      basePrice += 200 * days;
    }
    
    return basePrice;
  };

  const totalPrice = calculatePrice();
  const gst = totalPrice * 0.18;
  const finalPrice = totalPrice + gst;

  const handleNext = () => {
    if (step === 1) {
      if (!startDate || !endDate || !pickupTime || !dropoffTime || !pickupLocation) {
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

    try {
      // Get userId from localStorage (assuming user is logged in)
      const userId = localStorage.getItem('userId');
      if (!userId) {
        toast({
          title: "Not Logged In",
          description: "Please log in to make a booking",
          variant: "destructive",
        });
        navigate('/login');
        return;
      }

      const bookingData = {
        userId,
        carId: car.id,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        pickupTime,
        dropoffTime,
        totalPrice: finalPrice,
        packageType,
        notes: `${specialRequests}\nPickup: ${pickupLocation}\nDriver: ${withDriver ? 'Yes' : 'No'}\nInsurance: ${needsInsurance ? 'Yes' : 'No'}\nName: ${firstName} ${lastName}\nEmail: ${email}\nPhone: ${phone}\nAddress: ${address}`,
      };

      // Import bookingsApi
      const { bookingsApi } = await import('@/lib/api');
      const booking = await bookingsApi.create(bookingData);

      toast({
        title: "Booking Successful! 🎉",
        description: `Your booking for ${car.brand} ${car.model} has been confirmed!`,
      });

      onOpenChange(false);
      
      // Reset form
      setStep(1);
      setStartDate(undefined);
      setEndDate(undefined);
      setPickupTime("");
      setDropoffTime("");
      setPickupLocation("");
      
      // Navigate to customer dashboard
      navigate('/dashboard');
    } catch (error: any) {
      console.error('Booking error:', error);
      toast({
        title: "Booking Failed",
        description: error.response?.data?.message || "Failed to create booking. Please try again.",
        variant: "destructive",
      });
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
                      disabled={(date) => date < new Date()}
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
                      disabled={(date) => date < (startDate || new Date())}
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
              <Label>Pickup Location *</Label>
              <Select value={pickupLocation} onValueChange={setPickupLocation}>
                <SelectTrigger>
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  {cities.map((city) => (
                    <SelectItem key={city} value={city}>
                      {city}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Package Type</Label>
              <RadioGroup value={packageType} onValueChange={setPackageType}>
                <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-accent">
                  <RadioGroupItem value="local" id="local" />
                  <Label htmlFor="local" className="flex-1 cursor-pointer">
                    <div className="font-semibold">Local (8 hours / 80 km)</div>
                    <div className="text-sm text-muted-foreground">Perfect for city rides and short trips</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-accent">
                  <RadioGroupItem value="outstation" id="outstation" />
                  <Label htmlFor="outstation" className="flex-1 cursor-pointer">
                    <div className="font-semibold">Outstation (Unlimited)</div>
                    <div className="text-sm text-muted-foreground">For intercity and long-distance travel</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-accent">
                  <RadioGroupItem value="airport" id="airport" />
                  <Label htmlFor="airport" className="flex-1 cursor-pointer">
                    <div className="font-semibold">Airport Transfer</div>
                    <div className="text-sm text-muted-foreground">One-way airport pickup or drop</div>
                  </Label>
                </div>
              </RadioGroup>
            </div>



            {/* Price Preview */}
            {startDate && endDate && (
              <div className="bg-primary/5 p-4 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Base Price ({Math.max(1, differenceInDays(endDate, startDate))} days)</span>
                  <span>₹{car.dailyPrice * Math.max(1, differenceInDays(endDate, startDate))}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span>GST (18%)</span>
                  <span>₹{gst.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-2 border-t">
                  <span>Total Amount</span>
                  <span className="text-primary">₹{finalPrice.toFixed(2)}</span>
                </div>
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

            <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg flex gap-3">
              <Info className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-900 dark:text-blue-100">
                <p className="font-semibold mb-1">Required Documents</p>
                <ul className="list-disc list-inside space-y-1 text-blue-800 dark:text-blue-200">
                  <li>Valid driving license (original)</li>
                  <li>Government ID proof (Aadhar/Passport/Voter ID)</li>
                  <li>Address proof</li>
                  {!withDriver && <li>Security deposit: ₹5,000 (refundable)</li>}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Payment Method */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Select Payment Method</Label>
              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-accent">
                  <RadioGroupItem value="card" id="card" />
                  <Label htmlFor="card" className="flex-1 cursor-pointer">
                    <div className="font-semibold">Credit/Debit Card</div>
                    <div className="text-sm text-muted-foreground">Pay securely with your card</div>
                  </Label>
                  <CreditCard className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-accent">
                  <RadioGroupItem value="upi" id="upi" />
                  <Label htmlFor="upi" className="flex-1 cursor-pointer">
                    <div className="font-semibold">UPI</div>
                    <div className="text-sm text-muted-foreground">Pay via Google Pay, PhonePe, Paytm</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-accent">
                  <RadioGroupItem value="netbanking" id="netbanking" />
                  <Label htmlFor="netbanking" className="flex-1 cursor-pointer">
                    <div className="font-semibold">Net Banking</div>
                    <div className="text-sm text-muted-foreground">Pay directly from your bank account</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-accent">
                  <RadioGroupItem value="cash" id="cash" />
                  <Label htmlFor="cash" className="flex-1 cursor-pointer">
                    <div className="font-semibold">Pay at Pickup</div>
                    <div className="text-sm text-muted-foreground">Pay when you collect the vehicle</div>
                  </Label>
                </div>
              </RadioGroup>
            </div>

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
                    {startDate && endDate && `${differenceInDays(endDate, startDate)} days`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Pickup</span>
                  <span className="font-medium">{pickupLocation} - {pickupTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Package</span>
                  <span className="font-medium capitalize">{packageType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Driver</span>
                  <span className="font-medium">{withDriver ? "Included" : "Self-drive"}</span>
                </div>
                <div className="flex justify-between pt-3 border-t">
                  <span className="font-semibold">Total Amount</span>
                  <span className="font-bold text-primary text-lg">₹{finalPrice.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="bg-amber-50 dark:bg-amber-950/20 p-4 rounded-lg">
              <p className="text-sm text-amber-900 dark:text-amber-100">
                <strong>Cancellation Policy:</strong> Free cancellation up to 24 hours before pickup. 
                50% refund for cancellations within 24 hours. No refund for no-shows.
              </p>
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
            <Button onClick={handleBooking} className="flex-1 bg-primary hover:bg-primary/90">
              Confirm Booking
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
