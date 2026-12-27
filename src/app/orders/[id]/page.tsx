import Link from "next/link";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
export const dynamic = "force-dynamic";
export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const userId = await getSession();
  if (!userId) return <main className="container page-shell"><div className="empty-state"><h2>Sign in to view this order</h2><Link href={`/login?next=/orders/${id}`} className="button button-dark">Sign in</Link></div></main>;
  if (!/^[a-f\d]{24}$/i.test(id)) notFound();
  let order: any;
  try { await connectDB(); order = await Order.findOne({ _id: id, user: userId }).lean(); } catch { order = null; }
  if (!order) notFound();
  return <main className="container page-shell"><div className="empty-state" style={{marginBottom:25}}><div className="empty-icon">✓</div><span className="eyebrow">ORDER CONFIRMED</span><h1 className="page-title" style={{marginTop:10}}>Thank you for your order.</h1><p>Your demo order has been saved. No payment has been collected.</p><span className="status-pill">{order.status}</span></div><section className="order-detail-card"><h2>Order details · {String(order._id).slice(-8).toUpperCase()}</h2>{order.items.map((item: any, i: number) => <div className="order-detail-line" key={i}><span>{item.name} × {item.quantity}</span><strong>₹{(item.price * item.quantity).toLocaleString("en-IN")}</strong></div>)}<div className="order-detail-line"><strong>Total</strong><strong>₹{order.total.toLocaleString("en-IN")}</strong></div><div className="shipping-block"><strong>Delivering to</strong><br/>{order.shipping.name}<br/>{order.shipping.address}<br/>{order.shipping.city} — {order.shipping.postalCode}</div></section><div style={{display:"flex",gap:12,flexWrap:"wrap",marginTop:22}}><Link href="/orders" className="button button-outline">View all orders</Link><Link href="/" className="button button-dark">Continue shopping</Link></div></main>;
}
