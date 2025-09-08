import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertWaterQualityTestSchema, type WaterQualityTest, type InsertWaterQualityTest } from "@shared/schema";
import { FlaskConical, Plus, Droplets, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { format } from "date-fns";
import { z } from "zod";

const formSchema = insertWaterQualityTestSchema.extend({
  pH: z.string().optional(),
  chlorine: z.string().optional(),
  turbidity: z.string().optional(),
});

const SAFETY_STATUS_CONFIG = {
  safe: { color: "bg-green-500", icon: CheckCircle, label: "Safe", bgColor: "bg-green-50 border-green-200" },
  caution: { color: "bg-yellow-500", icon: AlertTriangle, label: "Caution", bgColor: "bg-yellow-50 border-yellow-200" },
  unsafe: { color: "bg-red-500", icon: XCircle, label: "Unsafe", bgColor: "bg-red-50 border-red-200" },
};

export default function WaterQuality() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: waterTests, isLoading } = useQuery({
    queryKey: ['/api/water-quality'],
    queryFn: async () => {
      const response = await fetch('/api/water-quality?limit=20');
      if (!response.ok) throw new Error('Failed to fetch water quality tests');
      return response.json() as Promise<WaterQualityTest[]>;
    }
  });

  const { data: stats } = useQuery({
    queryKey: ['/api/water-quality/stats'],
    queryFn: async () => {
      const response = await fetch('/api/water-quality/stats');
      if (!response.ok) throw new Error('Failed to fetch water quality stats');
      return response.json();
    }
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      location: "",
      testType: "manual",
      pH: "",
      chlorine: "",
      turbidity: "",
      ecoli: false,
      safetyStatus: "",
      testedBy: "temp-user-id",
      notes: "",
      isOffline: !navigator.onLine,
    },
  });

  const createTestMutation = useMutation({
    mutationFn: async (data: InsertWaterQualityTest) => {
      return apiRequest("POST", "/api/water-quality", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/water-quality'] });
      queryClient.invalidateQueries({ queryKey: ['/api/water-quality/stats'] });
      toast({
        title: "Water Test Recorded",
        description: "The water quality test has been successfully logged.",
      });
      setIsDialogOpen(false);
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Error Recording Test",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const data: InsertWaterQualityTest = {
      ...values,
      pH: values.pH ? parseFloat(values.pH) : undefined,
      chlorine: values.chlorine ? parseFloat(values.chlorine) : undefined,
      turbidity: values.turbidity ? parseFloat(values.turbidity) : undefined,
    };
    createTestMutation.mutate(data);
  };

  const getSafetyStatusInfo = (status: string) => SAFETY_STATUS_CONFIG[status as keyof typeof SAFETY_STATUS_CONFIG];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Water Quality Monitoring</h1>
          <p className="text-muted-foreground">Track and manage water quality test results</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-test">
              <Plus className="mr-2 h-4 w-4" />
              Add Test Result
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Record Water Quality Test</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Test Location</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter location name"
                            {...field}
                            data-testid="input-test-location"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="testType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Test Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-test-type">
                              <SelectValue placeholder="Select test type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="manual">Manual Test Kit</SelectItem>
                            <SelectItem value="sensor">Digital Sensor</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="pH"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>pH Level (Optional)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.1"
                            placeholder="e.g., 7.2"
                            {...field}
                            data-testid="input-ph"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="chlorine"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Chlorine (mg/L)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="e.g., 1.5"
                            {...field}
                            data-testid="input-chlorine"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="turbidity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Turbidity (NTU)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.1"
                            placeholder="e.g., 2.5"
                            {...field}
                            data-testid="input-turbidity"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="safetyStatus"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Safety Status</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-safety-status">
                              <SelectValue placeholder="Select safety status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="safe">Safe</SelectItem>
                            <SelectItem value="caution">Caution</SelectItem>
                            <SelectItem value="unsafe">Unsafe</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Additional Notes</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Any observations about water color, odor, or other factors..."
                          {...field}
                          data-testid="textarea-test-notes"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                    data-testid="button-cancel-test"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createTestMutation.isPending}
                    data-testid="button-submit-test"
                  >
                    {createTestMutation.isPending ? "Recording..." : "Record Test"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Overall Safety Index</p>
                <p className="text-2xl font-bold text-foreground">{stats?.overallSafetyIndex || 0}%</p>
              </div>
              <div className="bg-secondary/10 p-3 rounded-full">
                <Droplets className="text-secondary h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Tests</p>
                <p className="text-2xl font-bold text-foreground">{waterTests?.length || 0}</p>
              </div>
              <div className="bg-primary/10 p-3 rounded-full">
                <FlaskConical className="text-primary h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Unsafe Sources</p>
                <p className="text-2xl font-bold text-foreground">
                  {stats?.safetyBreakdown?.find((s: any) => s.status === 'unsafe')?.count || 0}
                </p>
              </div>
              <div className="bg-destructive/10 p-3 rounded-full">
                <AlertTriangle className="text-destructive h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Water Quality Tests List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Water Quality Tests</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="animate-pulse p-4 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-4 h-4 bg-muted rounded-full"></div>
                      <div className="h-4 bg-muted rounded w-32"></div>
                    </div>
                    <div className="h-3 bg-muted rounded w-16"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : waterTests?.length === 0 ? (
            <div className="text-center py-8">
              <FlaskConical className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No Water Tests Recorded</h3>
              <p className="text-muted-foreground mb-4">Start by adding your first water quality test result.</p>
              <Button onClick={() => setIsDialogOpen(true)} data-testid="button-first-test">
                <Plus className="mr-2 h-4 w-4" />
                Add First Test
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {waterTests?.map((test) => {
                const statusInfo = getSafetyStatusInfo(test.safetyStatus);
                const StatusIcon = statusInfo.icon;

                return (
                  <div
                    key={test.id}
                    className={`p-4 border rounded-lg ${statusInfo.bgColor}`}
                    data-testid={`test-result-${test.id}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <div className={`w-4 h-4 ${statusInfo.color} rounded-full`}></div>
                        <h3 className="font-semibold text-foreground">{test.location}</h3>
                        <Badge 
                          variant={test.safetyStatus === 'safe' ? 'secondary' : test.safetyStatus === 'caution' ? 'default' : 'destructive'}
                        >
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {statusInfo.label}
                        </Badge>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {format(new Date(test.createdAt), 'MMM d, yyyy h:mm a')}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      {test.pH && (
                        <div>
                          <span className="text-muted-foreground">pH:</span>
                          <span className="ml-1 font-medium">{test.pH}</span>
                        </div>
                      )}
                      {test.chlorine && (
                        <div>
                          <span className="text-muted-foreground">Chlorine:</span>
                          <span className="ml-1 font-medium">{test.chlorine} mg/L</span>
                        </div>
                      )}
                      {test.turbidity && (
                        <div>
                          <span className="text-muted-foreground">Turbidity:</span>
                          <span className="ml-1 font-medium">{test.turbidity} NTU</span>
                        </div>
                      )}
                      <div>
                        <span className="text-muted-foreground">E.coli:</span>
                        <span className={`ml-1 font-medium ${test.ecoli ? 'text-red-600' : 'text-green-600'}`}>
                          {test.ecoli ? 'Detected' : 'Safe'}
                        </span>
                      </div>
                    </div>

                    {test.notes && (
                      <p className="text-sm text-muted-foreground mt-2 italic">
                        {test.notes}
                      </p>
                    )}

                    <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                      <span>Test Type: {test.testType === 'manual' ? 'Manual Kit' : 'Digital Sensor'}</span>
                      {test.isOffline && (
                        <Badge variant="outline" className="text-orange-600 border-orange-300">
                          Synced from Offline
                        </Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
