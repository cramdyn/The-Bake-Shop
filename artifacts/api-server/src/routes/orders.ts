import { Router, type IRouter } from "express";
import { eq, inArray } from "drizzle-orm";
import { db, ordersTable, orderItemsTable } from "@workspace/db";
import {
  GetOrdersQueryParams,
  CreateOrderBody,
  CreateOrderResponse,
  UpdateOrderStatusParams,
  UpdateOrderStatusBody,
  UpdateOrderStatusResponse,
} from "@workspace/api-zod";
import { randomUUID } from "crypto";

const router: IRouter = Router();

router.get("/orders", async (req, res): Promise<void> => {
  const params = GetOrdersQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const orders = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.week, params.data.week))
    .orderBy(ordersTable.createdAt);

  const orderIds = orders.map((o) => o.id);
  let allItems: (typeof orderItemsTable.$inferSelect)[] = [];
  if (orderIds.length > 0) {
    allItems = await db
      .select()
      .from(orderItemsTable)
      .where(inArray(orderItemsTable.orderId, orderIds));
  }

  const itemsByOrder = allItems.reduce(
    (acc, item) => {
      if (!acc[item.orderId]) acc[item.orderId] = [];
      acc[item.orderId].push(item);
      return acc;
    },
    {} as Record<string, (typeof orderItemsTable.$inferSelect)[]>
  );

  const result = orders.map((order) => ({
    id: order.id,
    week: order.week,
    customerName: order.customerName,
    address: order.address,
    phone: order.phone,
    total: order.total,
    status: order.status,
    giftNote: order.giftNote ?? undefined,
    createdAt: order.createdAt.toISOString(),
    items: (itemsByOrder[order.id] ?? []).map((item) => ({
      id: item.id,
      orderId: item.orderId,
      itemName: item.itemName,
      qty: item.qty,
      price: item.price,
    })),
  }));

  res.json(result);
});

router.post("/orders", async (req, res): Promise<void> => {
  const body = CreateOrderBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const { customerName, address, phone, week, items, giftNote } = body.data;
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const orderId = randomUUID();

  await db.insert(ordersTable).values({
    id: orderId,
    week,
    customerName,
    address: address ?? "",
    phone: phone ?? "",
    total,
    status: "pending",
    giftNote: giftNote ?? null,
  });

  if (items.length > 0) {
    await db.insert(orderItemsTable).values(
      items.map((item) => ({
        id: randomUUID(),
        orderId,
        itemName: item.name,
        qty: item.qty,
        price: item.price,
      }))
    );
  }

  res.json(CreateOrderResponse.parse({ id: orderId, ok: true }));
});

router.delete("/orders/:id", async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  if (!id) { res.status(400).json({ error: "Missing id" }); return; }

  await db.delete(orderItemsTable).where(eq(orderItemsTable.orderId, id));
  const [deleted] = await db.delete(ordersTable).where(eq(ordersTable.id, id)).returning();

  if (!deleted) { res.status(404).json({ error: "Order not found" }); return; }
  res.json({ ok: true });
});

router.patch("/orders/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const paramsResult = UpdateOrderStatusParams.safeParse({ id: rawId });
  if (!paramsResult.success) {
    res.status(400).json({ error: paramsResult.error.message });
    return;
  }

  const body = UpdateOrderStatusBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [updated] = await db
    .update(ordersTable)
    .set({ status: body.data.status })
    .where(eq(ordersTable.id, paramsResult.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.json(UpdateOrderStatusResponse.parse({ ok: true }));
});

export default router;
