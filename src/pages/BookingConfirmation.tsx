import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { 
  CheckCircle2, 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  Phone, 
  Mail, 
  Car,
  Download,
  ArrowLeft,
  CreditCard
} from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { useToast } from "@/hooks/use-toast";

const BookingConfirmation = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [bookingData, setBookingData] = useState<any>(null);
  const [bookingId] = useState(`BK${Date.now().toString().slice(-8)}`);

  useEffect(() => {
    const data = localStorage.getItem('pendingBooking');
    if (!data) {
      toast({
        title: "No Booking Found",
        description: "Redirecting to home page...",
        variant: "destructive",
      });
      setTimeout(() => navigate('/'), 2000);
      return;
    }
    
    const parsed = JSON.parse(data);
    // Convert string dates back to Date objects
    parsed.startDate = new Date(parsed.startDate);
    parsed.endDate = new Date(parsed.endDate);
    setBookingData(parsed);
  }, [navigate, toast]);

  const handlePayment = () => {
    // Simulate payment processing
    toast({
      title: "Processing Payment",
      description: "Please wait while we process your payment...",
    });

    setTimeout(() => {
      toast({
        title: "Payment Successful!",
        description: "Your booking has been confirmed.",
      });
      
      // Clear pending booking and move to confirmed
      localStorage.removeItem('pendingBooking');
      localStorage.setItem('confirmedBooking', JSON.stringify({
        ...bookingData,
        bookingId,
        status: 'confirmed',
        paymentStatus: 'completed'
      }));
    }, 2000);
  };

  const downloadReceipt = () => {
    toast({
      title: "Downloading Receipt",
      description: "Your booking receipt is being downloaded...",
    });
  };

  if (!bookingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading booking details...</p>
        </div>
      </div>
    );
  }

  const days = differenceInDays(bookingData.endDate, bookingData.startDate);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="pt-20 pb-12">
        {/* Success Header */}
        <div className="bg-gradient-to-r from-green-500/10 via-primary/5 to-green-500/10 py-12">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-2xl mx-auto">
              <CheckCircle2 className="w-20 h-20 text-green-500 mx-auto mb-4 animate-bounce" />
              <h1 className="text-4xl font-bold text-foreground mb-2">
                Booking Confirmed!
              </h1>
              <p className="text-lg text-muted-foreground mb-4">
                Your booking has been successfully placed
              </p>
              <div className="inline-flex items-center gap-2 bg-background px-6 py-3 rounded-full border-2 border-primary/20">
                <span className="text-sm text-muted-foreground">Booking ID:</span>
                <span className="text-lg font-bold text-primary">{bookingId}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 mt-8 max-w-6xl">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Vehicle Details */}
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                    <Car className="w-6 h-6 text-primary" />
                    Vehicle Details
                  </h2>
                  <div className="flex gap-4">
                    <img
                      src={bookingData.car.image}
                      alt={bookingData.car.name}
                      className="w-32 h-24 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold">{bookingData.car.name}</h3>
                      <div className="grid grid-cols-2 gap-2 mt-2 text-sm text-muted-foreground">
                        <div>Transmission: {bookingData.car.transmission}</div>
                        <div>Fuel: {bookingData.car.fuel}</div>
                        <div>Mileage: {bookingData.car.mileage}</div>
                        <div>Base Price: ₹{bookingData.car.price}/day</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Booking Details */}
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                    <Calendar className="w-6 h-6 text-primary" />
                    Booking Details
                  </h2>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <Calendar className="w-5 h-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-semibold">Pickup Date</p>
                          <p className="text-muted-foreground">
                            {format(bookingData.startDate, "EEEE, MMMM d, yyyy")}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Clock className="w-5 h-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-semibold">Pickup Time</p>
                          <p className="text-muted-foreground">{bookingData.pickupTime}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-semibold">Pickup Location</p>
                          <p className="text-muted-foreground">{bookingData.pickupLocation}</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <Calendar className="w-5 h-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-semibold">Return Date</p>
                          <p className="text-muted-foreground">
                            {format(bookingData.endDate, "EEEE, MMMM d, yyyy")}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Clock className="w-5 h-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-semibold">Return Time</p>
                          <p className="text-muted-foreground">{bookingData.dropoffTime}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-semibold">Return Location</p>
                          <p className="text-muted-foreground">
                            {bookingData.pickupLocation}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <Separator className="my-4" />
                  <div className="grid md:grid-cols-3 gap-4 text-center">
                    <div className="p-3 bg-primary/5 rounded-lg">
                      <p className="text-sm text-muted-foreground">Duration</p>
                      <p className="text-lg font-bold text-primary">{days} Days</p>
                    </div>
                    <div className="p-3 bg-primary/5 rounded-lg">
                      <p className="text-sm text-muted-foreground">Package</p>
                      <p className="text-lg font-bold text-primary capitalize">{bookingData.packageType}</p>
                    </div>
                    <div className="p-3 bg-primary/5 rounded-lg">
                      <p className="text-sm text-muted-foreground">Driver</p>
                      <p className="text-lg font-bold text-primary">
                        {bookingData.withDriver ? "Included" : "Self-Drive"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Customer Details */}
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                    <User className="w-6 h-6 text-primary" />
                    Customer Details
                  </h2>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <User className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-semibold">Name</p>
                        <p className="text-muted-foreground">
                          {bookingData.firstName} {bookingData.lastName}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Mail className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-semibold">Email</p>
                        <p className="text-muted-foreground">{bookingData.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-semibold">Phone</p>
                        <p className="text-muted-foreground">{bookingData.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <MapPin className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-semibold">Address</p>
                        <p className="text-muted-foreground">{bookingData.address}</p>
                      </div>
                    </div>
                  </div>
                  {bookingData.specialRequests && (
                    <>
                      <Separator className="my-4" />
                      <div>
                        <p className="font-semibold mb-2">Special Requests</p>
                        <p className="text-muted-foreground">{bookingData.specialRequests}</p>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              {/* Important Information */}
              <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20">
                <CardContent className="p-6">
                  <h3 className="font-bold text-lg mb-3">Important Information</h3>
                  <ul className="space-y-2 text-sm">
                    <li className="flex gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span>Please bring your original driving license and ID proof at the time of pickup</span>
                    </li>
                    <li className="flex gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span>Vehicle will be sanitized before delivery</span>
                    </li>
                    <li className="flex gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span>24/7 roadside assistance included</span>
                    </li>
                    <li className="flex gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span>Free cancellation up to 24 hours before pickup</span>
                    </li>
                    {!bookingData.withDriver && (
                      <li className="flex gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <span>Security deposit of ₹5,000 will be collected (refundable)</span>
                      </li>
                    )}
                  </ul>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Price Summary */}
              <Card className="sticky top-24">
                <CardContent className="p-6">
                  <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                    <CreditCard className="w-6 h-6 text-primary" />
                    Price Summary
                  </h2>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Base Price ({days} days)</span>
                      <span className="font-medium">₹{(bookingData.car.price * days).toFixed(2)}</span>
                    </div>
                    {bookingData.withDriver && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Driver Charges</span>
                        <span className="font-medium">₹{(500 * days).toFixed(2)}</span>
                      </div>
                    )}
                    {bookingData.needsInsurance && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Insurance</span>
                        <span className="font-medium">₹{(200 * days).toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">GST (18%)</span>
                      <span className="font-medium">
                        ₹{((bookingData.totalPrice / 1.18) * 0.18).toFixed(2)}
                      </span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total Amount</span>
                      <span className="text-primary">₹{bookingData.totalPrice.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="mt-6 space-y-3">
                    <Button 
                      className="w-full" 
                      size="lg"
                      onClick={handlePayment}
                    >
                      <CreditCard className="w-4 h-4 mr-2" />
                      Proceed to Payment
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={downloadReceipt}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download Receipt
                    </Button>
                  </div>

                  <div className="mt-4 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
                    <p className="text-xs text-green-800 dark:text-green-200">
                      Payment method: <span className="font-semibold capitalize">{bookingData.paymentMethod}</span>
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Support Card */}
              <Card>
                <CardContent className="p-6">
                  <h3 className="font-bold mb-3">Need Help?</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Our support team is available 24/7 to assist you
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-primary" />
                      <span>+91 1800-123-4567</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-primary" />
                      <span>support@carsgoo.com</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Back Button */}
          <div className="mt-8 text-center">
            <Button 
              variant="ghost" 
              onClick={() => navigate('/')}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default BookingConfirmation;
