import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
const addSchema = z.object({ productId: z.string().regex(/^[a-f\d]{24}$/i), quantity: z.number().int().min(1).max(10).default(1) });
const updateSchema = z.object({ productId: z.string().regex(/^[a-f\d]{24}$/i), quantity: z.number().int().min(0).max(10) });
async function currentUser() { return getSession(); }
export async function GET() {
  const userId = await currentUser();
  if (!userId) return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
  try {
    await connectDB();
    // const cart = await Cart.findOne({ user: userId }).lean();
    const cart = await Cart.findOne({ user: userId });
    const ids = (cart?.items || []).map((i: any) => i.product);
    const products = ids.length ? await Product.find({ _id: { $in: ids } }).select("name slug price image stock").lean() : [];
    const quantities = new Map((cart?.items || []).map((i: any) => [String(i.product), i.quantity]));
    const items = products.map((p: any) => ({ ...p, _id: String(p._id), quantity: quantities.get(String(p._id)) || 0 }));
    return NextResponse.json({ items, total: items.reduce((sum: number, p: any) => sum + p.price * p.quantity, 0) });
  } catch { return NextResponse.json({ error: "Could not load cart" }, { status: 500 }); }
}
export async function POST(req: Request) {
  const userId = await currentUser();
  if (!userId) return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
  const parsed = addSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid cart item" }, { status: 400 });
  try {
    await connectDB();
    const product = await Product.findById(parsed.data.productId).select("stock");
    if (!product || product.stock < parsed.data.quantity) return NextResponse.json({ error: "Product unavailable or insufficient stock" }, { status: 409 });
    const cart = await Cart.findOneAndUpdate({ user: userId }, { $setOnInsert: { user: userId } }, { upsert: true, new: true });
    const existing = cart.items.find((i: any) => String(i.product) === parsed.data.productId);
    const nextQty = (existing?.quantity || 0) + parsed.data.quantity;
    if (nextQty > 10 || nextQty > product.stock) return NextResponse.json({ error: "Maximum quantity or available stock exceeded" }, { status: 409 });
    if (existing) existing.quantity = nextQty;
    else cart.items.push({ product: product._id, quantity: parsed.data.quantity });
    await cart.save();
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Could not update cart" }, { status: 500 }); }
}
export async function PATCH(req: Request) {
  const userId = await currentUser();
  if (!userId) return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
  const parsed = updateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid cart update" }, { status: 400 });
  try {
    await connectDB();
    const cart = await Cart.findOne({ user: userId });
    if (!cart) return NextResponse.json({ error: "Cart not found" }, { status: 404 });
    const item = cart.items.find((i: any) => String(i.product) === parsed.data.productId);
    if (!item) return NextResponse.json({ error: "Item not found" }, { status: 404 });
    if (parsed.data.quantity === 0) cart.items = cart.items.filter((i: any) => String(i.product) !== parsed.data.productId) as any;
    else {
      const product = await Product.findById(parsed.data.productId).select("stock");
      if (!product || parsed.data.quantity > product.stock) return NextResponse.json({ error: "Not enough stock" }, { status: 409 });
      item.quantity = parsed.data.quantity;
    }
    await cart.save();
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Could not update cart" }, { status: 500 }); }
}
export async function DELETE(req: Request) {
  const userId = await currentUser();
  if (!userId) return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
  const productId = new URL(req.url).searchParams.get("productId");
  if (!productId || !/^[a-f\d]{24}$/i.test(productId)) return NextResponse.json({ error: "Invalid product" }, { status: 400 });
  try { await connectDB(); await Cart.updateOne({ user: userId }, { $pull: { items: { product: productId } } }); return NextResponse.json({ ok: true }); }
  catch { return NextResponse.json({ error: "Could not remove item" }, { status: 500 }); }
}
