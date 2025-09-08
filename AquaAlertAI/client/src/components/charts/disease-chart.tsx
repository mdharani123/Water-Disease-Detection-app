import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TrendingUp, BarChart3 } from "lucide-react";
import { useState } from "react";

interface DiseaseChartProps {
  data: any;
  isLoading: boolean;
}

const DISEASE_COLORS = {
  cholera: "hsl(var(--chart-1))",
  typhoid: "hsl(var(--chart-2))",
  hepatitis_a: "hsl(var(--chart-3))",
  diarrhea: "hsl(var(--chart-4))",
};

const DISEASE_LABELS = {
  cholera: "Cholera",
  typhoid: "Typhoid",
  hepatitis_a: "Hepatitis A",
  diarrhea: "Diarrhea",
};

export default function DiseaseChart({ data, isLoading }: DiseaseChartProps) {
  const [timeRange, setTimeRange] = useState("30");

  if (isLoading) {
    return (
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Disease Outbreak Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[200px] bg-muted/20 rounded-lg animate-pulse flex items-center justify-center">
            <BarChart3 className="h-12 w-12 text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const diseaseBreakdown = data?.diseaseBreakdown || [];
  const totalCases = data?.totalCases || 0;

  return (
    <Card className="lg:col-span-2" data-testid="disease-chart">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center">
            <TrendingUp className="mr-2 h-5 w-5" />
            Disease Outbreak Trends
          </CardTitle>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40" data-testid="select-chart-timerange">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 3 months</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {diseaseBreakdown.length === 0 ? (
          <div className="h-[200px] bg-muted/20 rounded-lg flex items-center justify-center text-center">
            <div>
              <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground">No disease data available</p>
              <p className="text-sm text-muted-foreground">Data will appear when cases are reported</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Visual Bar Chart Representation */}
            <div className="h-[200px] flex items-end justify-center space-x-4 bg-muted/10 rounded-lg p-4">
              {diseaseBreakdown.map((disease: any) => {
                const percentage = totalCases > 0 ? (disease.count / totalCases) * 100 : 0;
                const barHeight = Math.max(percentage * 2, 10); // Minimum height for visibility
                
                return (
                  <div key={disease.disease} className="flex flex-col items-center space-y-2">
                    <div className="text-xs text-muted-foreground font-medium">
                      {disease.count}
                    </div>
                    <div
                      className="w-12 rounded-t-md transition-all duration-300 hover:opacity-80"
                      style={{
                        height: `${barHeight}px`,
                        backgroundColor: DISEASE_COLORS[disease.disease as keyof typeof DISEASE_COLORS] || "hsl(var(--muted))",
                        minHeight: "20px"
                      }}
                      title={`${DISEASE_LABELS[disease.disease as keyof typeof DISEASE_LABELS]}: ${disease.count} cases`}
                    ></div>
                    <div className="text-xs text-center max-w-[60px] leading-tight">
                      {DISEASE_LABELS[disease.disease as keyof typeof DISEASE_LABELS]?.split(' ')[0] || disease.disease}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-border">
              {diseaseBreakdown.map((disease: any) => (
                <div key={disease.disease} className="text-center" data-testid={`legend-${disease.disease}`}>
                  <div 
                    className="w-4 h-4 rounded-full mx-auto mb-1"
                    style={{
                      backgroundColor: DISEASE_COLORS[disease.disease as keyof typeof DISEASE_COLORS] || "hsl(var(--muted))"
                    }}
                  ></div>
                  <p className="text-sm font-medium">
                    {DISEASE_LABELS[disease.disease as keyof typeof DISEASE_LABELS] || disease.disease}
                  </p>
                  <p className="text-xs text-muted-foreground">{disease.count} cases</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
