// Checkout settings. Replace every TODO with her real details.
window.CHECKOUT = {
  leadDays: 1,                                   // earliest delivery = today + this many days
  timeSlots: ["10am – 12pm", "12pm – 3pm", "3pm – 6pm"],
  // fee: number in RM. confirm:true = fee is agreed on WhatsApp instead.
  deliveryZones: [
    { name: "Nearby area (TODO)",  fee: 8 },
    { name: "Further area (TODO)", fee: 15 },
    { name: "Other area",          fee: 0, confirm: true }
  ],
  pickup: { address: "TODO: pickup address", note: "We'll confirm your pickup time on WhatsApp." },
  bank: { bankName: "TODO Bank", accountName: "TODO Account Name", accountNumber: "0000000000" },
  duitnowQr: "assets/images/duitnow-qr.png"      // save her QR image here
};
