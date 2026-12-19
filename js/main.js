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

// Shared footer: the same on every page, filled from js/config.js (instagram, tiktok, email).
function renderFooter() {
  const f = document.querySelector("footer.footer"); if (!f) return;
  const R = document.body.dataset.root || "";             // "/" on the 404 page so links still work
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const IG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none"/></svg>';
  const TT = '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>';
  const icon = (href, label, svg) => href ? `<a href="${esc(href)}"${href.startsWith("mailto:") ? "" : ' target="_blank" rel="noopener"'} aria-label="${label}" title="${label}">${svg}</a>` : "";
  const MAIL = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7.5 8 6 8-6"/></svg>';
  const social = icon(SHOP.instagram, "Instagram", IG) + icon(SHOP.tiktok, "TikTok", TT) + (SHOP.email ? icon("mailto:" + SHOP.email, "Email", MAIL) : "");
  const mail = "";
  const name = esc(SHOP.name);
  f.innerHTML = `
    <div class="container foot">
      <div class="foot-brand"><a class="logo" href="${R}index.html">${name}</a>
        <p class="foot-tag">A little bloom, a lot of love.</p><p class="foot-desc">Flowers made with love.</p></div>
      <nav class="foot-col" aria-label="Explore"><h4>Explore</h4>
        <ul><li><a href="${R}builder.html">Custom Bouquet</a></li><li><a href="${R}gallery.html">Gallery</a></li>
        <li><a href="${R}cards.html">Wish Cards</a></li><li><a href="${R}index.html#about">About Us</a></li></ul></nav>
      ${social || mail ? `<div class="foot-col" id="contact"><h4>Get in touch</h4>${social ? `<div class="foot-social">${social}</div>` : ""}${mail}</div>` : ""}
    </div>
    <div class="container foot-bottom"><p>&copy; ${new Date().getFullYear()} ${name}. Made with love.</p></div>`;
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
  document.title = document.title.includes(SHOP.name) ? document.title : (document.title === "Boutique Florist" ? `${SHOP.name} | Boutique Florist` : `${document.title} | ${SHOP.name}`);
  renderFooter();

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
