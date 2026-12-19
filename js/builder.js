// Custom bouquet builder: selections -> live price -> one cart item.
(() => {
  const D = window.BUILDER, K = window.CARDS || { maxChars: 150, items: [] };
  const fresh = () => ({ stems: {}, wrap: (D.wraps.find(w => w.available !== false) || D.wraps[0]).id, extras: new Set(), card: null, note: "", to: "", from: "", ref: null });
  let state = fresh();
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const stems = () => Object.values(state.stems).reduce((a, b) => a + b, 0);

  const card = () => state.card ? Cards.find(state.card) : null;

  const sizeFor = n => D.sizes.find(s => n >= s.min && n <= s.max);
  const rangeLabel = s => s.max >= 999 ? `${s.min}+` : `${s.min}–${s.max}`;

  // Big flowers need bigger wrapping: 3 or more of these (combined) = Classic at least.
  // Change it by adding  bulky: { ids: [...], min: 3, size: "classic" }  (or bulky: null to switch off) to builder-data.js.
  const BULKY = "bulky" in D ? D.bulky : { ids: ["stargazer", "poppy", "peony"], min: 3, size: "classic" };
  function wrapInfo() {
    const base = sizeFor(stems());
    if (BULKY && base) {
      const count = BULKY.ids.reduce((a, id) => a + (state.stems[id] || 0), 0), t = D.sizes.find(s => s.id === BULKY.size);
      if (count >= BULKY.min && t && base.min < t.min) return { size: t, upgraded: true };
    }
    return { size: base, upgraded: false };
  }

  function calc() {
    const lines = [];
    let total = 0;
    D.flowers.forEach(f => {
      const q = state.stems[f.id] || 0;
      if (q) { lines.push([`${q} × ${f.name}`, q * f.price]); total += q * f.price; }
    });
    if (!lines.length) return { lines, total: 0 };
    const info = wrapInfo(), size = info.size;
    if (size) { lines.push([info.upgraded ? `Wrapping: ${size.name} (large flowers)` : `Wrapping: ${size.name} (${rangeLabel(size)} stems)`, size.price]); total += size.price; }
    const w = D.wraps.find(x => x.id === state.wrap);
    lines.push([`Wrap colour: ${w.name}`, w.price]); total += w.price;
    D.extras.filter(x => state.extras.has(x.id)).forEach(x => { lines.push([x.name, x.price]); total += x.price; });
    const c = card(); if (c) { lines.push([`Wish card: ${c.name}`, c.price]); total += c.price; }
    if (D.assemblyFee) { lines.push(["Hand-arranging fee", D.assemblyFee]); total += D.assemblyFee; }
    return { lines, total };
  }

  // Flower photos: save them as assets/images/flowers/<flower id>.jpg (e.g. rose.jpg). Until a photo exists the emoji shows.
  // To use another file name add  image: "assets/images/flowers/my-photo.jpg"  to that flower in builder-data.js, or image: ""  for emoji only.
  const flowerPic = f => f.image === undefined ? `assets/images/flowers/${f.id}.jpg` : f.image;

  // Build static controls once
  $("#flower-list").innerHTML = D.flowers.map(f => `
    <div class="flower ${f.available ? "" : "off"}">
      <span class="em">${f.emoji}${flowerPic(f) ? `<img src="${esc(flowerPic(f))}" alt="${esc(f.name)}" loading="lazy" onerror="this.remove()">` : ""}</span>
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

  // Reference photo (optional): shrunk in the browser (max 900px JPEG) and kept with the bouquet.
  const b64 = blob => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(",")[1]); fr.onerror = rej; fr.readAsDataURL(blob); });
  function canvasShrink(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file), img = new Image(), timer = setTimeout(() => reject(new Error("timeout")), 3000);
      img.onload = () => {
        clearTimeout(timer);
        try {
          const s = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement("canvas");
          c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
          const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
          c.toBlob(b => b ? resolve(b) : reject(new Error("blob")), "image/jpeg", 0.75);
        } catch (e) { reject(e); } finally { URL.revokeObjectURL(url); }
      };
      img.onerror = () => { clearTimeout(timer); reject(new Error("img")); };
      img.src = url;
    });
  }
  async function readRef(file) {
    let blob;
    try { blob = await canvasShrink(file); }
    catch { if (file.type === "image/jpeg" && file.size <= 500 * 1024) blob = file; else throw new Error("unreadable"); }
    const data = await b64(blob);
    if (data.length > 800000) throw new Error("big");
    return { data };
  }
  const refMsg = m => { $("#ref-err").textContent = m || ""; };
  function paintRef() {
    $("#ref-preview").hidden = !state.ref;
    if (state.ref) $("#ref-img").src = "data:image/jpeg;base64," + state.ref.data;
    $("#ref-file").value = "";
  }

  // Wish card picker: "No card" + every design. The message is written on the chosen card.
  $("#note").maxLength = K.maxChars;
  $("#note-max").textContent = K.maxChars;
  let shown = null;                          // which card the preview currently shows
  function renderPicker() {
    $("#card-list").innerHTML =
      `<button type="button" class="ctile ${state.card ? "" : "active"}" data-card="" aria-pressed="${!state.card}"><span class="cnone">✕</span><span>No card</span></button>` +
      K.items.map((c, i) => `<button type="button" class="ctile ${state.card === c.id ? "active" : ""}" data-card="${esc(c.id)}" aria-pressed="${state.card === c.id}" aria-label="Wish card ${i + 1}${c.price ? ", plus " + money(c.price) : ""}">${Cards.html(c, "")}${c.price ? `<span class="cpx">+${money(c.price)}</span>` : ""}</button>`).join("");
  }
  function paintCard() {
    const c = card(); $("#card-write").hidden = !c;
    if (!c) { shown = null; return; }
    if (shown !== c.id) {
      $("#card-preview").innerHTML = Cards.html(c, {}); shown = c.id;
      $("#note").maxLength = c.maxChars || K.maxChars; $("#note-max").textContent = $("#note").maxLength;
      $("#card-to").maxLength = c.toMax || 20; $("#card-from").maxLength = c.fromMax || 20;
    }
    $("#card-names").hidden = !(c.to || c.from);
    $("#card-to").closest("label").hidden = !c.to; $("#card-from").closest("label").hidden = !c.from;
    Cards.fill($("#card-preview"), c, { message: state.note, to: state.to, from: state.from }, true);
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
    const wi = wrapInfo(), sz = wi.size;
    hint.textContent = `${n} stem${n === 1 ? "" : "s"} selected` + (sz ? ` · ${sz.name} wrapping${wi.upgraded ? " (large flowers)" : ""}` : "") + ` · maximum ${D.maxStems}`;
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
    if (JSON.stringify(Cart.all()).length + (state.ref ? state.ref.data.length : 0) > 3500000) {
      toast("Your cart already holds a lot of photos. Please remove one first."); return;
    }
    const { total } = calc();
    const w = D.wraps.find(x => x.id === state.wrap);
    Cart.add({
      id: "custom-" + Date.now(),
      name: "Custom Bouquet",
      price: total,
      emoji: "💐",
      custom: {
        flowers: D.flowers.filter(f => state.stems[f.id]).map(f => ({ name: f.name, qty: state.stems[f.id] })),
        wrap: wrapInfo().size ? `${w.name} (${wrapInfo().size.name} wrapping)` : w.name,
        extras: D.extras.filter(x => state.extras.has(x.id)).map(x => x.name),
        card: card() ? card().name : "",
        cardId: card() ? card().id : "",
        message: card() ? state.note.trim().slice(0, card().maxChars || K.maxChars) : "",
        cardTo: card() && card().to ? state.to.trim() : "",
        cardFrom: card() && card().from ? state.from.trim() : "",
        reference: state.ref ? { data: state.ref.data } : null
      }
    });
    toast("Custom bouquet added to cart 💐");
    reset();
  }

  function reset() {
    state = fresh();
    $("#note").value = ""; $("#card-to").value = ""; $("#card-from").value = ""; shown = null; state.ref = null; refMsg(""); paintRef();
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
  $("#size-guide").textContent = "Wrapping price by size: " + D.sizes.map(s => `${s.name} (${rangeLabel(s)}) ${money(s.price)}`).join(" · ") +
    (BULKY ? `. ${BULKY.min} or more ${BULKY.ids.map(id => (D.flowers.find(f => f.id === id) || {}).name).filter(Boolean).join(", ")} use ${(D.sizes.find(s => s.id === BULKY.size) || {}).name || "bigger"} wrapping at least.` : "");
  $("#ask-link").href = "#contact";   // footer "Get in touch" section
  $("#ref-file").addEventListener("change", async e => {
    const f = e.target.files[0]; if (!f) return; refMsg("");
    if (!f.type.startsWith("image/")) return refMsg("Please choose a photo (JPG, PNG or WebP).");
    if (f.size > 15 * 1024 * 1024) return refMsg("That photo is too large. Please choose one under 15 MB.");
    try { state.ref = await readRef(f); paintRef(); }
    catch { refMsg("Sorry, we couldn't read that photo. Please try a JPG or PNG."); }
  });
  $("#ref-remove").addEventListener("click", () => { state.ref = null; refMsg(""); paintRef(); });
  $("#card-list").addEventListener("click", e => {
    const t = e.target.closest("[data-card]"); if (!t) return;
    state.card = t.dataset.card || null;
    if (!state.card) { state.note = ""; state.to = ""; state.from = ""; $("#note").value = ""; $("#card-to").value = ""; $("#card-from").value = ""; }
    renderPicker(); update();
  });
  $("#card-to").addEventListener("input", e => { state.to = e.target.value; update(); });
  $("#card-from").addEventListener("input", e => { state.from = e.target.value; update(); });
  $("#note").addEventListener("input", e => { state.note = e.target.value; update(); });
  $("#add-btn").addEventListener("click", addToCart);
  $("#madd-btn").addEventListener("click", addToCart);
  $("#clear-btn").addEventListener("click", reset);
  const want = new URLSearchParams(location.search).get("card");   // from the Wish Cards page
  if (want && Cards.find(want)) state.card = want;
  renderPicker(); update();
})();
