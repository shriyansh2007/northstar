import Product from "@/models/Product";
import { connectDB } from "@/lib/db";
import ProductCard from "@/components/ProductCard";
import Link from "next/link";
export const dynamic = "force-dynamic";
export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const params = await searchParams;
  let products: any[] = []; let databaseError = false;
  try {
    await connectDB();
    const filter: any = {};
    if (params.q?.trim()) filter.$text = { $search: params.q.trim() };
    if (params.category && params.category !== "All") filter.category = params.category;
    products = await Product.find(filter).sort({ featured: -1, createdAt: -1 }).limit(24).select("name slug price image category").lean();
  } catch { databaseError = true; }
  return <main><section className="hero-section"><div className="container hero-grid"><div className="hero-copy"><span className="eyebrow hero-eyebrow">OBJECTS FOR EVERYDAY LIVING</span><h1>Make room for<br/><em>the good things.</em></h1><p>Thoughtful essentials for your home, work and everyday rituals. Less noise, better things.</p><Link className="button button-dark" href="#collection">Explore the collection <span>↗</span></Link><div className="hero-footnote">Considered design · Everyday utility · Made to last</div></div><div className="hero-image"><img src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?w=1200&q=88" alt="Warm minimal home interior"/><div className="image-caption">A calmer kind of everyday.</div></div></div></section>
    <section className="container collection-section" id="collection"><div className="section-heading"><div><span className="eyebrow">THE NORTHSTAR EDIT</span><h2>Find your everyday favourite.</h2><p>Useful pieces, chosen with intention.</p></div><form action="/" className="search-form"><input className="field" name="q" placeholder="Search the collection" defaultValue={params.q}/><button className="button button-dark">Search</button></form></div>
      <div className="category-tabs">{["All", "Home", "Accessories", "Lifestyle", "Tech"].map(c => <Link key={c} href={c === "All" ? "/#collection" : `/?category=${c}#collection`} className={(params.category || "All") === c ? "active" : ""}>{c}</Link>)}</div>
      {databaseError ? <div className="empty-state"><h2>We’re setting up the collection</h2><p>We couldn’t reach the product database. Check your MongoDB connection and try again.</p></div> : products.length ? <div className="product-grid">{products.map(p => <ProductCard key={String(p._id)} product={{ ...p, _id: String(p._id) }}/>)}</div> : <div className="empty-state"><h2>No products found</h2><p>Try another search or category.</p><Link className="button button-dark" href="/">View all products</Link></div>}
    </section><section className="values-band"><div className="container values-grid"><div><span>01</span><strong>Thoughtful design</strong><p>Clean forms, useful details.</p></div><div><span>02</span><strong>Everyday quality</strong><p>Made to fit into real life.</p></div><div><span>03</span><strong>Easy experience</strong><p>Simple shopping, start to finish.</p></div></div></section></main>;
}
