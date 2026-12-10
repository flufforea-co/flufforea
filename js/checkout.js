// Checkout: validate, save the order to the shop's Google Sheet, then show payment + receipt upload.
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
  $("#ig-help").href = SHOP.instagram;

  // ---- Totals
  const zone = () => C.deliveryZones[+$("#zone").value];
  function fee() {
    if (method() === "pickup") return { amt: 0, label: "Free (pickup)" };
    const z = zone(); if (!z) return { amt: 0, label: "Select area" };
    return z.confirm ? { amt: 0, label: "To be confirmed", tbc: true } : { amt: z.fee, label: money(z.fee) };
  }
  function renderSummary() {
    $("#o-items").innerHTML = items.map(it => `<li><span>${esc(it.name)} × ${it.qty}${it.custom ?
      `<small>${it.custom.flowers.map(f => `${f.qty} × ${esc(f.name)}`).join(", ")}</small>` : ""}</span><span>${money(it.price * it.qty)}</span></li>`).join("");
    const f = fee(), sub = Cart.subtotal();
    $("#o-sub").textContent = money(sub); $("#o-fee").textContent = f.label; $("#o-total").textContent = money(sub + f.amt);
  }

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
    if (!v("date")) e.date = "Please choose a date."; else if (v("date") < minDate) e.date = "Earliest available date is " + minDate + ".";
    if (!v("time")) e.time = "Please choose a time.";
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
      items: items.map(it => ({ name: it.name, qty: it.qty, price: it.price, details: it.custom ?
        [it.custom.flowers.map(x => `${x.qty} x ${x.name}`).join(", "), "Wrap: " + it.custom.wrap,
         it.custom.extras.length ? "Extras: " + it.custom.extras.join(", ") : "", it.custom.message ? `Card: "${it.custom.message}"` : ""].filter(Boolean).join(" | ") : "" })),
      subtotal: sub, deliveryFee: f.tbc ? "TBC" : f.amt, total: sub + f.amt,
      method: method(), area: method() === "delivery" ? zone().name : "", address: v("address"),
      date: v("date"), time: v("time"), notes: v("notes")
    };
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
      const data = payload(), res = await Orders.send(data);
      if (!res.ok) throw new Error(res.error || "failed");
      Orders.saveLast({ ref: res.ref, total: data.total, at: Date.now() });
      Cart.clear();
      $("#o-ref").textContent = res.ref;
      $("#contact-line").textContent = `We'll contact you via ${data.contactMethod === "instagram" ? "Instagram" : "WhatsApp / phone"} (${data.contact}) to confirm your order.`;
      Orders.renderPayment();
      Orders.wireUpload({ getRef: () => res.ref, input: $("#file"), button: $("#up-btn"), status: $("#up-status") });
      $("#co-form").hidden = true; $("#co-done").hidden = false;
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      box.hidden = false;
      box.innerHTML = err.message === "not-configured" ? "Ordering isn't set up yet. Please message us on Instagram."
        : `${esc(err.message === "failed" || err.name === "AbortError" || err.message === "Failed to fetch" ? "We couldn't send your order. Please check your connection and try again." : err.message)} If it keeps failing, <a href="${esc(SHOP.instagram)}" target="_blank" rel="noopener" style="text-decoration:underline">message us on Instagram</a>.`;
      btn.disabled = false; btn.textContent = "Place Order"; busy = false;
    }
  });
  renderSummary();
})();
