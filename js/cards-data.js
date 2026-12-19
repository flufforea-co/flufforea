// Wish card designs. Customers only see the PICTURE of each card (no names).
// "name" is just for you: it shows in the cart, the order email and her Orders sheet.
//
// HOW TO ADD A CARD
//  1. In Canva, delete the text from the design (keep the background and decorations), download as PNG/JPG.
//  2. Shrink it to about 1440 pixels wide (JPG, quality ~80, under 200 KB) and save it in assets/images/cards/  (e.g. card-12.jpg).
//  3. Copy a block below, change id, name and image, and set the text areas.
//
// Each text area = where it sits on the card in % (top/left/width/height), size in "cqw" (a % of the card width),
//   font: "serif" | "sans" | "script" | "dm", optional: rotate (degrees), weight, spacing, upper (true = CAPITALS).
//   text = the message area. Optional  to / from  add name boxes in the builder (toPrefix / fromPrefix = words shown before the name).
// maxChars = how many characters fit in the message area. ratio = width / height of the picture.
window.CARDS = {
  maxChars: 150,
  ratio: "16 / 9",
  sample: "Happy birthday! Wishing you a year full of blooms.",
  sampleTo: "Princess", sampleFrom: "Prince",
  items: [
    {"id": "card1", "name": "Card 1", "price": 3, "image": "assets/images/cards/card-1.jpg", "bg": "#D2C2C3", "maxChars": 200, "text": {"top": 24, "left": 24, "width": 52, "height": 56, "color": "#14583A", "size": 2.8, "font": "dm", "align": "center"}},
    {"id": "card2", "name": "Card 2", "price": 3, "image": "assets/images/cards/card-2.jpg", "bg": "#EFADC9", "maxChars": 190, "toPrefix": "Dear ", "fromPrefix": "Love, ", "to": {"top": 17, "left": 28, "width": 40, "height": 14, "color": "#E4509F", "size": 5.6, "font": "script", "align": "center", "rotate": -3}, "text": {"top": 32, "left": 22, "width": 53, "height": 38, "color": "#1A0AAB", "size": 2.15, "font": "dm", "align": "center", "rotate": -4.5}, "from": {"top": 77, "left": 22, "width": 22, "height": 9, "color": "#FFFFFF", "size": 2.2, "font": "dm", "align": "center", "weight": 700, "spacing": 0.12, "upper": true, "rotate": -4.2}},
    {"id": "card3", "name": "Card 3", "price": 3, "image": "assets/images/cards/card-3.jpg", "bg": "#F4F4E9", "maxChars": 200, "text": {"top": 24, "left": 20, "width": 60, "height": 52, "color": "#3E4C73", "size": 2.9, "font": "dm", "align": "center"}},
    {"id": "card4", "name": "Card 4", "price": 3, "image": "assets/images/cards/card-4.jpg", "bg": "#968A7B", "maxChars": 140, "fromPrefix": "Love, ", "text": {"top": 22, "left": 25, "width": 50, "height": 40, "color": "#2D2523", "size": 2.3, "font": "dm", "align": "center"}, "from": {"top": 69.6, "left": 58.5, "width": 16.5, "height": 6, "color": "#2B2B2B", "size": 2.0, "font": "dm", "align": "center", "weight": 500, "spacing": 0.1, "upper": true}},
    {"id": "card5", "name": "Card 5", "price": 3, "image": "assets/images/cards/card-5.jpg", "bg": "#8A867E", "maxChars": 200, "text": {"top": 24, "left": 20, "width": 58, "height": 50, "color": "#4B3A22", "size": 2.8, "font": "dm", "align": "center"}},
    {"id": "card6", "name": "Card 6", "price": 3, "image": "assets/images/cards/card-6.jpg", "bg": "#EAF0EE", "maxChars": 190, "text": {"top": 22, "left": 22, "width": 56, "height": 54, "color": "#2B3F8F", "size": 2.8, "font": "dm", "align": "center"}},
    {"id": "card7", "name": "Card 7", "price": 3, "image": "assets/images/cards/card-7.jpg", "bg": "#EAD1C1", "maxChars": 200, "text": {"top": 22, "left": 16, "width": 68, "height": 54, "color": "#8B1E1E", "size": 3.0, "font": "dm", "align": "center"}},
    {"id": "card8", "name": "Card 8", "price": 3, "image": "assets/images/cards/card-8.jpg", "bg": "#D4B7AE", "maxChars": 190, "toPrefix": "To: ", "fromPrefix": "From: ", "toMax": 16, "fromMax": 11, "to": {"top": 81.5, "left": 25.6, "width": 20.4, "height": 7, "color": "#2B0A12", "size": 1.7, "font": "dm", "align": "center", "rotate": 1}, "text": {"top": 28, "left": 26, "width": 51, "height": 38, "color": "#3B2427", "size": 2.1, "font": "dm", "align": "center"}, "from": {"top": 10.6, "left": 65.2, "width": 14.6, "height": 7, "color": "#2B0A12", "size": 1.7, "font": "dm", "align": "center", "rotate": -2.5}},
    {"id": "card9", "name": "Card 9", "price": 3, "image": "assets/images/cards/card-9.jpg", "bg": "#E2D5B6", "maxChars": 160, "text": {"top": 24, "left": 20, "width": 56, "height": 48, "color": "#4A3B2A", "size": 2.8, "font": "dm", "align": "center"}},
    {"id": "card10", "name": "Card 10", "price": 3, "image": "assets/images/cards/card-10.jpg", "bg": "#E5D4C3", "maxChars": 170, "text": {"top": 20, "left": 23, "width": 49, "height": 40, "color": "#6B3040", "size": 2.2, "font": "dm", "align": "center"}},
    {"id": "card11", "name": "Card 11", "price": 3, "image": "assets/images/cards/card-11.jpg", "bg": "#D6CDC3", "maxChars": 140, "text": {"top": 37, "left": 15, "width": 54, "height": 28, "color": "#4B2E6A", "size": 2.1, "font": "dm", "align": "center"}}
  ]
};
