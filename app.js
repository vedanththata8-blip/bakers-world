/* Baker's World — shared site logic: nav, cart, checkout (WhatsApp), toasts. */
(function () {
  "use strict";

  const STORE_KEY = "bw_cart_v1";
  const DELIVERY_FEE = 20;
  const FREE_DELIVERY_ABOVE = 300;
  const rupee = (n) => "₹" + n.toLocaleString("en-IN");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const byId = Object.fromEntries(MENU.map((m) => [m.id, m]));

  /* ---------------- Cart store ---------------- */
  let cart = load();
  const listeners = [];

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
      // drop anything that no longer exists in the menu
      return Object.fromEntries(Object.entries(raw).filter(([k, q]) => {
        const [id, i] = k.split("|");
        return byId[id] && byId[id].skus[+i] && q > 0;
      }));
    } catch (e) { return {}; }
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(cart)); } catch (e) { /* storage unavailable: keep in memory */ }
    listeners.forEach((fn) => fn());
  }
  const Cart = {
    key: (id, i) => id + "|" + i,
    qty(id, i) { return cart[this.key(id, i)] || 0; },
    set(id, i, q) {
      const k = this.key(id, i);
      if (q <= 0) delete cart[k]; else cart[k] = Math.min(q, 99);
      save();
    },
    add(id, i, n = 1) { this.set(id, i, this.qty(id, i) + n); },
    clear() { cart = {}; save(); },
    lines() {
      return Object.entries(cart).map(([k, q]) => {
        const [id, i] = k.split("|");
        const item = byId[id], sku = item.skus[+i];
        return { id, i: +i, q, item, sku, total: sku.price * q };
      });
    },
    count() { return Object.values(cart).reduce((a, b) => a + b, 0); },
    subtotal() { return this.lines().reduce((a, l) => a + l.total, 0); },
    onChange(fn) { listeners.push(fn); }
  };
  window.Cart = Cart;

  /* ---------------- Helpers ---------------- */
  function toast(msg) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove("show"), 1800);
  }
  window.toast = toast;

  function isOpenNow() {
    const h = new Date().getHours();
    return h >= SHOP.openHour && h < SHOP.closeHour;
  }

  /* ---------------- Nav ---------------- */
  function initNav() {
    const btn = $(".menu-toggle"), links = $(".nav-links");
    if (btn && links) {
      btn.addEventListener("click", () => {
        const open = links.classList.toggle("open");
        btn.setAttribute("aria-expanded", open);
      });
    }
    $$("[data-open-status]").forEach((el) => {
      const open = isOpenNow();
      el.innerHTML = `<span class="dot-open ${open ? "" : "dot-closed"}"></span> ${open ? "Open now · till 11 PM" : "Closed · opens 8 AM"}`;
    });
    $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
  }

  function updateBadges() {
    const c = Cart.count();
    $$(".cart-count").forEach((el) => {
      el.textContent = c;
      el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump");
    });
    const bar = $(".cart-bar");
    if (bar) {
      bar.classList.toggle("show", c > 0 && !drawer.classList.contains("open"));
      $(".cart-bar-count", bar).textContent = `${c} item${c === 1 ? "" : "s"}`;
      $(".cart-bar-total", bar).textContent = rupee(Cart.subtotal());
    }
  }

  /* ---------------- Drawer ---------------- */
  let drawer, overlay, view = "cart";

  function buildDrawer() {
    overlay = document.createElement("div");
    overlay.className = "overlay";
    drawer = document.createElement("aside");
    drawer.className = "drawer";
    drawer.setAttribute("aria-label", "Your order");
    drawer.setAttribute("aria-hidden", "true");
    drawer.innerHTML = `
      <div class="drawer-head"><h2 id="drawer-title">Your order</h2>
        <button class="icon-btn" data-close aria-label="Close">&times;</button></div>
      <div class="drawer-body"></div>
      <div class="drawer-foot"></div>`;
    document.body.append(overlay, drawer);
    overlay.addEventListener("click", closeDrawer);
    $("[data-close]", drawer).addEventListener("click", closeDrawer);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });
    $$("[data-open-cart]").forEach((b) => b.addEventListener("click", () => openDrawer("cart")));
  }

  function openDrawer(v = "cart") {
    view = v; render();
    drawer.classList.add("open"); overlay.classList.add("show");
    drawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    updateBadges();
    setTimeout(() => $("[data-close]", drawer).focus(), 50);
  }
  function closeDrawer() {
    if (!drawer.classList.contains("open")) return;
    drawer.classList.remove("open"); overlay.classList.remove("show");
    drawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    updateBadges();
  }
  window.openCart = openDrawer;

  function totals(mode) {
    const sub = Cart.subtotal();
    const fee = mode === "delivery" && sub < FREE_DELIVERY_ABOVE ? DELIVERY_FEE : 0;
    return { sub, fee, grand: sub + fee };
  }

  function render() {
    const body = $(".drawer-body", drawer), foot = $(".drawer-foot", drawer), title = $("#drawer-title", drawer);
    const lines = Cart.lines();

    if (view === "done") return; // success screen stays until closed

    if (!lines.length) {
      title.textContent = "Your order";
      body.innerHTML = `<div class="cart-empty"><div class="ic">${ICONS.donut}</div>
        <p><strong>Your tray is empty.</strong></p><p>Add a few treats from the menu to get started.</p></div>`;
      foot.innerHTML = `<a class="btn btn-gold btn-block" href="menu.html">Browse the menu</a>`;
      return;
    }

    if (view === "cart") {
      title.textContent = "Your order";
      body.innerHTML = lines.map((l) => `
        <div class="line">
          <div><div class="nm">${l.item.name}</div><div class="vr">${l.sku.label} · ${rupee(l.sku.price)}</div></div>
          <div class="amt">${rupee(l.total)}</div>
          <div class="stepper" aria-label="Quantity for ${l.item.name}">
            <button data-dec="${l.id}|${l.i}" aria-label="Decrease">−</button><span>${l.q}</span>
            <button data-inc="${l.id}|${l.i}" aria-label="Increase">+</button></div>
          <button class="remove" data-rm="${l.id}|${l.i}">Remove</button>
        </div>`).join("");
      const t = totals("pickup");
      foot.innerHTML = `
        <div class="totals"><div><span>Subtotal</span><span>${rupee(t.sub)}</span></div>
          <div class="note"><span>Free delivery on orders above ${rupee(FREE_DELIVERY_ABOVE)}</span></div></div>
        <button class="btn btn-gold btn-block" data-checkout>Checkout · ${rupee(t.sub)}</button>`;
      $$("[data-inc]", body).forEach((b) => b.onclick = () => { const [id, i] = b.dataset.inc.split("|"); Cart.add(id, +i); });
      $$("[data-dec]", body).forEach((b) => b.onclick = () => { const [id, i] = b.dataset.dec.split("|"); Cart.set(id, +i, Cart.qty(id, +i) - 1); });
      $$("[data-rm]", body).forEach((b) => b.onclick = () => { const [id, i] = b.dataset.rm.split("|"); Cart.set(id, +i, 0); });
      $("[data-checkout]", foot).onclick = () => { view = "checkout"; render(); };
      return;
    }

    if (view === "checkout") renderCheckout(body, foot, title);
  }

  function timeSlots() {
    const now = new Date(), slots = ["As soon as possible (about 20 min)"];
    const start = new Date(now.getTime() + 45 * 60000);
    start.setMinutes(start.getMinutes() < 30 ? 30 : 60, 0, 0);
    for (let t = new Date(start); slots.length < 12; t = new Date(t.getTime() + 30 * 60000)) {
      const h = t.getHours();
      if (h < SHOP.openHour || h >= SHOP.closeHour) {
        if (t.getDate() !== now.getDate() && h >= SHOP.closeHour) break;
        continue;
      }
      const day = t.getDate() === now.getDate() ? "Today" : "Tomorrow";
      slots.push(`${day}, ${t.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}`);
    }
    return slots;
  }

  function renderCheckout(body, foot, title) {
    title.textContent = "Checkout";
    const saved = (() => { try { return JSON.parse(localStorage.getItem("bw_customer") || "{}"); } catch (e) { return {}; } })();
    body.innerHTML = `
      <button class="remove" style="color:var(--choc-600);margin-bottom:.8rem" data-back>&larr; Back to order</button>
      <form class="form" id="checkout-form" novalidate>
        <div class="field"><label for="c-name">Your name</label>
          <input id="c-name" name="name" autocomplete="name" value="${saved.name || ""}" required><span class="err"></span></div>
        <div class="field"><label for="c-phone">Mobile number</label>
          <input id="c-phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" placeholder="10-digit number" value="${saved.phone || ""}" required><span class="err"></span></div>
        <div class="field"><label>How would you like it?</label>
          <div class="seg">
            <label><input type="radio" name="mode" value="pickup" checked><span>Pickup at shop</span></label>
            <label><input type="radio" name="mode" value="delivery"><span>Home delivery</span></label>
          </div></div>
        <div class="field" id="addr-field" hidden><label for="c-addr">Delivery address</label>
          <textarea id="c-addr" name="address" rows="2" placeholder="House no., street, landmark (Maxworth Nagar / Kolapakkam area)">${saved.address || ""}</textarea><span class="err"></span></div>
        <div class="field"><label for="c-time">When?</label>
          <select id="c-time" name="time">${timeSlots().map((s) => `<option>${s}</option>`).join("")}</select></div>
        <div class="field"><label for="c-note">Notes for the bakery (optional)</label>
          <input id="c-note" name="note" placeholder="e.g. less sugar in shake, pack separately"></div>
        <p class="note">Pay at pickup or on delivery, by cash or UPI. The bakery will confirm your order on WhatsApp.</p>
      </form>`;
    const form = $("#checkout-form", body);
    const addrField = $("#addr-field", body);
    const refreshTotals = () => {
      const mode = form.mode.value, t = totals(mode);
      addrField.hidden = mode !== "delivery";
      foot.innerHTML = `
        <div class="totals">
          <div><span>Subtotal</span><span>${rupee(t.sub)}</span></div>
          ${mode === "delivery" ? `<div><span>Delivery</span><span>${t.fee ? rupee(t.fee) : "Free"}</span></div>` : ""}
          <div class="grand"><span>To pay</span><span>${rupee(t.grand)}</span></div>
        </div>
        <button class="btn btn-gold btn-block" type="submit" form="checkout-form">Place order on WhatsApp</button>`;
    };
    refreshTotals();
    $$('input[name="mode"]', form).forEach((r) => r.addEventListener("change", refreshTotals));
    $("[data-back]", body).onclick = () => { view = "cart"; render(); };
    form.addEventListener("submit", (e) => { e.preventDefault(); placeOrder(form); });
    form.addEventListener("input", (e) => {
      const f = e.target.closest(".field");
      if (f && f.classList.contains("invalid")) { f.classList.remove("invalid"); $(".err", f).textContent = ""; }
    });
  }

  function validate(form) {
    let ok = true;
    const setErr = (input, msg) => {
      const f = input.closest(".field");
      f.classList.toggle("invalid", !!msg);
      $(".err", f).textContent = msg || "";
      if (msg && ok) { input.focus(); ok = false; }
    };
    const name = form.name.value.trim();
    const phone = form.phone.value.replace(/\D/g, "").replace(/^(91)?/, "");
    setErr(form.name, name.length < 2 ? "Please enter your name." : "");
    setErr(form.phone, /^[6-9]\d{9}$/.test(phone) ? "" : "Enter a valid 10-digit mobile number.");
    if (form.mode.value === "delivery") setErr(form.address, form.address.value.trim().length < 8 ? "Please add your full address." : "");
    return ok ? { name, phone } : null;
  }

  function placeOrder(form) {
    const v = validate(form);
    if (!v) return;
    const mode = form.mode.value, t = totals(mode), lines = Cart.lines();
    const orderId = "BW" + Date.now().toString(36).toUpperCase().slice(-6);
    try { localStorage.setItem("bw_customer", JSON.stringify({ name: v.name, phone: v.phone, address: form.address.value.trim() })); } catch (e) {}

    const msg = [
      `*New order ${orderId}* — Baker's World website`,
      ``,
      ...lines.map((l) => `• ${l.q} × ${l.item.name} (${l.sku.label}) — ${rupee(l.total)}`),
      ``,
      `Subtotal: ${rupee(t.sub)}`,
      mode === "delivery" ? `Delivery: ${t.fee ? rupee(t.fee) : "Free"}` : null,
      `*Total: ${rupee(t.grand)}*`,
      ``,
      `Name: ${v.name}`,
      `Phone: ${v.phone}`,
      `Order type: ${mode === "delivery" ? "Home delivery" : "Pickup at shop"}`,
      mode === "delivery" ? `Address: ${form.address.value.trim()}` : null,
      `Time: ${form.time.value}`,
      form.note.value.trim() ? `Notes: ${form.note.value.trim()}` : null,
      `Payment: Cash / UPI on ${mode === "delivery" ? "delivery" : "pickup"}`
    ].filter((x) => x !== null).join("\n");

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank", "noopener");

    view = "done";
    $("#drawer-title", drawer).textContent = "Order sent";
    $(".drawer-body", drawer).innerHTML = `
      <div class="success"><div class="badge">✓</div>
        <h2 style="color:var(--choc-800)">Thank you, ${v.name.split(" ")[0]}!</h2>
        <p style="margin:.6rem 0 1.2rem">Your order <strong>${orderId}</strong> (${rupee(t.grand)}) is ready to send. Press <strong>Send</strong> in WhatsApp and the bakery will confirm it.</p>
        <p class="note">WhatsApp didn't open? <a href="${url}" target="_blank" rel="noopener" style="color:var(--gold-dark);font-weight:700">Tap here</a> or call <a href="tel:${SHOP.phoneTel}" style="color:var(--gold-dark);font-weight:700">${SHOP.phoneDisplay}</a>.</p>
      </div>`;
    $(".drawer-foot", drawer).innerHTML = `<button class="btn btn-gold btn-block" data-new>Start a new order</button>`;
    $("[data-new]", drawer).onclick = () => { view = "cart"; closeDrawer(); };
    Cart.clear();
  }

  /* ---------------- Reveal on scroll ---------------- */
  function initReveal() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window)) return els.forEach((e) => e.classList.add("in"));
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { threshold: 0.12 });
    els.forEach((e) => io.observe(e));
  }

  /* ---------------- Boot ---------------- */
  document.addEventListener("DOMContentLoaded", () => {
    initNav();
    buildDrawer();
    initReveal();
    Cart.onChange(() => { updateBadges(); if (drawer.classList.contains("open") && view !== "done") render(); });
    updateBadges();
    if (location.hash === "#cart") openDrawer("cart");
  });
})();
