import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, settingsTable } from "@workspace/db";
import { SaveSettingsBody, SaveSettingsResponse, GetSettingsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

const DEFAULT_SETTINGS: Record<string, string> = {
  businessName: "Sweet Shabbos Bakery",
  deliveryWindow: "Thursday 8:30–9:30am",
  zelle: "",
  paypal: "",
  password: "baking123",
  billingMessage: "Hi {name}! 🎉\n\nHere's your {businessName} order:\n{items}\n\nTotal: {total}\n\nPlease send payment to {payment} 🙏\n\nHave a beautiful Shabbos! 🕯️",
  thankYouMessage: "Thank you for your order! We've received it and will start preparing your sweet Shabbos treats.",
  ordersOpen: "true",
};

async function ensureDefaults() {
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    const existing = await db
      .select()
      .from(settingsTable)
      .where(eq(settingsTable.key, key))
      .limit(1);
    if (existing.length === 0) {
      await db.insert(settingsTable).values({ key, value });
    }
  }
}

let defaultsSeeded = false;

router.get("/settings", async (_req, res): Promise<void> => {
  if (!defaultsSeeded) {
    await ensureDefaults();
    defaultsSeeded = true;
  }

  const rows = await db.select().from(settingsTable);
  const obj: Record<string, string> = {};
  for (const row of rows) {
    if (row.key !== "password") {
      obj[row.key] = row.value;
    }
  }

  res.json(GetSettingsResponse.parse(obj));
});

router.post("/settings", async (req, res): Promise<void> => {
  if (!defaultsSeeded) {
    await ensureDefaults();
    defaultsSeeded = true;
  }

  const body = SaveSettingsBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const { key, value } = body.data;

  await db
    .insert(settingsTable)
    .values({ key, value })
    .onConflictDoUpdate({ target: settingsTable.key, set: { value } });

  res.json(SaveSettingsResponse.parse({ ok: true }));
});

export default router;
