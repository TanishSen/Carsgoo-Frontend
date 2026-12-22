import type { ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Car,
  Calendar,
  LogOut,
  Home,
  type LucideIcon,
} from "lucide-react";

interface DashboardLayoutProps {
  children: ReactNode;
}

interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const role = user?.role;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getNavItems = (): NavItem[] => {
    switch (role) {
      case "CUSTOMER":
        return [
          { title: "Home", href: "/", icon: Home },
          { title: "My Bookings", href: "/dashboard", icon: Calendar },
        ];
      case "WORKER":
        return [
          { title: "Home", href: "/", icon: Home },
          { title: "Manage Cars", href: "/dashboard/worker", icon: Car },
          { title: "View Bookings", href: "/dashboard/worker/bookings", icon: Calendar },
        ];
      case "ADMIN":
        return [
          { title: "Home", href: "/", icon: Home },
          { title: "Dashboard", href: "/dashboard/admin", icon: LayoutDashboard },
          { title: "Manage Cars", href: "/dashboard/admin/cars", icon: Car },
          { title: "Bookings", href: "/dashboard/worker/bookings", icon: Calendar },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  const getRoleTitle = () => {
    switch (role) {
      case "CUSTOMER":
        return "Customer Portal";
      case "WORKER":
        return "Worker Portal";
      case "ADMIN":
        return "Admin Portal";
      default:
        return "Dashboard";
    }
  };

  if (!role) return null;

  return (
    <div className="flex flex-col md:flex-row h-screen">
      {/* Top bar on phones */}
      <header className="md:hidden glass-dark border-b border-border/20 p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xl font-bold text-primary">Carsgoo</span>
          <Button onClick={handleLogout} variant="ghost" size="sm" className="text-red-500">
            Logout
          </Button>
        </div>
        <nav className="flex gap-1 overflow-x-auto">
          {navItems.map(({ title, href }) => (
            <Button
              key={href}
              asChild
              size="sm"
              variant={location.pathname === href ? "secondary" : "ghost"}
              className={cn(location.pathname === href && "bg-primary/10 text-primary")}
            >
              <Link to={href}>{title}</Link>
            </Button>
          ))}
        </nav>
      </header>

      {/* Sidebar */}
      <aside className="hidden md:flex w-64 glass-dark border-r border-border/20 flex-col">
        <div className="p-6 border-b border-border/20">
          <h1 className="text-2xl font-bold text-primary">Carsgoo</h1>
          <p className="text-sm text-muted-foreground mt-1">{getRoleTitle()}</p>
        </div>

        <ScrollArea className="flex-1 px-3 py-4">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              
              return (
                <Link key={item.href} to={item.href}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    className={cn(
                      "w-full justify-start",
                      isActive && "bg-primary/10 text-primary hover:bg-primary/20"
                    )}
                  >
                    <Icon className="mr-2 h-4 w-4" />
                    {item.title}
                  </Button>
                </Link>
              );
            })}
          </nav>
        </ScrollArea>

        <div className="p-4 border-t border-border/20">
          <Button
            onClick={handleLogout}
            variant="outline"
            className="w-full justify-start text-red-500 hover:text-red-400 hover:bg-red-500/10 border-red-500/30"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="container mx-auto p-4 md:p-6 max-w-7xl">
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
