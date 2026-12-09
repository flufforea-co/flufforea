// Bouquet builder options. Edit names/prices here: no other file needs changing.
window.BUILDER = {
  minStems: 3,
  maxStems: 50,
  assemblyFee: 10,      // flat fee for hand-arranging a custom bouquet
  noteMax: 150,
  flowers: [
    { id: "rose",    name: "Rose",          emoji: "🌹", price: 6,  available: true },
    { id: "tulip",   name: "Tulip",         emoji: "🌷", price: 7,  available: true },
    { id: "peony",   name: "Peony",         emoji: "🌸", price: 12, available: true },
    { id: "gerbera", name: "Gerbera",       emoji: "🌼", price: 4,  available: true },
    { id: "lily",    name: "Lily",          emoji: "🪷", price: 8,  available: true },
    { id: "soap",    name: "Soap Rose",     emoji: "🌺", price: 5,  available: true },
    { id: "baby",    name: "Baby's Breath", emoji: "🤍", price: 3,  available: true },
    { id: "euca",    name: "Eucalyptus",    emoji: "🌿", price: 2,  available: false }
  ],
  wraps: [
    { id: "cream", name: "Cream paper",        price: 0, color: "#fbf6ef" },
    { id: "blush", name: "Blush pink paper",   price: 3, color: "#f4d9d6" },
    { id: "kraft", name: "Kraft & lace",       price: 4, color: "#d9c2a3" },
    { id: "korean", name: "Premium Korean wrap", price: 6, color: "#e6ecdd" }
  ],
  extras: [
    { id: "bow",   name: "Satin ribbon bow", price: 2 },
    { id: "lights", name: "Fairy lights",    price: 8 },
    { id: "choc",  name: "Chocolate add-on", price: 10 },
    { id: "bear",  name: "Mini teddy bear",  price: 12 }
  ]
};
