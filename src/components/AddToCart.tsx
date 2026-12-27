"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function AddToCart({ productId, disabled = false }: { productId: string; disabled?: boolean }) {
  const [busy, setBusy] = useState(false), [message, setMessage] = useState(""); const router = useRouter();
  async function add() { setBusy(true); setMessage(""); try { const r = await fetch("/api/cart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId, quantity: 1 }) }); const d = await r.json(); if (!r.ok) { if (r.status === 401) { router.push("/login?next=/cart"); return; } throw new Error(d.error); } setMessage("Added to your bag"); } catch (e) { setMessage(e instanceof Error ? e.message : "Could not add item"); } finally { setBusy(false); } }
  return <div className="add-cart-action"><button className="button button-dark" disabled={disabled || busy} onClick={add}>{busy ? "Adding…" : "Add to bag"}</button>{message && <p className="inline-message">{message}</p>}</div>;
}
