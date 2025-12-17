import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import type { UserProfile } from "@shared/schema";

import LandingPage from "@/pages/landing";
import BrowsePage from "@/pages/browse";
import VideoPage from "@/pages/video";
import UploadPage from "@/pages/upload";
import DashboardPage from "@/pages/dashboard";
import ProfilePage from "@/pages/profile";
import OnboardingPage from "@/pages/onboarding";
import NotFound from "@/pages/not-found";

function AuthenticatedRouter() {
  const { user, isLoading, isAuthenticated } = useAuth();

  const { data: userProfile, isLoading: profileLoading } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
    enabled: isAuthenticated,
  });

  if (isLoading || (isAuthenticated && profileLoading)) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LandingPage />;
  }

  if (isAuthenticated && !userProfile) {
    return <OnboardingPage />;
  }

  return (
    <Switch>
      <Route path="/" component={BrowsePage} />
      <Route path="/browse" component={BrowsePage} />
      <Route path="/video/:id" component={VideoPage} />
      <Route path="/upload" component={UploadPage} />
      <Route path="/dashboard" component={DashboardPage} />
      <Route path="/profile" component={ProfilePage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <AuthenticatedRouter />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
