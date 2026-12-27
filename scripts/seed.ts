import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();
import mongoose from "mongoose";
import Product from "../src/models/Product";
const products = [
  { name: "Sculpted Ceramic Vase", slug: "sculpted-ceramic-vase", category: "Home", price: 1299, stock: 80, featured: true, image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=900&q=85", description: "A tactile ceramic accent for shelves, tables and quiet corners." },
  { name: "Everyday Carry Tote", slug: "everyday-carry-tote", category: "Accessories", price: 899, stock: 120, featured: true, image: "https://images.unsplash.com/photo-1590870880645-5c8f7f2c3d5f?w=900&q=85", description: "A versatile carry-all made for everyday errands." },
  { name: "Minimal Desk Lamp", slug: "minimal-desk-lamp", category: "Home", price: 2499, stock: 35, featured: true, image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900&q=85", description: "Warm, focused light with a clean silhouette." },
  { name: "Wireless Headphones", slug: "wireless-headphones", category: "Tech", price: 3999, stock: 50, featured: false, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&q=85", description: "Comfortable listening for work and downtime." },
  { name: "Linen Daily Journal", slug: "linen-daily-journal", category: "Lifestyle", price: 549, stock: 200, featured: false, image: "https://images.unsplash.com/photo-1517842645767-c639042777db?w=900&q=85", description: "A simple space for thoughts, plans and ideas." },
  { name: "Oak Desk Organizer", slug: "oak-desk-organizer", category: "Home", price: 1599, stock: 45, featured: false, image: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=900&q=85", description: "A considered home for the little things on your desk." },
  { name: "Everyday Ceramic Mug", slug: "everyday-ceramic-mug", category: "Lifestyle", price: 699, stock: 90, featured: false, image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=900&q=85", description: "A comfortable, simple mug for slow mornings." },
  { name: "Canvas Weekend Bag", slug: "canvas-weekend-bag", category: "Accessories", price: 2199, stock: 30, featured: true, image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900&q=85", description: "A durable carryall for short trips and busy days." }
];
async function main() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI missing. Add it to .env or .env.local in the project root.");
  await mongoose.connect(process.env.MONGODB_URI);
  for (const product of products) await Product.updateOne({ slug: product.slug }, { $set: product }, { upsert: true });
  console.log(`Seeded ${products.length} products.`);
  await mongoose.disconnect();
}
main().catch(async error => { console.error(error); await mongoose.disconnect().catch(() => undefined); process.exit(1); });
