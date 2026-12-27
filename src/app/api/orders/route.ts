import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
export async function GET() {
  const userId = await getSession();
  if (!userId) return NextResponse.json({ error: "Please sign in" }, { status: 401 });
  try {
    await connectDB();
    const orders = await Order.find({ user: userId }).sort({ createdAt: -1 }).select("items total status createdAt").lean();
    return NextResponse.json({ orders: orders.map((o: any) => ({ id: String(o._id), items: o.items, total: o.total, status: o.status, createdAt: o.createdAt })) });
  } catch { return NextResponse.json({ error: "Unable to load orders" }, { status: 500 }); }
}
