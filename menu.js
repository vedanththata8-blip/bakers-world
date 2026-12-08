/* Baker's World — ordering page: renders menu, SKU selection, search, veg filter. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const rupee = (n) => "₹" + n.toLocaleString("en-IN");
  const selected = {}; // product id -> chosen sku index

  function card(p) {
    const i = selected[p.id] || 0, sku = p.skus[i], q = Cart.qty(p.id, i);
    return `
      <article class="product" data-id="${p.id}" data-name="${p.name.toLowerCase()} ${p.desc.toLowerCase()}" data-veg="${p.veg}">
        <div class="product-top">
          <div>${p.tag ? `<span class="tag">${p.tag}</span>` : ""}<h3>${p.name}</h3></div>
          <span class="vmark ${p.veg ? "" : "nv"}" title="${p.veg ? "Vegetarian" : "Non-vegetarian"}" aria-label="${p.veg ? "Vegetarian" : "Non-vegetarian"}"></span>
        </div>
        <p class="desc">${p.desc}</p>
        <div class="sku-group" role="group" aria-label="Choose size or pack">
          ${p.skus.map((s, k) => `<button class="sku" data-sku="${k}" aria-pressed="${k === i}">${s.label}<b>${rupee(s.price)}</b></button>`).join("")}
        </div>
        <div class="product-bottom">
          <span class="price">${rupee(sku.price)}</span>
          ${q
            ? `<div class="stepper"><button data-dec aria-label="Remove one">−</button><span>${q}</span><button data-inc aria-label="Add one">+</button></div>`
            : `<button class="add-btn" data-add>Add</button>`}
        </div>
      </article>`;
  }

  function renderAll() {
    const root = $("#menu-root");
    root.innerHTML = CATEGORIES.map((c) => {
      const items = MENU.filter((m) => m.cat === c.id);
      return `
        <section class="menu-section" id="${c.id}" data-cat="${c.id}">
          <div class="menu-section-head"><div class="ic">${ICONS[c.icon]}</div>
            <div><h2>${c.name}</h2><p class="muted">${c.blurb}</p></div></div>
          <div class="product-grid">${items.map(card).join("")}</div>
        </section>`;
    }).join("");
    applyFilters();
  }

  function rerenderCard(id) {
    const el = $(`.product[data-id="${id}"]`);
    if (!el) return;
    const p = MENU.find((m) => m.id === id);
    el.outerHTML = card(p);
  }

  function applyFilters() {
    const q = ($("#search").value || "").trim().toLowerCase();
    const vegOnly = $("#veg-only").checked;
    let shown = 0;
    $$(".menu-section").forEach((sec) => {
      let n = 0;
      $$(".product", sec).forEach((el) => {
        const ok = (!q || el.dataset.name.includes(q)) && (!vegOnly || el.dataset.veg === "true");
        el.hidden = !ok;
        if (ok) n++;
      });
      sec.hidden = n === 0;
      shown += n;
    });
    $(".empty-state").style.display = shown ? "none" : "block";
  }

  document.addEventListener("DOMContentLoaded", () => {
    // category chips
    $(".chips").innerHTML = CATEGORIES.map((c, k) => `<button class="chip${k === 0 ? " active" : ""}" data-target="${c.id}">${c.name}</button>`).join("");
    renderAll();

    // deep-link e.g. menu.html#shakes
    if (location.hash && $(location.hash)) setTimeout(() => $(location.hash).scrollIntoView(), 60);

    $("#menu-root").addEventListener("click", (e) => {
      const prod = e.target.closest(".product");
      if (!prod) return;
      const id = prod.dataset.id, p = MENU.find((m) => m.id === id);
      const i = selected[id] || 0;
      const skuBtn = e.target.closest("[data-sku]");
      if (skuBtn) { selected[id] = +skuBtn.dataset.sku; rerenderCard(id); return; }
      if (e.target.closest("[data-add]")) { Cart.add(id, i); toast(`Added ${p.name} · ${p.skus[i].label}`); return; }
      if (e.target.closest("[data-inc]")) { Cart.add(id, i); return; }
      if (e.target.closest("[data-dec]")) { Cart.set(id, i, Cart.qty(id, i) - 1); return; }
    });

    Cart.onChange(() => { MENU.forEach((p) => rerenderCard(p.id)); applyFilters(); });

    $("#search").addEventListener("input", applyFilters);
    $("#veg-only").addEventListener("change", applyFilters);

    $(".chips").addEventListener("click", (e) => {
      const b = e.target.closest(".chip");
      if (!b) return;
      $(`#${b.dataset.target}`).scrollIntoView({ behavior: "smooth" });
    });

    // highlight chip for the section in view
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          $$(".chip").forEach((c) => c.classList.toggle("active", c.dataset.target === en.target.id));
          const active = $(".chip.active");
          const strip = $(".chips");
          if (active) strip.scrollTo({ left: active.offsetLeft - strip.offsetLeft - strip.clientWidth / 2 + active.clientWidth / 2, behavior: "smooth" });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$(".menu-section").forEach((s) => io.observe(s));
  });
})();
