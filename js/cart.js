// Cart module: single source of truth, persisted in localStorage.
const Cart = (() => {
  const KEY = "shop_cart_v1";
  let items = [];
  const load = () => { try { items = JSON.parse(localStorage.getItem(KEY)) || []; } catch { items = []; } };
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
    document.dispatchEvent(new CustomEvent("cart:change"));
  };
  load();
  return {
    all: () => items.slice(),
    count: () => items.reduce((n, i) => n + i.qty, 0),
    subtotal: () => items.reduce((s, i) => s + i.price * i.qty, 0),
    add(item, qty = 1) {
      const found = items.find(i => i.id === item.id);
      if (found) found.qty += qty; else items.push({ ...item, qty });
      save();
    },
    setQty(id, qty) {
      const it = items.find(i => i.id === id);
      if (!it) return;
      it.qty = Math.max(1, Math.min(99, qty)); save();
    },
    remove(id) { items = items.filter(i => i.id !== id); save(); },
    clear() { items = []; save(); }
  };
})();
