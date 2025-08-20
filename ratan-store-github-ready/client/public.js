const catGrid = document.getElementById("catGrid");
const prodGrid = document.getElementById("prodGrid");
const API_BASE = localStorage.getItem("API_BASE") || "http://localhost:4000";

async function fetchJSON(url){ const r = await fetch(url); return r.json(); }

function catCard(c){
  const img = c.imageUrl ? API_BASE + c.imageUrl : "";
  return `<div class="card">${img?`<img src="${img}" alt="${c.name}">`:``}
  <h3>${c.name}</h3></div>`;
}
function prodCard(p){
  const name = p.name;
  const price = p.price;
  const cat = p.category?.name || "";
  const img = p.imageUrl ? API_BASE + p.imageUrl : "";
  const text = encodeURIComponent(`Hi Ratan Store! I want to buy: ${name} (₹${price}).`);
  return `<div class="card">
    ${img ? `<img src="${img}" alt="${name}">` : ""}
    <div class="row"><span class="badge">${cat}</span><span class="price">₹${price}</span></div>
    <h3>${name}</h3>
    <div class="row">
      <a class="btn primary" target="_blank" href="https://wa.me/918308923188?text=${text}">WhatsApp</a>
    </div>
  </div>`;
}

async function load(){
  const cats = await fetchJSON(API_BASE + "/api/categories");
  catGrid.innerHTML = cats.map(catCard).join("");
  const prods = await fetchJSON(API_BASE + "/api/products");
  prodGrid.innerHTML = prods.map(prodCard).join("");
}
load();
