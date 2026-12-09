// Live stock from a Google Sheet. She changes "Available" / "Sold out" in the sheet;
// the site picks it up. If SHEET_URL is empty or Google is unreachable, the site
// simply uses status values from products.js / builder-data.js.
(() => {
  const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSirbLOVsI3bIv8hbATaUtLPTBlzKFiXQyMww9oHnRo_HHmngoEZTDesRvmZqm9fl-YgTFSWNGHVZON/pub?gid=0&single=true&output=csv";   // paste your "Publish to web" CSV link between the quotes
  if (!SHEET_URL) return;

  const KEY = "shop_stock_v1", TIMEOUT = 4000;
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };

  const norm = t => {
    t = String(t || "").toLowerCase();
    if (/sold|unavail|out of stock/.test(t)) return "soldout";
    if (/avail|in stock/.test(t)) return "available";
    return null;                       // anything else is ignored
  };
  function parseCSV(text) {
    const rows = []; let row = [], cell = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
      else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }
  function toMap(rows) {
    if (!rows.length) return {};
    const head = rows[0].map(c => c.trim().toLowerCase());
    let i = head.indexOf("id"), s = head.indexOf("status");
    if (i < 0) i = 0; if (s < 0) s = 2;
    const m = {};
    rows.slice(1).forEach(r => { const id = (r[i] || "").trim(), st = norm(r[s]); if (id && st) m[id] = st; });
    return m;
  }

  const applyProducts = map => PRODUCTS.forEach(p => { if (map[p.id]) p.status = map[p.id]; });
  const GROUPS = ["flowers", "wraps", "extras"];
  const applyBuilder = (b, map) => GROUPS.forEach(g => (b[g] || []).forEach(o => { if (map[o.id]) o.available = map[o.id] === "available"; }));
  const differs = map => PRODUCTS.some(p => map[p.id] && p.status !== map[p.id]) ||
    (window.BUILDER && GROUPS.some(g => (window.BUILDER[g] || []).some(o => map[o.id] && (o.available !== false) !== (map[o.id] === "available"))));

  // 1) Apply the last known stock immediately, so pages render correctly on first paint.
  applyProducts(read());
  if (!window.BUILDER) {               // builder-data.js loads later: patch it the moment it is defined
    let value;
    Object.defineProperty(window, "BUILDER", { configurable: true, get: () => value, set: v => { value = v; applyBuilder(v, read()); } });
  }

  // 2) Fetch fresh stock in the background.
  let touched = false;
  ["click", "keydown", "input", "touchstart"].forEach(ev =>
    window.addEventListener(ev, () => touched = true, { capture: true, once: true, passive: true }));
  const canReload = () => {
    try { const last = +sessionStorage.getItem("stock_reload_at") || 0;
      if (Date.now() - last < 15000) return false; sessionStorage.setItem("stock_reload_at", Date.now()); } catch {}
    return true;
  };

  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), TIMEOUT);
  fetch(SHEET_URL + (SHEET_URL.includes("?") ? "&" : "?") + "t=" + Date.now(), { signal: ctl.signal, cache: "no-store" })
    .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); })
    .then(text => {
      clearTimeout(timer);
      const map = toMap(parseCSV(text));
      if (!Object.keys(map).length) return;              // blank/broken sheet never changes anything
      try { localStorage.setItem(KEY, JSON.stringify(map)); } catch {}
      // Refresh once if stock changed, but never while the customer is already using the page.
      if (differs(map) && !touched && canReload()) location.reload();
    })
    .catch(() => {});                                    // offline / blocked: keep what we have
})();
