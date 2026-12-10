import { pgTable, serial, text, integer, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";

export type TimelineEvent = { time: string; title: string; desc: string };
export type OrderItem = { name: string; meta: string; price: string; total: string };

export const shipments = pgTable("shipments", {
  id: serial().primaryKey(),
  trackingNo: text("tracking_no").notNull().unique(),
  placedDate: text("placed_date").notNull().default(""),
  statusText: text("status_text").notNull().default("Ordered"),
  statusTone: text("status_tone").notNull().default("current"),
  currentStepIndex: integer("current_step_index").notNull().default(0),
  stepDates: jsonb("step_dates").$type<string[]>().notNull().default([]),
  carrier: text().notNull().default(""),
  lastUpdate: text("last_update").notNull().default(""),
  lastUpdateTime: text("last_update_time").notNull().default(""),
  lastLocation: text("last_location").notNull().default(""),
  estimatedDelivery: text("estimated_delivery").notNull().default(""),
  timeline: jsonb().$type<TimelineEvent[]>().notNull().default([]),
  timelineCurrentLast: boolean("timeline_current_last").notNull().default(true),
  items: jsonb().$type<OrderItem[]>().notNull().default([]),
  itemCount: text("item_count").notNull().default(""),
  orderTotal: text("order_total").notNull().default(""),
  shippingName: text("shipping_name").notNull().default(""),
  shippingAddr: text("shipping_addr").notNull().default(""),
  shippingPhone: text("shipping_phone").notNull().default(""),
  paymentLabel: text("payment_label").notNull().default(""),
  paymentTotal: text("payment_total").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
