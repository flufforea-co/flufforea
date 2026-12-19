// Cart page: list, quantity controls, remove, totals. Reads/writes via Cart (cart.js).
(() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function unavailable(it) {
    if (it.custom) return false;
    const p = PRODUCTS.find(x => x.id === it.id);
    return !p || p.status !== "available";
  }

  function details(it) {
    if (!it.custom) return "";
    const c = it.custom, parts = [];
    parts.push(c.flowers.map(f => `${f.qty} × ${esc(f.name)}`).join(", "));
    parts.push(`Wrap: ${esc(c.wrap)}`);
    if (c.extras.length) parts.push(`Extras: ${c.extras.map(esc).join(", ")}`);
    if (c.card) parts.push(`Wish card: ${esc(c.card)}` + (c.cardTo || c.cardFrom ? ` (${[c.cardTo && "To: " + esc(c.cardTo), c.cardFrom && "From: " + esc(c.cardFrom)].filter(Boolean).join(", ")})` : ""));
    if (c.other) parts.push(`Other request: ${esc(c.other)}`);
    let html = parts.join("<br>");
    if (c.message) html += `<em>“${esc(c.message)}”</em>`;
    if (c.reference && /^[A-Za-z0-9+\/=]+$/.test(c.reference.data || "")) html += `<img alt="Reference photo" src="data:image/jpeg;base64,${c.reference.data}" style="width:56px;height:70px;object-fit:cover;border-radius:8px;margin-top:.4rem;display:block">`;
    return `<div class="meta">${html}</div>`;
  }

  function row(it) {
    const bad = unavailable(it);
    return `<li class="item ${bad ? "unavail" : ""}" data-id="${esc(it.id)}">
      <div class="thumb">${it.emoji || "💐"}</div>
      <div><h3>${esc(it.name)}</h3>${details(it)}
        <div class="unit">${money(it.price)} each</div>
        ${bad ? `<div class="bad">No longer available</div>` : ""}</div>
      <div class="end">
        <div class="qty"><button data-act="dec" aria-label="Decrease quantity">&minus;</button><span>${it.qty}</span><button data-act="inc" aria-label="Increase quantity">+</button></div>
        <div class="line">${money(it.price * it.qty)}</div>
        <button class="rm" data-act="rm">Remove</button>
      </div></li>`;
  }

  function render() {
    const items = Cart.all(), has = items.length > 0;
    $("#empty").hidden = has;
    $("#cart-layout").hidden = !has;
    if (!has) return;
    $("#cart-list").innerHTML = items.map(row).join("");
    const sub = Cart.subtotal(), blocked = items.some(unavailable);
    $("#s-items").textContent = Cart.count();
    $("#s-sub").textContent = money(sub);
    $("#s-total").textContent = money(sub);
    $("#warn").hidden = !blocked;
    $("#checkout-btn").setAttribute("aria-disabled", blocked);
  }

  $("#cart-list").addEventListener("click", e => {
    const btn = e.target.closest("[data-act]"); if (!btn) return;
    const id = btn.closest(".item").dataset.id, it = Cart.all().find(x => x.id === id);
    if (!it) return;
    if (btn.dataset.act === "inc") Cart.setQty(id, it.qty + 1);
    if (btn.dataset.act === "dec") Cart.setQty(id, it.qty - 1);   // never below 1; use Remove to delete
    if (btn.dataset.act === "rm") { Cart.remove(id); toast("Item removed"); }
  });
  $("#clear-cart").addEventListener("click", () => {
    if (confirm("Remove everything from your cart?")) Cart.clear();
  });
  $("#checkout-btn").addEventListener("click", e => {
    if ($("#checkout-btn").getAttribute("aria-disabled") === "true") e.preventDefault();
  });

  document.addEventListener("cart:change", render);
  render();
})();
