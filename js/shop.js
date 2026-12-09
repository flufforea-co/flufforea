// Shop page: category chips, search, sort, product details modal.
(() => {
  const LABELS = { bouquets: "Bouquets", soap: "Soap Flowers", single: "Single Stems", gift: "Gift Boxes" };
  const label = c => LABELS[c] || c.charAt(0).toUpperCase() + c.slice(1);
  const state = { cat: "all", q: "", sort: "default", hideSold: false };
  let current = null, qty = 1, lastFocus = null;

  const grid = $("#shop-grid"), modal = $("#modal");

  function card(p) {
    const sold = p.status === "soldout";
    const img = p.image ? `<img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.remove()">` : "";
    return `<article class="card" data-id="${p.id}" tabindex="0" aria-label="View ${p.name}">
      <div class="card-img">${img}<span class="card-emoji">${p.emoji}</span>
        <span class="badge ${sold ? "badge-sold" : "badge-ok"}">${sold ? "Sold Out" : "Available"}</span></div>
      <div class="card-body"><h3>${p.name}</h3><p>${p.desc}</p>
        <div class="card-foot"><strong>${money(p.price)}</strong>
          <button class="btn btn-sm" data-add="${p.id}" ${sold ? "disabled" : ""}>${sold ? "Sold Out" : "Add to Cart"}</button>
        </div></div></article>`;
  }

  function visible() {
    let list = PRODUCTS.filter(p =>
      (state.cat === "all" || p.category === state.cat) &&
      (!state.hideSold || p.status === "available") &&
      (`${p.name} ${p.desc} ${label(p.category)}`).toLowerCase().includes(state.q));
    if (state.sort === "low") list.sort((a, b) => a.price - b.price);
    if (state.sort === "high") list.sort((a, b) => b.price - a.price);
    if (state.sort === "az") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }

  function render() {
    const list = visible();
    grid.innerHTML = list.map(card).join("");
    $("#empty").hidden = list.length > 0;
    $("#result-count").textContent = `${list.length} product${list.length === 1 ? "" : "s"}`;
  }

  function renderChips() {
    const cats = ["all", ...new Set(PRODUCTS.map(p => p.category))];
    $("#chips").innerHTML = cats.map(c =>
      `<button class="chip ${c === state.cat ? "active" : ""}" data-cat="${c}" aria-pressed="${c === state.cat}">${c === "all" ? "All" : label(c)}</button>`).join("");
  }

  // Modal
  function openModal(id) {
    const p = PRODUCTS.find(x => x.id === id); if (!p) return;
    current = p; qty = 1; lastFocus = document.activeElement;
    const sold = p.status === "soldout";
    $("#m-img").innerHTML = (p.image ? `<img src="${p.image}" alt="${p.name}" onerror="this.remove()">` : "") + p.emoji;
    $("#m-cat").textContent = label(p.category);
    $("#m-title").textContent = p.name;
    $("#m-price").textContent = money(p.price);
    $("#m-desc").textContent = p.desc;
    const st = $("#m-status");
    st.textContent = sold ? "Sold Out" : "Available";
    st.className = "badge " + (sold ? "badge-sold" : "badge-ok");
    $("#m-qty").textContent = qty;
    $("#m-qtybox").style.display = sold ? "none" : "";
    const add = $("#m-add"); add.disabled = sold; add.textContent = sold ? "Sold Out" : "Add to Cart";
    modal.hidden = false; document.body.classList.add("no-scroll");
    modal.querySelector(".modal-x").focus();
  }
  function closeModal() {
    modal.hidden = true; document.body.classList.remove("no-scroll");
    if (lastFocus) lastFocus.focus();
  }
  function setQty(n) { qty = Math.max(1, Math.min(99, n)); $("#m-qty").textContent = qty; }

  // Events
  $("#chips").addEventListener("click", e => {
    const b = e.target.closest("[data-cat]"); if (!b) return;
    state.cat = b.dataset.cat; renderChips(); render();
  });
  $("#search").addEventListener("input", e => { state.q = e.target.value.trim().toLowerCase(); render(); });
  $("#sort").addEventListener("change", e => { state.sort = e.target.value; render(); });
  $("#hide-sold").addEventListener("change", e => { state.hideSold = e.target.checked; render(); });
  $("#reset").addEventListener("click", () => {
    Object.assign(state, { cat: "all", q: "", sort: "default", hideSold: false });
    $("#search").value = ""; $("#sort").value = "default"; $("#hide-sold").checked = false;
    renderChips(); render();
  });

  grid.addEventListener("click", e => {
    if (e.target.closest("[data-add]")) return; // handled globally in main.js
    const c = e.target.closest(".card"); if (c) openModal(c.dataset.id);
  });
  grid.addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.classList.contains("card")) openModal(e.target.dataset.id);
  });
  modal.addEventListener("click", e => { if (e.target.closest("[data-close]")) closeModal(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) closeModal(); });
  $("#m-minus").addEventListener("click", () => setQty(qty - 1));
  $("#m-plus").addEventListener("click", () => setQty(qty + 1));
  $("#m-add").addEventListener("click", () => {
    if (!current || current.status !== "available") return;
    Cart.add({ id: current.id, name: current.name, price: current.price, emoji: current.emoji }, qty);
    toast(`${qty} × ${current.name} added to cart 🌸`);
    closeModal();
  });

  // Support links like shop.html?cat=soap
  const wanted = new URLSearchParams(location.search).get("cat");
  if (wanted && PRODUCTS.some(p => p.category === wanted)) state.cat = wanted;
  renderChips(); render();
})();
