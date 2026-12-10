// Shared helpers: talk to the Apps Script, shrink receipt photos, upload receipts, show payment details.
window.Orders = (() => {
  const KEY = "shop_last_order_v1", MAX = 2 * 1024 * 1024;
  const OK = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
  const endpoint = () => (window.ORDERS && window.ORDERS.endpoint) || "";

  async function send(payload, ms = 30000) {
    if (!endpoint()) throw new Error("not-configured");
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms);
    try {   // text/plain body = no CORS preflight, which Apps Script requires
      const r = await fetch(endpoint(), { method: "POST", body: JSON.stringify(payload), signal: ctl.signal });
      return await r.json();
    } finally { clearTimeout(t); }
  }

  const lastOrder = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const saveLast = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch {} };

  const readBase64 = blob => new Promise((res, rej) => {
    const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(",")[1]); fr.onerror = rej; fr.readAsDataURL(blob);
  });
  function shrink(file) {   // photo -> max 1600px JPEG
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("timeout")), 3000);
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        clearTimeout(timer);
        try {
          const s = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement("canvas");
          c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
          const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
          c.toBlob(b => b ? resolve(b) : reject(new Error("blob")), "image/jpeg", 0.82);
        } catch (e) { reject(e); } finally { URL.revokeObjectURL(url); }
      };
      img.onerror = () => { clearTimeout(timer); reject(new Error("img")); };
      img.src = url;
    });
  }
  async function prepare(file) {
    let blob = file;
    if (file.type.startsWith("image/")) { try { blob = await shrink(file); } catch { blob = file; } }
    if (!OK.includes(blob.type)) throw new Error("type");
    if (blob.size > MAX) throw new Error("size");
    return { mime: blob.type, filename: file.name || "receipt", data: await readBase64(blob) };
  }

  function wireUpload({ getRef, input, button, status, onDone }) {
    const say = (msg, cls) => { status.textContent = msg; status.className = "up-status " + (cls || ""); };
    button.addEventListener("click", async () => {
      const ref = (getRef() || "").trim().toUpperCase(), file = input.files && input.files[0];
      if (!/^ORD-\d{6}-[A-Z0-9]{4}$/.test(ref)) return say("Please enter your order reference (like ORD-261210-AB3K).", "bad");
      if (!file) return say("Please choose your receipt first.", "bad");
      button.disabled = true; say("Uploading…");
      try {
        const res = await send({ action: "receipt", ref, ...(await prepare(file)) }, 60000);
        if (res.ok) { say("Receipt received. Thank you! We'll check it and confirm your order.", "ok"); input.value = ""; if (onDone) onDone(); }
        else say(res.error || "Upload failed.", "bad");
      } catch (e) {
        say(e.message === "type" ? "Please upload a JPG, PNG or PDF." : e.message === "size" ? "File is too large (max 2 MB)."
          : e.message === "not-configured" ? "Uploads aren't set up yet."
          : "Upload failed. Check your connection and try again, or message us on Instagram.", "bad");
      } finally { button.disabled = false; }
    });
  }

  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); }
    catch { const t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch {} t.remove(); }
    toast(msg);
  }
  function renderPayment() {
    const C = window.CHECKOUT;
    $("#b-bank").textContent = C.bank.bankName; $("#b-name").textContent = C.bank.accountName; $("#b-num").textContent = C.bank.accountNumber;
    const qr = $("#qr"); qr.onload = () => qr.hidden = false; qr.onerror = () => qr.hidden = true; qr.src = C.duitnowQr;
    $("#copy-acc").addEventListener("click", () => copy(C.bank.accountNumber, "Account number copied"));
  }
  return { configured: () => !!endpoint(), prepare, send, lastOrder, saveLast, wireUpload, renderPayment, copy };
})();
