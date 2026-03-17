import { pgTable, text, integer, real } from "drizzle-orm/pg-core";
import { ordersTable } from "./orders";

export const orderItemsTable = pgTable("order_items", {
  id: text("id").primaryKey(),
  orderId: text("order_id").notNull().references(() => ordersTable.id),
  itemName: text("item_name").notNull(),
  qty: integer("qty").notNull(),
  price: real("price").notNull(),
});

export type OrderItem = typeof orderItemsTable.$inferSelect;
