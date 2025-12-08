import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (role: "customer" | "worker" | "admin") => {
    // Store role and userId in localStorage for prototype
    localStorage.setItem("userRole", role);
    
    // Generate a mock userId based on role (in production, this would come from API)
    const mockUserIds = {
      customer: "customer-demo-user-id-001",
      worker: "worker-demo-user-id-001",
      admin: "admin-demo-user-id-001"
    };
    localStorage.setItem("userId", mockUserIds[role]);
    
    // Store mock user details
    const mockUserDetails = {
      customer: {
        email: email || "customer@carsgoo.com",
        firstName: "Demo",
        lastName: "Customer",
        phone: "+91 98765 43210"
      },
      worker: {
        email: email || "worker@carsgoo.com",
        firstName: "Demo",
        lastName: "Worker",
        phone: "+91 98765 43211"
      },
      admin: {
        email: email || "admin@carsgoo.com",
        firstName: "Demo",
        lastName: "Admin",
        phone: "+91 98765 43212"
      }
    };
    localStorage.setItem("userEmail", mockUserDetails[role].email);
    localStorage.setItem("userFirstName", mockUserDetails[role].firstName);
    localStorage.setItem("userLastName", mockUserDetails[role].lastName);
    localStorage.setItem("userPhone", mockUserDetails[role].phone);
    
    // Navigate based on role
    switch (role) {
      case "customer":
        navigate("/dashboard");
        break;
      case "worker":
        navigate("/dashboard/worker");
        break;
      case "admin":
        navigate("/dashboard/admin");
        break;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-lg glass-card border-border/50">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <h1 className="text-3xl font-bold text-primary">Carsgoo</h1>
          </div>
          <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
          <CardDescription>
            Enter your credentials to access your dashboard
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="pt-4 space-y-2">
            <p className="text-sm text-muted-foreground text-center mb-3">
              Demo Login (Select your role):
            </p>
            <Button
              onClick={() => handleLogin("customer")}
              className="w-full"
              variant="default"
            >
              Login as Customer
            </Button>
            <Button
              onClick={() => handleLogin("worker")}
              className="w-full"
              variant="secondary"
            >
              Login as Worker
            </Button>
            <Button
              onClick={() => handleLogin("admin")}
              className="w-full"
              variant="outline"
            >
              Login as Admin
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
