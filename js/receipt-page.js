// Receipt page: upload a receipt for an existing order reference.
(() => {
  const last = Orders.lastOrder(), q = new URLSearchParams(location.search).get("ref");
  $("#ref").value = (q || (last && last.ref) || "").toUpperCase();
  if (last) { $("#pay-box").hidden = false; Orders.renderPayment(); }   // only on the device that placed the order
  Orders.wireUpload({ getRef: () => $("#ref").value, input: $("#file"), button: $("#up-btn"), status: $("#up-status") });
})();
