// Draws a wish card: design + up to three text areas (their name, message, your name).
// Shared by the builder and the Wish Cards page.
window.Cards = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const find = id => CARDS.items.find(c => c.id === id);
  const FONTS = { serif: "var(--serif)", sans: "var(--sans)", script: "var(--script)", dm: "'DM Sans',var(--serif)" };
  const PH = { message: "Your message will appear here", to: "their name", from: "your name" };
  const zones = card => [["to", card.to, card.toPrefix || ""], ["message", card.text, ""], ["from", card.from, card.fromPrefix || ""]].filter(z => z[1]);
  const textFor = (key, prefix, vals, ph) => {
    const v = String(vals[key] || "").trim();
    return v ? prefix + v : (ph ? prefix + PH[key] : "");
  };
  function zoneHtml([key, z, prefix], vals, ph) {
    const st = [`top:${z.top}%`, `left:${z.left}%`, `width:${z.width}%`, `height:${z.height}%`, `color:${z.color}`,
      `font-family:${FONTS[z.font] || FONTS.serif}`, `font-size:${z.size}cqw`, `text-align:${z.align || "center"}`];
    if (z.rotate) st.push(`transform:rotate(${z.rotate}deg)`);
    if (z.weight) st.push(`font-weight:${z.weight}`);
    if (z.spacing) st.push(`letter-spacing:${z.spacing}em`);
    if (z.upper) st.push("text-transform:uppercase");
    const empty = !String(vals[key] || "").trim() && ph;
    return `<div class="wtext${empty ? " ph-on" : ""}" data-z="${key}" style="${st.join(";")}">${esc(textFor(key, prefix, vals, ph))}</div>`;
  }
  // vals: a message string, or { message, to, from }
  function html(card, vals, ph) {
    vals = typeof vals === "string" ? { message: vals } : (vals || {});
    const img = card.image ? `<img src="${esc(card.image)}" alt="" onerror="this.remove()">` : "";
    return `<div class="wcard" style="aspect-ratio:${card.ratio || CARDS.ratio};background:${card.bg || "var(--blush)"}">${card.deco || ""}${img}` +
      zones(card).map(z => zoneHtml(z, vals, ph)).join("") + "</div>";
  }
  // Update the text of an already drawn card (keeps the picture from flickering while typing)
  function fill(root, card, vals, ph) {
    zones(card).forEach(([key, , prefix]) => {
      const el = root.querySelector(`[data-z="${key}"]`); if (!el) return;
      el.textContent = textFor(key, prefix, vals, ph);
      el.classList.toggle("ph-on", !String(vals[key] || "").trim() && !!ph);
    });
  }
  return { find, html, fill };
})();
