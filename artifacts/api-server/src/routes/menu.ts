import { Router, type IRouter } from "express";
import { eq, inArray } from "drizzle-orm";
import { db, menuItemsTable, productsTable } from "@workspace/db";
import { GetMenuQueryParams, SaveMenuBody, SaveMenuResponse } from "@workspace/api-zod";
import { randomUUID } from "crypto";

const router: IRouter = Router();

router.get("/menu", async (req, res): Promise<void> => {
  const params = GetMenuQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const rows = await db
    .select({
      id: menuItemsTable.id,
      week: menuItemsTable.week,
      position: menuItemsTable.position,
      productId: menuItemsTable.productId,
      name: productsTable.name,
      description: productsTable.description,
      price: productsTable.price,
      emoji: productsTable.emoji,
      imageUrl: productsTable.imageUrl,
    })
    .from(menuItemsTable)
    .innerJoin(productsTable, eq(menuItemsTable.productId, productsTable.id))
    .where(eq(menuItemsTable.week, params.data.week))
    .orderBy(menuItemsTable.position);

  res.json(rows);
});

router.post("/menu", async (req, res): Promise<void> => {
  const body = SaveMenuBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const { week, productIds } = body.data;

  await db.delete(menuItemsTable).where(eq(menuItemsTable.week, week));

  if (productIds.length > 0) {
    await db.insert(menuItemsTable).values(
      productIds.map((productId, i) => ({
        id: randomUUID(),
        week,
        productId,
        position: i,
      }))
    );
  }

  res.json(SaveMenuResponse.parse({ ok: true }));
});

export default router;
