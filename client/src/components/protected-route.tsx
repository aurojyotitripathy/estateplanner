import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import type { UserProfile } from "@shared/schema";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: "CUSTOMER" | "ADMIN";
  redirectTo?: string;
}

export function ProtectedRoute({ 
  children, 
  requiredRole,
  redirectTo = "/"
}: ProtectedRouteProps) {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const { data: profile, isLoading: profileLoading } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
    enabled: isAuthenticated,
  });

  const isLoading = authLoading || (isAuthenticated && profileLoading);

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      setLocation(redirectTo);
      return;
    }

    if (requiredRole === "ADMIN" && profile?.role !== "ADMIN") {
      setLocation("/account");
      return;
    }

    if (profile?.isActive === false) {
      setLocation("/");
      return;
    }
  }, [user, profile, isLoading, requiredRole, redirectTo, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (requiredRole === "ADMIN" && profile?.role !== "ADMIN") {
    return null;
  }

  if (profile?.isActive === false) {
    return null;
  }

  return <>{children}</>;
}
