import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { ProtectedRoute } from "@/components/protected-route";
import { Suspense, lazy } from "react";
import { Loader2 } from "lucide-react";
import NotFound from "@/pages/not-found";

// Public pages (loaded immediately)
import HomePage from "@/pages/home";
import EducationPage from "@/pages/education";
import WebinarsPage from "@/pages/webinars";
import WebinarDetailPage from "@/pages/webinar-detail";
import RegistrationSuccessPage from "@/pages/registration-success";

// Dashboard redirect
import DashboardPage from "@/pages/dashboard";

// Account pages (lazy loaded for authenticated users)
const AccountPortal = lazy(() => import("@/pages/account/index"));
const AccountSettings = lazy(() => import("@/pages/account/settings"));

// Console pages (lazy loaded - only loads for admins)
const ConsoleDashboard = lazy(() => import("@/pages/console/index"));
const ConsoleUsers = lazy(() => import("@/pages/console/users"));
const ConsoleWebinars = lazy(() => import("@/pages/console/webinars"));
const ConsoleSettings = lazy(() => import("@/pages/console/settings"));
const ConsoleAppSetup = lazy(() => import("@/pages/console/app-setup"));

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}

function Router() {
  return (
    <Switch>
      {/* Public pages */}
      <Route path="/" component={HomePage} />
      <Route path="/education" component={EducationPage} />
      <Route path="/webinars" component={WebinarsPage} />
      <Route path="/webinars/:id" component={WebinarDetailPage} />
      <Route path="/registration/success/:id" component={RegistrationSuccessPage} />

      {/* Dashboard redirect based on role */}
      <Route path="/dashboard" component={DashboardPage} />

      {/* Account pages (protected - requires authentication) */}
      <Route path="/account">
        <ProtectedRoute>
          <Suspense fallback={<LoadingFallback />}>
            <AccountPortal />
          </Suspense>
        </ProtectedRoute>
      </Route>
      <Route path="/account/settings">
        <ProtectedRoute>
          <Suspense fallback={<LoadingFallback />}>
            <AccountSettings />
          </Suspense>
        </ProtectedRoute>
      </Route>

      {/* Console pages (protected - requires admin role) */}
      <Route path="/console">
        <ProtectedRoute requiredRole="ADMIN">
          <Suspense fallback={<LoadingFallback />}>
            <ConsoleDashboard />
          </Suspense>
        </ProtectedRoute>
      </Route>
      <Route path="/console/users">
        <ProtectedRoute requiredRole="ADMIN">
          <Suspense fallback={<LoadingFallback />}>
            <ConsoleUsers />
          </Suspense>
        </ProtectedRoute>
      </Route>
      <Route path="/console/webinars">
        <ProtectedRoute requiredRole="ADMIN">
          <Suspense fallback={<LoadingFallback />}>
            <ConsoleWebinars />
          </Suspense>
        </ProtectedRoute>
      </Route>
      <Route path="/console/settings">
        <ProtectedRoute requiredRole="ADMIN">
          <Suspense fallback={<LoadingFallback />}>
            <ConsoleSettings />
          </Suspense>
        </ProtectedRoute>
      </Route>
      <Route path="/console/app-setup">
        <ProtectedRoute requiredRole="ADMIN">
          <Suspense fallback={<LoadingFallback />}>
            <ConsoleAppSetup />
          </Suspense>
        </ProtectedRoute>
      </Route>

      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
