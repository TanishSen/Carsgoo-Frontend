import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { homeFor, useAuth } from "@/contexts/AuthContext";
import { errorMessage } from "@/lib/api";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, login, register } = useAuth();
  const [creating, setCreating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const from: string | undefined = location.state?.from;

  if (user && !submitting) return <Navigate to={from ?? homeFor(user.role)} replace />;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const field = (name: string) => String(form.get(name) ?? "").trim();
    const password = String(form.get("password") ?? "");

    setError(null);
    setSubmitting(true);
    try {
      const account = creating
        ? await register({
            email: field("email"),
            password,
            firstName: field("firstName"),
            lastName: field("lastName"),
            phone: field("phone") || undefined,
          })
        : await login(field("email"), password);
      navigate(from ?? homeFor(account.role), { replace: true });
    } catch (cause) {
      setError(errorMessage(cause, "We couldn't reach the server. Try again in a minute."));
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-lg glass-card border-border/50">
        <CardHeader className="space-y-1 text-center">
          <Link to="/" className="mb-4 text-3xl font-bold text-primary">
            Carsgoo
          </Link>
          <CardTitle className="text-2xl font-bold">{creating ? "Create your account" : "Welcome back"}</CardTitle>
          <CardDescription>
            {creating ? "Book cars and keep track of your trips" : "Log in to book cars and manage your trips"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {creating && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First name</Label>
                    <Input id="firstName" name="firstName" autoComplete="given-name" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last name</Label>
                    <Input id="lastName" name="lastName" autoComplete="family-name" required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone (optional)</Label>
                  <Input id="phone" name="phone" type="tel" autoComplete="tel" />
                </div>
              </>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" autoComplete="email" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete={creating ? "new-password" : "current-password"}
                minLength={creating ? 8 : undefined}
                maxLength={72}
                aria-describedby={creating ? "password-hint" : undefined}
                required
              />
              {creating && (
                <p id="password-hint" className="text-xs text-muted-foreground">
                  At least 8 characters
                </p>
              )}
            </div>
            {error && (
              <p role="alert" className="text-sm text-red-500">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "One moment…" : creating ? "Create account" : "Log in"}
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {creating ? "Already have an account?" : "New to Carsgoo?"}{" "}
            <button
              type="button"
              className="font-medium text-primary hover:underline"
              onClick={() => {
                setCreating(!creating);
                setError(null);
              }}
            >
              {creating ? "Log in" : "Create an account"}
            </button>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
