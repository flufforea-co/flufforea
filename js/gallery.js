// Gallery page (grid + lightbox) and the "Recent creations" strip on the homepage.
(() => {
  const G = window.GALLERY.items;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const inner = g => `<span class="gph">${g.emoji || "💐"}</span>` +
    (g.src ? `<img src="${esc(g.src)}" alt="${esc(g.caption || "Bouquet")}" loading="lazy" onerror="this.remove()">` : "") +
    (g.caption ? `<span class="gcap">${esc(g.caption)}</span>` : "");

  const home = $("#home-gallery");
  if (home) home.innerHTML = G.slice(0, 4).map(g => `<a class="gtile" href="gallery.html">${inner(g)}</a>`).join("");

  const grid = $("#gallery-grid");
  if (!grid) return;
  grid.innerHTML = G.map((g, i) => `<button class="gtile" data-i="${i}" aria-label="View photo: ${esc(g.caption || "bouquet")}">${inner(g)}</button>`).join("");

  const lb = $("#lb"); let cur = 0, last = null;
  function show(i) {
    cur = (i + G.length) % G.length; const g = G[cur];
    $("#lb-img").innerHTML = `<span class="gph big">${g.emoji || "💐"}</span>` + (g.src ? `<img src="${esc(g.src)}" alt="${esc(g.caption || "Bouquet")}" onerror="this.remove()">` : "");
    $("#lb-cap").textContent = g.caption || "";
  }
  function open(i) { last = document.activeElement; show(i); lb.hidden = false; document.body.classList.add("no-scroll"); lb.querySelector(".lb-x").focus(); }
  function close() { lb.hidden = true; document.body.classList.remove("no-scroll"); if (last) last.focus(); }
  grid.addEventListener("click", e => { const t = e.target.closest(".gtile"); if (t) open(+t.dataset.i); });
  lb.addEventListener("click", e => {
    if (e.target.closest("[data-close]")) close();
    if (e.target.closest("[data-prev]")) show(cur - 1);
    if (e.target.closest("[data-next]")) show(cur + 1);
  });
  document.addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") close(); if (e.key === "ArrowLeft") show(cur - 1); if (e.key === "ArrowRight") show(cur + 1);
  });
})();
