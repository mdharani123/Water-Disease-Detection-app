import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  BarChart3, 
  Plus, 
  Droplets, 
  Bell, 
  GraduationCap 
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";

const navigation = [
  { name: "Dashboard", href: "/", icon: BarChart3, shortName: "Home" },
  { name: "Report", href: "/report", icon: Plus, shortName: "Report" },
  { name: "Water", href: "/water-quality", icon: Droplets, shortName: "Water" },
  { name: "Alerts", href: "/alerts", icon: Bell, shortName: "Alerts", showBadge: true },
  { name: "Learn", href: "/education", icon: GraduationCap, shortName: "Learn" },
];

export default function MobileNav() {
  const [location] = useLocation();

  const { data: alerts } = useQuery({
    queryKey: ['/api/alerts'],
    queryFn: async () => {
      const response = await fetch('/api/alerts');
      if (!response.ok) throw new Error('Failed to fetch alerts');
      return response.json();
    }
  });

  const activeAlertCount = alerts?.filter((alert: any) => alert.isActive)?.length || 0;

  return (
    <nav className="mobile-nav bg-card border-t border-border md:hidden" data-testid="mobile-nav">
      <div className="flex items-center justify-around py-2">
        {navigation.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;
          
          return (
            <Link key={item.name} href={item.href}>
              <a
                className={cn(
                  "flex flex-col items-center py-2 px-3 transition-colors relative",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
                data-testid={`mobile-nav-${item.href.slice(1) || 'dashboard'}`}
              >
                <Icon className="text-lg mb-1 h-5 w-5" />
                <span className="text-xs">{item.shortName}</span>
                {item.showBadge && activeAlertCount > 0 && (
                  <div className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {activeAlertCount}
                  </div>
                )}
              </a>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
