import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import AddToCart from "@/components/AddToCart";
import BuyNow from "@/components/BuyNow";
import { notFound } from "next/navigation";
import Link from "next/link";
export const dynamic = "force-dynamic";
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let p: any;
  try { await connectDB(); p = await Product.findOne({ slug }).lean(); } catch { return <main className="container page-shell"><div className="empty-state"><h2>Product temporarily unavailable</h2><p>We couldn’t connect to the product catalogue.</p><Link className="button button-dark" href="/">Back to shop</Link></div></main>; }
  if (!p) notFound();
  return <main className="product-layout"><div><img className="product-detail-image" src={p.image} alt={p.name}/></div><section className="product-detail-copy"><Link href="/" className="eyebrow">← BACK TO COLLECTION</Link><span className="eyebrow" style={{marginTop:25}}>{p.category}</span><h1>{p.name}</h1><div className="detail-price">₹{p.price.toLocaleString("en-IN")}</div><p className="detail-description">{p.description}</p><p className="stock-note">{p.stock > 0 ? `In stock · ${p.stock} available` : "Currently out of stock"}</p><div className="buy-actions"><AddToCart productId={String(p._id)} disabled={p.stock < 1}/><BuyNow productId={String(p._id)} disabled={p.stock < 1}/></div><div className="product-perks"><span>✓ Thoughtfully selected everyday essentials</span><span>✓ Secure account and order history</span><span>✓ Demo checkout — no payment collected</span></div></section></main>;
}
