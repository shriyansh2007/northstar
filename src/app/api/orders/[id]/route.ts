import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getSession();
  if (!userId) return NextResponse.json({ error: "Please sign in" }, { status: 401 });
  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  try {
    await connectDB();
    const order = await Order.findOne({ _id: id, user: userId }).lean();
    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    return NextResponse.json({ order: { id: String(order._id), items: order.items, total: order.total, status: order.status, shipping: order.shipping, createdAt: order.createdAt } });
  } catch { return NextResponse.json({ error: "Unable to load order" }, { status: 500 }); }
}
