import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  BarChart3, 
  Plus, 
  Droplets, 
  Bell, 
  GraduationCap, 
  TrendingUp,
  Activity
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";

const navigation = [
  { name: "Dashboard", href: "/", icon: BarChart3 },
  { name: "Report Case", href: "/report", icon: Plus },
  { name: "Water Quality", href: "/water-quality", icon: Droplets },
  { name: "Alerts", href: "/alerts", icon: Bell, showBadge: true },
  { name: "Education", href: "/education", icon: GraduationCap },
  { name: "Analytics", href: "/analytics", icon: TrendingUp },
];

export default function Sidebar() {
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
    <aside className="hidden md:flex md:flex-col md:w-64 bg-card border-r border-border min-h-screen" data-testid="sidebar">
      <nav className="flex-1 p-4 space-y-2">
        {navigation.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;
          
          return (
            <Link key={item.name} href={item.href}>
              <a
                className={cn(
                  "flex items-center space-x-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
                data-testid={`nav-${item.href.slice(1) || 'dashboard'}`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.name}</span>
                {item.showBadge && activeAlertCount > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="ml-auto text-xs px-2 py-1"
                    data-testid="badge-alert-count"
                  >
                    {activeAlertCount}
                  </Badge>
                )}
              </a>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
