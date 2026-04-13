import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, ordersTable, productsTable } from "@workspace/db";
import {
  CreateOrderBody,
  UpdateOrderBody,
  UpdateOrderParams,
  GetOrderParams,
  ListOrdersQueryParams,
  ListOrdersResponse,
  GetOrderResponse,
  UpdateOrderResponse,
  GetOrderStatsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/orders", async (req, res): Promise<void> => {
  const queryParams = ListOrdersQueryParams.safeParse(req.query);
  if (!queryParams.success) {
    res.status(400).json({ error: queryParams.error.message });
    return;
  }

  const { status } = queryParams.data;

  const orders = status
    ? await db.select().from(ordersTable).where(eq(ordersTable.status, status)).orderBy(ordersTable.createdAt)
    : await db.select().from(ordersTable).orderBy(ordersTable.createdAt);

  res.json(ListOrdersResponse.parse(orders));
});

router.get("/orders/stats", async (_req, res): Promise<void> => {
  const [counts] = await db
    .select({
      total: sql<number>`count(*)::int`,
      pending: sql<number>`count(*) filter (where status = 'pending')::int`,
      confirmed: sql<number>`count(*) filter (where status = 'confirmed')::int`,
      delivered: sql<number>`count(*) filter (where status = 'delivered')::int`,
      cancelled: sql<number>`count(*) filter (where status = 'cancelled')::int`,
      totalRevenue: sql<number>`coalesce(sum(total_amount), 0)`,
    })
    .from(ordersTable);

  const recentOrders = await db
    .select()
    .from(ordersTable)
    .orderBy(sql`created_at desc`)
    .limit(5);

  res.json(GetOrderStatsResponse.parse({
    total: counts.total,
    pending: counts.pending,
    confirmed: counts.confirmed,
    delivered: counts.delivered,
    cancelled: counts.cancelled,
    totalRevenue: counts.totalRevenue,
    recentOrders,
  }));
});

router.post("/orders", async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { items: inputItems, ...rest } = parsed.data;

  const productIds = inputItems.map((i) => i.productId);
  const products = await db
    .select()
    .from(productsTable)
    .where(sql`id = any(${productIds})`);

  const productMap = new Map(products.map((p) => [p.id, p]));

  const orderItems = inputItems.map((item) => {
    const product = productMap.get(item.productId);
    return {
      productId: item.productId,
      productTitle: product?.title ?? "Unknown",
      productImage: product?.images?.[0] ?? null,
      quantity: item.quantity,
      price: product?.discountedPrice ?? product?.price ?? 0,
    };
  });

  const totalAmount = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const [order] = await db
    .insert(ordersTable)
    .values({
      ...rest,
      items: orderItems,
      totalAmount,
      status: "pending",
    })
    .returning();

  res.status(201).json(GetOrderResponse.parse(order));
});

router.get("/orders/:id", async (req, res): Promise<void> => {
  const params = GetOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, params.data.id));

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.json(GetOrderResponse.parse(order));
});

router.patch("/orders/:id", async (req, res): Promise<void> => {
  const params = UpdateOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [order] = await db
    .update(ordersTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(ordersTable.id, params.data.id))
    .returning();

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.json(UpdateOrderResponse.parse(order));
});

export default router;
