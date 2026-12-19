// Bouquet builder options, taken from her original order form. Edit names/prices here.
// Prices are in RM. Set available:false for a flower/colour/extra that is out of stock
// (or use the stock Google Sheet, which uses the same ids).
window.BUILDER = {
  minStems: 1,              // 1 = a single flower is allowed
  maxStems: 60,
  assemblyFee: 0,           // extra flat fee per bouquet (0 = none)
  // Wrapping SIZE is chosen automatically from the number of stems; this is the wrapping price only.
  sizes: [
    { id: "petite",  name: "Petite",  min: 1,  max: 4,   price: 4 },
    { id: "classic", name: "Classic", min: 5,  max: 10,  price: 8 },
    { id: "deluxe",  name: "Deluxe",  min: 11, max: 15,  price: 14 },
    { id: "grande",  name: "Grande",  min: 16, max: 999, price: 18 }
  ],
  flowers: [
    { id: "tulip",     name: "Tulip",             emoji: "🌷", price: 5,  available: true },
    { id: "rose",      name: "Rose",              emoji: "🌹", price: 10, available: true },
    { id: "lily",      name: "Lily",              emoji: "🪷", price: 6,  available: true },
    { id: "stargazer", name: "Stargazer Lily",    emoji: "🌺", price: 15, available: true },
    { id: "calla",     name: "Calla Lily",        emoji: "🤍", price: 7,  available: true },
    { id: "valley",    name: "Lily of the Valley", emoji: "🌿", price: 3,  available: true },
    { id: "gerbera",   name: "Gerbera",           emoji: "🌼", price: 8,  available: true },
    { id: "lavender",  name: "Lavender",          emoji: "💜", price: 2,  available: true },
    { id: "poppy",     name: "Poppy",             emoji: "🌺", price: 8,  available: true },
    { id: "peony",     name: "Peony",             emoji: "🌸", price: 15, available: true },
    { id: "daisy",     name: "Mini Daisy",        emoji: "🌼", price: 2,  available: true },
    { id: "baby",      name: "Baby's Breath",     emoji: "🤍", price: 2,  available: true },
    { id: "spiral",    name: "Spiral Rose",       emoji: "🌹", price: 6,  available: true }
  ],
  // Wrapping COLOUR (the size/price comes from "sizes" above, so colours are free here)
  wraps: [
    { id: "white",    name: "White",                      price: 0, color: "#ffffff" },
    { id: "black",    name: "Black",                      price: 0, color: "#2b2b2b" },
    { id: "lpink",    name: "Light Pink",                 price: 0, color: "#f4d9d6" },
    { id: "brown",    name: "Brown",                      price: 0, color: "#a67c52" },
    { id: "mint",     name: "Mint",                       price: 0, color: "#cfe8dc" },
    { id: "ppink",    name: "Purple pink (dual colour)",  price: 0, color: "linear-gradient(135deg,#d6b8e6 50%,#f4b6c8 50%)" },
    { id: "surprise", name: "Surprise me",                price: 0, color: "linear-gradient(135deg,#f4d9d6,#cfe8dc,#d6b8e6)" }
  ],
  extras: [
    { id: "butterfly", name: "Pink butterfly", price: 0 }   // TODO: set the real price
  ]
};
