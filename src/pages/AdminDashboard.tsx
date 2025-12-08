import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Mock data for all bookings
const mockAllBookings = [
  {
    id: "BK001",
    customer: "Rajesh Kumar",
    email: "rajesh.kumar@email.com",
    phone: "+91 98765 43210",
    car: "Mercedes-Benz S-Class",
    date: "2025-11-25",
    status: "Confirmed",
  },
  {
    id: "BK002",
    customer: "Priya Sharma",
    email: "priya.sharma@email.com",
    phone: "+91 98765 43211",
    car: "BMW 7 Series",
    date: "2025-11-28",
    status: "Pending",
  },
  {
    id: "BK003",
    customer: "Amit Patel",
    email: "amit.patel@email.com",
    phone: "+91 98765 43212",
    car: "Audi A8",
    date: "2025-11-20",
    status: "Completed",
  },
  {
    id: "BK004",
    customer: "Sneha Reddy",
    email: "sneha.reddy@email.com",
    phone: "+91 98765 43213",
    car: "Range Rover Vogue",
    date: "2025-12-02",
    status: "Confirmed",
  },
  {
    id: "BK005",
    customer: "Vikram Singh",
    email: "vikram.singh@email.com",
    phone: "+91 98765 43214",
    car: "Jaguar XJ",
    date: "2025-11-15",
    status: "Completed",
  },
  {
    id: "BK006",
    customer: "Ananya Gupta",
    email: "ananya.gupta@email.com",
    phone: "+91 98765 43215",
    car: "Porsche Panamera",
    date: "2025-12-05",
    status: "Confirmed",
  },
  {
    id: "BK007",
    customer: "Karan Mehta",
    email: "karan.mehta@email.com",
    phone: "+91 98765 43216",
    car: "Tesla Model S",
    date: "2025-11-30",
    status: "Pending",
  },
];

const getStatusBadge = (status: string) => {
  switch (status) {
    case "Confirmed":
      return <Badge className="bg-green-500 hover:bg-green-600">Confirmed</Badge>;
    case "Pending":
      return <Badge className="bg-yellow-500 hover:bg-yellow-600">Pending</Badge>;
    case "Completed":
      return <Badge className="bg-blue-500 hover:bg-blue-600">Completed</Badge>;
    default:
      return <Badge>{status}</Badge>;
  }
};

const AdminDashboard = () => {
  const { toast } = useToast();
  const [heroVideoUrl, setHeroVideoUrl] = useState("https://example.com/hero-video.mp4");
  const [filterPeriod, setFilterPeriod] = useState<string>("all");
  const [bookings, setBookings] = useState(mockAllBookings);

  const handleUpdateVideoUrl = () => {
    toast({
      title: "Success",
      description: "Homepage hero video URL updated successfully!",
    });
  };

  const handleFilterChange = (period: string) => {
    setFilterPeriod(period);
    toast({
      title: "Filter Applied",
      description: `Showing bookings for: ${period}`,
    });
  };

  const handleGenerateReport = () => {
    toast({
      title: "Report Generated",
      description: "Your booking report has been generated successfully!",
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Manage your platform, bookings, and settings
          </p>
        </div>

        {/* Homepage Settings */}
        <Card className="glass-card border-border/50">
          <CardHeader>
            <CardTitle>Homepage Settings</CardTitle>
            <CardDescription>
              Update the hero video URL for your homepage
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div className="flex-1 space-y-2">
                <Label htmlFor="videoUrl">Hero Video URL</Label>
                <Input
                  id="videoUrl"
                  value={heroVideoUrl}
                  onChange={(e) => setHeroVideoUrl(e.target.value)}
                  placeholder="Enter video URL"
                />
              </div>
              <div className="flex items-end">
                <Button onClick={handleUpdateVideoUrl}>
                  Update Video
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* All Bookings Section */}
        <Card className="glass-card border-border/50">
          <CardHeader>
            <CardTitle>All Bookings</CardTitle>
            <CardDescription>
              View and manage all customer bookings on the platform
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Reporting Tools */}
            <div className="flex flex-wrap gap-3 p-4 glass border-border/30 rounded-lg">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Filter by:</span>
                <Button
                  size="sm"
                  variant={filterPeriod === "today" ? "default" : "outline"}
                  onClick={() => handleFilterChange("today")}
                >
                  Today
                </Button>
                <Button
                  size="sm"
                  variant={filterPeriod === "month" ? "default" : "outline"}
                  onClick={() => handleFilterChange("month")}
                >
                  This Month
                </Button>
                <Button
                  size="sm"
                  variant={filterPeriod === "year" ? "default" : "outline"}
                  onClick={() => handleFilterChange("year")}
                >
                  This Year
                </Button>
                <Button
                  size="sm"
                  variant={filterPeriod === "all" ? "default" : "outline"}
                  onClick={() => handleFilterChange("all")}
                >
                  All Time
                </Button>
              </div>
              <div className="ml-auto">
                <Button
                  size="sm"
                  onClick={handleGenerateReport}
                  className="gap-2"
                >
                  <FileText className="h-4 w-4" />
                  Generate Report
                </Button>
              </div>
            </div>

            {/* Bookings Table */}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Booking ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Car</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell className="font-medium">{booking.id}</TableCell>
                    <TableCell>{booking.customer}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{booking.email}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{booking.phone}</TableCell>
                    <TableCell>{booking.car}</TableCell>
                    <TableCell>{booking.date}</TableCell>
                    <TableCell>{getStatusBadge(booking.status)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
