import { NextResponse } from "next/server";
import { z } from "zod";
import mongoose from "mongoose";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import Order from "@/models/Order";
const schema = z.object({ name: z.string().min(2).max(100), address: z.string().min(5).max(250), city: z.string().min(2).max(80), postalCode: z.string().min(3).max(15), productId: z.string().regex(/^[a-f\d]{24}$/i).optional(), quantity: z.coerce.number().int().min(1).max(10).optional() });
export async function POST(req: Request) {
  const userId = await getSession();
  if (!userId) return NextResponse.json({ error: "Please sign in" }, { status: 401 });
  const key = req.headers.get("Idempotency-Key");
  if (!key || key.length > 100) return NextResponse.json({ error: "Missing idempotency key" }, { status: 400 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please complete all shipping details" }, { status: 400 });
  try {
    await connectDB();
    const prior = await Order.findOne({ user: userId, idempotencyKey: key });
    if (prior) return NextResponse.json({ orderId: String(prior._id) });
    const direct = parsed.data.productId ? [{ product: parsed.data.productId, quantity: parsed.data.quantity || 1 }] : null;
    const cart = direct ? null : await Cart.findOne({ user: userId });
    const lines = direct || (cart?.items || []).map((i: any) => ({ product: String(i.product), quantity: i.quantity }));
    if (!lines.length) return NextResponse.json({ error: "Your cart is empty" }, { status: 400 });
    const session = await mongoose.startSession();
    let order: any;
    try {
      await session.withTransaction(async () => {
        const orderItems: any[] = []; let total = 0;
        for (const line of lines) {
          const product = await Product.findById(line.product).session(session);
          if (!product) throw new Error("A product is no longer available");
          const result = await Product.updateOne({ _id: product._id, stock: { $gte: line.quantity } }, { $inc: { stock: -line.quantity } }, { session });
          if (result.modifiedCount !== 1) throw new Error(`${product.name} has insufficient stock`);
          orderItems.push({ product: product._id, name: product.name, price: product.price, quantity: line.quantity });
          total += product.price * line.quantity;
        }
        [order] = await Order.create([{ user: userId, items: orderItems, total, status: "pending", idempotencyKey: key, shipping: { name: parsed.data.name, address: parsed.data.address, city: parsed.data.city, postalCode: parsed.data.postalCode } }], { session });
        if (!direct) await Cart.updateOne({ user: userId }, { $set: { items: [] } }, { session });
      });
    } finally { await session.endSession(); }
    return NextResponse.json({ orderId: String(order._id) }, { status: 201 });
  } catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : "Checkout failed" }, { status: 409 }); }
}
