import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import multer from "multer";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import path from "path";
import { fileURLToPath } from "url";

import Category from "./models/Category.js";
import Product from "./models/Product.js";
import User from "./models/User.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ratanstore";
const JWT_SECRET = process.env.JWT_SECRET || "change_this_secret";
const ADMIN_USER = process.env.ADMIN_USER || "admin";
const ADMIN_PASS = process.env.ADMIN_PASS || "ratan123";
const SHOULD_SEED = (process.env.SEED || "false").toLowerCase() === "true";

// DB Connect
mongoose.connect(MONGO_URI).then(async () => {
  console.log("MongoDB connected");

  // Ensure admin user exists
  const existing = await User.findOne({ username: ADMIN_USER });
  if (!existing) {
    const hash = await bcrypt.hash(ADMIN_PASS, 10);
    await User.create({ username: ADMIN_USER, passwordHash: hash });
    console.log("Admin user created:", ADMIN_USER);
  }

  // Seed demo data if requested and DB is empty
  if (SHOULD_SEED) {
    const count = await Category.countDocuments();
    if (count === 0) {
      console.log("Seeding sample categories/products...");
      const cats = await Category.insertMany([
        { name: "Ganpati Decoration" },
        { name: "Rakhi" },
        { name: "Diwali" },
        { name: "Holi" },
        { name: "Flags" },
        { name: "Boys Jewellery" }
      ]);
      const map = Object.fromEntries(cats.map(c => [c.name, c._id]));
      await Product.insertMany([
        { name: "Ganpati Toran Set", price: 299, category: map["Ganpati Decoration"], tags: ["festival","new"], description: "Decor toran for entrances." },
        { name: "Eco-friendly Ganpati Decor Kit", price: 699, category: map["Ganpati Decoration"], tags: ["eco","popular"], description: "Biodegradable decor kit." },
        { name: "Designer Rakhis (Pack of 12)", price: 249, category: map["Rakhi"], tags: ["combo","bestseller"], description: "Assorted rakhi pack." },
        { name: "Diya & Lights Combo", price: 499, category: map["Diwali"], tags: ["decor","combo"], description: "Fairy lights + diyas." },
        { name: "Herbal Holi Colors (Pack of 6)", price: 199, category: map["Holi"], tags: ["safe","organic"], description: "Skin-safe gulal." },
        { name: "Handheld Flags (Assorted)", price: 20, category: map["Flags"], tags: ["wholesale"], description: "Bulk handheld flags." },
        { name: "Tricolor Flag (3x2 ft)", price: 120, category: map["Flags"], tags: ["popular"], description: "Polyester tricolor." },
        { name: "Boys Chain & Pendant", price: 349, category: map["Boys Jewellery"], tags: ["new"], description: "Trendy chain set." },
      ]);
      console.log("Seeding complete.");
    }
  }
}).catch(err => console.error("Mongo error:", err));

// Multer setup for image uploads
import fs from "fs";
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "uploads");
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const safe = Date.now() + "-" + file.originalname.replace(/[^a-z0-9.\-]/gi, "_").toLowerCase();
    cb(null, safe);
  }
});
const upload = multer({ storage });

// Auth middleware
function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "No token" });
  try {
    const data = jwt.verify(token, JWT_SECRET);
    req.user = data;
    next();
  } catch (e) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

// Routes
app.get("/", (req, res) => res.json({ ok: true, message: "Ratan Store API" }));

// Auth
app.post("/api/auth/login", async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });
  const token = jwt.sign({ id: user._id, username }, JWT_SECRET, { expiresIn: "7d" });
  res.json({ token });
});

// Categories
app.get("/api/categories", async (req, res) => {
  const cats = await Category.find().sort({ createdAt: -1 });
  res.json(cats);
});

app.post("/api/categories", auth, upload.single("image"), async (req, res) => {
  const { name } = req.body;
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
  try {
    const cat = await Category.create({ name, imageUrl });
    res.json(cat);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.delete("/api/categories/:id", auth, async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// Products
app.get("/api/products", async (req, res) => {
  const { category } = req.query;
  const filter = category ? { category } : {};
  const prods = await Product.find(filter).populate("category").sort({ createdAt: -1 });
  res.json(prods);
});

app.post("/api/products", auth, upload.single("image"), async (req, res) => {
  const { name, price, category, tags, description } = req.body;
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
  try {
    const product = await Product.create({
      name,
      price: Number(price),
      category,
      tags: (tags || "").split(",").map(t => t.trim()).filter(Boolean),
      description,
      imageUrl
    });
    const populated = await product.populate("category");
    res.json(populated);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.delete("/api/products/:id", auth, async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// Serve client (optional if hosting together)
app.use("/app", express.static(path.join(__dirname, "..", "client")));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log("Server running on http://localhost:" + PORT));
