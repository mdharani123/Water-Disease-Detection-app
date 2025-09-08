import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, decimal, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("health_worker"), // health_worker, admin, official
  location: text("location"),
  phone: text("phone"),
  language: text("language").default("en"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const healthCases = pgTable("health_cases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientAge: integer("patient_age").notNull(),
  patientGender: text("patient_gender").notNull(),
  disease: text("disease").notNull(), // cholera, typhoid, hepatitis_a, diarrhea
  severity: text("severity").notNull(), // mild, moderate, severe
  symptoms: jsonb("symptoms").$type<string[]>().notNull(),
  location: text("location").notNull(),
  reportedBy: varchar("reported_by").references(() => users.id).notNull(),
  status: text("status").default("active"), // active, recovered, deceased
  notes: text("notes"),
  isOffline: boolean("is_offline").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const waterQualityTests = pgTable("water_quality_tests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  location: text("location").notNull(),
  testType: text("test_type").notNull(), // manual, sensor
  pH: decimal("ph", { precision: 3, scale: 1 }),
  chlorine: decimal("chlorine", { precision: 5, scale: 2 }),
  turbidity: decimal("turbidity", { precision: 5, scale: 2 }),
  ecoli: boolean("ecoli").default(false),
  safetyStatus: text("safety_status").notNull(), // safe, caution, unsafe
  testedBy: varchar("tested_by").references(() => users.id).notNull(),
  notes: text("notes"),
  isOffline: boolean("is_offline").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const alerts = pgTable("alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  alertType: text("alert_type").notNull(), // outbreak, water_contamination, emergency
  severity: text("severity").notNull(), // low, medium, high, critical
  location: text("location").notNull(),
  isActive: boolean("is_active").default(true),
  createdBy: varchar("created_by").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

export const educationalContent = pgTable("educational_content", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull(), // hygiene, water_safety, disease_prevention
  language: text("language").notNull().default("en"),
  imageUrl: text("image_url"),
  duration: integer("duration"), // in minutes
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  healthCases: many(healthCases),
  waterQualityTests: many(waterQualityTests),
  alerts: many(alerts),
}));

export const healthCasesRelations = relations(healthCases, ({ one }) => ({
  reportedBy: one(users, {
    fields: [healthCases.reportedBy],
    references: [users.id],
  }),
}));

export const waterQualityTestsRelations = relations(waterQualityTests, ({ one }) => ({
  testedBy: one(users, {
    fields: [waterQualityTests.testedBy],
    references: [users.id],
  }),
}));

export const alertsRelations = relations(alerts, ({ one }) => ({
  createdBy: one(users, {
    fields: [alerts.createdBy],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertHealthCaseSchema = createInsertSchema(healthCases).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWaterQualityTestSchema = createInsertSchema(waterQualityTests).omit({
  id: true,
  createdAt: true,
});

export const insertAlertSchema = createInsertSchema(alerts).omit({
  id: true,
  createdAt: true,
  resolvedAt: true,
});

export const insertEducationalContentSchema = createInsertSchema(educationalContent).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type HealthCase = typeof healthCases.$inferSelect;
export type InsertHealthCase = z.infer<typeof insertHealthCaseSchema>;
export type WaterQualityTest = typeof waterQualityTests.$inferSelect;
export type InsertWaterQualityTest = z.infer<typeof insertWaterQualityTestSchema>;
export type Alert = typeof alerts.$inferSelect;
export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type EducationalContent = typeof educationalContent.$inferSelect;
export type InsertEducationalContent = z.infer<typeof insertEducationalContentSchema>;
