import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Activity, 
  MapPin, 
  FlaskConical, 
  Clock, 
  TrendingUp, 
  AlertTriangle,
  Info,
  User,
  ExternalLink
} from "lucide-react";
import DiseaseChart from "@/components/charts/disease-chart";
import { useSyncStatus } from "@/hooks/use-sync";
import { format } from "date-fns";
import type { HealthCase, WaterQualityTest, Alert as AlertType } from "@shared/schema";

export default function Dashboard() {
  const { isOnline, lastSync, offlineCount } = useSyncStatus();

  const { data: healthStats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/health-cases/stats'],
    queryFn: async () => {
      const response = await fetch('/api/health-cases/stats?days=7');
      if (!response.ok) throw new Error('Failed to fetch stats');
      return response.json();
    }
  });

  const { data: waterStats, isLoading: waterStatsLoading } = useQuery({
    queryKey: ['/api/water-quality/stats'],
    queryFn: async () => {
      const response = await fetch('/api/water-quality/stats');
      if (!response.ok) throw new Error('Failed to fetch water stats');
      return response.json();
    }
  });

  const { data: recentCases, isLoading: casesLoading } = useQuery({
    queryKey: ['/api/health-cases'],
    queryFn: async () => {
      const response = await fetch('/api/health-cases?limit=5');
      if (!response.ok) throw new Error('Failed to fetch cases');
      return response.json() as Promise<HealthCase[]>;
    }
  });

  const { data: recentWaterTests, isLoading: waterTestsLoading } = useQuery({
    queryKey: ['/api/water-quality'],
    queryFn: async () => {
      const response = await fetch('/api/water-quality?limit=5');
      if (!response.ok) throw new Error('Failed to fetch water tests');
      return response.json() as Promise<WaterQualityTest[]>;
    }
  });

  const { data: activeAlerts, isLoading: alertsLoading } = useQuery({
    queryKey: ['/api/alerts'],
    queryFn: async () => {
      const response = await fetch('/api/alerts');
      if (!response.ok) throw new Error('Failed to fetch alerts');
      return response.json() as Promise<AlertType[]>;
    }
  });

  const { data: prediction } = useQuery({
    queryKey: ['/api/outbreak-prediction'],
    queryFn: async () => {
      const response = await fetch('/api/outbreak-prediction');
      if (!response.ok) throw new Error('Failed to fetch prediction');
      return response.json();
    }
  });

  const criticalAlerts = activeAlerts?.filter(alert => alert.severity === 'critical') || [];
  const riskAreas = new Set(recentCases?.map(c => c.location) || []).size;

  if (statsLoading || waterStatsLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-muted rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Critical Alert Banner */}
      {criticalAlerts.length > 0 && (
        <Alert className="mb-6 border-destructive bg-destructive text-destructive-foreground" data-testid="alert-critical">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <div>
              <p className="font-medium">{criticalAlerts[0].title}</p>
              <p className="text-sm opacity-90">{criticalAlerts[0].description}</p>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className="bg-background text-foreground hover:bg-muted"
              data-testid="button-view-alert-details"
            >
              View Details <ExternalLink className="ml-1 h-3 w-3" />
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <Card data-testid="card-total-cases">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Cases (7 days)</p>
                <p className="text-2xl font-bold text-foreground">{healthStats?.totalCases || 0}</p>
              </div>
              <div className="bg-primary/10 p-3 rounded-full">
                <Activity className="text-primary h-5 w-5" />
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              <span className="text-destructive">↑ 12%</span> from last week
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-risk-areas">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">High Risk Areas</p>
                <p className="text-2xl font-bold text-foreground">{riskAreas}</p>
              </div>
              <div className="bg-accent/10 p-3 rounded-full">
                <MapPin className="text-accent h-5 w-5" />
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              <span className="text-accent">Based on recent cases</span>
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-water-tests">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Water Safety Index</p>
                <p className="text-2xl font-bold text-foreground">{waterStats?.overallSafetyIndex || 0}%</p>
              </div>
              <div className="bg-secondary/10 p-3 rounded-full">
                <FlaskConical className="text-secondary h-5 w-5" />
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              <span className={waterStats?.overallSafetyIndex < 70 ? "text-destructive" : "text-green-600"}>
                {waterStats?.overallSafetyIndex < 70 ? "Needs attention" : "Good quality"}
              </span>
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-response-time">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Sync Status</p>
                <p className="text-2xl font-bold text-foreground">{isOnline ? "Online" : "Offline"}</p>
              </div>
              <div className={`p-3 rounded-full ${isOnline ? 'bg-green-100' : 'bg-orange-100'}`}>
                <Clock className={`h-5 w-5 ${isOnline ? 'text-green-600' : 'text-orange-600'}`} />
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {offlineCount > 0 ? (
                <span className="text-orange-600">{offlineCount} items pending sync</span>
              ) : (
                <span className="text-green-600">All data synchronized</span>
              )}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Disease Chart */}
        <div className="lg:col-span-2">
          <DiseaseChart data={healthStats} isLoading={statsLoading} />
        </div>

        {/* Quick Actions */}
        <Card data-testid="card-quick-actions">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full justify-start" data-testid="button-report-case">
              <Activity className="mr-2 h-4 w-4" />
              Report New Case
            </Button>
            <Button variant="outline" className="w-full justify-start" data-testid="button-water-test">
              <FlaskConical className="mr-2 h-4 w-4" />
              Log Water Test
            </Button>
            <Button variant="outline" className="w-full justify-start" data-testid="button-send-alert">
              <AlertTriangle className="mr-2 h-4 w-4" />
              Send Alert
            </Button>
            <Button variant="outline" className="w-full justify-start" data-testid="button-sync-data">
              <TrendingUp className="mr-2 h-4 w-4" />
              Sync Offline Data
            </Button>

            {/* Offline Status */}
            <div className="mt-6 p-4 bg-muted/50 rounded-lg">
              <h4 className="font-medium text-foreground mb-2">Offline Status</h4>
              <p className="text-sm text-muted-foreground mb-3">
                {offlineCount} entries stored offline
              </p>
              <Progress value={isOnline ? 100 : 0} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">
                Last sync: {lastSync ? format(lastSync, 'MMM d, h:mm a') : 'Never'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Cases */}
        <Card data-testid="card-recent-cases">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Recent Cases
              <Button variant="ghost" size="sm" data-testid="button-view-all-cases">
                View All <ExternalLink className="ml-1 h-3 w-3" />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {casesLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse flex items-start space-x-3 p-3 bg-muted/20 rounded-lg">
                    <div className="w-8 h-8 bg-muted rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-muted rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : recentCases?.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">No recent cases reported</p>
            ) : (
              <div className="space-y-4">
                {recentCases?.map((healthCase) => (
                  <div key={healthCase.id} className="flex items-start space-x-3 p-3 bg-muted/20 rounded-lg" data-testid={`case-${healthCase.id}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium text-white ${
                      healthCase.severity === 'severe' ? 'bg-destructive' : 
                      healthCase.severity === 'moderate' ? 'bg-accent' : 'bg-chart-3'
                    }`}>
                      <User className="h-3 w-3" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-foreground">
                          {healthCase.disease.replace('_', ' ').toUpperCase()} - {healthCase.location}
                        </p>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(healthCase.createdAt), 'h:mm a')}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Patient: {healthCase.patientGender}, {healthCase.patientAge} years, {healthCase.severity} severity
                      </p>
                      <Badge variant="outline" className="text-xs mt-1">
                        {healthCase.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Water Quality Panel */}
        <Card data-testid="card-water-quality">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Water Quality Status
              <Button variant="ghost" size="sm" data-testid="button-view-water-quality">
                View All <ExternalLink className="ml-1 h-3 w-3" />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Overall Quality Index</span>
                <span className="text-lg font-semibold text-foreground">{waterStats?.overallSafetyIndex || 0}%</span>
              </div>
              <Progress value={waterStats?.overallSafetyIndex || 0} className="h-3" />
            </div>

            {waterTestsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-muted rounded-full"></div>
                      <div className="h-4 bg-muted rounded w-24"></div>
                    </div>
                    <div className="h-3 bg-muted rounded w-12"></div>
                  </div>
                ))}
              </div>
            ) : recentWaterTests?.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">No water tests recorded</p>
            ) : (
              <div className="space-y-3">
                {recentWaterTests?.map((test) => (
                  <div key={test.id} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg" data-testid={`water-test-${test.id}`}>
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${
                        test.safetyStatus === 'safe' ? 'bg-green-500' :
                        test.safetyStatus === 'caution' ? 'bg-yellow-500' : 'bg-red-500'
                      }`}></div>
                      <div>
                        <p className="font-medium text-foreground">{test.location}</p>
                        <p className="text-xs text-muted-foreground">
                          pH: {test.pH || 'N/A'}, {test.ecoli ? 'E.coli detected' : 'E.coli safe'}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(test.createdAt), 'h:mm a')}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <Button variant="outline" className="w-full mt-4" data-testid="button-add-water-test">
              <FlaskConical className="mr-2 h-4 w-4" />
              Add New Test Result
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Outbreak Prediction */}
      {prediction && (
        <Card className="mt-6" data-testid="card-prediction">
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="mr-2 h-5 w-5" />
              Outbreak Risk Assessment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <Badge 
                variant={
                  prediction.riskLevel === 'critical' ? 'destructive' :
                  prediction.riskLevel === 'high' ? 'destructive' :
                  prediction.riskLevel === 'medium' ? 'default' : 'secondary'
                }
                className="text-sm"
              >
                {prediction.riskLevel.toUpperCase()} RISK
              </Badge>
              <span className="text-lg font-semibold">{prediction.riskScore}/100</span>
            </div>
            <Progress value={prediction.riskScore} className="mb-4" />
            
            {prediction.factors?.length > 0 && (
              <div className="mb-4">
                <h4 className="font-medium mb-2">Risk Factors:</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  {prediction.factors.map((factor: string, index: number) => (
                    <li key={index} className="flex items-center">
                      <AlertTriangle className="h-3 w-3 mr-2 text-amber-500" />
                      {factor}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            {prediction.recommendations?.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">Recommendations:</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  {prediction.recommendations.map((rec: string, index: number) => (
                    <li key={index} className="flex items-center">
                      <Info className="h-3 w-3 mr-2 text-blue-500" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
