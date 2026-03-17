import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, menuItemsTable } from "@workspace/db";
import { GetMenuQueryParams, SaveMenuBody, SaveMenuResponse } from "@workspace/api-zod";
import { randomUUID } from "crypto";

const router: IRouter = Router();

router.get("/menu", async (req, res): Promise<void> => {
  const params = GetMenuQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const items = await db
    .select()
    .from(menuItemsTable)
    .where(eq(menuItemsTable.week, params.data.week))
    .orderBy(menuItemsTable.position);

  res.json(items);
});

router.post("/menu", async (req, res): Promise<void> => {
  const body = SaveMenuBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const { week, items } = body.data;

  await db.delete(menuItemsTable).where(eq(menuItemsTable.week, week));

  if (items.length > 0) {
    await db.insert(menuItemsTable).values(
      items.map((item, i) => ({
        id: randomUUID(),
        week,
        name: item.name,
        description: item.description ?? "",
        price: item.price,
        emoji: item.emoji,
        position: item.position ?? i,
      }))
    );
  }

  res.json(SaveMenuResponse.parse({ ok: true }));
});

export default router;
