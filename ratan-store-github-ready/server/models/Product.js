import mongoose from "mongoose";
const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
  tags: [{ type: String }],
  description: { type: String },
  imageUrl: { type: String }
}, { timestamps: true });
export default mongoose.model("Product", ProductSchema);
