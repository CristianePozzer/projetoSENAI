import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, jsonb, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const gameStates = pgTable("game_states", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: text("session_id").notNull().unique(),
  money: decimal("money", { precision: 10, scale: 2 }).notNull().default("50000"),
  round: integer("round").notNull().default(1),
  factoryLevel: integer("factory_level").notNull().default(1),
  totalProfit: decimal("total_profit", { precision: 10, scale: 2 }).notNull().default("0"),
  companyHealth: text("company_health").notNull().default("Saudável"),
  inventory: jsonb("inventory").notNull().default({}),
  employees: jsonb("employees").notNull().default([]),
  gameOver: boolean("game_over").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const materials = pgTable("materials", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  basePrice: decimal("base_price", { precision: 8, scale: 2 }).notNull(),
  unit: text("unit").notNull().default("kg"),
});

export const suppliers = pgTable("suppliers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  priceMultiplier: decimal("price_multiplier", { precision: 3, scale: 2 }).notNull(),
  qualityRating: integer("quality_rating").notNull(), // 1-5
  deliveryDays: integer("delivery_days").notNull(),
  description: text("description"),
});

export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  materialRequirements: jsonb("material_requirements").notNull(),
  laborCost: decimal("labor_cost", { precision: 8, scale: 2 }).notNull(),
  baseSellingPrice: decimal("base_selling_price", { precision: 8, scale: 2 }).notNull(),
  productionTime: integer("production_time").notNull(), // in hours
});

export const transportOptions = pgTable("transport_options", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  cost: decimal("cost", { precision: 8, scale: 2 }).notNull(),
  deliveryDays: integer("delivery_days").notNull(),
  description: text("description"),
});

export const gameTransactions = pgTable("game_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  gameStateId: varchar("game_state_id").notNull(),
  type: text("type").notNull(), // 'purchase', 'sale', 'production', 'upgrade', 'hire'
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  description: text("description").notNull(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Insert schemas
export const insertGameStateSchema = createInsertSchema(gameStates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMaterialSchema = createInsertSchema(materials).omit({
  id: true,
});

export const insertSupplierSchema = createInsertSchema(suppliers).omit({
  id: true,
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
});

export const insertTransportOptionSchema = createInsertSchema(transportOptions).omit({
  id: true,
});

export const insertGameTransactionSchema = createInsertSchema(gameTransactions).omit({
  id: true,
  createdAt: true,
});

// Types
export type GameState = typeof gameStates.$inferSelect;
export type InsertGameState = z.infer<typeof insertGameStateSchema>;
export type Material = typeof materials.$inferSelect;
export type InsertMaterial = z.infer<typeof insertMaterialSchema>;
export type Supplier = typeof suppliers.$inferSelect;
export type InsertSupplier = z.infer<typeof insertSupplierSchema>;
export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type TransportOption = typeof transportOptions.$inferSelect;
export type InsertTransportOption = z.infer<typeof insertTransportOptionSchema>;
export type GameTransaction = typeof gameTransactions.$inferSelect;
export type InsertGameTransaction = z.infer<typeof insertGameTransactionSchema>;

// Game-specific schemas
export const purchaseMaterialSchema = z.object({
  sessionId: z.string(),
  supplierId: z.string(),
  materials: z.array(z.object({
    materialId: z.string(),
    quantity: z.number().min(1),
  })),
  transportOptionId: z.string(),
});

export const hireEmployeeSchema = z.object({
  sessionId: z.string(),
  employeeType: z.enum(["operario", "especialista", "gerente"]),
  quantity: z.number().min(1),
});

export const startProductionSchema = z.object({
  sessionId: z.string(),
  productId: z.string(),
  quantity: z.number().min(1),
});

export const upgradeFactorySchema = z.object({
  sessionId: z.string(),
  upgradeType: z.string(),
});

export type PurchaseMaterial = z.infer<typeof purchaseMaterialSchema>;
export type HireEmployee = z.infer<typeof hireEmployeeSchema>;
export type StartProduction = z.infer<typeof startProductionSchema>;
export type UpgradeFactory = z.infer<typeof upgradeFactorySchema>;
