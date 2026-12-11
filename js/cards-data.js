// Wish card designs. Put her Canva exports in assets/images/cards/ and edit this list.
// Until a photo exists, the soft colour in "bg" is shown instead.
// text = where the message sits on the card, in % of the card (top/left/width/height),
//        size in "cqw" (a % of the card width: 5 = medium), font "serif" or "sans".
window.CARDS = {
  maxChars: 150,
  ratio: "4 / 5",                       // width / height of her card images
  sample: "Happy birthday! Wishing you a year full of blooms.",
  items: [
    { id: "blush", name: "Blush Floral",  price: 0, image: "assets/images/cards/blush.jpg",
      bg: "linear-gradient(160deg,#fbe9e7,#f4d9d6)", text: { top: 30, left: 12, width: 76, height: 42, color: "#6b4b4b", size: 5.4, align: "center", font: "serif" } },
    { id: "cream", name: "Classic Cream", price: 0, image: "assets/images/cards/cream.jpg",
      bg: "linear-gradient(160deg,#fffdfa,#eadfd0)", text: { top: 30, left: 12, width: 76, height: 42, color: "#4d423e", size: 5.4, align: "center", font: "serif" } },
    { id: "sage",  name: "Sage Garden",   price: 0, image: "assets/images/cards/sage.jpg",
      bg: "linear-gradient(160deg,#e6ecdd,#c9d6bb)", text: { top: 30, left: 12, width: 76, height: 42, color: "#3f4d36", size: 5.4, align: "center", font: "sans" } }
  ]
};
