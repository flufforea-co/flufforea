// Checkout: collect details, validate, build WhatsApp message. No payment is processed here.
(() => {
  const C = window.CHECKOUT, items = Cart.all();
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const v = id => $("#" + id).value.trim();
  const method = () => document.querySelector('input[name="method"]:checked').value;

  // ---- Guards
  const gone = it => !it.custom && (PRODUCTS.find(p => p.id === it.id) || {}).status !== "available";
  if (!items.length) { $("#co-empty").hidden = false; return; }
  if (items.some(gone)) { $("#co-blocked").hidden = false; return; }
  $("#co-wrap").hidden = false;

  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && SHOP.whatsapp === "60123456789") {
    const w = $("#dev-warn"); w.hidden = false;
    w.textContent = "Dev notice: set your real WhatsApp number in js/config.js. Orders would go to the placeholder number. (Only visible on localhost.)";
  }

  // ---- Setup fields
  $("#zone").innerHTML = `<option value="">Select area</option>` + C.deliveryZones.map((z, i) =>
    `<option value="${i}">${esc(z.name)} — ${z.confirm ? "fee confirmed on WhatsApp" : money(z.fee)}</option>`).join("");
  $("#time").innerHTML = `<option value="">Select time</option>` + C.timeSlots.map(t => `<option>${esc(t)}</option>`).join("");
  $("#pickup-info").innerHTML = `<strong>Pickup address:</strong> ${esc(C.pickup.address)}<br>${esc(C.pickup.note)}`;
  const pad = n => String(n).padStart(2, "0"), d0 = new Date(); d0.setDate(d0.getDate() + C.leadDays);
  const minDate = `${d0.getFullYear()}-${pad(d0.getMonth() + 1)}-${pad(d0.getDate())}`;
  $("#date").min = minDate;
  $("#b-bank").textContent = C.bank.bankName; $("#b-name").textContent = C.bank.accountName; $("#b-num").textContent = C.bank.accountNumber;
  const qr = $("#qr"); qr.onload = () => qr.hidden = false; qr.onerror = () => qr.hidden = true; qr.src = C.duitnowQr;

  // ---- Totals
  const zone = () => C.deliveryZones[+$("#zone").value];
  function fee() { if (method() === "pickup") return { amt: 0, label: "Free (pickup)" };
    const z = zone(); if (!z) return { amt: 0, label: "Select area" };
    return z.confirm ? { amt: 0, label: "To be confirmed" } : { amt: z.fee, label: money(z.fee) }; }
  function renderSummary() {
    $("#o-items").innerHTML = items.map(it => `<li><span>${esc(it.name)} × ${it.qty}${it.custom ?
      `<small>${it.custom.flowers.map(f => `${f.qty} × ${esc(f.name)}`).join(", ")}</small>` : ""}</span><span>${money(it.price * it.qty)}</span></li>`).join("");
    const f = fee(), sub = Cart.subtotal();
    $("#o-sub").textContent = money(sub); $("#o-fee").textContent = f.label; $("#o-total").textContent = money(sub + f.amt);
  }

  // ---- Validation
  function validate() {
    const e = {}, digits = s => s.replace(/\D/g, "").length;
    if (!v("c-name")) e["c-name"] = "Please enter your name.";
    if (digits(v("c-phone")) < 9 || digits(v("c-phone")) > 15) e["c-phone"] = "Enter a valid phone number.";
    if ($("#is-gift").checked) {
      if (!v("r-name")) e["r-name"] = "Please enter the recipient's name.";
      if (digits(v("r-phone")) < 9 || digits(v("r-phone")) > 15) e["r-phone"] = "Enter a valid phone number.";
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

  // ---- WhatsApp message
  const fmtDate = s => new Date(s + "T00:00:00").toLocaleDateString("en-MY", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  function buildMessage(ref) {
    const f = fee(), sub = Cart.subtotal(), L = [];
    L.push(`*New Order – ${SHOP.name}*`, `Ref: ${ref}`, "", "*Customer*", `Name: ${v("c-name")}`, `Phone: ${v("c-phone")}`);
    if ($("#is-gift").checked) L.push("", "*Recipient*", `Name: ${v("r-name")}`, `Phone: ${v("r-phone")}`);
    L.push("", "*Items*");
    items.forEach((it, i) => {
      L.push(`${i + 1}. ${it.name} × ${it.qty} — ${money(it.price * it.qty)}`);
      if (it.custom) {
        L.push(`   • ${it.custom.flowers.map(x => `${x.qty} × ${x.name}`).join(", ")}`, `   • Wrap: ${it.custom.wrap}`);
        if (it.custom.extras.length) L.push(`   • Extras: ${it.custom.extras.join(", ")}`);
        if (it.custom.message) L.push(`   • Card message: "${it.custom.message}"`);
      }
    });
    L.push("", `Subtotal: ${money(sub)}`, `Delivery: ${f.label}`, `*Total: ${money(sub + f.amt)}${f.label === "To be confirmed" ? " + delivery (TBC)" : ""}*`, "");
    if (method() === "delivery") L.push("*Delivery*", `Area: ${zone().name}`, `Address: ${v("address")}`);
    else L.push("*Self-pickup*", `Location: ${C.pickup.address}`);
    L.push(`Date: ${fmtDate(v("date"))}`, `Time: ${v("time")}`);
    if (v("notes")) L.push("", `*Notes:* ${v("notes")}`);
    L.push("", "Payment: bank transfer / DuitNow. I will send my receipt in this chat.");
    return L.join("\n");
  }

  let waUrl = "", message = "";
  async function copy(text, okMsg) {
    try { await navigator.clipboard.writeText(text); }
    catch { const t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch {} t.remove(); }
    toast(okMsg);
  }

  // ---- Events
  $("#is-gift").addEventListener("change", e => $("#recipient").hidden = !e.target.checked);
  document.querySelectorAll('input[name="method"]').forEach(r => r.addEventListener("change", () => {
    const pick = method() === "pickup";
    $("#delivery-fields").hidden = pick; $("#pickup-info").hidden = !pick; renderSummary();
  }));
  $("#zone").addEventListener("change", renderSummary);
  $("#co-form").addEventListener("submit", e => {
    e.preventDefault();
    const errs = validate(); showErrors(errs);
    if (Object.keys(errs).length) return;
    const now = new Date(), ref = `ORD-${now.getFullYear().toString().slice(2)}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    message = buildMessage(ref);
    waUrl = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(message)}`;
    $("#o-ref").textContent = ref; $("#msg-preview").textContent = message; $("#wa-link").href = waUrl;
    $("#co-form").hidden = true; $("#co-done").hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.open(waUrl, "_blank", "noopener");
  });
  $("#copy-msg").addEventListener("click", () => copy(message, "Order message copied"));
  $("#copy-acc").addEventListener("click", () => copy(C.bank.accountNumber, "Account number copied"));
  $("#edit").addEventListener("click", () => { $("#co-done").hidden = true; $("#co-form").hidden = false; });
  $("#sent").addEventListener("click", () => { Cart.clear(); $("#co-done").hidden = true; $("#co-thanks").hidden = false; });
  renderSummary();
})();
