/* Baker's World — menu & SKU data.
   Prices are suggested launch prices (₹) for a neighbourhood bakery near schools.
   Edit `price` values here and the whole site updates. */

const WHATSAPP_NUMBER = "919940479484"; // shop number listed on Google Maps
const SHOP = {
  name: "Baker's World",
  phoneDisplay: "+91 99404 79484",
  phoneTel: "+919940479484",
  address: "Sindhu Salai, Maxworth Nagar Phase 1, Porur, Kolapakkam, Tamil Nadu 600125",
  hours: "Open daily, 8:00 AM – 11:00 PM",
  openHour: 8,
  closeHour: 23
};

/* Pack builder: keeps pack prices consistent with a small bulk discount. */
function packs(unit, list) {
  return list.map(([label, qty, discount]) => ({
    label,
    price: Math.round((unit * qty * (1 - discount)) / 5) * 5
  }));
}
const SAVORY_PACKS = (p) => packs(p, [["Single", 1, 0], ["Pack of 4", 4, 0.05], ["Party box of 10", 10, 0.1]]);
const DANISH_PACKS = (p) => packs(p, [["Single", 1, 0], ["Box of 4", 4, 0.05]]);
const DONUT_PACKS = (p) => packs(p, [["Single", 1, 0], ["Box of 4", 4, 0.05], ["Box of 6", 6, 0.1]]);
const SHAKE_SIZES = (p) => [{ label: "Regular · 300 ml", price: p }, { label: "Large · 450 ml", price: p + 30 }];
const SCOOPS = (s, d, t) => [
  { label: "Single scoop", price: s },
  { label: "Double scoop", price: d },
  { label: "Family tub · 500 ml", price: t }
];

const CATEGORIES = [
  { id: "puffs", name: "Puffs & Rolls", icon: "puff", blurb: "Flaky, golden and baked fresh through the day." },
  { id: "danish", name: "Danish Pastry", icon: "croissant", blurb: "Buttery layers, sweet and savoury." },
  { id: "donuts", name: "Donuts", icon: "donut", blurb: "Soft rings, generously chocolatey." },
  { id: "shakes", name: "Milkshakes", icon: "shake", blurb: "Thick, cold and blended to order." },
  { id: "icecream", name: "Ice Cream", icon: "icecream", blurb: "Classic scoops and take-home tubs." }
];

const MENU = [
  // Puffs & Rolls
  { id: "veg-puff", cat: "puffs", name: "Veg Puff", veg: true, desc: "Spiced potato and mixed vegetable filling.", tag: "Bestseller", skus: SAVORY_PACKS(20) },
  { id: "veg-classic-roll", cat: "puffs", name: "Veg Classic Roll", veg: true, desc: "Masala vegetables rolled in puff pastry.", skus: SAVORY_PACKS(30) },
  { id: "mushroom-puff", cat: "puffs", name: "Mushroom Puff", veg: true, desc: "Pepper-tossed mushrooms and onions.", skus: SAVORY_PACKS(30) },
  { id: "paneer-tikka-roll", cat: "puffs", name: "Paneer Tikka Roll", veg: true, desc: "Tandoori-style paneer with capsicum.", skus: SAVORY_PACKS(45) },
  { id: "chenna-puff", cat: "puffs", name: "Chenna Puff", veg: true, desc: "Chickpea masala in a crisp shell.", skus: SAVORY_PACKS(25) },
  { id: "spinach-puff", cat: "puffs", name: "Spinach Puff", veg: true, desc: "Creamy spinach and corn.", skus: SAVORY_PACKS(25) },
  { id: "egg-puff", cat: "puffs", name: "Egg Puff", veg: false, desc: "Half boiled egg with onion masala.", tag: "Bestseller", skus: SAVORY_PACKS(25) },
  { id: "chicken-puff", cat: "puffs", name: "Chicken Puff", veg: false, desc: "Shredded chicken in Chettinad-style masala.", skus: SAVORY_PACKS(35) },
  { id: "pepper-chicken-roll", cat: "puffs", name: "Pepper Chicken Roll", veg: false, desc: "Black-pepper chicken, rolled and baked.", skus: SAVORY_PACKS(50) },
  { id: "chicken-tikka-roll", cat: "puffs", name: "Chicken Tikka Roll", veg: false, desc: "Smoky chicken tikka with mint mayo.", skus: SAVORY_PACKS(55) },

  // Danish Pastry
  { id: "veg-croissant", cat: "danish", name: "Veg Croissant", veg: true, desc: "Croissant filled with vegetables and cheese spread.", skus: DANISH_PACKS(50) },
  { id: "plain-croissant", cat: "danish", name: "Plain Croissant", veg: true, desc: "Classic all-butter croissant.", skus: DANISH_PACKS(40) },
  { id: "cinnamon-roll", cat: "danish", name: "Cinnamon Raisin Sugar Roll", veg: true, desc: "Cinnamon swirl with raisins and a sugar glaze.", skus: DANISH_PACKS(50) },
  { id: "choco-danish", cat: "danish", name: "Choco Danish", veg: true, desc: "Flaky Danish with a chocolate centre.", tag: "Kids' favourite", skus: DANISH_PACKS(55) },
  { id: "cheese-croissant", cat: "danish", name: "Cheese Croissant", veg: true, desc: "Baked with melted cheese inside and on top.", skus: DANISH_PACKS(60) },
  { id: "paneer-croissant", cat: "danish", name: "Paneer Croissant", veg: true, desc: "Masala paneer in a buttery croissant.", skus: DANISH_PACKS(65) },
  { id: "chicken-croissant", cat: "danish", name: "Chicken Croissant", veg: false, desc: "Creamy chicken filling, golden crust.", skus: DANISH_PACKS(75) },

  // Donuts
  { id: "choco-donut", cat: "donuts", name: "Choco Donut", veg: true, desc: "Soft donut dipped in chocolate glaze.", skus: DONUT_PACKS(40) },
  { id: "choco-sprinkle", cat: "donuts", name: "Choco Sprinkle", veg: true, desc: "Chocolate glaze with rainbow sprinkles.", tag: "Kids' favourite", skus: DONUT_PACKS(45) },
  { id: "choco-cream", cat: "donuts", name: "Choco Cream", veg: true, desc: "Topped with whipped chocolate cream.", skus: DONUT_PACKS(50) },
  { id: "choco-filled", cat: "donuts", name: "Choco Filled", veg: true, desc: "Stuffed with molten chocolate filling.", skus: DONUT_PACKS(55) },

  // Milkshakes
  { id: "cool-vanilla", cat: "shakes", name: "Cool Vanilla", veg: true, desc: "Vanilla ice cream blended with chilled milk.", skus: SHAKE_SIZES(70) },
  { id: "rich-strawberry", cat: "shakes", name: "Rich Strawberry", veg: true, desc: "Strawberry, milk and a scoop of ice cream.", skus: SHAKE_SIZES(80) },
  { id: "chunky-chocolate", cat: "shakes", name: "Chunky Chocolate", veg: true, desc: "Thick chocolate shake with choco chunks.", tag: "Bestseller", skus: SHAKE_SIZES(90) },
  { id: "cold-coffee", cat: "shakes", name: "Cold Coffee", veg: true, desc: "Strong coffee, milk and ice, frothed.", skus: SHAKE_SIZES(80) },
  { id: "tasty-kitkat", cat: "shakes", name: "Tasty KitKat", veg: true, desc: "Chocolate shake blended with KitKat wafers.", skus: SHAKE_SIZES(100) },
  { id: "trendy-blackcurrant", cat: "shakes", name: "Trendy Blackcurrant", veg: true, desc: "Tangy blackcurrant, creamy finish.", skus: SHAKE_SIZES(90) },
  { id: "pulpy-mango", cat: "shakes", name: "Pulpy Mango", veg: true, desc: "Alphonso mango pulp shake.", skus: SHAKE_SIZES(90) },
  { id: "lively-butterscotch", cat: "shakes", name: "Lively Butterscotch", veg: true, desc: "Butterscotch with crunchy praline bits.", skus: SHAKE_SIZES(90) },

  // Ice Cream
  { id: "ic-vanilla", cat: "icecream", name: "Vanilla", veg: true, desc: "Smooth, classic vanilla.", skus: SCOOPS(30, 55, 150) },
  { id: "ic-strawberry", cat: "icecream", name: "Strawberry", veg: true, desc: "Fruity strawberry with real bits.", skus: SCOOPS(35, 65, 170) },
  { id: "ic-chocolate", cat: "icecream", name: "Chocolate", veg: true, desc: "Rich cocoa ice cream.", skus: SCOOPS(35, 65, 170) }
];
