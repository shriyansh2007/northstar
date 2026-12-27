"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
type Order = { id: string; total: number; status: string; createdAt: string; items: { name: string; quantity: number }[] };
export default function OrdersList() {
  const [orders, setOrders] = useState<Order[]>([]), [error, setError] = useState(""), [loading, setLoading] = useState(true);
  useEffect(() => { fetch("/api/orders", { cache: "no-store" }).then(async r => { const d = await r.json(); if (!r.ok) throw new Error(d.error); setOrders(d.orders); }).catch(e => setError(e.message)).finally(() => setLoading(false)); }, []);
  if (loading) return <div className="loading-panel">Loading your orders…</div>;
  if (error) return <div className="empty-state"><p>{error}</p><Link href="/login?next=/orders" className="button button-dark">Sign in</Link></div>;
  if (!orders.length) return <div className="empty-state"><h2>No orders yet</h2><p>Your purchases will appear here after checkout.</p><Link href="/" className="button button-dark">Explore the collection</Link></div>;
  return <div className="orders-list">{orders.map(o => <Link href={`/orders/${o.id}`} className="order-row" key={o.id}><div><span className="eyebrow">ORDER · {o.id.slice(-8).toUpperCase()}</span><strong>{o.items.map(i => `${i.name} × ${i.quantity}`).join(", ")}</strong><small>{new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</small></div><div className="order-meta"><strong>₹{o.total.toLocaleString("en-IN")}</strong><span className="status-pill">{o.status}</span></div></Link>)}</div>;
}
