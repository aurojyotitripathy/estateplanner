import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/theme-toggle";
import { 
  Calendar, 
  Video, 
  Settings, 
  LogOut, 
  Clock,
  CheckCircle2,
  ArrowRight,
  Shield
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";
import type { Registration, Webinar } from "@shared/schema";

interface RegistrationWithWebinar extends Registration {
  webinar: Webinar;
}

export default function CustomerPortal() {
  const { user, isLoading: authLoading, isAuthenticated, logout } = useAuth();
  const [location] = useLocation();

  const { data: registrations, isLoading: registrationsLoading } = useQuery<RegistrationWithWebinar[]>({
    queryKey: ["/api/customer/registrations"],
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      window.location.href = "/api/login";
    }
  }, [authLoading, isAuthenticated]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Skeleton className="h-8 w-32" />
      </div>
    );
  }

  const upcomingRegistrations = registrations?.filter(
    r => new Date(r.webinar.date) >= new Date() && r.status !== "CANCELLED"
  ) || [];
  
  const pastRegistrations = registrations?.filter(
    r => new Date(r.webinar.date) < new Date()
  ) || [];

  const initials = user ? 
    `${user.firstName?.charAt(0) || ""}${user.lastName?.charAt(0) || ""}`.toUpperCase() || "U" 
    : "U";

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Shield className="h-5 w-5" />
              </div>
              <span className="font-serif text-xl font-semibold hidden sm:inline-block">
                EstatePlan Pro
              </span>
            </Link>

            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Link href="/account/settings">
                <Button variant="ghost" size="icon" data-testid="button-settings">
                  <Settings className="h-4 w-4" />
                </Button>
              </Link>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => logout()}
                data-testid="button-logout"
              >
                <LogOut className="h-4 w-4" />
              </Button>
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.profileImageUrl || undefined} />
                <AvatarFallback className="bg-primary/10 text-primary text-xs">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="font-serif text-3xl font-bold mb-2">
            Welcome back, {user?.firstName || "there"}!
          </h1>
          <p className="text-muted-foreground">
            Manage your webinar registrations and account settings.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Upcoming Webinars */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Calendar className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle>Upcoming Webinars</CardTitle>
                </div>
                <Link href="/webinars">
                  <Button variant="ghost" size="sm" className="gap-1">
                    Browse More
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {registrationsLoading ? (
                  <div className="space-y-3">
                    {[...Array(2)].map((_, i) => (
                      <Skeleton key={i} className="h-20 w-full" />
                    ))}
                  </div>
                ) : upcomingRegistrations.length === 0 ? (
                  <div className="text-center py-8">
                    <Video className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground mb-4">
                      You haven't registered for any upcoming webinars yet.
                    </p>
                    <Link href="/webinars">
                      <Button variant="outline" size="sm">
                        Explore Webinars
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {upcomingRegistrations.map((reg) => (
                      <div
                        key={reg.id}
                        className="flex items-center gap-4 p-4 rounded-lg border border-border hover-elevate"
                        data-testid={`registration-${reg.id}`}
                      >
                        <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                          <Video className="h-6 w-6 text-accent" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium truncate">{reg.webinar.title}</h4>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {format(new Date(reg.webinar.date), "MMM d, yyyy")}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {format(new Date(reg.webinar.date), "h:mm a")}
                            </span>
                          </div>
                        </div>
                        <Badge 
                          variant="secondary"
                          className={
                            reg.status === "CONFIRMED" || reg.status === "PAID"
                              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                              : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                          }
                        >
                          {reg.status === "PAID" ? "Confirmed" : reg.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Past Webinars */}
            {pastRegistrations.length > 0 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                      <CheckCircle2 className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <CardTitle className="text-muted-foreground">Past Webinars</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {pastRegistrations.slice(0, 5).map((reg) => (
                      <div
                        key={reg.id}
                        className="flex items-center gap-4 p-4 rounded-lg border border-border opacity-60"
                      >
                        <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                          <Video className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium truncate">{reg.webinar.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(reg.webinar.date), "MMMM d, yyyy")}
                          </p>
                        </div>
                        <Badge variant="outline" className="text-muted-foreground">
                          Completed
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profile Card */}
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center">
                  <Avatar className="h-20 w-20 mb-4">
                    <AvatarImage src={user?.profileImageUrl || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xl">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <h3 className="font-semibold text-lg">
                    {user?.firstName} {user?.lastName}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">{user?.email}</p>
                  <Link href="/customer/settings" className="w-full">
                    <Button variant="outline" className="w-full gap-2">
                      <Settings className="h-4 w-4" />
                      Edit Profile
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Your Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Upcoming Webinars</span>
                  <span className="font-semibold">{upcomingRegistrations.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Attended</span>
                  <span className="font-semibold">{pastRegistrations.length}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
