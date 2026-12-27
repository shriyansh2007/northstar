"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
type User = { name: string; email: string };
export default function AccountPanel() {
  const [user, setUser] = useState<User | null>(null), [loading, setLoading] = useState(true);
  useEffect(() => { fetch("/api/auth/me", { cache: "no-store" }).then(r => r.json()).then(d => setUser(d.user)).finally(() => setLoading(false)); }, []);
  if (loading) return <div className="loading-panel">Loading your account…</div>;
  if (!user) return <div className="empty-state"><h2>You’re not signed in</h2><Link className="button button-dark" href="/login">Sign in</Link></div>;
  return <div className="account-grid"><section className="summary-card"><span className="eyebrow">YOUR DETAILS</span><h2>{user.name}</h2><p>{user.email}</p><Link href="/orders" className="button button-dark">View your orders</Link></section><section className="summary-card"><span className="eyebrow">QUICK LINKS</span><h2>Your shopping</h2><p>Keep track of purchases and discover something new.</p><div className="account-links"><Link href="/orders">Order history →</Link><Link href="/cart">Shopping bag →</Link><Link href="/">Continue shopping →</Link></div></section></div>;
}
