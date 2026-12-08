# Baker's World: Online Ordering Website

A mobile-first ordering website for **Baker's World**, a neighbourhood bakery at Sindhu Salai, Maxworth Nagar Phase 1, Kolapakkam, Chennai 600125.

Built by Vedanth Thata (Mesa School, UG30, Team 4B) as the Web Development final project.

## Features
- Menu of 32 items in 5 categories (Puffs & Rolls, Danish Pastry, Donuts, Milkshakes, Ice Cream)
- Multiple SKUs per item: single / packs / party boxes, regular / large shakes, scoops / tubs
- Cart saved in the browser, with quantity steppers and a floating cart bar on mobile
- Checkout with validation: pickup or home delivery, time slots, notes
- Orders are sent to the shop's WhatsApp, already itemised and totalled
- Search, veg-only filter, veg/non-veg marks
- Printable QR poster (`qr.html`) that links to the menu
- Enquiry form for custom cakes and bulk orders
- Responsive layout, accessible markup

## Structure
```
index.html      Home: hero, categories, how it works, about, visit
menu.html       Menu & online ordering
contact.html    Enquiry form, call/WhatsApp, map
qr.html         Printable "scan to order" poster
css/style.css   All styles
js/menu-data.js Menu items, SKUs and prices (edit prices here)
js/icons.js     Category line icons
js/app.js       Cart, checkout, WhatsApp hand-off, nav
js/menu.js      Menu rendering, SKU picker, search and filters
```

## Run locally
Open `index.html` in a browser, or run `python3 -m http.server` in this folder and go to http://localhost:8000.

## Deploy (GitHub Pages)
Push to a public repo, then go to **Settings → Pages → Deploy from a branch → main / (root)**.

Stack: HTML, CSS, JavaScript. No frameworks, no build step.
