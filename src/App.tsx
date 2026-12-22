import { lazy, Suspense, type ReactNode } from "react";
import { PageLoader, RequireRole } from "@/components/RequireRole";
import { AuthProvider } from "@/contexts/AuthContext";
import type { Role } from "@/lib/api";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Vehicles from "./pages/Vehicles";
import VehicleDetails from "./pages/VehicleDetails";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import CitiesPage from "./pages/CitiesPage";
import NotFound from "./pages/NotFound";

// Most visitors never open the dashboards, so they load on demand.
const CustomerDashboard = lazy(() => import("./pages/CustomerDashboard"));
const WorkerDashboard = lazy(() => import("./pages/WorkerDashboard"));
const WorkerBookings = lazy(() => import("./pages/WorkerBookings"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminCars = lazy(() => import("./pages/AdminCars"));

const queryClient = new QueryClient();

const only = (...roles: Role[]) => (page: ReactNode) => (
  <RequireRole roles={roles}>
    <Suspense fallback={<PageLoader />}>{page}</Suspense>
  </RequireRole>
);
const customer = only("CUSTOMER");
const staff = only("WORKER", "ADMIN");
const admin = only("ADMIN");

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/vehicles" element={<Vehicles />} />
          <Route path="/vehicle/:id" element={<VehicleDetails />} />
          <Route path="/cities" element={<CitiesPage />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          
          {/* Dashboard Routes */}
          <Route path="/dashboard" element={customer(<CustomerDashboard />)} />
          <Route path="/dashboard/worker" element={staff(<WorkerDashboard />)} />
          <Route path="/dashboard/worker/bookings" element={staff(<WorkerBookings />)} />
          <Route path="/dashboard/admin" element={admin(<AdminDashboard />)} />
          <Route path="/dashboard/admin/cars" element={admin(<AdminCars />)} />
          
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
