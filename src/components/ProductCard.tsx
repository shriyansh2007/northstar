import Link from "next/link";
type Product = { _id: string; name: string; slug: string; price: number; image: string; category: string };
export default function ProductCard({ product }: { product: Product }) {
  return <article className="product-card"><Link href={`/products/${product.slug}`} className="product-image-wrap"><img src={product.image} alt={product.name} loading="lazy"/><span className="product-view">View item</span></Link><div className="product-info"><span className="eyebrow">{product.category}</span><Link href={`/products/${product.slug}`} className="product-name">{product.name}</Link><strong className="product-price">₹{product.price.toLocaleString("en-IN")}</strong></div></article>;
}
