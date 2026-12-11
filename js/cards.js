// Draws a wish card (design + message). Shared by the builder and the Wish Cards page.
window.Cards = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const find = id => CARDS.items.find(c => c.id === id);
  function html(card, message) {
    const t = card.text, fam = t.font === "sans" ? "var(--sans)" : "var(--serif)";
    const img = card.image ? `<img src="${esc(card.image)}" alt="" onerror="this.remove()">` : "";
    return `<div class="wcard" style="aspect-ratio:${card.ratio || CARDS.ratio};background:${card.bg || "var(--blush)"}">${img}` +
      `<div class="wtext" style="top:${t.top}%;left:${t.left}%;width:${t.width}%;height:${t.height}%;color:${t.color};font-family:${fam};font-size:${t.size}cqw;text-align:${t.align || "center"}">${message ? esc(message) : ""}</div></div>`;
  }
  return { find, html };
})();
