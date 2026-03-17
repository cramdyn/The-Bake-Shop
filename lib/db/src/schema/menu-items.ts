import { pgTable, text, real, integer } from "drizzle-orm/pg-core";

export const menuItemsTable = pgTable("menu_items", {
  id: text("id").primaryKey(),
  week: text("week").notNull(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  price: real("price").notNull(),
  emoji: text("emoji").notNull(),
  position: integer("position").notNull(),
});

export type MenuItem = typeof menuItemsTable.$inferSelect;
