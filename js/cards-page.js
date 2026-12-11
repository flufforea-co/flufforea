// Wish Cards page: show every design with a sample message.
(() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  $("#cards-grid").innerHTML = CARDS.items.map(c => `
    <article class="cshow">${Cards.html(c, CARDS.sample)}
      <h3>${esc(c.name)}</h3><p class="small">${c.price ? "+" + money(c.price) : "Free with your bouquet"}</p>
      <a class="btn btn-sm" href="builder.html?card=${encodeURIComponent(c.id)}">Use this card</a></article>`).join("");
})();
