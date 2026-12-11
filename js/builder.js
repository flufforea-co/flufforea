// Custom bouquet builder: selections -> live price -> one cart item.
(() => {
  const D = window.BUILDER, K = window.CARDS || { maxChars: 150, items: [] };
  const fresh = () => ({ stems: {}, wrap: (D.wraps.find(w => w.available !== false) || D.wraps[0]).id, extras: new Set(), card: null, note: "" });
  let state = fresh();
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const stems = () => Object.values(state.stems).reduce((a, b) => a + b, 0);

  const card = () => state.card ? Cards.find(state.card) : null;

  function calc() {
    const lines = [];
    let total = 0;
    D.flowers.forEach(f => {
      const q = state.stems[f.id] || 0;
      if (q) { lines.push([`${q} × ${f.name}`, q * f.price]); total += q * f.price; }
    });
    if (!lines.length) return { lines, total: 0 };
    const w = D.wraps.find(x => x.id === state.wrap);
    lines.push([w.name, w.price]); total += w.price;
    D.extras.filter(x => state.extras.has(x.id)).forEach(x => { lines.push([x.name, x.price]); total += x.price; });
    const c = card(); if (c) { lines.push([`Wish card: ${c.name}`, c.price]); total += c.price; }
    if (D.assemblyFee) { lines.push(["Hand-arranging fee", D.assemblyFee]); total += D.assemblyFee; }
    return { lines, total };
  }

  // Build static controls once
  $("#flower-list").innerHTML = D.flowers.map(f => `
    <div class="flower ${f.available ? "" : "off"}">
      <span class="em">${f.emoji}</span>
      <span class="nm">${esc(f.name)}<small>${f.available ? money(f.price) + " / stem" : "Out of stock"}</small></span>
      <div class="qty sm">
        <button type="button" data-minus="${f.id}" aria-label="Remove one ${esc(f.name)}" ${f.available ? "" : "disabled"}>&minus;</button>
        <span id="q-${f.id}">0</span>
        <button type="button" data-plus="${f.id}" aria-label="Add one ${esc(f.name)}" ${f.available ? "" : "disabled"}>+</button>
      </div>
    </div>`).join("");

  const offStyle = o => o.available === false ? 'style="opacity:.5;cursor:not-allowed"' : "";
  $("#wrap-list").innerHTML = D.wraps.map(w => `
    <label class="opt" ${offStyle(w)}><input type="radio" name="wrap" value="${w.id}" ${w.id === state.wrap ? "checked" : ""} ${w.available === false ? "disabled" : ""}>
      <span class="sw" style="background:${w.color}"></span>${esc(w.name)}<span class="px">${w.available === false ? "Sold out" : w.price ? "+" + money(w.price) : "Free"}</span></label>`).join("");

  $("#extra-list").innerHTML = D.extras.map(x => `
    <label class="opt" ${offStyle(x)}><input type="checkbox" value="${x.id}" ${x.available === false ? "disabled" : ""}>${esc(x.name)}<span class="px">${x.available === false ? "Sold out" : "+" + money(x.price)}</span></label>`).join("");

  // Wish card picker: "No card" + every design. The message is written on the chosen card.
  $("#note").maxLength = K.maxChars;
  $("#note-max").textContent = K.maxChars;
  let shown = null;                          // which card the preview currently shows
  function renderPicker() {
    $("#card-list").innerHTML =
      `<button type="button" class="ctile ${state.card ? "" : "active"}" data-card="" aria-pressed="${!state.card}"><span class="cnone">✕</span><span>No card</span></button>` +
      K.items.map(c => `<button type="button" class="ctile ${state.card === c.id ? "active" : ""}" data-card="${esc(c.id)}" aria-pressed="${state.card === c.id}">${Cards.html(c, "")}<span>${esc(c.name)}</span><span class="cpx">${c.price ? "+" + money(c.price) : "Free"}</span></button>`).join("");
  }
  function paintCard() {
    const c = card(); $("#card-write").hidden = !c;
    if (!c) { shown = null; return; }
    if (shown !== c.id) { $("#card-preview").innerHTML = Cards.html(c, ""); shown = c.id; }
    const t = $("#card-preview .wtext");
    t.textContent = state.note || "Your message will appear here";
    t.classList.toggle("ph-on", !state.note);
  }

  function update() {
    const n = stems(), { lines, total } = calc();
    D.flowers.forEach(f => {
      $("#q-" + f.id).textContent = state.stems[f.id] || 0;
      const plus = document.querySelector(`[data-plus="${f.id}"]`);
      plus.disabled = !f.available || n >= D.maxStems;
      document.querySelector(`[data-minus="${f.id}"]`).disabled = !(state.stems[f.id] > 0);
    });
    const ok = n >= D.minStems;
    const hint = $("#stem-hint");
    hint.textContent = `${n} stem${n === 1 ? "" : "s"} selected · minimum ${D.minStems}, maximum ${D.maxStems}`;
    hint.classList.toggle("warn", n > 0 && !ok);

    const emojis = D.flowers.flatMap(f => Array((state.stems[f.id] || 0)).fill(f.emoji)).slice(0, 24);
    $("#preview").innerHTML = emojis.length ? emojis.join("") : "<em>Your bouquet will appear here</em>";
    $("#lines").innerHTML = lines.length
      ? lines.map(([t, p]) => `<li><span>${esc(t)}</span><span>${money(p)}</span></li>`).join("")
      : `<li class="none">Add flowers to see your price</li>`;
    $("#total").textContent = $("#mtotal").textContent = money(total);
    $("#add-btn").disabled = $("#madd-btn").disabled = !ok;
    $("#note-count").textContent = state.note.length;
    paintCard();
  }

  function addToCart() {
    if (stems() < D.minStems) return;
    const { total } = calc();
    const w = D.wraps.find(x => x.id === state.wrap);
    Cart.add({
      id: "custom-" + Date.now(),
      name: "Custom Bouquet",
      price: total,
      emoji: "💐",
      custom: {
        flowers: D.flowers.filter(f => state.stems[f.id]).map(f => ({ name: f.name, qty: state.stems[f.id] })),
        wrap: w.name,
        extras: D.extras.filter(x => state.extras.has(x.id)).map(x => x.name),
        card: card() ? card().name : "",
        cardId: card() ? card().id : "",
        message: card() ? state.note.trim() : ""
      }
    });
    toast("Custom bouquet added to cart 💐");
    reset();
  }

  function reset() {
    state = fresh();
    $("#note").value = ""; shown = null;
    const wr = document.querySelector(`input[name="wrap"][value="${state.wrap}"]`); if (wr) wr.checked = true;
    document.querySelectorAll("#extra-list input").forEach(i => i.checked = false);
    renderPicker(); update();
  }

  document.addEventListener("click", e => {
    const p = e.target.closest("[data-plus]"), m = e.target.closest("[data-minus]");
    if (p && stems() < D.maxStems) state.stems[p.dataset.plus] = (state.stems[p.dataset.plus] || 0) + 1;
    if (m && state.stems[m.dataset.minus] > 0) state.stems[m.dataset.minus]--;
    if (p || m) update();
  });
  $("#wrap-list").addEventListener("change", e => { state.wrap = e.target.value; update(); });
  $("#extra-list").addEventListener("change", e => {
    e.target.checked ? state.extras.add(e.target.value) : state.extras.delete(e.target.value); update();
  });
  $("#card-list").addEventListener("click", e => {
    const t = e.target.closest("[data-card]"); if (!t) return;
    state.card = t.dataset.card || null;
    if (!state.card) { state.note = ""; $("#note").value = ""; }
    renderPicker(); update();
  });
  $("#note").addEventListener("input", e => { state.note = e.target.value; update(); });
  $("#add-btn").addEventListener("click", addToCart);
  $("#madd-btn").addEventListener("click", addToCart);
  $("#clear-btn").addEventListener("click", reset);
  const want = new URLSearchParams(location.search).get("card");   // from the Wish Cards page
  if (want && Cards.find(want)) state.card = want;
  renderPicker(); update();
})();
