// Checkout: validate, show payment (QR/account) + receipt upload, save order and receipt together
// to the shop's Google Sheet, then show a receipt slip.
(() => {
  const C = window.CHECKOUT, items = Cart.all();
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const v = id => $("#" + id).value.trim();
  const method = () => document.querySelector('input[name="method"]:checked').value;
  const cmethod = () => document.querySelector('input[name="cmethod"]:checked').value;
  const digits = s => s.replace(/\D/g, "").length;

  const gone = it => !it.custom && (PRODUCTS.find(p => p.id === it.id) || {}).status !== "available";
  if (!items.length) { $("#co-empty").hidden = false; return; }
  if (items.some(gone)) { $("#co-blocked").hidden = false; return; }
  $("#co-wrap").hidden = false;

  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !Orders.configured()) {
    const w = $("#dev-warn"); w.hidden = false;
    w.textContent = "Dev notice: paste your Apps Script web app URL into js/orders-config.js, otherwise orders can't be sent. (Only visible on localhost.)";
  }

  // ---- Setup fields
  $("#zone").innerHTML = `<option value="">Select area</option>` + C.deliveryZones.map((z, i) =>
    `<option value="${i}">${esc(z.name)} — ${z.confirm ? "fee confirmed after ordering" : money(z.fee)}</option>`).join("");
  $("#time").innerHTML = `<option value="">Select time</option>` + C.timeSlots.map(t => `<option>${esc(t)}</option>`).join("");
  $("#pickup-info").innerHTML = `<strong>Pickup address:</strong> ${esc(C.pickup.address)}<br>${esc(C.pickup.note)}`;
  const pad = n => String(n).padStart(2, "0"), d0 = new Date(); d0.setDate(d0.getDate() + C.leadDays);
  const minDate = `${d0.getFullYear()}-${pad(d0.getMonth() + 1)}-${pad(d0.getDate())}`;
  $("#date").min = minDate;
  const nice = s => new Date(s + "T00:00:00").toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" });
  const notice = C.leadDays % 7 === 0 ? `${C.leadDays / 7} week${C.leadDays === 7 ? "" : "s"}` : `${C.leadDays} day${C.leadDays === 1 ? "" : "s"}`;
  $("#date").closest(".field").insertAdjacentHTML("beforeend", `<small class="small">Earliest date: ${nice(minDate)} (${notice} notice)</small>`);
  Orders.renderPayment();

  // ---- Totals
  const zone = () => $("#zone").value === "" ? undefined : C.deliveryZones[+$("#zone").value];   // "" must NOT fall back to the first area
  function fee() {
    if (method() === "pickup") return { amt: 0, label: "Free (pickup)" };
    const z = zone(); if (!z) return { amt: 0, label: "Select area", none: true };
    return z.confirm ? { amt: 0, label: "To be confirmed", tbc: true } : { amt: z.fee, label: money(z.fee) };
  }
  function renderSummary() {
    $("#o-items").innerHTML = items.map(it => `<li><span>${esc(it.name)} × ${it.qty}${it.custom ?
      `<small>${it.custom.flowers.map(f => `${f.qty} × ${esc(f.name)}`).join(", ")}</small>` : ""}</span><span>${money(it.price * it.qty)}</span></li>`).join("");
    const f = fee(), sub = Cart.subtotal();
    $("#o-sub").textContent = money(sub); $("#o-fee").textContent = f.label; $("#o-total").textContent = money(sub + f.amt);
    $("#due").textContent = f.none ? "—" : money(sub + f.amt);
    $("#due-note").textContent = f.none ? "Choose your delivery area above to see the total."
      : f.tbc ? "Delivery fee for this area is confirmed after ordering. Please pay the items total now." : "";
  }

  // ---- Receipt preview
  $("#file").addEventListener("change", () => {
    const f = $("#file").files[0], box = $("#file-preview"), img = $("#file-thumb");
    box.hidden = !f; img.hidden = true; if (!f) return;
    $("#file-name").textContent = `${f.name} (${(f.size / 1024).toFixed(0)} KB)`;
    if (f.type.startsWith("image/")) { img.src = URL.createObjectURL(f); img.hidden = false; }
  });

  // ---- Validation
  const contactOk = () => cmethod() === "instagram" ? /^@?[A-Za-z0-9._]{1,30}$/.test(v("c-contact")) : digits(v("c-contact")) >= 9 && digits(v("c-contact")) <= 15;
  function validate() {
    const e = {};
    if (!v("c-name")) e["c-name"] = "Please enter your name.";
    if (!contactOk()) e["c-contact"] = cmethod() === "instagram" ? "Enter your Instagram username (letters, numbers, . and _)." : "Enter a valid phone number.";
    if ($("#is-gift").checked) {
      if (!v("r-name")) e["r-name"] = "Please enter the recipient's name.";
      if (method() === "delivery" && (digits(v("r-phone")) < 9 || digits(v("r-phone")) > 15)) e["r-phone"] = "Enter a valid phone number.";
    }
    if (method() === "delivery") {
      if (!zone()) e.zone = "Please choose a delivery area.";
      if (v("address").length < 10) e.address = "Please enter the full delivery address.";
    }
    if (!v("date")) e.date = "Please choose a date."; else if (v("date") < minDate) e.date = "Please choose " + nice(minDate) + " or later.";
    if (!v("time")) e.time = "Please choose a time.";
    const f = $("#file").files[0];
    if (!f) e.file = "Please attach your payment receipt.";
    else if (!f.type.startsWith("image/") && f.type !== "application/pdf") e.file = "Please upload a JPG, PNG or PDF.";
    if (!$("#agree").checked) e.agree = "Please tick to continue.";
    return e;
  }
  function showErrors(e) {
    document.querySelectorAll(".err").forEach(s => s.textContent = "");
    document.querySelectorAll(".invalid").forEach(i => i.classList.remove("invalid"));
    Object.entries(e).forEach(([id, msg]) => {
      document.querySelector(`.err[data-for="${id}"]`).textContent = msg;
      const el = $("#" + id); if (el) el.classList.add("invalid");
    });
    const first = Object.keys(e)[0];
    if (first) { const el = $("#" + first); el.scrollIntoView({ behavior: "smooth", block: "center" }); el.focus({ preventScroll: true }); }
  }

  function payload() {
    const f = fee(), sub = Cart.subtotal(), ig = cmethod() === "instagram";
    return {
      action: "order", website: $("#hp").value,
      name: v("c-name"), contactMethod: cmethod(), contact: ig ? "@" + v("c-contact").replace(/^@/, "") : v("c-contact"),
      gift: $("#is-gift").checked, recipientName: v("r-name"), recipientPhone: v("r-phone"),
      items: items.map(it => ({ name: it.name, qty: it.qty, price: it.price, reference: it.custom && it.custom.reference ? { mime: "image/jpeg", data: it.custom.reference.data } : null, details: it.custom ?
        [it.custom.flowers.map(x => `${x.qty} x ${x.name}`).join(", "), "Wrap: " + it.custom.wrap,
         it.custom.extras.length ? "Extras: " + it.custom.extras.join(", ") : "", it.custom.card ? "Wish card: " + it.custom.card + (it.custom.cardTo || it.custom.cardFrom ? ` (To: ${it.custom.cardTo || "-"}, From: ${it.custom.cardFrom || "-"})` : "") : "", it.custom.reference ? "Reference photo attached" : "", it.custom.other ? "Other request: " + it.custom.other : "", it.custom.message ? `Message: "${it.custom.message}"` : ""].filter(Boolean).join(" | ") : "" })),
      subtotal: sub, deliveryFee: f.tbc ? "TBC" : f.amt, total: sub + f.amt,
      method: method(), area: method() === "delivery" ? zone().name : "", address: v("address"),
      date: v("date"), time: v("time"), notes: v("notes")
    };
  }

  // ---- Receipt slip (shown after the order is saved)
  const fmtDate = s => new Date(s + "T00:00:00").toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" });
  function showSlip(ref, d) {
    const now = new Date().toLocaleString("en-MY", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
    const orderHtml = items.map(it => `${esc(it.name)} × ${it.qty} — ${money(it.price * it.qty)}` +
      (it.custom ? `<small>${it.custom.flowers.map(f => `${f.qty} × ${esc(f.name)}`).join(", ")} · ${esc(it.custom.wrap)}${it.custom.extras.length ? " · " + it.custom.extras.map(esc).join(", ") : ""}${it.custom.reference ? " · 📎 reference photo" : ""}</small>` : "")).join("<br>");
    const msgs = items.filter(it => it.custom && it.custom.message).map(it => it.custom.message);
    const cardNames = items.filter(it => it.custom && it.custom.card).map(it => it.custom.card + (it.custom.cardTo || it.custom.cardFrom ? ` (To: ${it.custom.cardTo || "-"}, From: ${it.custom.cardFrom || "-"})` : ""));
    const tbc = d.deliveryFee === "TBC";
    const rows = [["Date & Time", esc(now)], ["Customer", esc(`${d.name} (${d.contact})`)]];
    if (d.gift) rows.push(["Receiver", esc(d.recipientName + (d.recipientPhone ? ` (${d.recipientPhone})` : ""))]);
    rows.push(["Handover", d.method === "delivery" ? esc(`Delivery (${d.area})`) : "Self-pickup"]);
    rows.push([d.method === "delivery" ? "Address" : "Pickup at", esc(d.method === "delivery" ? d.address : C.pickup.address)]);
    rows.push(["Preferred", esc(`${fmtDate(d.date)}, ${d.time}`)]);
    rows.push(["Order", orderHtml]);
    if (cardNames.length) rows.push(["Wish Card", esc(cardNames.join(", "))]);
    if (msgs.length) rows.push(["Card Message", esc(msgs.join(" / "))]);
    rows.push(["Payment", "Receipt received · awaiting verification"]);
    rows.push(["Item Price", money(d.subtotal)]);
    rows.push(["Delivery Fee", tbc ? "To be confirmed" : money(d.deliveryFee)]);
    $("#s-ref").textContent = "Order ID: #" + ref;
    $("#slip-rows").innerHTML = rows.map(([k, val]) => `<div class="srow"><span class="k">${k}</span><span class="val">${val}</span></div>`).join("");
    $("#s-total").textContent = money(d.total) + (tbc ? " + delivery" : "");
    $("#co-form").hidden = true; document.querySelector(".side").hidden = true;
    $("#co-wrap").classList.add("slip-mode"); $("#co-slip").hidden = false;
    $("#page-eyebrow").textContent = "Order received"; $("#page-title").textContent = "Thank you!";
    document.querySelector(".section-head").scrollIntoView({ behavior: "smooth" });
  }

  // ---- Events
  $("#is-gift").addEventListener("change", e => $("#recipient").hidden = !e.target.checked);
  document.querySelectorAll('input[name="method"]').forEach(r => r.addEventListener("change", () => {
    const pick = method() === "pickup";
    $("#delivery-fields").hidden = pick; $("#pickup-info").hidden = !pick; renderSummary();
  }));
  document.querySelectorAll('input[name="cmethod"]').forEach(r => r.addEventListener("change", () => {
    const ig = cmethod() === "instagram", c = $("#c-contact");
    $("#contact-label").textContent = ig ? "Instagram username *" : "WhatsApp / phone number *";
    c.type = ig ? "text" : "tel"; c.placeholder = ig ? "@yourname" : "e.g. 012-345 6789";
  }));
  $("#zone").addEventListener("change", renderSummary);

  let busy = false;
  $("#co-form").addEventListener("submit", async e => {
    e.preventDefault(); if (busy) return;
    const errs = validate(); showErrors(errs);
    if (Object.keys(errs).length) return;
    const box = $("#submit-err"), btn = $("#submit-btn"); box.hidden = true;
    busy = true; btn.disabled = true; btn.textContent = "Placing order…";
    try {
      const data = payload();
      data.receipt = await Orders.prepare($("#file").files[0]);
      const res = await Orders.send(data, 60000);
      if (!res.ok) throw new Error(res.error || "failed");
      Orders.saveLast({ ref: res.ref, total: data.total, at: Date.now() });
      Cart.clear();
      showSlip(res.ref, data);
    } catch (err) {
      const m = err.message;
      box.hidden = false;
      box.innerHTML = m === "not-configured" ? "Ordering isn't set up yet. Please message us on Instagram."
        : m === "type" ? "Please upload your receipt as a JPG, PNG or PDF."
        : m === "size" ? "Your receipt file is too large (max 2 MB). Please upload a smaller screenshot."
        : `${esc(m === "failed" || err.name === "AbortError" || m === "Failed to fetch" ? "We couldn't send your order. Please check your connection and try again." : m)} If it keeps failing, <a href="${esc(SHOP.instagram)}" target="_blank" rel="noopener" style="text-decoration:underline">message us on Instagram</a>.`;
      btn.disabled = false; btn.textContent = "Place Order"; busy = false;
    }
  });
  renderSummary();
})();
