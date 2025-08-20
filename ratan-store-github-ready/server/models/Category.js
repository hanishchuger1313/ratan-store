import mongoose from "mongoose";
const CategorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  imageUrl: { type: String }
}, { timestamps: true });
export default mongoose.model("Category", CategorySchema);
