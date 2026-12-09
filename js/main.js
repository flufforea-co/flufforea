// Shared UI: nav, product cards, toast, scroll reveal.
const $ = (s, r = document) => r.querySelector(s);
const money = n => `${SHOP.currency} ${Number(n).toFixed(2)}`;

function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove("show"), 2200);
}

function productCard(p) {
  const sold = p.status === "soldout";
  const art = p.image
    ? `<img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.remove()">` : "";
  return `<article class="card reveal">
    <div class="card-img">${art}<span class="card-emoji">${p.emoji}</span>
      <span class="badge ${sold ? "badge-sold" : "badge-ok"}">${sold ? "Sold Out" : "Available"}</span></div>
    <div class="card-body"><h3>${p.name}</h3><p>${p.desc}</p>
      <div class="card-foot"><strong>${money(p.price)}</strong>
        <button class="btn btn-sm" data-add="${p.id}" ${sold ? "disabled" : ""}>${sold ? "Sold Out" : "Add to Cart"}</button>
      </div></div></article>`;
}

function renderProducts(selector, list) {
  const el = $(selector); if (el) el.innerHTML = list.map(productCard).join("");
}

function updateBadge() { $("#cart-count").textContent = Cart.count(); }

function observeReveals() {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: .12 });
  document.querySelectorAll(".reveal:not(.in)").forEach(el => io.observe(el));
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-brand]").forEach(e => e.textContent = SHOP.name);
document.title = document.title.includes(SHOP.name) ? document.title : (document.title === "Boutique Florist" ? `${SHOP.name} | Boutique Florist` : `${document.title} | ${SHOP.name}`);  $("#year").textContent = new Date().getFullYear();

  renderProducts("#featured-grid", PRODUCTS.filter(p => p.featured));
  renderProducts("#best-grid", PRODUCTS.filter(p => p.bestseller));
  observeReveals(); updateBadge();

  document.addEventListener("cart:change", updateBadge);
  document.addEventListener("click", e => {
    const add = e.target.closest("[data-add]");
    if (add) {
      const p = PRODUCTS.find(x => x.id === add.dataset.add);
      if (p && p.status === "available") {
        Cart.add({ id: p.id, name: p.name, price: p.price, emoji: p.emoji });
        toast(`${p.name} added to cart 🌸`);
      }
    }
  });

  const toggle = $("#nav-toggle"), menu = $("#nav-menu");
  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
  menu.addEventListener("click", e => { if (e.target.tagName === "A") { menu.classList.remove("open"); toggle.setAttribute("aria-expanded", false); } });
  window.addEventListener("scroll", () => $("#header").classList.toggle("scrolled", scrollY > 20), { passive: true });
});
