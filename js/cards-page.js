// Wish Cards page: pictures only. Tap a card to see it full size, with a sample message on it.
(() => {
  const items = CARDS.items, n = items.length, sample = { message: CARDS.sample, to: CARDS.sampleTo, from: CARDS.sampleFrom };
  const toUse = c => `builder.html?card=${encodeURIComponent(c.id)}`;
  const priceTag = c => c.price ? `<p class="small">+${money(c.price)}</p>` : "";

  $("#cards-grid").innerHTML = items.map((c, i) => `
    <article class="cshow">
      <button type="button" class="cview" data-i="${i}" aria-label="View wish card ${i + 1} full size">${Cards.html(c, sample)}</button>
      ${priceTag(c)}<a class="btn btn-sm" href="${toUse(c)}">Use this card</a>
    </article>`).join("");

  const lb = $("#lb"), panel = lb.querySelector(".lb-panel"); let cur = 0, last = null;
  lb.querySelectorAll("[data-prev],[data-next]").forEach(b => b.hidden = n < 2);
  function show(i) {
    cur = (i + n) % n; const c = items[cur], [a, b] = String(c.ratio || CARDS.ratio).split("/").map(Number);
    $("#lb-card").innerHTML = Cards.html(c, sample);
    $("#lb-use").href = toUse(c);
    panel.classList.toggle("wide", a / b > 1.2);
  }
  function open(i) { last = document.activeElement; show(i); lb.hidden = false; document.body.classList.add("no-scroll"); lb.querySelector(".lb-x").focus(); }
  function close() { lb.hidden = true; document.body.classList.remove("no-scroll"); if (last) last.focus(); }
  $("#cards-grid").addEventListener("click", e => { const t = e.target.closest(".cview"); if (t) open(+t.dataset.i); });
  lb.addEventListener("click", e => {
    if (e.target.closest("[data-close]")) close();
    if (e.target.closest("[data-prev]")) show(cur - 1);
    if (e.target.closest("[data-next]")) show(cur + 1);
  });
  document.addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") close(); if (n > 1 && e.key === "ArrowLeft") show(cur - 1); if (n > 1 && e.key === "ArrowRight") show(cur + 1);
  });
})();
