import { Router, type IRouter } from "express";
import { eq, desc, sql } from "drizzle-orm";
import { db, storesTable, productsTable, ordersTable, profilesTable } from "@workspace/db";
import {
  ListProductsQueryParams,
  CreateProductBody,
  GetProductParams,
  CreateStoreBody,
  PlaceOrderBody,
  ListOrdersQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function buildProduct(product: typeof productsTable.$inferSelect) {
  const [store] = await db.select().from(storesTable).where(eq(storesTable.id, product.storeId));
  return { ...product, price: Number(product.price), store: { ...store, productCount: 0 } };
}

router.get("/stores", async (req, res): Promise<void> => {
  const stores = await db.select().from(storesTable).orderBy(desc(storesTable.createdAt));
  const withCounts = await Promise.all(stores.map(async s => {
    const [row] = await db.select({ count: sql<number>`count(*)::int` }).from(productsTable).where(eq(productsTable.storeId, s.id));
    return { ...s, productCount: row?.count ?? 0 };
  }));
  res.json(withCounts);
});

router.post("/stores", async (req, res): Promise<void> => {
  const parsed = CreateStoreBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [store] = await db.insert(storesTable).values(parsed.data).returning();
  res.status(201).json({ ...store, productCount: 0 });
});

router.get("/products", async (req, res): Promise<void> => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { category, storeId, limit } = parsed.data;
  let rows = await db.select().from(productsTable).orderBy(desc(productsTable.createdAt)).limit(limit ?? 20);
  if (category) rows = rows.filter(p => p.category.toLowerCase() === category.toLowerCase());
  if (storeId) rows = rows.filter(p => p.storeId === storeId);
  res.json(await Promise.all(rows.map(buildProduct)));
});

router.post("/products", async (req, res): Promise<void> => {
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [product] = await db.insert(productsTable).values({ ...parsed.data, price: String(parsed.data.price) }).returning();
  res.status(201).json(await buildProduct(product));
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const params = GetProductParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, params.data.id));
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }
  res.json(await buildProduct(product));
});

router.post("/orders", async (req, res): Promise<void> => {
  const parsed = PlaceOrderBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, parsed.data.productId));
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }
  const totalPrice = Number(product.price) * parsed.data.quantity;
  const [order] = await db.insert(ordersTable).values({
    profileId: parsed.data.profileId,
    productId: parsed.data.productId,
    quantity: parsed.data.quantity,
    totalPrice: String(totalPrice),
    status: "pending",
  }).returning();
  res.status(201).json({ ...order, totalPrice: Number(order.totalPrice), product: await buildProduct(product) });
});

router.get("/orders", async (req, res): Promise<void> => {
  const parsed = ListOrdersQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const orders = await db.select().from(ordersTable)
    .where(eq(ordersTable.profileId, parsed.data.profileId))
    .orderBy(desc(ordersTable.createdAt));
  const withProducts = await Promise.all(orders.map(async o => {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, o.productId));
    return { ...o, totalPrice: Number(o.totalPrice), product: await buildProduct(product) };
  }));
  res.json(withProducts);
});

export default router;
