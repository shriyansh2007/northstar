import { Schema, models, model } from "mongoose";
const OrderSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  items: [{ product: { type: Schema.Types.ObjectId, ref: "Product" }, name: String, price: Number, quantity: Number }],
  total: { type: Number, required: true },
  status: { type: String, enum: ["pending", "paid", "cancelled"], default: "pending" },
  idempotencyKey: { type: String, required: true, unique: true },
  shipping: { name: String, address: String, city: String, postalCode: String }
}, { timestamps: true });
export default models.Order || model("Order", OrderSchema);
