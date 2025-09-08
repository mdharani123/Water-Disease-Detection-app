import { 
  users, healthCases, waterQualityTests, alerts, educationalContent,
  type User, type InsertUser, type HealthCase, type InsertHealthCase,
  type WaterQualityTest, type InsertWaterQualityTest, type Alert, type InsertAlert,
  type EducationalContent, type InsertEducationalContent
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, count, sql } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Health cases methods
  getHealthCases(limit?: number): Promise<HealthCase[]>;
  getHealthCaseById(id: string): Promise<HealthCase | undefined>;
  createHealthCase(healthCase: InsertHealthCase): Promise<HealthCase>;
  updateHealthCase(id: string, updates: Partial<HealthCase>): Promise<HealthCase>;
  getHealthCaseStats(days: number): Promise<{
    totalCases: number;
    diseaseBreakdown: Array<{ disease: string; count: number }>;
    severityBreakdown: Array<{ severity: string; count: number }>;
  }>;
  
  // Water quality methods
  getWaterQualityTests(limit?: number): Promise<WaterQualityTest[]>;
  createWaterQualityTest(test: InsertWaterQualityTest): Promise<WaterQualityTest>;
  getWaterQualityStats(): Promise<{
    overallSafetyIndex: number;
    safetyBreakdown: Array<{ status: string; count: number }>;
  }>;
  
  // Alert methods
  getActiveAlerts(): Promise<Alert[]>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  resolveAlert(id: string): Promise<Alert>;
  
  // Educational content methods
  getEducationalContent(language?: string): Promise<EducationalContent[]>;
  createEducationalContent(content: InsertEducationalContent): Promise<EducationalContent>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getHealthCases(limit = 50): Promise<HealthCase[]> {
    return await db.select()
      .from(healthCases)
      .orderBy(desc(healthCases.createdAt))
      .limit(limit);
  }

  async getHealthCaseById(id: string): Promise<HealthCase | undefined> {
    const [healthCase] = await db.select().from(healthCases).where(eq(healthCases.id, id));
    return healthCase || undefined;
  }

  async createHealthCase(insertHealthCase: InsertHealthCase): Promise<HealthCase> {
    const [healthCase] = await db.insert(healthCases).values(insertHealthCase).returning();
    return healthCase;
  }

  async updateHealthCase(id: string, updates: Partial<HealthCase>): Promise<HealthCase> {
    const [healthCase] = await db.update(healthCases)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(healthCases.id, id))
      .returning();
    return healthCase;
  }

  async getHealthCaseStats(days: number) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const totalCasesResult = await db.select({ count: count() })
      .from(healthCases)
      .where(gte(healthCases.createdAt, since));

    const diseaseBreakdown = await db.select({
      disease: healthCases.disease,
      count: count()
    })
      .from(healthCases)
      .where(gte(healthCases.createdAt, since))
      .groupBy(healthCases.disease);

    const severityBreakdown = await db.select({
      severity: healthCases.severity,
      count: count()
    })
      .from(healthCases)
      .where(gte(healthCases.createdAt, since))
      .groupBy(healthCases.severity);

    return {
      totalCases: totalCasesResult[0]?.count || 0,
      diseaseBreakdown,
      severityBreakdown,
    };
  }

  async getWaterQualityTests(limit = 50): Promise<WaterQualityTest[]> {
    return await db.select()
      .from(waterQualityTests)
      .orderBy(desc(waterQualityTests.createdAt))
      .limit(limit);
  }

  async createWaterQualityTest(insertTest: InsertWaterQualityTest): Promise<WaterQualityTest> {
    const [test] = await db.insert(waterQualityTests).values(insertTest).returning();
    return test;
  }

  async getWaterQualityStats() {
    const safetyBreakdown = await db.select({
      status: waterQualityTests.safetyStatus,
      count: count()
    })
      .from(waterQualityTests)
      .groupBy(waterQualityTests.safetyStatus);

    const totalTests = safetyBreakdown.reduce((sum, item) => sum + item.count, 0);
    const safeTests = safetyBreakdown.find(item => item.status === 'safe')?.count || 0;
    const overallSafetyIndex = totalTests > 0 ? Math.round((safeTests / totalTests) * 100) : 0;

    return {
      overallSafetyIndex,
      safetyBreakdown,
    };
  }

  async getActiveAlerts(): Promise<Alert[]> {
    return await db.select()
      .from(alerts)
      .where(eq(alerts.isActive, true))
      .orderBy(desc(alerts.createdAt));
  }

  async createAlert(insertAlert: InsertAlert): Promise<Alert> {
    const [alert] = await db.insert(alerts).values(insertAlert).returning();
    return alert;
  }

  async resolveAlert(id: string): Promise<Alert> {
    const [alert] = await db.update(alerts)
      .set({ isActive: false, resolvedAt: new Date() })
      .where(eq(alerts.id, id))
      .returning();
    return alert;
  }

  async getEducationalContent(language = "en"): Promise<EducationalContent[]> {
    return await db.select()
      .from(educationalContent)
      .where(and(
        eq(educationalContent.isActive, true),
        eq(educationalContent.language, language)
      ))
      .orderBy(desc(educationalContent.createdAt));
  }

  async createEducationalContent(insertContent: InsertEducationalContent): Promise<EducationalContent> {
    const [content] = await db.insert(educationalContent).values(insertContent).returning();
    return content;
  }
}

export const storage = new DatabaseStorage();
