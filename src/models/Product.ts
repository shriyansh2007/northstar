import mongoose, { Schema, models, model } from "mongoose";
const ProductSchema = new Schema({
  name: { type: String, required: true, trim: true, index: "text" },
  slug: { type: String, required: true, unique: true },
  description: { type: String, default: "" },
  category: { type: String, required: true, index: true },
  price: { type: Number, required: true, min: 0, index: true },
  compareAtPrice: { type: Number },
  image: { type: String, required: true },
  stock: { type: Number, default: 0, min: 0 },
  featured: { type: Boolean, default: false, index: true }
}, { timestamps: true });
ProductSchema.index({ category: 1, price: 1 });
ProductSchema.index({ featured: 1, createdAt: -1 });
export default models.Product || model("Product", ProductSchema);
