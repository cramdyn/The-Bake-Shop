import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, settingsTable } from "@workspace/db";
import { LoginBody, LoginResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/auth", async (req, res): Promise<void> => {
  const body = LoginBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [row] = await db
    .select()
    .from(settingsTable)
    .where(eq(settingsTable.key, "password"))
    .limit(1);

  const storedPassword = row?.value ?? "baking123";

  if (body.data.password !== storedPassword) {
    res.status(401).json({ error: "Invalid password" });
    return;
  }

  res.json(LoginResponse.parse({ ok: true }));
});

export default router;
