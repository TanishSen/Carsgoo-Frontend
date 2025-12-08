import { ReactNode, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Car,
  Users,
  FileText,
  Calendar,
  LogOut,
  Home,
} from "lucide-react";

interface DashboardLayoutProps {
  children: ReactNode;
}

interface NavItem {
  title: string;
  href: string;
  icon: any;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const userRole = localStorage.getItem("userRole");
    if (!userRole) {
      navigate("/login");
    } else {
      setRole(userRole);
    }
  }, [navigate]);

  const handleLogout = () => {
    // Clear all user-related data
    localStorage.removeItem("userRole");
    localStorage.removeItem("userId");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userFirstName");
    localStorage.removeItem("userLastName");
    localStorage.removeItem("userPhone");
    navigate("/login");
  };

  const getNavItems = (): NavItem[] => {
    switch (role) {
      case "customer":
        return [
          { title: "Home", href: "/", icon: Home },
          { title: "My Bookings", href: "/dashboard", icon: Calendar },
        ];
      case "worker":
        return [
          { title: "Home", href: "/", icon: Home },
          { title: "Manage Cars", href: "/dashboard/worker", icon: Car },
          { title: "View Bookings", href: "/dashboard/worker/bookings", icon: Calendar },
        ];
      case "admin":
        return [
          { title: "Home", href: "/", icon: Home },
          { title: "Dashboard", href: "/dashboard/admin", icon: LayoutDashboard },
          { title: "Manage Users", href: "/dashboard/admin/users", icon: Users },
          { title: "Manage Cars", href: "/dashboard/admin/cars", icon: Car },
          { title: "Reports", href: "/dashboard/admin/reports", icon: FileText },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  const getRoleTitle = () => {
    switch (role) {
      case "customer":
        return "Customer Portal";
      case "worker":
        return "Worker Portal";
      case "admin":
        return "Admin Portal";
      default:
        return "Dashboard";
    }
  };

  if (!role) return null;

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="w-64 glass-dark border-r border-border/20 flex flex-col">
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
        <div className="container mx-auto p-6 max-w-7xl">
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
