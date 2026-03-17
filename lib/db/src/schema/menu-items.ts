import { pgTable, text, integer } from "drizzle-orm/pg-core";
import { productsTable } from "./products";

export const menuItemsTable = pgTable("menu_items", {
  id: text("id").primaryKey(),
  week: text("week").notNull(),
  productId: text("product_id").notNull().references(() => productsTable.id, { onDelete: "cascade" }),
  position: integer("position").notNull().default(0),
});

export type MenuItem = typeof menuItemsTable.$inferSelect;
