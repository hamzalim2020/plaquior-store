import { Router, type IRouter } from "express";
import { AdminVerifyBody, AdminVerifyResponse } from "@workspace/api-zod";

const router: IRouter = Router();

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "plaquior2024";

router.post("/admin/verify", async (req, res): Promise<void> => {
  const parsed = AdminVerifyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  if (parsed.data.password !== ADMIN_PASSWORD) {
    res.status(401).json({ error: "Invalid password" });
    return;
  }

  const token = Buffer.from(`plaquior:${Date.now()}`).toString("base64");

  res.json(AdminVerifyResponse.parse({ success: true, token }));
});

export default router;
