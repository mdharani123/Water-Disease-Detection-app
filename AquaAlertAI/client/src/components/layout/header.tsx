import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Heart, Globe } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useSyncStatus } from "@/hooks/use-sync";

export default function Header() {
  const { currentLanguage, setLanguage, t } = useLanguage();
  const { isOnline, lastSync } = useSyncStatus();

  // Mock user data - in real app, get from auth context
  const user = {
    name: "Ravi Kumar",
    role: "Health Worker",
    initials: "RK"
  };

  return (
    <header className="bg-card border-b border-border sticky top-0 z-40" data-testid="header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Title */}
          <div className="flex items-center space-x-4">
            <Heart className="text-primary text-2xl h-6 w-6" />
            <div>
              <h1 className="text-lg font-semibold text-foreground">NER Health Monitor</h1>
              <p className="text-xs text-muted-foreground hidden sm:block">
                Water-borne Disease Surveillance
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Sync Status Indicator */}
            <div className="flex items-center space-x-2" data-testid="sync-status">
              <div 
                className={`w-3 h-3 rounded-full pulse-animation ${
                  isOnline ? 'online-indicator' : 'offline-indicator'
                }`}
              ></div>
              <span className="text-sm text-muted-foreground hidden sm:inline">
                {isOnline ? t("online") : t("offline")}
              </span>
            </div>
            
            {/* Language Selector */}
            <Select value={currentLanguage} onValueChange={setLanguage}>
              <SelectTrigger className="w-32 sm:w-48" data-testid="select-language">
                <div className="flex items-center space-x-2">
                  <Globe className="h-4 w-4" />
                  <SelectValue />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="as">অসমীয়া</SelectItem>
                <SelectItem value="bn">বাংলা</SelectItem>
                <SelectItem value="mai">मैथिली</SelectItem>
              </SelectContent>
            </Select>
            
            {/* User Profile */}
            <div className="flex items-center space-x-2" data-testid="user-profile">
              <Avatar className="w-8 h-8">
                <AvatarFallback className="bg-primary text-primary-foreground text-sm font-medium">
                  {user.initials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-foreground">{user.name}</p>
                <p className="text-xs text-muted-foreground">{user.role}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
