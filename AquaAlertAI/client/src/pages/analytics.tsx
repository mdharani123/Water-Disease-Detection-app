import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  MapPin, 
  Calendar,
  AlertTriangle,
  Users,
  Droplets
} from "lucide-react";
import { useState } from "react";
import { format, subDays, subMonths } from "date-fns";

const TIME_RANGES = [
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 3 months" },
  { value: "365", label: "Last year" },
];

export default function Analytics() {
  const [timeRange, setTimeRange] = useState("30");

  const { data: healthStats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/health-cases/stats', timeRange],
    queryFn: async () => {
      const response = await fetch(`/api/health-cases/stats?days=${timeRange}`);
      if (!response.ok) throw new Error('Failed to fetch health statistics');
      return response.json();
    }
  });

  const { data: waterStats, isLoading: waterStatsLoading } = useQuery({
    queryKey: ['/api/water-quality/stats'],
    queryFn: async () => {
      const response = await fetch('/api/water-quality/stats');
      if (!response.ok) throw new Error('Failed to fetch water statistics');
      return response.json();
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

  const { data: recentCases } = useQuery({
    queryKey: ['/api/health-cases'],
    queryFn: async () => {
      const response = await fetch('/api/health-cases?limit=100');
      if (!response.ok) throw new Error('Failed to fetch cases');
      return response.json();
    }
  });

  // Calculate location-based statistics
  const locationStats = recentCases?.reduce((acc: any, healthCase: any) => {
    const location = healthCase.location;
    if (!acc[location]) {
      acc[location] = { total: 0, severe: 0, diseases: {} };
    }
    acc[location].total += 1;
    if (healthCase.severity === 'severe') {
      acc[location].severe += 1;
    }
    if (!acc[location].diseases[healthCase.disease]) {
      acc[location].diseases[healthCase.disease] = 0;
    }
    acc[location].diseases[healthCase.disease] += 1;
    return acc;
  }, {}) || {};

  const topRiskAreas = Object.entries(locationStats)
    .map(([location, stats]: [string, any]) => ({
      location,
      total: stats.total,
      severe: stats.severe,
      riskScore: Math.round((stats.severe / stats.total) * 100),
    }))
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 5);

  const diseaseDistribution = healthStats?.diseaseBreakdown || [];
  const severityDistribution = healthStats?.severityBreakdown || [];

  const getRiskLevel = (score: number) => {
    if (score >= 80) return { level: "Critical", color: "bg-red-500", textColor: "text-red-600" };
    if (score >= 60) return { level: "High", color: "bg-orange-500", textColor: "text-orange-600" };
    if (score >= 40) return { level: "Medium", color: "bg-yellow-500", textColor: "text-yellow-600" };
    return { level: "Low", color: "bg-green-500", textColor: "text-green-600" };
  };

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Health Analytics</h1>
          <p className="text-muted-foreground">Comprehensive health data analysis and insights</p>
        </div>
        
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-48" data-testid="select-time-range">
            <SelectValue placeholder="Select time range" />
          </SelectTrigger>
          <SelectContent>
            {TIME_RANGES.map((range) => (
              <SelectItem key={range.value} value={range.value}>
                {range.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <Card data-testid="metric-total-cases">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Cases</p>
                <p className="text-2xl font-bold text-foreground">{healthStats?.totalCases || 0}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Last {timeRange} days
                </p>
              </div>
              <div className="bg-primary/10 p-3 rounded-full">
                <Activity className="text-primary h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="metric-outbreak-risk">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Outbreak Risk</p>
                <p className="text-2xl font-bold text-foreground">{prediction?.riskScore || 0}%</p>
                <Badge 
                  variant="outline"
                  className={`mt-1 ${getRiskLevel(prediction?.riskScore || 0).textColor}`}
                >
                  {getRiskLevel(prediction?.riskScore || 0).level}
                </Badge>
              </div>
              <div className="bg-destructive/10 p-3 rounded-full">
                <AlertTriangle className="text-destructive h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="metric-affected-areas">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Affected Areas</p>
                <p className="text-2xl font-bold text-foreground">{Object.keys(locationStats).length}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Unique locations
                </p>
              </div>
              <div className="bg-accent/10 p-3 rounded-full">
                <MapPin className="text-accent h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="metric-water-safety">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Water Safety</p>
                <p className="text-2xl font-bold text-foreground">{waterStats?.overallSafetyIndex || 0}%</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Overall index
                </p>
              </div>
              <div className="bg-secondary/10 p-3 rounded-full">
                <Droplets className="text-secondary h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Disease Distribution */}
        <Card data-testid="chart-disease-distribution">
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart className="mr-2 h-5 w-5" />
              Disease Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            {diseaseDistribution.length === 0 ? (
              <div className="text-center py-8">
                <BarChart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No disease data available</p>
              </div>
            ) : (
              <div className="space-y-4">
                {diseaseDistribution.map((disease: any, index: number) => {
                  const percentage = healthStats?.totalCases 
                    ? Math.round((disease.count / healthStats.totalCases) * 100) 
                    : 0;
                  
                  return (
                    <div key={disease.disease} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium capitalize">
                          {disease.disease.replace('_', ' ')}
                        </span>
                        <span className="text-muted-foreground">
                          {disease.count} cases ({percentage}%)
                        </span>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Severity Analysis */}
        <Card data-testid="chart-severity-analysis">
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertTriangle className="mr-2 h-5 w-5" />
              Severity Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            {severityDistribution.length === 0 ? (
              <div className="text-center py-8">
                <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No severity data available</p>
              </div>
            ) : (
              <div className="space-y-4">
                {severityDistribution.map((severity: any) => {
                  const percentage = healthStats?.totalCases 
                    ? Math.round((severity.count / healthStats.totalCases) * 100) 
                    : 0;
                  
                  const getColorClass = (sev: string) => {
                    switch (sev) {
                      case 'severe': return 'bg-red-500';
                      case 'moderate': return 'bg-yellow-500';
                      case 'mild': return 'bg-green-500';
                      default: return 'bg-gray-500';
                    }
                  };

                  return (
                    <div key={severity.severity} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium capitalize">{severity.severity}</span>
                        <span className="text-muted-foreground">
                          {severity.count} cases ({percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${getColorClass(severity.severity)}`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Risk Areas and Water Quality */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* High Risk Areas */}
        <Card data-testid="table-risk-areas">
          <CardHeader>
            <CardTitle className="flex items-center">
              <MapPin className="mr-2 h-5 w-5" />
              High Risk Areas
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topRiskAreas.length === 0 ? (
              <div className="text-center py-8">
                <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No risk area data available</p>
              </div>
            ) : (
              <div className="space-y-4">
                {topRiskAreas.map((area, index) => (
                  <div key={area.location} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-primary rounded-full text-primary-foreground text-sm font-medium">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{area.location}</p>
                        <p className="text-sm text-muted-foreground">
                          {area.total} total cases, {area.severe} severe
                        </p>
                      </div>
                    </div>
                    <Badge 
                      variant="outline"
                      className={getRiskLevel(area.riskScore).textColor}
                    >
                      {area.riskScore}% risk
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Water Quality Breakdown */}
        <Card data-testid="chart-water-quality">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Droplets className="mr-2 h-5 w-5" />
              Water Quality Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!waterStats?.safetyBreakdown || waterStats.safetyBreakdown.length === 0 ? (
              <div className="text-center py-8">
                <Droplets className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No water quality data available</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-muted-foreground">Overall Safety Index</span>
                  <span className="text-lg font-semibold text-foreground">
                    {waterStats.overallSafetyIndex}%
                  </span>
                </div>
                
                {waterStats.safetyBreakdown.map((status: any) => {
                  const total = waterStats.safetyBreakdown.reduce((sum: number, item: any) => sum + item.count, 0);
                  const percentage = total > 0 ? Math.round((status.count / total) * 100) : 0;
                  
                  const getStatusColor = (stat: string) => {
                    switch (stat) {
                      case 'safe': return 'bg-green-500';
                      case 'caution': return 'bg-yellow-500';
                      case 'unsafe': return 'bg-red-500';
                      default: return 'bg-gray-500';
                    }
                  };

                  return (
                    <div key={status.status} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium capitalize">{status.status}</span>
                        <span className="text-muted-foreground">
                          {status.count} tests ({percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${getStatusColor(status.status)}`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Prediction Summary */}
      {prediction && (
        <Card className="mt-6" data-testid="card-prediction-summary">
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="mr-2 h-5 w-5" />
              Outbreak Prediction Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-3">Risk Assessment</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Current Risk Level:</span>
                    <Badge 
                      variant={
                        prediction.riskLevel === 'critical' ? 'destructive' :
                        prediction.riskLevel === 'high' ? 'destructive' :
                        prediction.riskLevel === 'medium' ? 'default' : 'secondary'
                      }
                    >
                      {prediction.riskLevel.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Risk Score:</span>
                    <span className="font-medium">{prediction.riskScore}/100</span>
                  </div>
                </div>
                
                {prediction.factors?.length > 0 && (
                  <div className="mt-4">
                    <h5 className="font-medium mb-2">Contributing Factors:</h5>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {prediction.factors.slice(0, 3).map((factor: string, index: number) => (
                        <li key={index} className="flex items-start">
                          <AlertTriangle className="h-3 w-3 mr-2 mt-0.5 text-amber-500 flex-shrink-0" />
                          {factor}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              
              {prediction.recommendations?.length > 0 && (
                <div>
                  <h4 className="font-medium mb-3">Recommended Actions</h4>
                  <ul className="text-sm text-muted-foreground space-y-2">
                    {prediction.recommendations.slice(0, 3).map((rec: string, index: number) => (
                      <li key={index} className="flex items-start">
                        <TrendingUp className="h-3 w-3 mr-2 mt-0.5 text-blue-500 flex-shrink-0" />
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
