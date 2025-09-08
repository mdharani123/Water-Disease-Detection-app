import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertHealthCaseSchema, insertWaterQualityTestSchema, insertAlertSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Health Cases routes
  app.get("/api/health-cases", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const cases = await storage.getHealthCases(limit);
      res.json(cases);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch health cases" });
    }
  });

  app.get("/api/health-cases/stats", async (req, res) => {
    try {
      const days = req.query.days ? parseInt(req.query.days as string) : 7;
      const stats = await storage.getHealthCaseStats(days);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch health case statistics" });
    }
  });

  app.post("/api/health-cases", async (req, res) => {
    try {
      const validatedData = insertHealthCaseSchema.parse(req.body);
      const healthCase = await storage.createHealthCase(validatedData);
      res.status(201).json(healthCase);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create health case" });
      }
    }
  });

  app.put("/api/health-cases/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const healthCase = await storage.updateHealthCase(id, updates);
      res.json(healthCase);
    } catch (error) {
      res.status(500).json({ message: "Failed to update health case" });
    }
  });

  // Water Quality routes
  app.get("/api/water-quality", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const tests = await storage.getWaterQualityTests(limit);
      res.json(tests);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch water quality tests" });
    }
  });

  app.get("/api/water-quality/stats", async (req, res) => {
    try {
      const stats = await storage.getWaterQualityStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch water quality statistics" });
    }
  });

  app.post("/api/water-quality", async (req, res) => {
    try {
      const validatedData = insertWaterQualityTestSchema.parse(req.body);
      const test = await storage.createWaterQualityTest(validatedData);
      res.status(201).json(test);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create water quality test" });
      }
    }
  });

  // Alerts routes
  app.get("/api/alerts", async (req, res) => {
    try {
      const alerts = await storage.getActiveAlerts();
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch alerts" });
    }
  });

  app.post("/api/alerts", async (req, res) => {
    try {
      const validatedData = insertAlertSchema.parse(req.body);
      const alert = await storage.createAlert(validatedData);
      res.status(201).json(alert);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create alert" });
      }
    }
  });

  app.put("/api/alerts/:id/resolve", async (req, res) => {
    try {
      const { id } = req.params;
      const alert = await storage.resolveAlert(id);
      res.json(alert);
    } catch (error) {
      res.status(500).json({ message: "Failed to resolve alert" });
    }
  });

  // Educational Content routes
  app.get("/api/education", async (req, res) => {
    try {
      const language = req.query.language as string || "en";
      const content = await storage.getEducationalContent(language);
      res.json(content);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch educational content" });
    }
  });

  // Outbreak prediction endpoint (basic pattern recognition)
  app.get("/api/outbreak-prediction", async (req, res) => {
    try {
      const stats = await storage.getHealthCaseStats(14);
      const waterStats = await storage.getWaterQualityStats();
      
      // Basic prediction algorithm
      const riskScore = calculateOutbreakRisk(stats, waterStats);
      const prediction = {
        riskLevel: getRiskLevel(riskScore),
        riskScore,
        factors: getRiskFactors(stats, waterStats),
        recommendations: getRecommendations(riskScore)
      };
      
      res.json(prediction);
    } catch (error) {
      res.status(500).json({ message: "Failed to generate outbreak prediction" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Helper functions for outbreak prediction
function calculateOutbreakRisk(healthStats: any, waterStats: any): number {
  let riskScore = 0;
  
  // Factor in case count increase
  if (healthStats.totalCases > 20) riskScore += 30;
  else if (healthStats.totalCases > 10) riskScore += 15;
  
  // Factor in severe cases
  const severeCases = healthStats.severityBreakdown.find((s: any) => s.severity === 'severe')?.count || 0;
  if (severeCases > 5) riskScore += 25;
  else if (severeCases > 2) riskScore += 10;
  
  // Factor in water quality
  if (waterStats.overallSafetyIndex < 50) riskScore += 35;
  else if (waterStats.overallSafetyIndex < 70) riskScore += 15;
  
  return Math.min(riskScore, 100);
}

function getRiskLevel(score: number): string {
  if (score >= 80) return "critical";
  if (score >= 60) return "high";
  if (score >= 40) return "medium";
  return "low";
}

function getRiskFactors(healthStats: any, waterStats: any): string[] {
  const factors = [];
  
  if (healthStats.totalCases > 20) factors.push("High case count in recent period");
  const severeCases = healthStats.severityBreakdown.find((s: any) => s.severity === 'severe')?.count || 0;
  if (severeCases > 5) factors.push("Multiple severe cases reported");
  if (waterStats.overallSafetyIndex < 70) factors.push("Poor water quality in affected areas");
  
  return factors;
}

function getRecommendations(riskScore: number): string[] {
  const recommendations = [];
  
  if (riskScore >= 80) {
    recommendations.push("Immediate health authority notification required");
    recommendations.push("Consider emergency water distribution");
    recommendations.push("Deploy additional medical staff to affected areas");
  } else if (riskScore >= 60) {
    recommendations.push("Increase health surveillance in affected areas");
    recommendations.push("Implement water quality testing protocols");
    recommendations.push("Launch community hygiene education campaigns");
  } else if (riskScore >= 40) {
    recommendations.push("Monitor situation closely");
    recommendations.push("Review water sanitation practices");
  }
  
  return recommendations;
}
