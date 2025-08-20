let TOKEN = localStorage.getItem("TOKEN") || "";
let API_BASE = localStorage.getItem("API_BASE") || "";
const statusEl = document.getElementById("loginStatus");

function saveAPI(){
  const v = document.getElementById("apiBase").value.trim();
  localStorage.setItem("API_BASE", v);
  API_BASE = v;
  alert("Saved API base: " + v);
}

async function login(){
  const username = document.getElementById("user").value.trim();
  const password = document.getElementById("pass").value.trim();
  const r = await fetch(API_BASE + "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });
  const data = await r.json();
  if (data.token){
    TOKEN = data.token;
    localStorage.setItem("TOKEN", TOKEN);
    statusEl.textContent = "Logged in";
    loadCats(); loadProds(); fillCatSelect();
  } else {
    statusEl.textContent = data.error || "Login failed";
  }
}

async function addCategory(){
  const name = document.getElementById("catName").value.trim();
  const img = document.getElementById("catImg").files[0];
  const fd = new FormData();
  fd.append("name", name);
  if (img) fd.append("image", img);
  const r = await fetch(API_BASE + "/api/categories", {
    method: "POST",
    headers: { "Authorization": "Bearer " + TOKEN },
    body: fd
  });
  const d = await r.json();
  document.getElementById("catMsg").textContent = d._id ? "Added" : (d.error || "Error");
  loadCats(); fillCatSelect();
}

async function addProduct(){
  const name = document.getElementById("pName").value.trim();
  const price = document.getElementById("pPrice").value;
  const category = document.getElementById("pCat").value;
  const tags = document.getElementById("pTags").value.trim();
  const description = document.getElementById("pDesc").value.trim();
  const img = document.getElementById("pImg").files[0];
  const fd = new FormData();
  fd.append("name", name);
  fd.append("price", price);
  fd.append("category", category);
  fd.append("tags", tags);
  fd.append("description", description);
  if (img) fd.append("image", img);
  const r = await fetch(API_BASE + "/api/products", {
    method: "POST",
    headers: { "Authorization": "Bearer " + TOKEN },
    body: fd
  });
  const d = await r.json();
  document.getElementById("prodMsg").textContent = d._id ? "Added" : (d.error || "Error");
  loadProds();
}

async function loadCats(){
  const r = await fetch(API_BASE + "/api/categories");
  const cats = await r.json();
  document.getElementById("catList").innerHTML = cats.map(c => `
    <div class="card">
      <div class="row">
        <div><strong>${c.name}</strong></div>
        <button class="btn" onclick="delCat('${c._id}')">Delete</button>
      </div>
    </div>
  `).join("");
}
async function loadProds(){
  const r = await fetch(API_BASE + "/api/products");
  const prods = await r.json();
  document.getElementById("prodList").innerHTML = prods.map(p => `
    <div class="card">
      <div class="row">
        <div><strong>${p.name}</strong> — ₹${p.price} <span class="badge">${p.category?.name||""}</span></div>
        <button class="btn" onclick="delProd('${p._id}')">Delete</button>
      </div>
    </div>
  `).join("");
}
async function delCat(id){
  if(!confirm("Delete category?")) return;
  await fetch(API_BASE + "/api/categories/" + id, { method: "DELETE", headers: { "Authorization": "Bearer " + TOKEN }});
  loadCats(); fillCatSelect();
}
async function delProd(id){
  if(!confirm("Delete product?")) return;
  await fetch(API_BASE + "/api/products/" + id, { method: "DELETE", headers: { "Authorization": "Bearer " + TOKEN }});
  loadProds();
}
async function fillCatSelect(){
  const r = await fetch(API_BASE + "/api/categories");
  const cats = await r.json();
  document.getElementById("pCat").innerHTML = cats.map(c => `<option value="${c._id}">${c.name}</option>`).join("");
}
