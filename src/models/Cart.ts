import { Schema, models, model } from "mongoose";
const CartSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
  items: [{ product: { type: Schema.Types.ObjectId, ref: "Product", required: true }, quantity: { type: Number, min: 1, max: 10, required: true } }],
}, { timestamps: true });
export default models.Cart || model("Cart", CartSchema);
