import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Dashboard from "@/pages/dashboard";
import ReportCase from "@/pages/report-case";
import WaterQuality from "@/pages/water-quality";
import Alerts from "@/pages/alerts";
import Education from "@/pages/education";
import Analytics from "@/pages/analytics";
import NotFound from "@/pages/not-found";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import MobileNav from "@/components/layout/mobile-nav";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useLocation } from "wouter";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/report" component={ReportCase} />
      <Route path="/water-quality" component={WaterQuality} />
      <Route path="/alerts" component={Alerts} />
      <Route path="/education" component={Education} />
      <Route path="/analytics" component={Analytics} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [location, setLocation] = useLocation();

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background">
          <Header />
          <div className="flex">
            <Sidebar />
            <main className="flex-1 main-content">
              <Router />
            </main>
          </div>
          <MobileNav />
          
          {/* Floating Action Button */}
          <Button
            size="lg"
            className="fixed bottom-20 md:bottom-6 right-6 w-14 h-14 rounded-full shadow-lg hover:shadow-xl z-40"
            onClick={() => setLocation('/report')}
            data-testid="button-quick-report"
          >
            <Plus className="h-6 w-6" />
          </Button>
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
