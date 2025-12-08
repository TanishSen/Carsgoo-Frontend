import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { bookingsApi, type Booking } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Loader2, Calendar, Car, MapPin } from "lucide-react";

const getStatusBadge = (status: string) => {
  const statusMap: Record<string, { label: string; className: string }> = {
    PENDING: { label: "Pending", className: "bg-yellow-500 hover:bg-yellow-600" },
    CONFIRMED: { label: "Confirmed", className: "bg-green-500 hover:bg-green-600" },
    IN_PROGRESS: { label: "In Progress", className: "bg-blue-500 hover:bg-blue-600" },
    COMPLETED: { label: "Completed", className: "bg-gray-500 hover:bg-gray-600" },
    CANCELLED: { label: "Cancelled", className: "bg-red-500 hover:bg-red-600" },
  };
  
  const statusInfo = statusMap[status] || { label: status, className: "" };
  return <Badge className={statusInfo.className}>{statusInfo.label}</Badge>;
};

const CustomerDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      setLoading(true);
      const userId = localStorage.getItem('userId');
      
      if (!userId) {
        toast({
          title: "Not Logged In",
          description: "Please log in to view your bookings",
          variant: "destructive",
        });
        navigate('/login');
        return;
      }

      const data = await bookingsApi.getUserBookings(userId);
      setBookings(data);
    } catch (error) {
      console.error('Error loading bookings:', error);
      toast({
        title: "Error",
        description: "Failed to load bookings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    try {
      await bookingsApi.cancel(bookingId);
      toast({
        title: "Booking Cancelled",
        description: "Your booking has been cancelled successfully.",
      });
      loadBookings(); // Reload bookings
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to cancel booking. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Bookings</h1>
          <p className="text-muted-foreground mt-2">
            View and track all your car bookings
          </p>
        </div>

        <Card className="glass-card border-border/50">
          <CardHeader>
            <CardTitle>Booking History</CardTitle>
            <CardDescription>
              Your complete booking history with Carsgoo Luxury Rentals
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : bookings.length === 0 ? (
              <div className="text-center py-12">
                <Car className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <p className="text-lg font-medium">No bookings yet</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Start exploring our luxury fleet and make your first booking!
                </p>
                <Button onClick={() => navigate('/vehicles')} className="mt-4">
                  Browse Vehicles
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Booking ID</TableHead>
                    <TableHead>Car</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>End Date</TableHead>
                    <TableHead>Package</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total Cost</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookings.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell className="font-medium">
                        #{booking.id.substring(0, 8).toUpperCase()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Car className="w-4 h-4 text-primary" />
                          <span>{booking.car ? `${booking.car.brand} ${booking.car.model}` : 'N/A'}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-primary" />
                          <span>{booking.car?.city?.name || 'N/A'}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span>{format(new Date(booking.startDate), 'dd MMM yyyy')}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {format(new Date(booking.endDate), 'dd MMM yyyy')}
                      </TableCell>
                      <TableCell className="capitalize">{booking.packageType}</TableCell>
                      <TableCell>{getStatusBadge(booking.status)}</TableCell>
                      <TableCell className="text-right font-medium">
                        ₹{booking.totalPrice.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        {booking.status === 'PENDING' || booking.status === 'CONFIRMED' ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCancelBooking(booking.id)}
                            className="border-red-500/30 text-red-500 hover:bg-red-500/10"
                          >
                            Cancel
                          </Button>
                        ) : (
                          <span className="text-sm text-muted-foreground">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default CustomerDashboard;
