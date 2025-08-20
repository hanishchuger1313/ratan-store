# Ratan Store — Website + Admin Panel

One-click deploy your store. This repo contains:
- **server/**: Node.js + Express + MongoDB (image uploads, JWT auth, seeding)
- **client/**: Mobile-friendly static site + Admin panel (no build step)

## 🚀 1‑Click Deploy

### Backend (Render)
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/YOUR_USERNAME/ratan-store)

### Frontend (Netlify)
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/YOUR_USERNAME/ratan-store&base=client)

> After deploying the backend, copy its URL (e.g. `https://ratan-store-backend.onrender.com`).  
> Open **client/admin.html** → set **API Base** to that URL → **Save**.

---

## 🧰 Environment Variables (Render → Web Service)
```
PORT=10000
MONGO_URI=your_mongodb_atlas_uri
JWT_SECRET=please_change_me
ADMIN_USER=admin
ADMIN_PASS=ratan123
SEED=true
```

- `SEED=true` will auto-create sample categories/products if DB is empty on first run.
- Default admin login: `admin / ratan123` (change after first login).

## 📦 Local Dev
```bash
cd server
npm install
cp .env.example .env
# edit .env (MONGO_URI, JWT_SECRET)
npm start
# visit http://localhost:4000
```

Open `client/admin.html` → set API Base to `http://localhost:4000` and login.  
Open `client/index.html` to view the storefront.

## 📸 Image Uploads
Images are stored in `server/uploads/` and served at `/uploads/<file>` by the backend.

## 🔒 Security Notes
- Change `JWT_SECRET`, `ADMIN_PASS`.
- On Render, restrict allowed origins in CORS if needed.
