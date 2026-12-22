import { useEffect, useMemo, useState } from "react";
import { format, isSameDay, isSameMonth, isSameYear } from "date-fns";
import { Download, Loader2 } from "lucide-react";
import Papa from "papaparse";
import DashboardLayout from "@/components/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { bookingsApi, errorMessage, type Booking } from "@/lib/api";
import { formatPrice } from "@/lib/pricing-utils";

const STATUS_STYLES: Record<Booking["status"], string> = {
  PENDING: "bg-yellow-500 hover:bg-yellow-600",
  CONFIRMED: "bg-green-500 hover:bg-green-600",
  IN_PROGRESS: "bg-blue-500 hover:bg-blue-600",
  COMPLETED: "bg-gray-500 hover:bg-gray-600",
  CANCELLED: "bg-red-500 hover:bg-red-600",
};

const PERIODS = {
  today: { label: "Today", matches: isSameDay },
  month: { label: "This month", matches: isSameMonth },
  year: { label: "This year", matches: isSameYear },
  all: { label: "All time", matches: () => true },
};
type Period = keyof typeof PERIODS;

const label = (status: string) => status.charAt(0) + status.slice(1).toLowerCase().replace("_", " ");
const customer = ({ user }: Booking) => [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Unknown";
const vehicle = ({ car }: Booking) => (car ? `${car.brand} ${car.model}` : "Removed car");

function exportCsv(bookings: Booking[]) {
  const csv = Papa.unparse(
    bookings.map((booking) => ({
      Booking: booking.id,
      Customer: customer(booking),
      Email: booking.user?.email ?? "",
      Phone: booking.user?.phone ?? "",
      Car: vehicle(booking),
      City: booking.car?.city?.name ?? "",
      Start: format(new Date(booking.startDate), "yyyy-MM-dd"),
      End: format(new Date(booking.endDate), "yyyy-MM-dd"),
      Status: label(booking.status),
      Total: booking.totalPrice,
    })),
    // Customers choose their own names, so don't let one run as a spreadsheet formula.
    { escapeFormulae: true },
  );
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `carsgoo-bookings-${format(new Date(), "yyyy-MM-dd")}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

const AdminDashboard = () => {
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<Period>("all");

  useEffect(() => {
    bookingsApi
      .getAll()
      .then(setBookings)
      .catch((cause) => setError(errorMessage(cause, "Bookings didn't load. Refresh to try again.")));
  }, []);

  const shown = useMemo(() => {
    const now = new Date();
    return (bookings ?? []).filter((booking) => PERIODS[period].matches(new Date(booking.createdAt), now));
  }, [bookings, period]);

  const active = shown.filter((booking) => booking.status !== "CANCELLED");
  const stats = [
    ["Bookings", shown.length],
    ["Waiting for confirmation", shown.filter((booking) => booking.status === "PENDING").length],
    ["Value, excluding cancelled", formatPrice(active.reduce((sum, booking) => sum + booking.totalPrice, 0))],
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-2">Every booking across the platform</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(PERIODS) as Period[]).map((key) => (
            <Button
              key={key}
              size="sm"
              variant={period === key ? "default" : "outline"}
              aria-pressed={period === key}
              onClick={() => setPeriod(key)}
            >
              {PERIODS[key].label}
            </Button>
          ))}
          <Button size="sm" className="ml-auto gap-2" disabled={shown.length === 0} onClick={() => exportCsv(shown)}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {stats.map(([name, value]) => (
            <Card key={name} className="glass-card border-border/50">
              <CardHeader>
                <CardDescription>{name}</CardDescription>
                <CardTitle className="text-3xl">{bookings ? value : "–"}</CardTitle>
              </CardHeader>
            </Card>
          ))}
        </div>

        <Card className="glass-card border-border/50">
          <CardHeader>
            <CardTitle>Bookings</CardTitle>
            <CardDescription>Newest first, by the date they were made</CardDescription>
          </CardHeader>
          <CardContent>
            {error ? (
              <p role="alert" className="py-12 text-center text-red-500">
                {error}
              </p>
            ) : !bookings ? (
              <div className="flex justify-center py-12" role="status" aria-label="Loading bookings">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : shown.length === 0 ? (
              <p className="py-12 text-center text-muted-foreground">No bookings in this period.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Booking</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Car</TableHead>
                    <TableHead>Dates</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shown.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell className="font-medium">#{booking.id.slice(0, 8).toUpperCase()}</TableCell>
                      <TableCell>{customer(booking)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {booking.user?.email}
                        <br />
                        {booking.user?.phone}
                      </TableCell>
                      <TableCell>{vehicle(booking)}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        {format(new Date(booking.startDate), "d MMM")} to {format(new Date(booking.endDate), "d MMM yyyy")}
                      </TableCell>
                      <TableCell>
                        <Badge className={STATUS_STYLES[booking.status]}>{label(booking.status)}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">{formatPrice(booking.totalPrice)}</TableCell>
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

export default AdminDashboard;
