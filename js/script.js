/**
 * OMNISCENT — Collection Pages Interactive Controller
 * Powers Pages/women.html, Pages/men.html, and Pages/unisex.html.
 * Built to match the Omniscent luxury editorial architecture and design tokens.
 */

(function () {
  "use strict";

  const Catalog = window.OmniscentCatalog;
  const Memory = window.OmniscentMemory;
  const Cart = window.OmniscentCart;

  const COLLECTION_KEY = document.body.dataset.collection || "women";
  const COLLECTION_META = window.OMNISCENT_COLLECTIONS[COLLECTION_KEY];
  const COLLECTION_PRODUCTS = Catalog.getProductsByCategory(COLLECTION_KEY);

  const state = {
    search: "",
    family: "All",
    concentration: "All",
    mood: "All",
    maxPrice: 50000,
    inStockOnly: false,
    wishlistOnly: false,
    sortBy: "featured",
    selectedSizes: {}
  };

  let lastFocusedElement = null;
  let toastTimeout = null;

  function qs(selector, root) {
    return (root || document).querySelector(selector);
  }

  function qsa(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ---------------- Luxury Cart Toast Notification ---------------- */
  function showToast(message, isError) {
    const toast = qs("#cartToast");
    const msgEl = qs("#toastMessage");
    const iconEl = qs("#toastIcon");
    if (!toast || !msgEl) return;

    msgEl.textContent = message;
    if (iconEl) {
      iconEl.style.color = isError ? "#F28B82" : "#79D698";
    }
    toast.classList.add("active");

    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(function () {
      toast.classList.remove("active");
    }, 3600);
  }

  /* ---------------- Sticky Header & Mobile Drawer ---------------- */
  function initHeader() {
    const header = qs("#siteHeader");
    const toggle = qs("#navToggle");
    const drawer = qs("#mobileNav");

    function onScroll() {
      if (!header) return;
      header.classList.toggle("scrolled", window.scrollY > 40);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (toggle && drawer) {
      toggle.addEventListener("click", function () {
        const isOpen = drawer.classList.contains("open");
        toggle.setAttribute("aria-expanded", String(!isOpen));
        drawer.setAttribute("aria-hidden", String(isOpen));
        drawer.classList.toggle("open", !isOpen);
      });

      qsa(".mobile-nav-link", drawer).forEach(function (link) {
        link.addEventListener("click", function () {
          drawer.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
          drawer.setAttribute("aria-hidden", "true");
        });
      });

      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && drawer.classList.contains("open")) {
          drawer.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
          drawer.setAttribute("aria-hidden", "true");
          toggle.focus();
        }
      });
    }
  }

  function updateHeaderBadges(animateCart) {
    const summary = Cart.calculateSummary();
    const wishlist = Memory.getWishlist();
    const cartEl = qs("#cartCount");
    const wishEl = qs("#wishlistCount");

    if (cartEl) {
      cartEl.textContent = String(summary.totalBottles);
      if (animateCart) {
        cartEl.classList.remove("bounce");
        void cartEl.offsetWidth;
        cartEl.classList.add("bounce");
      }
    }
    if (wishEl) {
      wishEl.textContent = String(wishlist.length);
    }
  }

  /* ---------------- Collection Hero & Mood Cards ---------------- */
  function renderHero() {
    const host = qs("#collection-hero-slot");
    if (!host || !COLLECTION_META) return;

    const metricsHtml = COLLECTION_META.stats
      .map(function (st) {
        return (
          '<div>' +
          '<span class="hero-metric-val">' + escapeHtml(st.value) + "</span>" +
          '<span class="hero-metric-label">' + escapeHtml(st.label) + "</span>" +
          "</div>"
        );
      })
      .join("");

    host.innerHTML =
      '<div class="collection-hero-grid">' +
      '  <div class="collection-hero-copy">' +
      '    <div class="section-tagline-wrap">' +
      '      <span class="tagline-line" aria-hidden="true"></span>' +
      '      <span class="section-tagline">' + escapeHtml(COLLECTION_META.tagline) + "</span>" +
      '      <span class="tagline-line" aria-hidden="true"></span>' +
      "    </div>" +
      '    <h1 class="shop-hero-title">' + escapeHtml(COLLECTION_META.titleMain) + ' <span class="accent-italic">' + escapeHtml(COLLECTION_META.titleAccent) + "</span></h1>" +
      '    <p class="shop-hero-description">' + escapeHtml(COLLECTION_META.subtitle) + "</p>" +
      '    <div class="hero-cta-group">' +
      '      <a href="#catalog" class="btn-primary"><span>Explore Collection</span> <span aria-hidden="true">&rarr;</span></a>' +
      '      <a href="#calculator-section" class="btn-secondary">Wardrobe Quote</a>' +
      '      <a href="#sample-form-section" class="btn-secondary">Sample Trio</a>' +
      "    </div>" +
      '    <div class="hero-metrics-row">' + metricsHtml + "</div>" +
      "  </div>" +
      '  <div class="collection-hero-visual">' +
      '    <div class="hero-arch-frame">' +
      '      <img src="' + escapeHtml(COLLECTION_META.heroImage) + '" alt="' + escapeHtml(COLLECTION_META.heroAlt) + '">' +
      "    </div>" +
      '    <div class="hero-caption-pill">' + escapeHtml(COLLECTION_META.heroCaption) + "</div>" +
      "  </div>" +
      "</div>";
  }

  function renderMoodStrip() {
    const host = qs("#mood-strip");
    if (!host || !COLLECTION_META) return;

    host.innerHTML = COLLECTION_META.moods
      .map(function (m) {
        const selected = state.mood === m.key;
        return (
          '<button type="button" class="mood-card' + (selected ? " is-selected" : "") + '" data-mood="' + escapeHtml(m.key) + '" aria-pressed="' + selected + '">' +
          '  <span class="mood-tag">' + escapeHtml(m.tag) + "</span>" +
          '  <h3 class="mood-title">' + escapeHtml(m.title) + "</h3>" +
          '  <p class="mood-desc">' + escapeHtml(m.desc) + "</p>" +
          "</button>"
        );
      })
      .join("");

    qsa(".mood-card", host).forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.mood = btn.getAttribute("data-mood");
        renderMoodStrip();
        renderCatalog();
      });
    });
  }

  /* ---------------- Page-Specific Interactive Spotlight ---------------- */
  function renderSignatureModule() {
    const host = qs("#signature-module");
    if (!host) return;

    if (COLLECTION_KEY === "unisex") {
      renderUnisexLayeringLab(host);
    } else if (COLLECTION_KEY === "men") {
      renderMenPerformanceTabs(host);
    } else {
      renderWomenRitualTabs(host);
    }
  }

  function renderWomenRitualTabs(host) {
    const rituals = [
      {
        id: "silk",
        label: "Bridal & Silk Florals",
        scentId: "delina",
        headline: "Tart Lychee, Peony & Royal Turkish Rose",
        tip: "Mist Delina lightly on wrist pulse points and hair ends. Turkish rose and cashmeran unfold gracefully for up to 11 hours."
      },
      {
        id: "office",
        label: "Cashmere Office",
        scentId: "si-edp",
        headline: "Blackcurrant Cassis & Warm Blonde Woods",
        tip: "Sì Eau de Parfum balances sweet cassis nectar with dry woods—polished and composed for long workdays."
      },
      {
        id: "evening",
        label: "Evening Opulence",
        scentId: "signature-rose",
        headline: "Imperial Grasse Rose & Golden Saffron",
        tip: "Layer two sprays of Signature Rose over unscented lotion for a luminous saffron-sandalwood evening trail."
      }
    ];

    host.innerHTML =
      '<div class="section-header-ornate">' +
      '  <div class="ornate-bridge-wrap"><span class="section-tagline">WEARING RITUALS</span></div>' +
      '  <h2 class="section-title">Scent by <span class="accent-italic">Occasion</span></h2>' +
      "</div>" +
      '<div class="category-tabs-wrap">' +
      '  <div class="category-tabs" role="tablist" aria-label="Women wearing rituals">' +
      rituals
        .map(function (r, idx) {
          return (
            '<button type="button" role="tab" class="cat-tab' + (idx === 0 ? " active" : "") + '" aria-selected="' + (idx === 0) + '" data-ritual-tab="' + r.id + '">' +
            escapeHtml(r.label) +
            "</button>"
          );
        })
        .join("") +
      "  </div>" +
      "</div>" +
      '<div class="luxury-panel" id="ritual-panel"></div>';

    function showRitual(id) {
      const item = rituals.find(function (r) { return r.id === id; }) || rituals[0];
      const prod = Catalog.getProductById(item.scentId);
      qsa("[data-ritual-tab]", host).forEach(function (b) {
        const active = b.getAttribute("data-ritual-tab") === item.id;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      qs("#ritual-panel", host).innerHTML =
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:1.25rem;">' +
        '  <div style="max-width:62ch;">' +
        '    <span class="product-brand">Featured Pairing: ' + escapeHtml(prod.name) + " • " + prod.longevityHours + "h Wear</span>" +
        '    <h3 style="font-family:var(--font-serif);font-size:1.45rem;margin-bottom:0.45rem;">' + escapeHtml(item.headline) + "</h3>" +
        '    <p style="font-size:0.9rem;color:var(--color-text-muted);">' + escapeHtml(item.tip) + "</p>" +
        "  </div>" +
        '  <div style="display:flex;gap:0.65rem;flex-wrap:wrap;">' +
        '    <button type="button" class="btn-primary btn-sm" data-open-qv="' + escapeHtml(prod.id) + '">Quick View Notes</button>' +
        '    <button type="button" class="btn-secondary btn-sm" data-quick-add="' + escapeHtml(prod.id) + '">Add 50ml (' + Catalog.formatCurrency(Catalog.getPriceForSize(prod, 50)) + ")</button>" +
        "  </div>" +
        "</div>";
    }

    showRitual(rituals[0].id);
    qsa("[data-ritual-tab]", host).forEach(function (btn) {
      btn.addEventListener("click", function () {
        showRitual(btn.getAttribute("data-ritual-tab"));
      });
    });
  }

  function renderMenPerformanceTabs(host) {
    const tiers = [
      {
        id: "edt",
        label: "Eau de Toilette (7 hrs)",
        scentId: "terre-hermes",
        headline: "Crisp Citrus & Mineral Vetiver Clarity",
        tip: "12–15% oil concentration opens with bright bitter orange and grapefruit over dry flint—ideal for morning commutes and summer heat."
      },
      {
        id: "edp",
        label: "Eau de Parfum (8–9 hrs)",
        scentId: "bleu-chanel",
        headline: "Balanced Aromatic Wood Architecture",
        tip: "20% concentration pairs sparkling grapefruit and ginger with enduring Atlas cedar and sandalwood from office hours into dinner."
      },
      {
        id: "extrait",
        label: "Elixir Concentration (12+ hrs)",
        scentId: "sauvage-elixir",
        headline: "Deep Spiced Lavender & Amber Trail",
        tip: "Highly concentrated spices, cinnamon, and bespoke lavender essence designed for 1–2 sprays on evening outerwear."
      }
    ];

    host.innerHTML =
      '<div class="section-header-ornate">' +
      '  <div class="ornate-bridge-wrap"><span class="section-tagline">PERFORMANCE GUIDE</span></div>' +
      '  <h2 class="section-title">Longevity &amp; <span class="accent-italic">Intensity</span></h2>' +
      "</div>" +
      '<div class="category-tabs-wrap">' +
      '  <div class="category-tabs" role="tablist" aria-label="Men concentration tiers">' +
      tiers
        .map(function (t, idx) {
          return (
            '<button type="button" role="tab" class="cat-tab' + (idx === 0 ? " active" : "") + '" aria-selected="' + (idx === 0) + '" data-men-tab="' + t.id + '">' +
            escapeHtml(t.label) +
            "</button>"
          );
        })
        .join("") +
      "  </div>" +
      "</div>" +
      '<div class="luxury-panel" id="men-tier-panel"></div>';

    function showTier(id) {
      const item = tiers.find(function (t) { return t.id === id; }) || tiers[0];
      const prod = Catalog.getProductById(item.scentId);
      qsa("[data-men-tab]", host).forEach(function (b) {
        const active = b.getAttribute("data-men-tab") === item.id;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      qs("#men-tier-panel", host).innerHTML =
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:1.25rem;">' +
        '  <div style="max-width:62ch;">' +
        '    <span class="product-brand">Benchmark Bottle: ' + escapeHtml(prod.name) + " • " + prod.longevityHours + "h Wear</span>" +
        '    <h3 style="font-family:var(--font-serif);font-size:1.45rem;margin-bottom:0.45rem;">' + escapeHtml(item.headline) + "</h3>" +
        '    <p style="font-size:0.9rem;color:var(--color-text-muted);">' + escapeHtml(item.tip) + "</p>" +
        "  </div>" +
        '  <div style="display:flex;gap:0.65rem;flex-wrap:wrap;">' +
        '    <button type="button" class="btn-primary btn-sm" data-open-qv="' + escapeHtml(prod.id) + '">Inspect Pyramid</button>' +
        '    <button type="button" class="btn-secondary btn-sm" data-quick-add="' + escapeHtml(prod.id) + '">Add 50ml (' + Catalog.formatCurrency(Catalog.getPriceForSize(prod, 50)) + ")</button>" +
        "  </div>" +
        "</div>";
    }

    showTier(tiers[0].id);
    qsa("[data-men-tab]", host).forEach(function (btn) {
      btn.addEventListener("click", function () {
        showTier(btn.getAttribute("data-men-tab"));
      });
    });
  }

  function renderUnisexLayeringLab(host) {
    const optionsHtml = COLLECTION_PRODUCTS.map(function (p) {
      return '<option value="' + escapeHtml(p.id) + '">' + escapeHtml(p.name) + " (" + escapeHtml(p.scentFamily) + ")</option>";
    }).join("");

    host.innerHTML =
      '<div class="section-header-ornate">' +
      '  <div class="ornate-bridge-wrap"><span class="section-tagline">BESPOKE BLENDING</span></div>' +
      '  <h2 class="section-title">Niche Layering <span class="accent-italic">Atelier</span></h2>' +
      '  <p class="section-subtitle">Pair any two unisex editions to preview note harmony, spray order, and 10% Duo Privilege savings.</p>' +
      "</div>" +
      '<div class="luxury-panel layering-grid">' +
      '  <div class="field-group">' +
      '    <label class="field-label" for="layer-base">1. Foundation Base (Spray First)</label>' +
      '    <select id="layer-base" class="form-control">' + optionsHtml + "</select>" +
      '    <p class="field-hint" id="layer-base-notes" style="margin-top:0.45rem;"></p>' +
      "  </div>" +
      '  <div class="field-group">' +
      '    <label class="field-label" for="layer-top">2. Top Veil (Mist Over)</label>' +
      '    <select id="layer-top" class="form-control">' + optionsHtml + "</select>" +
      '    <p class="field-hint" id="layer-top-notes" style="margin-top:0.45rem;"></p>' +
      "  </div>" +
      '  <div id="layer-result"></div>' +
      "</div>";

    const baseSelect = qs("#layer-base", host);
    const topSelect = qs("#layer-top", host);
    baseSelect.value = "santal-33";
    topSelect.value = "wood-sage";

    function updateLayering() {
      const base = Catalog.getProductById(baseSelect.value);
      const top = Catalog.getProductById(topSelect.value);
      if (!base || !top) return;

      qs("#layer-base-notes", host).textContent = "Base anchors: " + base.baseNotes.join(", ");
      qs("#layer-top-notes", host).textContent = "Opening lift: " + top.topNotes.join(", ");

      const resultEl = qs("#layer-result", host);
      if (base.id === top.id) {
        resultEl.innerHTML =
          '<div class="alert-banner alert-banner--error" style="margin-top:0;">Choose two distinct fragrances to calculate a layering harmony profile.</div>';
        return;
      }

      const baseAll = base.topNotes.concat(base.heartNotes, base.baseNotes);
      const topAll = top.topNotes.concat(top.heartNotes, top.baseNotes);
      const shared = baseAll.filter(function (note) { return topAll.indexOf(note) !== -1; });
      const contrastBonus = Math.abs(base.longevityHours - top.longevityHours) >= 2 ? 12 : 7;
      const harmony = Math.min(98, 78 + shared.length * 7 + contrastBonus);

      const duoRaw = Catalog.getPriceForSize(base, 50) + Catalog.getPriceForSize(top, 50);
      const duoDiscounted = Math.round(duoRaw * 0.9);
      const bothInStock = base.stock > 0 && top.stock > 0;

      resultEl.innerHTML =
        "<div>" +
        '  <div style="display:flex;justify-content:space-between;align-items:baseline;gap:0.5rem;">' +
        "    <strong>Harmony Score: " + harmony + "%</strong>" +
        '    <span style="font-size:0.78rem;color:var(--color-accent-rose);font-weight:600;">' + (shared.length ? "Bridge: " + escapeHtml(shared[0]) : "Dynamic Contrast") + "</span>" +
        "  </div>" +
        '  <div class="harmony-meter"><div class="harmony-meter-fill" style="width:' + harmony + '%;"></div></div>' +
        '  <p style="font-size:0.84rem;color:var(--color-text-muted);margin-bottom:0.85rem;">Apply <strong>2 sprays of ' + escapeHtml(base.name) + '</strong> first, wait 60 seconds, then mist <strong>1 spray of ' + escapeHtml(top.name) + "</strong> for ~" + Math.round((base.longevityHours + top.longevityHours) / 2) + " hours of custom sillage.</p>" +
        '  <button type="button" class="btn-primary btn-sm" id="add-duo-btn"' + (bothInStock ? "" : " disabled") + ">" +
        (bothInStock
          ? "Add 50ml Duo (" + Catalog.formatCurrency(duoDiscounted) + " with 10% Off)"
          : "Selected bottle is out of stock") +
        "  </button>" +
        "</div>";

      const duoBtn = qs("#add-duo-btn", host);
      if (duoBtn && bothInStock) {
        duoBtn.addEventListener("click", function () {
          const r1 = Cart.addItem(base.id, 50, 1);
          const r2 = Cart.addItem(top.id, 50, 1);
          if (r1.ok && r2.ok) {
            updateHeaderBadges(true);
            renderCartDrawer();
            showToast("Added " + base.name + " + " + top.name + " layering duo (10% Duo Privilege).");
          } else {
            showToast(!r1.ok ? r1.error : r2.error, true);
          }
        });
      }
    }

    baseSelect.addEventListener("change", updateLayering);
    topSelect.addEventListener("change", updateLayering);
    updateLayering();
  }

  /* ---------------- Filter & Sort Controls ---------------- */
  function initFilters() {
    const familyHost = qs("#scent-chips");
    const families = ["All"].concat(
      COLLECTION_PRODUCTS.reduce(function (acc, item) {
        if (acc.indexOf(item.scentFamily) === -1) acc.push(item.scentFamily);
        return acc;
      }, [])
    );

    if (familyHost) {
      familyHost.innerHTML =
        '<span class="filter-label">Scent Note:</span>' +
        families
          .map(function (fam) {
            return (
              '<button type="button" class="scent-chip' + (fam === state.family ? " active" : "") + '" data-family="' + escapeHtml(fam) + '">' +
              escapeHtml(fam) +
              "</button>"
            );
          })
          .join("");

      familyHost.addEventListener("click", function (event) {
        const btn = event.target.closest("[data-family]");
        if (!btn) return;
        state.family = btn.getAttribute("data-family");
        qsa(".scent-chip", familyHost).forEach(function (el) {
          el.classList.toggle("active", el.getAttribute("data-family") === state.family);
        });
        renderCatalog();
      });
    }

    const searchInput = qs("#catalogSearch");
    const concSelect = qs("#filter-concentration");
    const priceSlider = qs("#filter-price");
    const priceReadout = qs("#filter-price-readout");
    const stockCheck = qs("#filter-stock");
    const wishCheck = qs("#filter-wishlist");
    const sortSelect = qs("#catalogSort");
    const resetBtn = qs("#btnResetFilters");

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        state.search = searchInput.value.trim().toLowerCase();
        renderCatalog();
      });
    }
    if (concSelect) {
      concSelect.addEventListener("change", function () {
        state.concentration = concSelect.value;
        renderCatalog();
      });
    }
    if (priceSlider && priceReadout) {
      priceSlider.addEventListener("input", function () {
        state.maxPrice = Number(priceSlider.value);
        priceReadout.textContent = "Up to " + Catalog.formatCurrency(state.maxPrice);
        renderCatalog();
      });
    }
    if (stockCheck) {
      stockCheck.addEventListener("change", function () {
        state.inStockOnly = stockCheck.checked;
        renderCatalog();
      });
    }
    if (wishCheck) {
      wishCheck.addEventListener("change", function () {
        state.wishlistOnly = wishCheck.checked;
        renderCatalog();
      });
    }
    if (sortSelect) {
      sortSelect.addEventListener("change", function () {
        state.sortBy = sortSelect.value;
        renderCatalog();
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", resetAllFilters);
    }

    // Apply ?search=... query param if routed from homepage search modal
    const urlParams = new URLSearchParams(window.location.search);
    const paramSearch = urlParams.get("search");
    if (paramSearch && searchInput) {
      searchInput.value = paramSearch;
      state.search = paramSearch.trim().toLowerCase();
    }
  }

  function resetAllFilters() {
    state.search = "";
    state.family = "All";
    state.concentration = "All";
    state.mood = "All";
    state.maxPrice = 50000;
    state.inStockOnly = false;
    state.wishlistOnly = false;
    state.sortBy = "featured";

    if (qs("#catalogSearch")) qs("#catalogSearch").value = "";
    if (qs("#filter-concentration")) qs("#filter-concentration").value = "All";
    if (qs("#filter-price")) qs("#filter-price").value = "50000";
    if (qs("#filter-price-readout")) qs("#filter-price-readout").textContent = "Up to Rs. 50,000";
    if (qs("#filter-stock")) qs("#filter-stock").checked = false;
    if (qs("#filter-wishlist")) qs("#filter-wishlist").checked = false;
    if (qs("#catalogSort")) qs("#catalogSort").value = "featured";

    qsa("#scent-chips .scent-chip").forEach(function (el) {
      el.classList.toggle("active", el.getAttribute("data-family") === "All");
    });

    renderMoodStrip();
    renderCatalog();
  }

  function getFilteredProducts() {
    const wishlist = Memory.getWishlist();
    const filtered = COLLECTION_PRODUCTS.filter(function (item) {
      if (state.family !== "All" && item.scentFamily !== state.family) return false;
      if (state.concentration !== "All" && item.concentration !== state.concentration) return false;
      if (state.mood !== "All" && item.mood !== state.mood) return false;

      const sigPrice = Catalog.getPriceForSize(item, 50);
      if (sigPrice > state.maxPrice) return false;
      if (state.inStockOnly && item.stock <= 0) return false;
      if (state.wishlistOnly && wishlist.indexOf(item.id) === -1) return false;

      if (state.search) {
        const hay = [
          item.name,
          item.brand,
          item.scentFamily,
          item.concentration,
          item.mood,
          item.topNotes.join(" "),
          item.heartNotes.join(" "),
          item.baseNotes.join(" ")
        ]
          .join(" ")
          .toLowerCase();
        if (hay.indexOf(state.search) === -1) return false;
      }
      return true;
    });

    if (state.sortBy === "price-asc") {
      filtered.sort(function (a, b) {
        return Catalog.getPriceForSize(a, 50) - Catalog.getPriceForSize(b, 50);
      });
    } else if (state.sortBy === "price-desc") {
      filtered.sort(function (a, b) {
        return Catalog.getPriceForSize(b, 50) - Catalog.getPriceForSize(a, 50);
      });
    } else if (state.sortBy === "rating-desc") {
      filtered.sort(function (a, b) {
        return b.rating - a.rating || b.reviewCount - a.reviewCount;
      });
    } else if (state.sortBy === "longevity-desc") {
      filtered.sort(function (a, b) {
        return b.longevityHours - a.longevityHours;
      });
    }
    return filtered;
  }

  function renderActiveChips() {
    const host = qs("#active-filter-chips");
    if (!host) return;
    const chips = [];
    if (state.search) chips.push({ key: "search", label: 'Search: "' + state.search + '"' });
    if (state.family !== "All") chips.push({ key: "family", label: state.family });
    if (state.concentration !== "All") chips.push({ key: "concentration", label: state.concentration });
    if (state.mood !== "All") chips.push({ key: "mood", label: state.mood });
    if (state.maxPrice < 50000) chips.push({ key: "price", label: "<= " + Catalog.formatCurrency(state.maxPrice) });
    if (state.inStockOnly) chips.push({ key: "stock", label: "In Stock" });
    if (state.wishlistOnly) chips.push({ key: "wishlist", label: "Wishlist Only" });

    host.innerHTML = chips
      .map(function (c) {
        return '<button type="button" class="active-chip" data-clear-chip="' + c.key + '">' + escapeHtml(c.label) + " ×</button>";
      })
      .join("");
  }

  /* ---------------- Catalog Grid Rendering ---------------- */
  function renderCatalog() {
    const grid = qs("#shopProductsGrid");
    const countEl = qs("#catalogCountDisplay");
    const emptyEl = qs("#catalogEmptyState");
    if (!grid) return;

    const list = getFilteredProducts();
    if (countEl) {
      countEl.innerHTML =
        "Showing <strong>" + list.length + "</strong> of " + COLLECTION_PRODUCTS.length + " luxury fragrances";
    }
    renderActiveChips();

    if (list.length === 0) {
      grid.innerHTML = "";
      grid.style.display = "none";
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    if (emptyEl) emptyEl.hidden = true;
    grid.style.display = "grid";

    grid.innerHTML = list
      .map(function (item) {
        const selectedMl = state.selectedSizes[item.id] || 50;
        const price = Catalog.getPriceForSize(item, selectedMl);
        const perMl = Math.round(price / selectedMl);
        const wishlisted = Memory.isWishlisted(item.id);
        const compared = Memory.isInCompare(item.id);
        const outOfStock = item.stock <= 0;

        const sizeBtns = item.sizes
          .map(function (s) {
            return (
              '<button type="button" class="card-size-pill' + (s.ml === selectedMl ? " is-selected" : "") + '" data-size-card="' + item.id + '" data-ml="' + s.ml + '">' +
              s.ml + "ml</button>"
            );
          })
          .join("");

        return (
          '<article class="product-card" data-product-id="' + escapeHtml(item.id) + '">' +
          '  <div class="product-img-wrapper" data-open-qv="' + escapeHtml(item.id) + '" tabindex="0" role="button" aria-label="Quick view ' + escapeHtml(item.name) + '">' +
          '    <span class="product-badge ' + (outOfStock ? "badge-out" : escapeHtml(item.badgeClass)) + '">' +
          (outOfStock ? "Out of Stock" : escapeHtml(item.badge)) +
          "    </span>" +
          '    <button type="button" class="card-wish-btn" data-toggle-wish="' + escapeHtml(item.id) + '" aria-pressed="' + wishlisted + '" aria-label="' + (wishlisted ? "Remove " + item.name + " from wishlist" : "Save " + item.name + " to wishlist") + '">' +
          (wishlisted ? "♥" : "♡") +
          "    </button>" +
          '    <img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.name + " by " + item.brand) + '" class="product-img" loading="lazy">' +
          '    <div class="product-overlay-action">' +
          '      <button type="button" class="btn-quick-view" data-open-qv="' + escapeHtml(item.id) + '">Quick View</button>' +
          "    </div>" +
          "  </div>" +
          '  <div class="product-info">' +
          '    <div class="product-meta">' +
          '      <span class="product-brand">' + escapeHtml(item.brand) + " • " + item.longevityHours + "h</span>" +
          '      <h3 class="product-name">' + escapeHtml(item.name) + "</h3>" +
          '      <p class="product-notes">' + escapeHtml(item.topNotes[0] + ", " + item.heartNotes[0] + ", " + item.baseNotes[0]) + "</p>" +
          '      <div class="card-size-pills" role="group" aria-label="Select bottle size for ' + escapeHtml(item.name) + '">' + sizeBtns + "</div>" +
          '      <div class="product-price-line">' +
          '        <span class="product-price">' + Catalog.formatCurrency(price) + "</span>" +
          '        <span class="product-unit-price">(' + Catalog.formatCurrency(perMl) + "/ml)</span>" +
          "      </div>" +
          '      <div class="card-bottom-actions">' +
          '        <button type="button" class="compare-toggle-btn" data-toggle-compare="' + escapeHtml(item.id) + '" aria-pressed="' + compared + '">' + (compared ? "✓ Comparing" : "+ Compare") + "</button>" +
          (outOfStock
            ? '<button type="button" class="btn-secondary btn-sm" data-restock-alert="' + escapeHtml(item.id) + '">Sample / Alert</button>'
            : "") +
          "      </div>" +
          "    </div>" +
          '    <button type="button" class="btn-add-cart" data-add-bag="' + escapeHtml(item.id) + '"' + (outOfStock ? " disabled" : "") + ' aria-label="Add ' + escapeHtml(item.name) + ' to bag">' +
          '      <svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>' +
          "    </button>" +
          "  </div>" +
          "</article>"
        );
      })
      .join("");
  }

  /* ---------------- Luxury Product Quick-View Modal ---------------- */
  function openQuickView(productId) {
    const product = Catalog.getProductById(productId);
    const modal = qs("#productModal");
    if (!product || !modal) return;

    lastFocusedElement = document.activeElement;
    Memory.recordRecent(productId);
    renderRecentSection();

    let modalMl = state.selectedSizes[productId] || 50;
    let qty = 1;

    const modalImg = qs("#modalImg", modal);
    const modalBadge = qs("#modalBadge", modal);
    const modalBrand = qs("#modalBrand", modal);
    const modalName = qs("#modalPerfumeName", modal);
    const modalRating = qs("#modalRating", modal);
    const modalReviewsCount = qs("#modalReviewsCount", modal);
    const modalPrice = qs("#modalPrice", modal);
    const modalDesc = qs("#modalDesc", modal);
    const modalTop = qs("#modalTopNotes", modal);
    const modalHeart = qs("#modalHeartNotes", modal);
    const modalBase = qs("#modalBaseNotes", modal);
    const sizeHost = qs("#modalSizeOptions", modal);
    const qtyVal = qs("#qtyVal", modal);
    const addBtn = qs("#modalAddToCartBtn", modal);
    const wishBtn = qs("#modalWishBtn", modal);
    const reviewList = qs("#modalReviewList", modal);

    if (modalImg) {
      modalImg.src = product.image;
      modalImg.alt = product.name;
    }
    if (modalBadge) {
      modalBadge.textContent = product.stock > 0 ? product.badge : "Out of Stock";
      modalBadge.className = "modal-badge " + (product.stock > 0 ? product.badgeClass : "badge-out");
    }
    if (modalBrand) modalBrand.textContent = product.brand;
    if (modalName) modalName.textContent = product.name;
    if (modalRating) modalRating.textContent = product.rating.toFixed(1);
    if (modalDesc) modalDesc.textContent = product.description;
    if (modalTop) modalTop.textContent = product.topNotes.join(", ");
    if (modalHeart) modalHeart.textContent = product.heartNotes.join(", ");
    if (modalBase) modalBase.textContent = product.baseNotes.join(", ");

    function refreshModalPrice() {
      const unit = Catalog.getPriceForSize(product, modalMl);
      if (modalPrice) modalPrice.textContent = Catalog.formatCurrency(unit * qty);
      if (qtyVal) qtyVal.textContent = String(qty);
    }

    if (sizeHost) {
      sizeHost.innerHTML = product.sizes
        .map(function (s) {
          return (
            '<button type="button" class="size-btn' + (s.ml === modalMl ? " active" : "") + '" data-qv-ml="' + s.ml + '">' +
            s.ml + "ml" + (s.ml === 100 ? ' <span class="size-save">Best Value</span>' : "") +
            "</button>"
          );
        })
        .join("");
      qsa("[data-qv-ml]", sizeHost).forEach(function (btn) {
        btn.addEventListener("click", function () {
          modalMl = Number(btn.getAttribute("data-qv-ml"));
          qsa("[data-qv-ml]", sizeHost).forEach(function (b) {
            b.classList.toggle("active", Number(b.getAttribute("data-qv-ml")) === modalMl);
          });
          refreshModalPrice();
        });
      });
    }

    if (addBtn) {
      addBtn.disabled = product.stock <= 0;
      addBtn.textContent = product.stock > 0 ? "Add to Bag" : "Currently Out of Stock";
      addBtn.onclick = function () {
        const res = Cart.addItem(product.id, modalMl, qty);
        if (!res.ok) {
          showToast(res.error, true);
          return;
        }
        updateHeaderBadges(true);
        renderCartDrawer();
        closeQuickView();
        showToast("Added " + product.name + " (" + modalMl + "ml) ×" + qty + " to your bag.");
      };
    }

    if (wishBtn) {
      wishBtn.textContent = Memory.isWishlisted(product.id) ? "Saved in Wishlist ♥" : "Save to Wishlist ♡";
      wishBtn.onclick = function () {
        const res = Memory.toggleWishlist(product.id);
        wishBtn.textContent = res.added ? "Saved in Wishlist ♥" : "Save to Wishlist ♡";
        updateHeaderBadges(false);
        renderCatalog();
        renderWishlistDrawer();
      };
    }

    const qtyMinus = qs("#qtyMinus", modal);
    const qtyPlus = qs("#qtyPlus", modal);
    if (qtyMinus) {
      qtyMinus.onclick = function () {
        if (qty > 1) {
          qty--;
          refreshModalPrice();
        }
      };
    }
    if (qtyPlus) {
      qtyPlus.onclick = function () {
        const max = Math.min(product.stock || 1, Cart.MAX_QTY_PER_LINE);
        if (qty < max) {
          qty++;
          refreshModalPrice();
        } else {
          showToast("Maximum available stock is " + max + " bottle(s).", true);
        }
      };
    }

    function renderModalReviews() {
      const all = Memory.getCustomReviews(product.id).concat(product.reviews);
      if (modalReviewsCount) modalReviewsCount.textContent = "(" + (product.reviewCount + Memory.getCustomReviews(product.id).length) + " reviews)";
      if (!reviewList) return;
      reviewList.innerHTML = all
        .map(function (r) {
          return (
            '<div class="saved-request-card" style="padding:0.65rem 0.85rem;margin-bottom:0.5rem;">' +
            "  <strong>" + escapeHtml(r.author) + " — " + "★".repeat(r.rating) + "</strong>" +
            '  <p style="font-size:0.8rem;color:var(--color-text-muted);margin-top:0.2rem;">' + escapeHtml(r.text) + "</p>" +
            "</div>"
          );
        })
        .join("");
    }
    renderModalReviews();

    const revForm = qs("#modalReviewForm", modal);
    if (revForm) {
      revForm.onsubmit = function (event) {
        event.preventDefault();
        const authorEl = qs("#modalRevAuthor", modal);
        const textEl = qs("#modalRevText", modal);
        const errEl = qs("#modalRevError", modal);
        const author = authorEl.value.trim();
        const text = textEl.value.trim();
        if (author.length < 2 || text.length < 8) {
          errEl.textContent = "Enter your name (2+ chars) and impression (8+ chars).";
          return;
        }
        errEl.textContent = "";
        Memory.addCustomReview(product.id, { author: author, rating: 5, text: text });
        authorEl.value = "";
        textEl.value = "";
        renderModalReviews();
        showToast("Your review has been saved locally.");
      };
    }

    refreshModalPrice();
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    const closeBtn = qs("#modalCloseBtn", modal);
    if (closeBtn) closeBtn.focus();
  }

  function closeQuickView() {
    const modal = qs("#productModal");
    if (!modal) return;
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
    lastFocusedElement = null;
  }

  /* ---------------- Wardrobe Quote & Cost-Per-Wear Calculator ---------------- */
  function initCalculator() {
    const host = qs("#calculator-slots");
    if (!host) return;
    const inStock = COLLECTION_PRODUCTS.filter(function (p) { return p.stock > 0; });
    const slots = 3;

    host.innerHTML = Array.from({ length: slots })
      .map(function (_, idx) {
        const def = idx === 0 && inStock[0] ? inStock[0].id : idx === 1 && inStock[1] ? inStock[1].id : "";
        const opts = ['<option value="">— Empty Slot —</option>']
          .concat(
            inStock.map(function (p) {
              return (
                '<option value="' + escapeHtml(p.id) + '"' + (p.id === def ? " selected" : "") + ">" +
                escapeHtml(p.name) + " (" + escapeHtml(p.brand) + ")" +
                "</option>"
              );
            })
          )
          .join("");
        return (
          '<div class="calc-slot">' +
          '  <div><label class="field-label" for="calc-scent-' + idx + '">Bottle ' + (idx + 1) + '</label><select id="calc-scent-' + idx + '" class="form-control calc-scent-select">' + opts + "</select></div>" +
          '  <div><label class="field-label" for="calc-size-' + idx + '">Volume</label><select id="calc-size-' + idx + '" class="form-control calc-size-select"><option value="30">30ml</option><option value="50" selected>50ml</option><option value="100">100ml</option></select></div>' +
          "</div>"
        );
      })
      .join("");

    const spraysEl = qs("#calc-sprays");
    const giftEl = qs("#calc-giftbox");
    const addBtn = qs("#calc-add-bundle-btn");

    function recalc() {
      const picks = [];
      let subtotal = 0;
      let totalMl = 0;

      for (let i = 0; i < slots; i++) {
        const pid = qs("#calc-scent-" + i).value;
        const ml = Number(qs("#calc-size-" + i).value);
        if (!pid) continue;
        const prod = Catalog.getProductById(pid);
        if (!prod) continue;
        subtotal += Catalog.getPriceForSize(prod, ml);
        totalMl += ml;
        picks.push({ prod: prod, ml: ml });
      }

      const spraysPerDay = Math.min(8, Math.max(1, Number(spraysEl.value) || 3));
      const wantsGift = giftEl.checked;

      let rate = 0;
      let label = "None (add 2+ bottles for 10% off)";
      if (picks.length >= 3) {
        rate = 0.15;
        label = "15% Collector Trio Privilege";
      } else if (picks.length === 2) {
        rate = 0.1;
        label = "10% Duo Privilege";
      }

      const discount = Math.round(subtotal * rate);
      const after = subtotal - discount;
      const giftFee = !wantsGift ? 0 : after >= 40000 ? 0 : 1500;
      const shipFee = picks.length === 0 || after >= Cart.FREE_SHIPPING_THRESHOLD ? 0 : 1000;
      const total = after + giftFee + shipFee;

      const totalSprays = totalMl * 12;
      const days = totalSprays > 0 ? Math.round(totalSprays / spraysPerDay) : 0;
      const cpw = days > 0 ? Math.round(total / days) : 0;

      qs("#calc-subtotal").textContent = Catalog.formatCurrency(subtotal);
      qs("#calc-discount-label").textContent = label;
      qs("#calc-discount-val").textContent = "-" + Catalog.formatCurrency(discount);
      qs("#calc-gift-val").textContent = wantsGift && after >= 40000 ? "FREE (Rs. 40,000+)" : Catalog.formatCurrency(giftFee);
      qs("#calc-ship-val").textContent = picks.length === 0 ? "Rs. 0" : shipFee === 0 ? "FREE (Rs. 25,000+)" : Catalog.formatCurrency(shipFee);
      qs("#calc-total").textContent = Catalog.formatCurrency(total);
      qs("#calc-days").textContent = days + " days";
      qs("#calc-cpw").textContent = Catalog.formatCurrency(cpw) + " / day";

      addBtn.disabled = picks.length === 0;
      addBtn.textContent = picks.length === 0 ? "Select at least 1 bottle" : "Add " + picks.length + " Bottle(s) to Bag";
    }

    qsa(".calc-scent-select, .calc-size-select", host).forEach(function (el) {
      el.addEventListener("change", recalc);
    });
    spraysEl.addEventListener("input", recalc);
    giftEl.addEventListener("change", recalc);

    addBtn.addEventListener("click", function () {
      let added = 0;
      for (let i = 0; i < slots; i++) {
        const pid = qs("#calc-scent-" + i).value;
        const ml = Number(qs("#calc-size-" + i).value);
        if (!pid) continue;
        const res = Cart.addItem(pid, ml, 1);
        if (res.ok) added++;
      }
      if (added > 0) {
        updateHeaderBadges(true);
        renderCartDrawer();
        showToast("Added " + added + " bottle(s) from your wardrobe quote to bag.");
      }
    });

    recalc();
  }

  /* ---------------- Validated Discovery Sample Trio Form ---------------- */
  function initSampleForm() {
    const form = qs("#sample-request-form");
    const boxHost = qs("#sample-checkboxes");
    if (!form || !boxHost) return;

    boxHost.innerHTML = COLLECTION_PRODUCTS.map(function (p) {
      return (
        '<label class="sample-option">' +
        '  <input type="checkbox" name="sampleScents" value="' + escapeHtml(p.name) + '" data-scent-id="' + escapeHtml(p.id) + '">' +
        "  <span>" + escapeHtml(p.name) + (p.stock === 0 ? " (Waitlist)" : "") + "</span>" +
        "</label>"
      );
    }).join("");

    const nameEl = qs("#sample-name");
    const emailEl = qs("#sample-email");
    const intensityEl = qs("#sample-intensity");
    const notesEl = qs("#sample-notes");
    const counter = qs("#notes-char-count");
    const status = qs("#sample-form-status");

    function setErr(el, errId, msg) {
      const err = qs("#" + errId);
      if (err) err.textContent = msg || "";
      if (el) {
        if (msg) el.setAttribute("aria-invalid", "true");
        else el.removeAttribute("aria-invalid");
      }
    }

    function vName() {
      const val = nameEl.value.trim();
      if (val.length < 2) { setErr(nameEl, "err-sample-name", "Enter your full name (2+ characters)."); return false; }
      if (!/^[A-Za-z\s.'-]+$/.test(val)) { setErr(nameEl, "err-sample-name", "Use letters and spaces only."); return false; }
      setErr(nameEl, "err-sample-name", "");
      return true;
    }

    function vEmail() {
      const val = emailEl.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) { setErr(emailEl, "err-sample-email", "Enter a valid email address."); return false; }
      setErr(emailEl, "err-sample-email", "");
      return true;
    }

    function vIntensity() {
      if (!intensityEl.value) { setErr(intensityEl, "err-sample-intensity", "Select your preferred scent strength."); return false; }
      setErr(intensityEl, "err-sample-intensity", "");
      return true;
    }

    function vNotes() {
      const val = notesEl.value.trim();
      if (val.length < 10) { setErr(notesEl, "err-sample-notes", "Share at least 10 characters about notes or occasions."); return false; }
      setErr(notesEl, "err-sample-notes", "");
      return true;
    }

    function vScents() {
      const checked = qsa('input[name="sampleScents"]:checked', form);
      const err = qs("#err-sample-scents");
      if (checked.length < 2 || checked.length > 3) {
        if (err) err.textContent = "Please choose 2 or 3 scents (currently " + checked.length + ").";
        return false;
      }
      if (err) err.textContent = "";
      return true;
    }

    notesEl.addEventListener("input", function () {
      counter.textContent = notesEl.value.length + " / 200";
      if (notesEl.getAttribute("aria-invalid") === "true") vNotes();
    });
    nameEl.addEventListener("blur", vName);
    emailEl.addEventListener("blur", vEmail);
    intensityEl.addEventListener("change", vIntensity);
    notesEl.addEventListener("blur", vNotes);
    boxHost.addEventListener("change", vScents);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const ok = vName() & vEmail() & vIntensity() & vNotes() & vScents();
      if (!ok) {
        status.className = "alert-banner alert-banner--error";
        status.textContent = "Please resolve the highlighted errors before saving your sample trio.";
        status.hidden = false;
        return;
      }

      const picks = qsa('input[name="sampleScents"]:checked', form).map(function (c) { return c.value; });
      Memory.saveSampleRequest({
        id: "req-" + Date.now(),
        collection: COLLECTION_META.titleMain + " " + COLLECTION_META.titleAccent,
        name: nameEl.value.trim(),
        email: emailEl.value.trim(),
        intensity: intensityEl.value,
        scents: picks,
        notes: notesEl.value.trim(),
        createdAt: new Date().toLocaleDateString()
      });

      form.reset();
      counter.textContent = "0 / 200";
      status.className = "alert-banner alert-banner--success";
      status.textContent = "Discovery Trio saved for " + picks.join(", ") + " across reloads.";
      status.hidden = false;
      renderSavedSampleRequests();
      showToast("Discovery Sample Trio request saved.");
    });

    renderSavedSampleRequests();
  }

  function renderSavedSampleRequests() {
    const host = qs("#saved-sample-requests");
    if (!host) return;
    const list = Memory.getSampleRequests();
    if (list.length === 0) {
      host.innerHTML = '<p style="font-size:0.86rem;color:var(--color-text-muted);">No saved sample requests yet. Submit the form to persist your trio here.</p>';
      return;
    }

    host.innerHTML = list
      .map(function (req) {
        return (
          '<div class="saved-request-card">' +
          '  <div style="display:flex;justify-content:space-between;align-items:start;gap:0.5rem;">' +
          '    <div><strong>' + escapeHtml(req.name) + '</strong> <span style="font-size:0.76rem;color:var(--color-text-light);">• ' + escapeHtml(req.collection) + " (" + escapeHtml(req.createdAt) + ")</span></div>" +
          '    <button type="button" class="btn-secondary btn-sm" data-del-sample="' + escapeHtml(req.id) + '">Remove</button>' +
          "  </div>" +
          '  <p style="font-size:0.82rem;margin:0.35rem 0;"><strong>Trio:</strong> ' + escapeHtml(req.scents.join(", ")) + "</p>" +
          '  <p style="font-size:0.78rem;color:var(--color-text-muted);">' + escapeHtml(req.intensity) + " — " + escapeHtml(req.notes) + "</p>" +
          "</div>"
        );
      })
      .join("");
  }

  /* ---------------- Newsletter, Search Modal, Recent, FAQ, Compare, Drawers ---------------- */
  function initNewsletter() {
    const form = qs("#newsletterForm");
    const input = qs("#newsletterEmail");
    const feedback = qs("#newsletterFeedback");
    if (!form) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const email = input ? input.value.trim() : "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        feedback.textContent = "Please enter a valid email address.";
        feedback.style.color = "#F28B82";
        feedback.style.display = "block";
        if (input) input.focus();
        return;
      }
      feedback.textContent = "✓ Thank you for subscribing! Check your inbox for exclusive offers.";
      feedback.style.color = "#81C995";
      feedback.style.display = "block";
      input.value = "";
    });
  }

  function initSearchModal() {
    const btn = qs("#searchBtn");
    const modal = qs("#searchModal");
    const backdrop = qs("#searchBackdrop");
    const closeBtn = qs("#searchCloseBtn");
    const field = qs("#searchField");

    function open() {
      if (!modal) return;
      lastFocusedElement = document.activeElement;
      modal.classList.add("active");
      modal.setAttribute("aria-hidden", "false");
      if (field) field.focus();
    }

    function close() {
      if (!modal) return;
      modal.classList.remove("active");
      modal.setAttribute("aria-hidden", "true");
      if (lastFocusedElement) lastFocusedElement.focus();
      lastFocusedElement = null;
    }

    if (btn) btn.addEventListener("click", open);
    if (closeBtn) closeBtn.addEventListener("click", close);
    if (backdrop) backdrop.addEventListener("click", close);

    qsa(".quick-tag", modal).forEach(function (tag) {
      tag.addEventListener("click", function () {
        const q = tag.getAttribute("data-query") || "";
        close();
        const catSearch = qs("#catalogSearch");
        if (catSearch) {
          catSearch.value = q;
          state.search = q.toLowerCase();
          renderCatalog();
          const sec = qs("#catalog");
          if (sec) sec.scrollIntoView({ behavior: "smooth" });
        }
      });
    });

    if (field) {
      field.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
          event.preventDefault();
          const q = field.value.trim();
          close();
          const catSearch = qs("#catalogSearch");
          if (catSearch) {
            catSearch.value = q;
            state.search = q.toLowerCase();
            renderCatalog();
            const sec = qs("#catalog");
            if (sec) sec.scrollIntoView({ behavior: "smooth" });
          }
        }
      });
    }
  }

  function renderRecentSection() {
    const host = qs("#recent-grid");
    if (!host) return;
    const ids = Memory.getRecentList();
    if (ids.length === 0) {
      host.innerHTML =
        '<p style="grid-column:1/-1;color:var(--color-text-muted);font-size:0.9rem;">Click Quick View on any fragrance across Women, Men, or Unisex pages to track recently explored scents here.</p>';
      return;
    }
    host.innerHTML = ids
      .map(function (id) {
        const p = Catalog.getProductById(id);
        if (!p) return "";
        return (
          '<button type="button" class="recent-card" data-open-qv="' + escapeHtml(p.id) + '">' +
          '  <img src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.name) + '">' +
          "  <div>" +
          '    <span class="product-brand">' + escapeHtml(p.category) + "</span>" +
          '    <div style="font-family:var(--font-serif);font-size:1rem;font-weight:600;">' + escapeHtml(p.name) + "</div>" +
          '    <div style="font-size:0.8rem;color:var(--color-text-muted);">' + Catalog.formatCurrency(Catalog.getPriceForSize(p, 50)) + "</div>" +
          "  </div>" +
          "</button>"
        );
      })
      .join("");
  }

  function renderFaqAccordion() {
    const host = qs("#faq-accordion");
    if (!host || !COLLECTION_META) return;

    host.innerHTML = COLLECTION_META.faqs
      .map(function (item, idx) {
        const pid = "faq-panel-" + idx;
        return (
          '<div class="accordion-item">' +
          '  <button type="button" class="accordion-trigger" aria-expanded="' + (idx === 0) + '" aria-controls="' + pid + '">' +
          "    <span>" + escapeHtml(item.q) + "</span>" +
          '    <span aria-hidden="true">' + (idx === 0 ? "−" : "+") + "</span>" +
          "  </button>" +
          '  <div id="' + pid + '" class="accordion-panel"' + (idx === 0 ? "" : " hidden") + ">" +
          "    <p>" + escapeHtml(item.a) + "</p>" +
          "  </div>" +
          "</div>"
        );
      })
      .join("");

    host.addEventListener("click", function (event) {
      const trig = event.target.closest(".accordion-trigger");
      if (!trig) return;
      const open = trig.getAttribute("aria-expanded") === "true";
      const panel = qs("#" + trig.getAttribute("aria-controls"));
      trig.setAttribute("aria-expanded", String(!open));
      trig.lastElementChild.textContent = open ? "+" : "−";
      if (panel) panel.hidden = open;
    });
  }

  function renderCompareDock() {
    const dock = qs("#compare-dock");
    const itemsEl = qs("#compare-dock-items");
    const openBtn = qs("#open-compare-btn");
    if (!dock || !itemsEl) return;

    const ids = Memory.getCompareList();
    if (ids.length === 0) {
      dock.hidden = true;
      return;
    }

    dock.hidden = false;
    itemsEl.innerHTML = ids
      .map(function (id) {
        const p = Catalog.getProductById(id);
        if (!p) return "";
        return (
          '<span class="compare-pill">' +
          escapeHtml(p.name) +
          ' <button type="button" data-remove-compare="' + escapeHtml(p.id) + '" aria-label="Remove ' + escapeHtml(p.name) + '">×</button>' +
          "</span>"
        );
      })
      .join("");

    if (openBtn) {
      openBtn.disabled = ids.length < 2;
      openBtn.textContent = ids.length < 2 ? "Pick 1 more" : "Compare (" + ids.length + ")";
    }
  }

  function openCompareModal() {
    const ids = Memory.getCompareList();
    if (ids.length < 2) {
      showToast("Select at least 2 fragrances to compare side by side.", true);
      return;
    }
    const products = ids.map(Catalog.getProductById).filter(Boolean);
    const modal = qs("#compareModal");
    const body = qs("#compareModalBody");
    if (!modal || !body) return;

    lastFocusedElement = document.activeElement;
    const rows = [
      { label: "Brand", fn: function (p) { return p.brand; } },
      { label: "Collection", fn: function (p) { return p.category.toUpperCase(); } },
      { label: "Scent Family", fn: function (p) { return p.scentFamily; } },
      { label: "Top Notes", fn: function (p) { return p.topNotes.join(", "); } },
      { label: "Heart Notes", fn: function (p) { return p.heartNotes.join(", "); } },
      { label: "Base Notes", fn: function (p) { return p.baseNotes.join(", "); } },
      { label: "Longevity", fn: function (p) { return p.longevityHours + "h (" + p.sillage + ")"; } },
      { label: "50ml Price", fn: function (p) { return Catalog.formatCurrency(Catalog.getPriceForSize(p, 50)); } }
    ];

    body.innerHTML =
      '<div class="compare-table-wrap"><table class="compare-table"><thead><tr><th>Attribute</th>' +
      products.map(function (p) { return "<td><strong>" + escapeHtml(p.name) + "</strong></td>"; }).join("") +
      "</tr></thead><tbody>" +
      rows
        .map(function (row) {
          return (
            "<tr><th>" + escapeHtml(row.label) + "</th>" +
            products.map(function (p) { return "<td>" + escapeHtml(row.fn(p)) + "</td>"; }).join("") +
            "</tr>"
          );
        })
        .join("") +
      "</tbody></table></div>";

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    const closeBtn = qs("#compareCloseBtn", modal);
    if (closeBtn) closeBtn.focus();
  }

  function renderCartDrawer() {
    const body = qs("#cart-drawer-body");
    const footer = qs("#cart-drawer-footer");
    if (!body || !footer) return;

    const summary = Cart.calculateSummary();
    if (summary.lines.length === 0) {
      body.innerHTML =
        '<div style="text-align:center;padding:2.5rem 1rem;">' +
        '  <h3 style="font-family:var(--font-serif);margin-bottom:0.5rem;">Your Bag is Empty</h3>' +
        '  <p style="font-size:0.86rem;color:var(--color-text-muted);">Add a fragrance from the collection or use the Wardrobe Quote Calculator to unlock Duo and Trio privileges.</p>' +
        "</div>";
      footer.innerHTML = "";
      return;
    }

    const shipMsg =
      summary.remainingForFreeShipping <= 0
        ? "Unlocked: Complimentary Insured Express Delivery"
        : "Add " + Catalog.formatCurrency(summary.remainingForFreeShipping) + " more for Free Express Delivery";

    body.innerHTML =
      '<div class="shipping-progress">' +
      "  <div>" + escapeHtml(shipMsg) + "</div>" +
      '  <div class="shipping-bar"><div class="shipping-bar-fill" style="width:' + summary.shippingProgressPct + '%;"></div></div>' +
      "</div>" +
      summary.lines
        .map(function (line) {
          return (
            '<div class="cart-item">' +
            '  <img src="' + escapeHtml(line.product.image) + '" alt="' + escapeHtml(line.product.name) + '">' +
            "  <div>" +
            '    <div style="display:flex;justify-content:space-between;gap:0.5rem;">' +
            "      <strong>" + escapeHtml(line.product.name) + " (" + line.ml + "ml)</strong>" +
            "      <strong>" + Catalog.formatCurrency(line.lineTotal) + "</strong>" +
            "    </div>" +
            '    <div style="font-size:0.78rem;color:var(--color-text-muted);margin-bottom:0.45rem;">' + escapeHtml(line.product.brand) + " • " + Catalog.formatCurrency(line.unitPrice) + "</div>" +
            '    <div style="display:flex;justify-content:space-between;align-items:center;">' +
            '      <div class="quantity-control">' +
            '        <button type="button" class="qty-btn" data-cart-step="-1" data-pid="' + escapeHtml(line.product.id) + '" data-ml="' + line.ml + '" aria-label="Decrease quantity">−</button>' +
            '        <span class="qty-val">' + line.quantity + "</span>" +
            '        <button type="button" class="qty-btn" data-cart-step="1" data-pid="' + escapeHtml(line.product.id) + '" data-ml="' + line.ml + '" aria-label="Increase quantity">+</button>' +
            "      </div>" +
            '      <button type="button" class="btn-secondary btn-sm" data-cart-remove="' + escapeHtml(line.product.id) + '" data-ml="' + line.ml + '">Remove</button>' +
            "    </div>" +
            "  </div>" +
            "</div>"
          );
        })
        .join("");

    footer.innerHTML =
      '<form id="promo-form" style="display:flex;gap:0.45rem;margin-bottom:0.4rem;" novalidate>' +
      '  <label class="sr-only" for="promo-input">Promo code</label>' +
      '  <input id="promo-input" class="form-control" type="text" placeholder="Promo (OMNI10, FIRST15, NICHE20)" value="' + escapeHtml(Cart.getSavedPromo()) + '">' +
      '  <button type="submit" class="btn-secondary btn-sm">Apply</button>' +
      "</form>" +
      '<div id="promo-feedback" class="field-error" style="margin-bottom:0.6rem;"></div>' +
      '<div class="summary-line" style="border-color:var(--color-border-light);"><span>Subtotal (' + summary.totalBottles + " items)</span><span>" + Catalog.formatCurrency(summary.subtotal) + "</span></div>" +
      '<div class="summary-line" style="border-color:var(--color-border-light);"><span>' + escapeHtml(summary.discountReason) + "</span><span>-" + Catalog.formatCurrency(summary.discountAmount) + "</span></div>" +
      '<div class="summary-line" style="border-color:var(--color-border-light);"><span>Courier Delivery</span><span>' + (summary.shipping === 0 ? "FREE" : Catalog.formatCurrency(summary.shipping)) + "</span></div>" +
      '<div class="summary-line" style="border-color:var(--color-border-light);"><span>Estimated Tax (5%)</span><span>' + Catalog.formatCurrency(summary.estimatedTax) + "</span></div>" +
      '<div class="summary-line summary-line--total" style="color:var(--color-text-main);"><span>Total</span><span>' + Catalog.formatCurrency(summary.grandTotal) + "</span></div>" +
      '<div style="display:flex;gap:0.5rem;margin-top:0.85rem;">' +
      '  <a href="cart.html" class="btn-primary btn-sm" style="flex:1;">Proceed to Bag</a>' +
      '  <button type="button" class="btn-secondary btn-sm" id="clear-cart-btn">Clear</button>' +
      "</div>";

    const promoForm = qs("#promo-form", footer);
    if (promoForm) {
      promoForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const inp = qs("#promo-input", footer);
        const fb = qs("#promo-feedback", footer);
        const check = Cart.validatePromoCode(inp.value, summary.subtotal);
        if (!check.ok) {
          fb.textContent = check.error;
          return;
        }
        Cart.savePromo(check.rule.code);
        renderCartDrawer();
        showToast("Promo code " + check.rule.code + " applied.");
      });
    }

    const clearBtn = qs("#clear-cart-btn", footer);
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        Cart.clearCart();
        updateHeaderBadges(false);
        renderCartDrawer();
        showToast("Shopping bag cleared.");
      });
    }
  }

  function renderWishlistDrawer() {
    const body = qs("#wishlist-drawer-body");
    if (!body) return;
    const ids = Memory.getWishlist();
    if (ids.length === 0) {
      body.innerHTML =
        '<div style="text-align:center;padding:2.5rem 1rem;">' +
        '  <h3 style="font-family:var(--font-serif);margin-bottom:0.5rem;">Wishlist is Empty</h3>' +
        '  <p style="font-size:0.86rem;color:var(--color-text-muted);">Tap the heart icon on any fragrance across Women, Men, or Unisex pages to save it here.</p>' +
        "</div>";
      return;
    }

    body.innerHTML = ids
      .map(function (id) {
        const p = Catalog.getProductById(id);
        if (!p) return "";
        return (
          '<div class="cart-item">' +
          '  <img src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.name) + '">' +
          "  <div>" +
          "    <strong>" + escapeHtml(p.name) + "</strong>" +
          '    <div style="font-size:0.78rem;color:var(--color-text-muted);margin-bottom:0.45rem;">' + escapeHtml(p.brand) + " • " + Catalog.formatCurrency(Catalog.getPriceForSize(p, 50)) + " (50ml)</div>" +
          '    <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">' +
          (p.stock > 0
            ? '<button type="button" class="btn-primary btn-sm" data-quick-add="' + escapeHtml(p.id) + '">Move to Bag</button>'
            : '<span style="font-size:0.78rem;color:var(--color-danger);font-weight:600;">Out of Stock</span>') +
          '      <button type="button" class="btn-secondary btn-sm" data-toggle-wish="' + escapeHtml(p.id) + '">Remove</button>' +
          "    </div>" +
          "  </div>" +
          "</div>"
        );
      })
      .join("");
  }

  /* ---------------- Global Event Delegation ---------------- */
  function bindGlobalEvents() {
    document.addEventListener("click", function (event) {
      const sizeBtn = event.target.closest("[data-size-card]");
      if (sizeBtn) {
        const pid = sizeBtn.getAttribute("data-size-card");
        state.selectedSizes[pid] = Number(sizeBtn.getAttribute("data-ml"));
        renderCatalog();
        return;
      }

      const addBagBtn = event.target.closest("[data-add-bag]");
      if (addBagBtn) {
        const pid = addBagBtn.getAttribute("data-add-bag");
        const ml = state.selectedSizes[pid] || 50;
        const res = Cart.addItem(pid, ml, 1);
        if (res.ok) {
          updateHeaderBadges(true);
          renderCartDrawer();
          showToast("Added " + res.product.name + " (" + ml + "ml) to your bag.");
        } else {
          showToast(res.error, true);
        }
        return;
      }

      const quickAddBtn = event.target.closest("[data-quick-add]");
      if (quickAddBtn) {
        const pid = quickAddBtn.getAttribute("data-quick-add");
        const res = Cart.addItem(pid, 50, 1);
        if (res.ok) {
          updateHeaderBadges(true);
          renderCartDrawer();
          showToast("Added " + res.product.name + " (50ml) to your bag.");
        } else {
          showToast(res.error, true);
        }
        return;
      }

      const restockBtn = event.target.closest("[data-restock-alert]");
      if (restockBtn) {
        const pid = restockBtn.getAttribute("data-restock-alert");
        const cb = qs('input[data-scent-id="' + pid + '"]');
        if (cb) cb.checked = true;
        const sec = qs("#sample-form-section");
        if (sec) sec.scrollIntoView({ behavior: "smooth" });
        showToast("Selected for Discovery Sample Trio & restock notification.");
        return;
      }

      const wishBtn = event.target.closest("[data-toggle-wish]");
      if (wishBtn) {
        const pid = wishBtn.getAttribute("data-toggle-wish");
        const res = Memory.toggleWishlist(pid);
        updateHeaderBadges(false);
        renderCatalog();
        renderWishlistDrawer();
        const prod = Catalog.getProductById(pid);
        showToast((res.added ? "Saved " : "Removed ") + (prod ? prod.name : "scent") + (res.added ? " to wishlist." : " from wishlist."));
        return;
      }

      const compareBtn = event.target.closest("[data-toggle-compare]");
      if (compareBtn) {
        const res = Memory.toggleCompare(compareBtn.getAttribute("data-toggle-compare"));
        if (!res.ok) {
          showToast(res.error, true);
          return;
        }
        renderCatalog();
        renderCompareDock();
        return;
      }

      const remCompareBtn = event.target.closest("[data-remove-compare]");
      if (remCompareBtn) {
        Memory.toggleCompare(remCompareBtn.getAttribute("data-remove-compare"));
        renderCatalog();
        renderCompareDock();
        return;
      }

      const qvBtn = event.target.closest("[data-open-qv]");
      if (qvBtn && !event.target.closest("[data-toggle-wish]")) {
        openQuickView(qvBtn.getAttribute("data-open-qv"));
        return;
      }

      const chipBtn = event.target.closest("[data-clear-chip]");
      if (chipBtn) {
        const key = chipBtn.getAttribute("data-clear-chip");
        if (key === "search") { state.search = ""; if (qs("#catalogSearch")) qs("#catalogSearch").value = ""; }
        else if (key === "family") {
          state.family = "All";
          qsa("#scent-chips .scent-chip").forEach(function (el) {
            el.classList.toggle("active", el.getAttribute("data-family") === "All");
          });
        } else if (key === "concentration") { state.concentration = "All"; if (qs("#filter-concentration")) qs("#filter-concentration").value = "All"; }
        else if (key === "mood") { state.mood = "All"; renderMoodStrip(); }
        else if (key === "price") { state.maxPrice = 50000; if (qs("#filter-price")) qs("#filter-price").value = "50000"; if (qs("#filter-price-readout")) qs("#filter-price-readout").textContent = "Up to Rs. 50,000"; }
        else if (key === "stock") { state.inStockOnly = false; if (qs("#filter-stock")) qs("#filter-stock").checked = false; }
        else if (key === "wishlist") { state.wishlistOnly = false; if (qs("#filter-wishlist")) qs("#filter-wishlist").checked = false; }
        renderCatalog();
        return;
      }

      const stepBtn = event.target.closest("[data-cart-step]");
      if (stepBtn) {
        const pid = stepBtn.getAttribute("data-pid");
        const ml = Number(stepBtn.getAttribute("data-ml"));
        const delta = Number(stepBtn.getAttribute("data-cart-step"));
        const line = Cart.getCart().find(function (l) { return l.productId === pid && Number(l.ml) === ml; });
        if (!line) return;
        const nextQty = line.quantity + delta;
        if (nextQty <= 0) Cart.removeItem(pid, ml);
        else {
          const res = Cart.updateQuantity(pid, ml, nextQty);
          if (!res.ok) showToast(res.error, true);
        }
        updateHeaderBadges(false);
        renderCartDrawer();
        return;
      }

      const remCartBtn = event.target.closest("[data-cart-remove]");
      if (remCartBtn) {
        Cart.removeItem(remCartBtn.getAttribute("data-cart-remove"), Number(remCartBtn.getAttribute("data-ml")));
        updateHeaderBadges(false);
        renderCartDrawer();
        return;
      }

      const delSampleBtn = event.target.closest("[data-del-sample]");
      if (delSampleBtn) {
        Memory.deleteSampleRequest(delSampleBtn.getAttribute("data-del-sample"));
        renderSavedSampleRequests();
        showToast("Sample request removed.");
      }
    });

    const cartDrawer = qs("#cart-drawer");
    const wishDrawer = qs("#wishlist-drawer");
    const productModal = qs("#productModal");
    const compareModal = qs("#compareModal");

    if (qs("#cartBtn")) {
      qs("#cartBtn").addEventListener("click", function (event) {
        event.preventDefault();
        lastFocusedElement = document.activeElement;
        renderCartDrawer();
        cartDrawer.hidden = false;
        const cb = qs("[data-close-drawer='cart-drawer']", cartDrawer);
        if (cb) cb.focus();
      });
    }

    if (qs("#wishlistBtn")) {
      qs("#wishlistBtn").addEventListener("click", function () {
        lastFocusedElement = document.activeElement;
        renderWishlistDrawer();
        wishDrawer.hidden = false;
        const cb = qs("[data-close-drawer='wishlist-drawer']", wishDrawer);
        if (cb) cb.focus();
      });
    }

    if (qs("#toastViewBagLink")) {
      qs("#toastViewBagLink").addEventListener("click", function (event) {
        event.preventDefault();
        lastFocusedElement = document.activeElement;
        renderCartDrawer();
        cartDrawer.hidden = false;
      });
    }

    if (qs("#open-compare-btn")) qs("#open-compare-btn").addEventListener("click", openCompareModal);
    if (qs("#clear-compare-btn")) {
      qs("#clear-compare-btn").addEventListener("click", function () {
        Memory.clearCompare();
        renderCatalog();
        renderCompareDock();
      });
    }

    if (qs("#btnEmptyReset")) qs("#btnEmptyReset").addEventListener("click", resetAllFilters);

    qsa("[data-close-drawer]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const el = qs("#" + btn.getAttribute("data-close-drawer"));
        if (el) el.hidden = true;
        if (lastFocusedElement) lastFocusedElement.focus();
        lastFocusedElement = null;
      });
    });

    [cartDrawer, wishDrawer].forEach(function (drawer) {
      if (!drawer) return;
      drawer.addEventListener("click", function (event) {
        if (event.target === drawer) {
          drawer.hidden = true;
          if (lastFocusedElement) lastFocusedElement.focus();
          lastFocusedElement = null;
        }
      });
    });

    if (qs("#modalCloseBtn")) qs("#modalCloseBtn").addEventListener("click", closeQuickView);
    if (qs("#modalBackdrop")) qs("#modalBackdrop").addEventListener("click", closeQuickView);

    function closeCompare() {
      if (!compareModal) return;
      compareModal.classList.remove("active");
      compareModal.setAttribute("aria-hidden", "true");
      if (lastFocusedElement) lastFocusedElement.focus();
      lastFocusedElement = null;
    }
    if (qs("#compareCloseBtn")) qs("#compareCloseBtn").addEventListener("click", closeCompare);
    if (qs("#compareBackdrop")) qs("#compareBackdrop").addEventListener("click", closeCompare);

    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      if (productModal && productModal.classList.contains("active")) closeQuickView();
      else if (compareModal && compareModal.classList.contains("active")) closeCompare();
      else if (cartDrawer && !cartDrawer.hidden) { cartDrawer.hidden = true; if (lastFocusedElement) lastFocusedElement.focus(); }
      else if (wishDrawer && !wishDrawer.hidden) { wishDrawer.hidden = true; if (lastFocusedElement) lastFocusedElement.focus(); }
      else if (qs("#searchModal") && qs("#searchModal").classList.contains("active")) {
        qs("#searchModal").classList.remove("active");
        qs("#searchModal").setAttribute("aria-hidden", "true");
      }
    });
  }

  function init() {
    initHeader();
    renderHero();
    renderMoodStrip();
    renderSignatureModule();
    initFilters();
    renderCatalog();
    initCalculator();
    initSampleForm();
    renderRecentSection();
    renderFaqAccordion();
    renderCompareDock();
    renderCartDrawer();
    renderWishlistDrawer();
    updateHeaderBadges(false);
    initNewsletter();
    initSearchModal();
    bindGlobalEvents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
/*
 * ==========================================================================
 * OMNISCENT - LUXURY PERFUME WEBSITE
 * Script: js/script.js
 * Language: JavaScript (ECMAScript 6+)
 * Description: Client-side interactive logic for Omniscent Luxury Fragrance Website.
 *              Includes:
 *              1. Sticky header scroll behavior
 *              2. Persistent cart counter & luxury toast notification system
 *              3. Hero 4-slide carousel with synchronized text and imagery
 *              4. Full-screen search modal with trending scent tags
 *              5. Newsletter email validation with interactive feedback
 *              6. Mobile navigation drawer toggle
 *              7. Shop All interactive catalog (category tabs, scent family filter,
 *                 live search, multi-criteria sorting, URL param routing)
 *              8. Luxury product Quick-View modal with olfactory notes pyramid,
 *                 dynamic bottle size selection (50ml / 100ml), quantity counter,
 *                 and direct bag addition.
 * ==========================================================================
 */

// Execute logic when the DOM is fully loaded and parsed
document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    /* ==========================================================================
       HELPER: ASSET PATH RESOLUTION
       Detects if current page is in root or in a subdirectory (e.g. Pages/)
       ========================================================================== */
    const isSubdirectory = window.location.pathname.includes('/Pages/') || 
                           window.location.pathname.includes('\\Pages\\') || 
                           Boolean(document.querySelector('link[href^="../"]'));

    const getImgPrefix = () => isSubdirectory ? '../images/' : 'images/';
    const getPagePrefix = () => isSubdirectory ? '' : '';


    /* ==========================================================================
       MODULE 1: HEADER SCROLL BEHAVIOR
       Adds backdrop blur and background styling when user scrolls down.
       ========================================================================== */
    const siteHeader = document.querySelector('.site-header');

    const handleHeaderScroll = () => {
        if (!siteHeader) return;
        if (window.scrollY > 40) {
            siteHeader.classList.add('scrolled');
        } else {
            siteHeader.classList.remove('scrolled');
        }
    };

    window.addEventListener('scroll', handleHeaderScroll, { passive: true });
    handleHeaderScroll(); // Run immediately on load


    /* ==========================================================================
       MODULE 2: SHOPPING CART & NOTIFICATION SYSTEM
       Unified single source of truth: localStorage['omniscent_cart_items']
       Handles adding items, persisting items in localStorage, synchronizing the
       cart badge count directly from stored items, and displaying toast feedback.
       ========================================================================== */
    const STORAGE_KEY_ITEMS = 'omniscent_cart_items';
    const STORAGE_KEY_COUNT = 'omniscent_cart_count';

    /**
     * Safely load cart items array from localStorage
     * @returns {Array} Array of cart item objects
     */
    const getStoredCartItems = () => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY_ITEMS);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    };

    /**
     * Calculate total badge count directly from stored items
     * @param {Array} items
     * @returns {number} Total quantity
     */
    const computeCartTotalQty = (items) => {
        if (!Array.isArray(items)) return 0;
        return items.reduce((sum, item) => sum + (parseInt(item.qty, 10) || 0), 0);
    };
       Handles adding items, persisting bag & count in localStorage, animating
       cart badge, and displaying luxury toast notification.
       ========================================================================== */
    const CART_ITEMS_KEY = 'omniscent_cart_items';
    const CART_COUNT_KEY = 'omniscent_cart_count';

    const readCartItems = () => {
        try {
            const raw = localStorage.getItem(CART_ITEMS_KEY);
            if (raw === null) return null;
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return null;
        }
    };

    const writeCartItems = (items) => {
        const totalCount = items.reduce((sum, item) => sum + (parseInt(item.qty, 10) || 0), 0);
        cartItemCount = totalCount;
        try {
            localStorage.setItem(CART_ITEMS_KEY, JSON.stringify(items));
            localStorage.setItem(CART_COUNT_KEY, String(totalCount));
        } catch (e) {}

        if (cartCountElement) {
            cartCountElement.textContent = totalCount;
        }
        return totalCount;
    };

    let cartItemCount = 0;
    const storedItems = readCartItems();
    if (storedItems !== null) {
        cartItemCount = storedItems.reduce((sum, item) => sum + (parseInt(item.qty, 10) || 0), 0);
    } else {
        try {
            const savedCount = localStorage.getItem(CART_COUNT_KEY);
            if (savedCount !== null) {
                cartItemCount = parseInt(savedCount, 10) || 0;
            }
        } catch (e) {
            cartItemCount = 0;
        }
    }

    const cartCountElement = document.getElementById('cartCount');

    /**
     * Synchronize header cart badge with stored items
     * @param {boolean} animate Whether to trigger bounce animation
     * @returns {number} Synchronized count
     */
    const syncCartBadge = (animate = false) => {
        const items = getStoredCartItems();
        const totalQty = computeCartTotalQty(items);

        try {
            localStorage.setItem(STORAGE_KEY_COUNT, String(totalQty));
        } catch (e) {}

        if (cartCountElement) {
            cartCountElement.textContent = totalQty;
            if (animate) {
                cartCountElement.classList.remove('bounce');
                void cartCountElement.offsetWidth; // Reflow for animation restart
                cartCountElement.classList.add('bounce');
            }
        }
        return totalQty;
    };

    // Initialize badge immediately from stored items (single source of truth)
    syncCartBadge(false);

    const cartToast = document.getElementById('cartToast');
    const toastProductName = document.getElementById('toastProductName');
    let toastTimeout = null;

    /**
     * Show elegant toast notification when an item is added to cart
     * @param {string} productName 
     */
    const showCartToast = (productName) => {
        if (!cartToast) return;

        if (toastProductName) {
            toastProductName.textContent = productName;
        }

        cartToast.classList.add('active');

        if (toastTimeout) {
            clearTimeout(toastTimeout);
        }

        toastTimeout = setTimeout(() => {
            cartToast.classList.remove('active');
        }, 3600);
    };

    /**
     * Add or merge an item into omniscent_cart_items in localStorage
     * and update header badge in real time.
     * @param {{ productId: number|string, name: string, brand: string, img: string, size: string, price: number, qty: number }} itemData
     */
    const addProductToCartStorage = (itemData) => {
        const items = getStoredCartItems();
        const productId = itemData.productId || 1;
        const size = itemData.size || '50ml';
        const cartId = `${productId}-${size}`;
        const qtyToAdd = parseInt(itemData.qty, 10) || 1;

        const existing = items.find(i => i.cartId === cartId);
        if (existing) {
            existing.qty = Math.min((parseInt(existing.qty, 10) || 0) + qtyToAdd, 10);
        } else {
            items.push({
                cartId: cartId,
                productId: productId,
                name: itemData.name || 'Perfume',
                brand: itemData.brand || 'OMNISCENT',
                img: itemData.img || 'product-signature-rose.png',
                size: size,
                price: Math.round(Number(itemData.price) || 4500),
                qty: Math.min(qtyToAdd, 10)
            });
        }

        try {
            localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(items));
            localStorage.setItem(CART_COUNT_KEY, cartItemCount);
        } catch (e) {}

        // Update badge with bounce animation
        syncCartBadge(true);

        // If cart.js is active on this page, notify it to re-render
        if (typeof window.omniscentOnCartUpdated === 'function') {
            window.omniscentOnCartUpdated();
        }
    };

    // Expose globally so other pages/scripts can safely invoke it
    window.omniscentAddToCart = addProductToCartStorage;
    window.omniscentSyncBadge = syncCartBadge;
    /**
     * Add or merge a product item into persistent cart storage
     * @param {Object} item
     */
    const addProductToBag = (item) => {
        const current = readCartItems() || [];
        const existingIndex = current.findIndex(
            entry => entry.name === item.name && entry.size === item.size
        );

        if (existingIndex >= 0) {
            current[existingIndex].qty = Math.min(20, (current[existingIndex].qty || 1) + (item.qty || 1));
        } else {
            current.push({
                id: item.id || Date.now(),
                name: item.name || 'Omniscent Fragrance',
                brand: item.brand || 'Omniscent',
                size: item.size || '50ml',
                price: Number(item.price) || 24999,
                img: item.img || 'product-signature-rose.png',
                qty: item.qty || 1
            });
        }

        writeCartItems(current);
        if (cartCountElement) {
            cartCountElement.classList.remove('bounce');
            void cartCountElement.offsetWidth;
            cartCountElement.classList.add('bounce');
        }
    };

    /**
     * Add or merge a product item into persistent cart storage
     * @param {Object} item
     */
    const addProductToBag = (item) => {
        const current = readCartItems() || [];
        const existingIndex = current.findIndex(
            entry => entry.name === item.name && entry.size === item.size
        );

        if (existingIndex >= 0) {
            current[existingIndex].qty = Math.min(20, (current[existingIndex].qty || 1) + (item.qty || 1));
        } else {
            current.push({
                id: item.id || Date.now(),
                name: item.name || 'Omniscent Fragrance',
                brand: item.brand || 'Omniscent',
                size: item.size || '50ml',
                price: Number(item.price) || 24999,
                img: item.img || 'product-signature-rose.png',
                qty: item.qty || 1
            });
        }

        writeCartItems(current);
        if (cartCountElement) {
            cartCountElement.classList.remove('bounce');
            void cartCountElement.offsetWidth;
            cartCountElement.classList.add('bounce');
        }
    };

    const parseNumericPrice = (priceText) => {
        const digits = String(priceText || '').replace(/[^0-9]/g, '');
        return parseInt(digits, 10) || 24999;
    };

    const extractImageFilename = (imgElement) => {
        const src = imgElement ? (imgElement.getAttribute('src') || '') : '';
        const parts = src.split('/');
        return parts[parts.length - 1] || 'product-signature-rose.png';
    };

    // Attach event listeners to all Add-to-Cart buttons in grids
    const bindAddToCartButtons = () => {
        const addToCartButtons = document.querySelectorAll('.btn-add-cart');
        addToCartButtons.forEach(button => {
            // Remove previous listener to avoid double attachment
            button.onclick = (event) => {
                event.preventDefault();
                event.stopPropagation();
                const productCard = button.closest('.product-card');
                const productName = productCard ? (productCard.querySelector('.product-name')?.textContent?.trim() || 'Perfume') : 'Perfume';

                // Extract product ID
                const rawId = productCard?.getAttribute('data-id') || productCard?.getAttribute('data-product-id');
                const dataId = rawId ? parseInt(rawId, 10) : 1;

                // Extract price
                let dataPrice = 0;
                if (productCard?.hasAttribute('data-price')) {
                    dataPrice = parseFloat(productCard.getAttribute('data-price')) || 0;
                }
                if (!dataPrice && productCard) {
                    const priceEl = productCard.querySelector('.product-price');
                    if (priceEl) {
                        const cleanPrice = priceEl.textContent.replace(/[^0-9.]/g, '');
                        dataPrice = parseFloat(cleanPrice) || 0;
                    }
                }
                if (!dataPrice) dataPrice = 4500;

                // Extract image file
                const imgEl = productCard?.querySelector('img');
                const imgSrc = imgEl ? (imgEl.getAttribute('src') || imgEl.src) : '';
                const imgFile = imgSrc.split('/').pop().split('\\').pop() || 'product-signature-rose.png';

                // Extract brand
                const dataBrand = productCard?.querySelector('.product-brand')?.textContent?.trim() || 'OMNISCENT';
                const productBrand = productCard ? (productCard.querySelector('.product-brand')?.textContent?.trim() || 'Omniscent') : 'Omniscent';
                const priceAttr = productCard ? productCard.getAttribute('data-price') : null;
                const priceVal = priceAttr ? parseInt(priceAttr, 10) : parseNumericPrice(productCard?.querySelector('.product-price')?.textContent);
                const imgName = extractImageFilename(productCard?.querySelector('.product-img'));

                // Visual feedback on button
                const originalHTML = button.innerHTML;
                button.innerHTML = `
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px;">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                `;
                button.style.backgroundColor = 'var(--color-accent-rose)';
                button.style.color = '#FFFFFF';

                setTimeout(() => {
                    button.innerHTML = originalHTML;
                    button.style.backgroundColor = '';
                    button.style.color = '';
                }, 1200);

                // Save complete product details directly into omniscent_cart_items and sync badge
                addProductToCartStorage({
                    productId: dataId,
                    name:      productName,
                    brand:     dataBrand,
                    img:       imgFile,
                    size:      '50ml',
                    price:     dataPrice,
                    qty:       1
                });

                addProductToBag({
                    id: productCard?.getAttribute('data-id') || productCard?.getAttribute('data-product-id'),
                    name: productName,
                    brand: productBrand,
                    size: '50ml',
                    price: priceVal,
                    img: imgName,
                    qty: 1
                });
                showCartToast(productName);
            };
        });
    };

    bindAddToCartButtons();


    /* ==========================================================================
       MODULE 3: HERO CAROUSEL CONTROLS (HOMEPAGE)
       Handles slides 01 / 03, updating slides, text content, and hero visual image.
       ========================================================================== */
    const heroSlidesData = [
        {
            tagline: "MORE THAN A FRAGRANCE",
            title: `A Signature<br>of <span class="accent-italic">You</span>`,
            description: "Discover luxury perfumes crafted to leave a lasting impression.",
            image: "carosal-1.jpeg",
            alt: "Omniscent Signature Rose Perfume on Pedestal with Cherry Blossoms"
        },
        {
            tagline: "TIMELESS ELEGANCE",
            title: `The Art<br>of <span class="accent-italic">Essence</span>`,
            description: "Immerse yourself in rare botanicals and masterfully blended notes.",
            image: "carosal-2.jpeg",
            alt: "Omniscent Midnight Sapphire Perfume Bottle in Luxury Archway"
        },
        {
            tagline: "EXCLUSIVE RELEASE",
            title: `Symphony<br>of <span class="accent-italic">Scent</span>`,
            description: "Bold, seductive fragrances formulated for unforgettable moments.",
            image: "carosal-3.jpeg",
            alt: "Omniscent Golden Amber Perfume with Warm Radiance"
        }
    ];

    let currentSlideIndex = 0;
    const currentSlideElement = document.getElementById('currentSlide');
    const totalSlidesElement = document.querySelector('.total-slides');
    const heroTaglineElement = document.getElementById('heroTaglineText');
    const heroTitleElement = document.getElementById('heroTitle');
    const heroDescElement = document.getElementById('heroDescription');
    const heroImgElement = document.querySelector('.hero-img');
    const prevSlideBtn = document.getElementById('prevSlide');
    const nextSlideBtn = document.getElementById('nextSlide');

    if (totalSlidesElement) {
        totalSlidesElement.textContent = String(heroSlidesData.length).padStart(2, '0');
    }

    const renderSlide = (index) => {
        const slide = heroSlidesData[index];
        if (!slide) return;

        if (currentSlideElement) {
            currentSlideElement.textContent = String(index + 1).padStart(2, '0');
        }

        const elementsToFade = [heroTaglineElement, heroTitleElement, heroDescElement].filter(Boolean);
        elementsToFade.forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(6px)';
            el.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
        });

        if (heroImgElement) {
            heroImgElement.classList.add('fade-out');
        }

        setTimeout(() => {
            if (heroTaglineElement) heroTaglineElement.textContent = slide.tagline;
            if (heroTitleElement) heroTitleElement.innerHTML = slide.title;
            if (heroDescElement) heroDescElement.textContent = slide.description;

            elementsToFade.forEach(el => {
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            });

            if (heroImgElement) {
                const targetSrc = getImgPrefix() + slide.image;
                heroImgElement.src = targetSrc;
                heroImgElement.alt = slide.alt;
                
                heroImgElement.onload = () => {
                    heroImgElement.classList.remove('fade-out');
                };
                setTimeout(() => {
                    heroImgElement.classList.remove('fade-out');
                }, 120);
            }
        }, 220);
    };

    if (prevSlideBtn) {
        prevSlideBtn.addEventListener('click', () => {
            currentSlideIndex = (currentSlideIndex - 1 + heroSlidesData.length) % heroSlidesData.length;
            renderSlide(currentSlideIndex);
        });
    }

    if (nextSlideBtn) {
        nextSlideBtn.addEventListener('click', () => {
            currentSlideIndex = (currentSlideIndex + 1) % heroSlidesData.length;
            renderSlide(currentSlideIndex);
        });
    }


    /* ==========================================================================
       MODULE 4: LUXURY SEARCH MODAL OVERLAY
       Handles search overlay open/close, focus, and quick-tag filtering.
       ========================================================================== */
    const searchBtn = document.getElementById('searchBtn');
    const searchModal = document.getElementById('searchModal');
    const searchBackdrop = document.getElementById('searchBackdrop');
    const searchCloseBtn = document.getElementById('searchCloseBtn');
    const searchField = document.getElementById('searchField');
    const quickTags = document.querySelectorAll('.quick-tag');

    const openSearchModal = () => {
        if (!searchModal) return;
        searchModal.classList.add('active');
        searchModal.setAttribute('aria-hidden', 'false');
        setTimeout(() => {
            if (searchField) searchField.focus();
        }, 100);
    };

    const closeSearchModal = () => {
        if (!searchModal) return;
        searchModal.classList.remove('active');
        searchModal.setAttribute('aria-hidden', 'true');
    };

    if (searchBtn) searchBtn.addEventListener('click', openSearchModal);
    if (searchCloseBtn) searchCloseBtn.addEventListener('click', closeSearchModal);
    if (searchBackdrop) searchBackdrop.addEventListener('click', closeSearchModal);

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && searchModal && searchModal.classList.contains('active')) {
            closeSearchModal();
        }
    });

    // Quick tag clicks in search overlay
    quickTags.forEach(tag => {
        tag.addEventListener('click', () => {
            const query = tag.getAttribute('data-query');
            if (!query) return;

            const catalogSearch = document.getElementById('catalogSearch');
            if (catalogSearch) {
                // If on shop page, execute in-catalog filter immediately
                closeSearchModal();
                catalogSearch.value = query;
                catalogSearch.dispatchEvent(new Event('input', { bubbles: true }));
                const catalogSec = document.getElementById('catalog');
                if (catalogSec) {
                    catalogSec.scrollIntoView({ behavior: 'smooth' });
                }
            } else {
                // If on homepage, redirect to shop page with search query
                const targetUrl = isSubdirectory ? `02.  shop.html?search=${encodeURIComponent(query)}` : `shop.html?search=${encodeURIComponent(query)}`;
                window.location.href = targetUrl;
            }
        });
    });

    if (searchField) {
        searchField.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const query = searchField.value.trim();
                if (!query) return;

                const catalogSearch = document.getElementById('catalogSearch');
                if (catalogSearch) {
                    closeSearchModal();
                    catalogSearch.value = query;
                    catalogSearch.dispatchEvent(new Event('input', { bubbles: true }));
                    const catalogSec = document.getElementById('catalog');
                    if (catalogSec) {
                        catalogSec.scrollIntoView({ behavior: 'smooth' });
                    }
                } else {
                    const targetUrl = isSubdirectory ? `02.  shop.html?search=${encodeURIComponent(query)}` : `shop.html?search=${encodeURIComponent(query)}`;
                    window.location.href = targetUrl;
                }
            }
        });
    }


    /* ==========================================================================
       MODULE 5: NEWSLETTER FORM VALIDATION
       Validates email input and presents confirmation state.
       ========================================================================== */
    const newsletterForm = document.getElementById('newsletterForm');
    const newsletterInput = document.getElementById('newsletterEmail');
    const newsletterFeedback = document.getElementById('newsletterFeedback');

    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = newsletterInput ? newsletterInput.value.trim() : '';
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!email || !emailRegex.test(email)) {
                if (newsletterFeedback) {
                    newsletterFeedback.textContent = 'Please enter a valid email address.';
                    newsletterFeedback.style.color = '#F28B82';
                    newsletterFeedback.style.display = 'block';
                }
                if (newsletterInput) newsletterInput.focus();
                return;
            }

            if (newsletterFeedback) {
                newsletterFeedback.textContent = '✓ Thank you for subscribing! Check your inbox for exclusive offers.';
                newsletterFeedback.style.color = '#81C995';
                newsletterFeedback.style.display = 'block';
            }

            if (newsletterInput) {
                newsletterInput.value = '';
                newsletterInput.placeholder = 'Subscribed successfully!';
            }

            setTimeout(() => {
                if (newsletterFeedback) newsletterFeedback.style.display = 'none';
                if (newsletterInput) newsletterInput.placeholder = 'Enter your email address';
            }, 5000);
        });
    }


    /* ==========================================================================
       MODULE 6: MOBILE MENU DRAWER (RESPONSIVE)
       Toggles mobile navigation view on small viewports.
       ========================================================================== */
    const navToggle = document.getElementById('navToggle');
    const mobileDrawer = document.getElementById('mobileNav') || document.getElementById('mobileDrawer');

    if (navToggle && mobileDrawer) {
        navToggle.addEventListener('click', () => {
            const isOpen = mobileDrawer.classList.contains('open');
            navToggle.setAttribute('aria-expanded', !isOpen);
            mobileDrawer.classList.toggle('open');
        });

        mobileDrawer.querySelectorAll('.mobile-nav-link').forEach(link => {
            link.addEventListener('click', () => {
                mobileDrawer.classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }


    /* ==========================================================================
       MODULE 7: SHOP ALL CATALOG ENGINE (CATEGORY, FILTERING, SEARCH & SORTING)
       Interactive engine powering shop.html and 02.  shop.html.
       Displays all luxury fragrances with category tabs (Men/Women/Unisex),
       scent note filtering, live search, and multi-criteria sorting.
       ========================================================================== */
    const shopGrid = document.getElementById('shopProductsGrid');

    if (shopGrid) {
        const productCards = Array.from(shopGrid.querySelectorAll('.product-card'));
        const categoryTabs = document.querySelectorAll('.cat-tab');
        const scentChips = document.querySelectorAll('.scent-chip');
        const catalogSearchInput = document.getElementById('catalogSearch');
        const clearSearchBtn = document.getElementById('clearSearch');
        const catalogSortSelect = document.getElementById('catalogSort');
        const countDisplay = document.getElementById('catalogCountDisplay');
        const resetFiltersBtn = document.getElementById('btnResetFilters');
        const emptyState = document.getElementById('catalogEmptyState');
        const emptyResetBtn = document.getElementById('btnEmptyReset');

        // Current filter states
        let selectedCategory = 'all';
        let selectedFamily = 'all';
        let searchQuery = '';
        let sortMode = 'featured';

        const syncActiveCategoryUI = () => {
            categoryTabs.forEach(tab => {
                const tabCat = (tab.getAttribute('data-category') || 'all').toLowerCase();
                tab.classList.toggle('active', tabCat === selectedCategory);
            });

            // Highlight matching header/footer/mobile category links
            document.querySelectorAll('.nav-link, .footer-link, .mobile-nav-link').forEach(link => {
                const href = (link.getAttribute('href') || '').toLowerCase();
                if (href.includes('category=')) {
                    const match = href.match(/category=([a-z]+)/);
                    const linkCat = match ? match[1] : '';
                    link.classList.toggle('active', linkCat === selectedCategory);
                } else if (href.endsWith('shop.html') || href.endsWith('02.  shop.html')) {
                    if (link.classList.contains('nav-pill') || link.classList.contains('footer-link') || link.classList.contains('mobile-nav-link')) {
                        link.classList.toggle('active', selectedCategory === 'all');
                    }
                }
            });
        };

        /**
         * Core catalog filtering & sorting evaluator
         */
        const updateCatalog = () => {
            let visibleCount = 0;

            productCards.forEach(card => {
                const cardCategory = (card.getAttribute('data-category') || '').toLowerCase();
                const cardFamily = (card.getAttribute('data-family') || '').toLowerCase();
                const cardName = (card.getAttribute('data-name') || '').toLowerCase();
                const cardBrand = (card.querySelector('.product-brand')?.textContent || '').toLowerCase();
                const cardNotes = (card.querySelector('.product-notes')?.textContent || '').toLowerCase();

                // 1. Category filter (All, Men, Women, Unisex)
                // 1. Gender/Category filter (Men, Women, Unisex)
                const matchesCategory = (selectedCategory === 'all') || (cardCategory === selectedCategory);

                // 2. Scent Family filter (Floral, Woody, Amber, Fresh, Gourmand)
                const matchesFamily = (selectedFamily === 'all') || (cardFamily === selectedFamily);

                // 3. Search query filter
                const matchesSearch = !searchQuery || 
                    cardName.includes(searchQuery) || 
                    cardBrand.includes(searchQuery) || 
                    cardNotes.includes(searchQuery) ||
                    cardCategory.includes(searchQuery);
                    cardCategory === searchQuery;

                if (matchesCategory && matchesFamily && matchesSearch) {
                    card.style.display = 'flex';
                    card.classList.remove('card-hidden');
                    visibleCount++;
                } else {
                    card.style.display = 'none';
                    card.classList.add('card-hidden');
                }
            });

            // Update result count readout
            if (countDisplay) {
                const catLabel = selectedCategory === 'all'
                    ? 'luxury'
                    : `${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}'s luxury`;
                countDisplay.innerHTML = `Showing <strong>${visibleCount}</strong> ${catLabel} fragrance${visibleCount === 1 ? '' : 's'}`;
                const categoryLabel = selectedCategory !== 'all' ? ` (${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)})` : '';
                countDisplay.innerHTML = `Showing <strong>${visibleCount}</strong> luxury fragrance${visibleCount === 1 ? '' : 's'}${categoryLabel}`;
            }

            // Handle empty state
            if (emptyState) {
                if (visibleCount === 0) {
                    emptyState.style.display = 'block';
                    shopGrid.style.display = 'none';
                } else {
                    emptyState.style.display = 'none';
                    shopGrid.style.display = 'grid';
                }
            }

            // Show "Clear All Filters" button if filters are active
            const hasActiveFilters = (selectedCategory !== 'all') || (selectedFamily !== 'all') || (searchQuery !== '');
            if (resetFiltersBtn) {
                resetFiltersBtn.style.display = hasActiveFilters ? 'inline-block' : 'none';
            }

            // Show or hide clear button inside search box
            if (clearSearchBtn) {
                clearSearchBtn.style.display = searchQuery ? 'block' : 'none';
            }

            syncActiveCategoryUI();
            sortCatalogCards();
        };

        /**
         * Sort catalog cards according to user dropdown selection
         */
        const sortCatalogCards = () => {
            const currentCards = Array.from(shopGrid.children);

            currentCards.sort((a, b) => {
                if (sortMode === 'price-asc') {
                    const priceA = parseFloat(a.getAttribute('data-price')) || 0;
                    const priceB = parseFloat(b.getAttribute('data-price')) || 0;
                    return priceA - priceB;
                } else if (sortMode === 'price-desc') {
                    const priceA = parseFloat(a.getAttribute('data-price')) || 0;
                    const priceB = parseFloat(b.getAttribute('data-price')) || 0;
                    return priceB - priceA;
                } else if (sortMode === 'rating') {
                    const ratingA = parseFloat(a.getAttribute('data-rating')) || 0;
                    const ratingB = parseFloat(b.getAttribute('data-rating')) || 0;
                    return ratingB - ratingA;
                } else if (sortMode === 'name-asc') {
                    const nameA = (a.getAttribute('data-name') || '').toLowerCase();
                    const nameB = (b.getAttribute('data-name') || '').toLowerCase();
                    return nameA.localeCompare(nameB);
                } else {
                    // Default / Featured: preserve original DOM product ID ordering
                    const idA = parseInt(a.getAttribute('data-id'), 10) || 0;
                    const idB = parseInt(b.getAttribute('data-id'), 10) || 0;
                    return idA - idB;
                }
            });

            // Re-append in sorted order without re-rendering DOM nodes
            currentCards.forEach(card => shopGrid.appendChild(card));
        };

        // Category Tabs click listener
        categoryTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                selectedCategory = (tab.getAttribute('data-category') || 'all').toLowerCase();
                updateCatalog();
            });
        });

        // Header / Footer / Mobile category links smooth in-page filter when already on Shop page
        document.querySelectorAll('a[href*="category="]').forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href') || '';
                const match = href.match(/category=([a-z]+)/i);
                if (!match) return;
                e.preventDefault();
                selectedCategory = match[1].toLowerCase();
                updateCatalog();
                const catalogSec = document.getElementById('catalog');
                if (catalogSec) catalogSec.scrollIntoView({ behavior: 'smooth' });
            });
        });

        // Scent Family Chips click listener
        scentChips.forEach(chip => {
            chip.addEventListener('click', () => {
                scentChips.forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                selectedFamily = chip.getAttribute('data-family') || 'all';
                updateCatalog();
            });
        });

        // Live search input handler
        if (catalogSearchInput) {
            catalogSearchInput.addEventListener('input', (e) => {
                searchQuery = e.target.value.trim().toLowerCase();
                updateCatalog();
            });
        }

        // Clear search input button
        if (clearSearchBtn) {
            clearSearchBtn.addEventListener('click', () => {
                if (catalogSearchInput) {
                    catalogSearchInput.value = '';
                    searchQuery = '';
                    catalogSearchInput.focus();
                    updateCatalog();
                }
            });
        }

        // Sort selector change
        if (catalogSortSelect) {
            catalogSortSelect.addEventListener('change', (e) => {
                sortMode = e.target.value;
                sortCatalogCards();
            });
        }

        // Reset all filters
        const resetAllFilters = () => {
            selectedCategory = 'all';
            selectedFamily = 'all';
            searchQuery = '';
            sortMode = 'featured';

            scentChips.forEach(c => {
                const isAll = (c.getAttribute('data-family') === 'all');
                c.classList.toggle('active', isAll);
            });

            if (catalogSearchInput) catalogSearchInput.value = '';
            if (catalogSortSelect) catalogSortSelect.value = 'featured';

            if (window.location.search && window.history?.replaceState) {
                window.history.replaceState(null, '', window.location.pathname);
            }

            updateCatalog();
        };

        if (resetFiltersBtn) resetFiltersBtn.addEventListener('click', resetAllFilters);
        if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetAllFilters);

        // URL Parameter initialization (?category=men|women|unisex, ?search=rose)
        // URL Parameter initialization (e.g. ?category=men or ?search=rose)
        const urlParams = new URLSearchParams(window.location.search);
        const paramCategory = (urlParams.get('category') || '').trim().toLowerCase();
        const paramSearch = urlParams.get('search');

        if (['men', 'women', 'unisex'].includes(paramCategory)) {
            selectedCategory = paramCategory;
            document.querySelectorAll('.nav-link, .footer-link, .mobile-nav-link').forEach(link => {
                const href = link.getAttribute('href') || '';
                if (href.includes(`category=${paramCategory}`)) {
                    link.classList.add('active');
                }
            });
            document.querySelectorAll('.nav-pill.active').forEach(pill => pill.classList.remove('active'));
        }

        if (paramSearch) {
            if (catalogSearchInput) {
                catalogSearchInput.value = paramSearch;
                searchQuery = paramSearch.trim().toLowerCase();
            }
            searchQuery = paramSearch.trim().toLowerCase();
        }

        if (selectedCategory !== 'all' || searchQuery) {
            updateCatalog();
        }

        if (selectedCategory !== 'all' || searchQuery) {
            updateCatalog();
        }
    }


    /* ==========================================================================
       MODULE 8: LUXURY PRODUCT QUICK-VIEW MODAL ("Select & View Products")
       Rich modal displaying full olfactory pyramids, interactive bottle sizes,
       precise pricing calculation, and direct bag addition.
       ========================================================================== */
    const productsCatalogData = {
        1: {
            id: 1,
            name: "Signature Rose",
            brand: "Omniscent",
            badge: "Signature",
            badgeClass: "badge-signature",
            price: 28000,
            rating: "5.0",
            reviewsCount: 128,
            img: "product-signature-rose.png",
            desc: "A transcendent symphony of hand-harvested imperial roses draped in saffron and warm Australian sandalwood. Formulated to evoke eternal poise and an unforgettable lingering presence.",
            topNotes: "Grasse Rose, Pink Pepper",
            heartNotes: "Saffron, Golden Amber",
            baseNotes: "Sandalwood, White Musk"
        },
        2: {
            id: 2,
            name: "Bleu de Chanel",
            brand: "Chanel",
            badge: "Best Seller",
            badgeClass: "badge-bestseller",
            price: 24999,
            rating: "4.9",
            reviewsCount: 214,
            img: "product-bleu-chanel-hq.png",
            desc: "An ode to masculine freedom expressed in an aromatic-woody fragrance with a captivating trail. A resolute, enigmatic fragrance that reveals itself in three acts of independence.",
            topNotes: "Grapefruit, Lemon, Mint, Pink Pepper",
            heartNotes: "Ginger, Nutmeg, Jasmine, Iso E Super",
            baseNotes: "Incense, Vetiver, Cedar, Sandalwood, Patchouli"
        },
        3: {
            id: 3,
            name: "Miss Dior",
            brand: "Dior",
            badge: "Best Seller",
            badgeClass: "badge-bestseller",
            price: 22999,
            rating: "4.9",
            reviewsCount: 189,
            img: "product-miss-dior-hq.png",
            desc: "A vibrant floral bouquet that sings with optimism and romance. Centered around velvety Grasse rose, tender lily-of-the-valley, and fresh peony enveloped in gentle musks.",
            topNotes: "Lily-of-the-Valley, Peony, Iris",
            heartNotes: "Centifolia Rose, Peach, Apricot",
            baseNotes: "Tonka Bean, Musk, Vanilla, Benzoin, Sandalwood"
        },
        4: {
            id: 4,
            name: "Sauvage Elixir",
            brand: "Dior",
            badge: "Best Seller",
            badgeClass: "badge-bestseller",
            price: 26499,
            rating: "4.9",
            reviewsCount: 176,
            img: "product-sauvage-hq.png",
            desc: "An extraordinarily concentrated fragrance steeped in the iconic freshness of Sauvage with an intoxicating heart of spices, bespoke lavender essence, and rich woods.",
            topNotes: "Nutmeg, Cinnamon, Cardamom, Grapefruit",
            heartNotes: "Lavender Essence, Licorice",
            baseNotes: "Sandalwood, Amber, Patchouli, Haitian Vetiver"
        },
        5: {
            id: 5,
            name: "Sì Eau de Parfum",
            brand: "Giorgio Armani",
            badge: "Best Seller",
            badgeClass: "badge-bestseller",
            price: 20999,
            rating: "4.8",
            reviewsCount: 142,
            img: "product-si-hq.png",
            desc: "Distinguished and elegant, Sì combines sweet nectar of blackcurrant, modern chypre, and blond wood musk. A tribute to modern femininity, grace, and unapologetic strength.",
            topNotes: "Blackcurrant Cassis Nectar",
            heartNotes: "May Rose, Freesia",
            baseNotes: "Vanilla, Patchouli, Ambroxan, Woody Notes"
        },
        6: {
            id: 6,
            name: "Creed Aventus",
            brand: "Creed",
            badge: "Ultra Luxury",
            badgeClass: "badge-luxury",
            price: 42000,
            rating: "5.0",
            reviewsCount: 310,
            img: "product-creed-aventus.png",
            desc: "Celebrated for its iconic duality of crisp blackcurrant, Italian bergamot, and smoky birch bark. A masterpiece of distinction celebrating strength, power, vision, and success.",
            topNotes: "Bergamot, Blackcurrant Leaves, Apple, Pineapple",
            heartNotes: "Pinkberries, Birch, Patchouli, Jasmine",
            baseNotes: "Musk, Oakmoss, Ambergris, Vanilla"
        },
        7: {
            id: 7,
            name: "Baccarat Rouge 540",
            brand: "Maison Francis Kurkdjian",
            badge: "Iconic",
            badgeClass: "badge-signature",
            price: 44999,
            rating: "5.0",
            reviewsCount: 265,
            img: "product-baccarat-rouge.png",
            desc: "Luminous and sophisticated, Baccarat Rouge 540 lays on the skin like an amber floral and woody breeze. A poetic alchemy where aerial notes of jasmine and saffron carry mineral ambergris.",
            topNotes: "Jasmine Grandiflorum, Saffron",
            heartNotes: "Bitter Almond, Cedarwood",
            baseNotes: "Woody Musk, Ambergris Accord"
        },
        8: {
            id: 8,
            name: "Tom Ford Oud Wood",
            brand: "Tom Ford",
            badge: "Private Blend",
            badgeClass: "badge-luxury",
            price: 39500,
            rating: "4.9",
            reviewsCount: 198,
            img: "product-tomford-oud.png",
            desc: "One of the most rare, precious, and expensive ingredients in a perfumer's arsenal, oud wood is enveloped by rosewood and cardamom, followed by a smoky blend of sandalwood and vetiver.",
            topNotes: "Rosewood, Cardamom, Chinese Pepper",
            heartNotes: "Oud Wood, Sandalwood, Vetiver",
            baseNotes: "Tonka Bean, Vanilla, Amber"
        },
        9: {
            id: 9,
            name: "Libre Eau de Parfum",
            brand: "Yves Saint Laurent",
            badge: "Popular",
            badgeClass: "badge-new",
            price: 23899,
            rating: "4.8",
            reviewsCount: 154,
            img: "product-ysl-libre.png",
            desc: "The fragrance of freedom. The burning sensuality of noble Moroccan orange blossom blended with the aromatic boldness of French diva lavender for an unapologetically couture trail.",
            topNotes: "Mandarin Oil, Petitgrain, Lavender Oil, Blackcurrant",
            heartNotes: "Lavender, Jasmine Sambac, Moroccan Orange Blossom",
            baseNotes: "Madagascar Vanilla, Cedarwood, Ambergris, Musk"
        },
        10: {
            id: 10,
            name: "Delina",
            brand: "Parfums de Marly",
            badge: "Niche",
            badgeClass: "badge-signature",
            price: 38500,
            rating: "4.9",
            reviewsCount: 182,
            img: "product-delina.png",
            desc: "A charming and firmly modern floral bouquet. Delina is a highly nuanced fragrance which is both sweet and sensual, dominated by Turkish rose, lily of the valley, and peony.",
            topNotes: "Rhubarb, Lychee, Bergamot Essence, Nutmeg",
            heartNotes: "Turkish Rose, Peony, Vanilla, Musk",
            baseNotes: "Cashmeran, Cedarwood, Vetiver, Frankincense"
        },
        11: {
            id: 11,
            name: "Replica Jazz Club",
            brand: "Maison Margiela",
            badge: "Curator Pick",
            badgeClass: "badge-new",
            price: 24500,
            rating: "4.8",
            reviewsCount: 167,
            img: "product-jazz-club.png",
            desc: "An anthology of classic cocktails and coppery tones through rich notes of rum absolute blended with tobacco leaf and pink pepper. Reminiscent of a private Brooklyn jazz club.",
            topNotes: "Pink Pepper, Neroli, Lemon",
            heartNotes: "Rum Absolute, Clary Sage, Java Vetiver",
            baseNotes: "Tobacco Leaf, Vanilla Bean, Styrax Resin"
        },
        12: {
            id: 12,
            name: "Santal 33",
            brand: "Le Labo",
            badge: "Cult Classic",
            badgeClass: "badge-signature",
            price: 37000,
            rating: "4.9",
            reviewsCount: 240,
            img: "product-santal-33.png",
            desc: "An open fire, the soft drift of smoke, where sensuality rises after the light has gone. Cardamom, iris, violet, and ambrox crackle in the formula and bring smoking woods to life.",
            topNotes: "Cardamom, Violet Accord, Papyrus",
            heartNotes: "Iris, Ambrox, Cedarwood",
            baseNotes: "Australian Sandalwood, Leather Accord"
        },
        13: {
            id: 13,
            name: "Wood Sage & Sea Salt",
            brand: "Jo Malone",
            badge: "Refreshing",
            badgeClass: "badge-new",
            price: 19800,
            rating: "4.7",
            reviewsCount: 135,
            img: "product-jomalone-woodsage.png",
            desc: "Windswept walks along the English coast. Alive with the mineral scent of rugged cliffs, mingling with the woody earthiness of sage. Buoyant, dynamic, and wonderfully fresh.",
            topNotes: "Ambrette Seeds, Mineral Sea Salt",
            heartNotes: "Sea Salt, Dried Fruit, Buchu",
            baseNotes: "Sage, Driftwood, Guaiac Wood"
        },
        14: {
            id: 14,
            name: "Coco Mademoiselle",
            brand: "Chanel",
            badge: "Timeless",
            badgeClass: "badge-bestseller",
            price: 25499,
            rating: "4.9",
            reviewsCount: 289,
            img: "product-coco-mademoiselle.png",
            desc: "The essence of a bold, free woman. An airy, feminine amber fragrance with a surprisingly fresh, vibrant personality. Sparks of fresh orange awaken the senses before a clear heart unfolds.",
            topNotes: "Orange, Bergamot, Mandarin Orange",
            heartNotes: "Turkish Rose, Jasmine, Mimosa, Ylang-Ylang",
            baseNotes: "Patchouli, White Musk, Vanilla, Vetiver, Tonka Bean"
        },
        15: {
            id: 15,
            name: "Angels' Share",
            brand: "Kilian Paris",
            badge: "Prestige",
            badgeClass: "badge-signature",
            price: 36999,
            rating: "4.9",
            reviewsCount: 153,
            img: "product-angels-share.png",
            desc: "Inspired by the eighth-generation Hennessy savoir-faire. Contains essence of Cognac derived from the liquor to lend it a natural caramel color, blending cognac oil with oak absolute.",
            topNotes: "Cognac Essence, Cognac Accord",
            heartNotes: "Cinnamon Bark, Oak Absolute, Tonka Bean",
            baseNotes: "Praline, Vanilla, Sandalwood"
        },
        16: {
            id: 16,
            name: "Acqua di Giò Parfum",
            brand: "Giorgio Armani",
            badge: "Classic",
            badgeClass: "badge-new",
            price: 21500,
            rating: "4.8",
            reviewsCount: 175,
            img: "product-acqua-di-gio.png",
            desc: "A powerful, charismatic interpretation of the ocean's untamed spirit. Intense marine accords fuse with aromatic rosemary, clary sage, and a profound, smoky incense trail.",
            topNotes: "Marine Notes, Bergamot",
            heartNotes: "Rosemary, Clary Sage, Geranium",
            baseNotes: "Frankincense, Patchouli"
        }
    };

    const productModal = document.getElementById('productModal');
    const modalBackdrop = document.getElementById('modalBackdrop');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const modalImg = document.getElementById('modalImg');
    const modalBadge = document.getElementById('modalBadge');
    const modalBrand = document.getElementById('modalBrand');
    const modalPerfumeName = document.getElementById('modalPerfumeName');
    const modalRating = document.getElementById('modalRating');
    const modalPrice = document.getElementById('modalPrice');
    const modalDesc = document.getElementById('modalDesc');
    const modalTopNotes = document.getElementById('modalTopNotes');
    const modalHeartNotes = document.getElementById('modalHeartNotes');
    const modalBaseNotes = document.getElementById('modalBaseNotes');
    const modalSizeBtns = document.querySelectorAll('.size-options .size-btn');
    const qtyMinus = document.getElementById('qtyMinus');
    const qtyPlus = document.getElementById('qtyPlus');
    const qtyVal = document.getElementById('qtyVal');
    const modalAddToCartBtn = document.getElementById('modalAddToCartBtn');

    let currentModalProduct = null;
    let currentMultiplier = 1;
    let currentQuantity = 1;

    /**
     * Open Quick-View Modal and populate product data
     * @param {number} productId 
     */
    const openProductQuickView = (productId) => {
        if (!productModal) return;

        const product = productsCatalogData[productId];
        if (!product) return;

        currentModalProduct = product;
        currentMultiplier = 1;
        currentQuantity = 1;

        // Populate modal data
        if (modalImg) {
            modalImg.src = getImgPrefix() + product.img;
            modalImg.alt = product.name;
        }

        if (modalBadge) {
            modalBadge.textContent = product.badge;
            modalBadge.className = `modal-badge ${product.badgeClass}`;
        }

        if (modalBrand) modalBrand.textContent = product.brand;
        if (modalPerfumeName) modalPerfumeName.textContent = product.name;
        if (modalRating) modalRating.textContent = product.rating;
        if (modalDesc) modalDesc.textContent = product.desc;
        if (modalTopNotes) modalTopNotes.textContent = product.topNotes;
        if (modalHeartNotes) modalHeartNotes.textContent = product.heartNotes;
        if (modalBaseNotes) modalBaseNotes.textContent = product.baseNotes;

        // Reset volume sizes to 50ml
        modalSizeBtns.forEach(btn => {
            const is50ml = (btn.getAttribute('data-size') === '50ml');
            btn.classList.toggle('active', is50ml);
        });

        // Set initial calculated price & quantity
        updateModalPrice();
        if (qtyVal) qtyVal.textContent = '1';

        // Display modal
        productModal.classList.add('active');
        productModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden'; // Prevent background page scrolling
    };

    /**
     * Close Quick-View Modal
     */
    const closeProductQuickView = () => {
        if (!productModal) return;
        productModal.classList.remove('active');
        productModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    };

    /**
     * Recalculate and render modal price based on size multiplier
     */
    const updateModalPrice = () => {
        if (!modalPrice || !currentModalProduct) return;
        const calculatedPrice = Math.round(currentModalProduct.price * currentMultiplier);
        modalPrice.textContent = `Rs. ${calculatedPrice.toLocaleString()}`;
    };

    // Size Selection handler
    modalSizeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modalSizeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentMultiplier = parseFloat(btn.getAttribute('data-multiplier')) || 1;
            updateModalPrice();
        });
    });

    // Quantity Counter handlers
    if (qtyMinus) {
        qtyMinus.addEventListener('click', () => {
            if (currentQuantity > 1) {
                currentQuantity--;
                if (qtyVal) qtyVal.textContent = currentQuantity;
            }
        });
    }

    if (qtyPlus) {
        qtyPlus.addEventListener('click', () => {
            if (currentQuantity < 10) {
                currentQuantity++;
                if (qtyVal) qtyVal.textContent = currentQuantity;
            }
        });
    }

    // Modal Add-To-Bag handler
    if (modalAddToCartBtn) {
        modalAddToCartBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (!currentModalProduct) return;

            const selectedSizeBtn = document.querySelector('.size-options .size-btn.active');
            const selectedSize = selectedSizeBtn ? selectedSizeBtn.getAttribute('data-size') : '50ml';

            // Save complete product details directly into omniscent_cart_items and sync badge
            addProductToCartStorage({
                productId: currentModalProduct.id,
                name:      currentModalProduct.name,
                brand:     currentModalProduct.brand,
                img:       currentModalProduct.img,
                size:      selectedSize,
                price:     Math.round(currentModalProduct.price * currentMultiplier),
                qty:       currentQuantity
            });

            const sizePrice = Math.round(currentModalProduct.price * currentMultiplier);

            addProductToBag({
                id: currentModalProduct.id,
                name: currentModalProduct.name,
                brand: currentModalProduct.brand,
                size: selectedSize,
                price: sizePrice,
                img: currentModalProduct.img,
                qty: currentQuantity
            });
            showCartToast(`${currentModalProduct.name} (${selectedSize}) x${currentQuantity}`);

            // Visual feedback on modal CTA button
            const originalHTML = modalAddToCartBtn.innerHTML;
            modalAddToCartBtn.innerHTML = `
                <span>Added to Bag!</span>
                <span class="btn-arrow">&#10003;</span>
            `;
            modalAddToCartBtn.style.backgroundColor = 'var(--color-accent-rose)';

            setTimeout(() => {
                modalAddToCartBtn.innerHTML = originalHTML;
                modalAddToCartBtn.style.backgroundColor = '';
                closeProductQuickView();
            }, 600);
        });
    }

    // Bind Quick View triggers to all catalog product cards
    const bindQuickViewTriggers = () => {
        const cards = document.querySelectorAll('.product-card');
        cards.forEach(card => {
            const cardId = parseInt(card.getAttribute('data-id'), 10);
            if (!cardId) return;

            // Trigger on image wrapper click or keypress
            const imgWrapper = card.querySelector('.product-img-wrapper');
            if (imgWrapper) {
                imgWrapper.addEventListener('click', (e) => {
                    e.preventDefault();
                    openProductQuickView(cardId);
                });
                imgWrapper.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openProductQuickView(cardId);
                    }
                });
            }

            // Trigger on Quick View button inside overlay
            const quickBtn = card.querySelector('.btn-quick-view');
            if (quickBtn) {
                quickBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    openProductQuickView(cardId);
                });
            }
        });
    };

    bindQuickViewTriggers();

    // Modal Close event listeners
    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeProductQuickView);
    if (modalBackdrop) modalBackdrop.addEventListener('click', closeProductQuickView);

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && productModal && productModal.classList.contains('active')) {
            closeProductQuickView();
        }
    });


    /* ==========================================================================
       MODULE 9: CHECKOUT FLOW ENGINE
       Powers checkout.html and Pages/12.  checkout-flow.html.
       Handles bag rendering, shipping validation, vouchers, Cash on Delivery &
       Online Payment channels, order review, and Thank You confirmation.
       ========================================================================== */
    const checkoutWorkspace = document.getElementById('checkoutWorkspace');

    if (checkoutWorkspace) {
        const SAMPLE_BAG_ITEMS = [
            {
                id: 1,
                name: 'Signature Rose',
                brand: 'Omniscent',
                size: '50ml',
                price: 28000,
                img: 'product-signature-rose.png',
                qty: 1
            },
            {
                id: 2,
                name: 'Bleu de Chanel',
                brand: 'Chanel',
                size: '50ml',
                price: 24999,
                img: 'product-bleu-chanel-hq.png',
                qty: 1
            }
        ];

        const VOUCHER_CATALOG = {
            OMNI10: { type: 'percent', value: 10, label: '10% Off Fragrance Order' },
            ROSE2000: { type: 'fixed', value: 2000, label: 'Rs. 2,000 Off' },
            FREESHIP: { type: 'freeship', value: 0, label: 'Complimentary Express Shipping' }
        };

        const formatCurrency = (amount) => `Rs. ${Math.max(0, Math.round(amount)).toLocaleString()}`;

        const escapeHtml = (str) => String(str || '').replace(/[&<>"']/g, (ch) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[ch]);

        // Load or seed bag items
        let isPreviewBag = false;
        let bagItems = readCartItems();
        if (bagItems === null) {
            bagItems = SAMPLE_BAG_ITEMS.map(item => ({ ...item }));
            isPreviewBag = true;
            writeCartItems(bagItems);
        }

        const checkoutState = {
            currentStep: 1,
            maxReachedStep: 1,
            orderCompleted: false,
            deliveryTier: 'standard',
            paymentMethod: 'cod',
            onlineChannel: 'card',
            voucherCode: null,
            shipping: {
                fullName: '',
                phoneNumber: '',
                emailAddress: '',
                streetAddress: '',
                apartment: '',
                city: '',
                province: 'Islamabad Capital Territory',
                postalCode: '',
                giftNote: ''
            }
        };

        // DOM Elements
        const stepperItems = document.querySelectorAll('#checkoutStepper .stepper-item');
        const stepPanels = document.querySelectorAll('.checkout-step-panel');
        const stepThankYou = document.getElementById('stepThankYou');

        const summaryItemsList = document.getElementById('summaryItemsList');
        const summaryEmptyState = document.getElementById('summaryEmptyState');
        const previewBagNotice = document.getElementById('previewBagNotice');
        const restoreSampleBagBtn = document.getElementById('restoreSampleBagBtn');
        const summaryItemBadge = document.getElementById('summaryItemBadge');
        const summarySubtotalEl = document.getElementById('summarySubtotal');
        const summaryShippingEl = document.getElementById('summaryShipping');
        const summaryDiscountRow = document.getElementById('summaryDiscountRow');
        const summaryDiscountEl = document.getElementById('summaryDiscount');
        const summaryTotalEl = document.getElementById('summaryTotal');
        const summaryVoucherRow = document.getElementById('summaryVoucherRow');
        const summaryVoucherCodeEl = document.getElementById('summaryVoucherCode');
        const summaryVoucherSavedEl = document.getElementById('summaryVoucherSaved');
        const removeVoucherBtn = document.getElementById('removeVoucherBtn');
        const standardShippingTag = document.getElementById('standardShippingTag');
        const expressShippingTag = document.getElementById('expressShippingTag');

        const shippingForm = document.getElementById('shippingForm');
        const paymentForm = document.getElementById('paymentForm');
        const deliveryCards = document.querySelectorAll('.delivery-options-grid .option-card');
        const paymentCards = document.querySelectorAll('.payment-methods-list .payment-option-card');
        const codDetailsPanel = document.getElementById('codDetailsPanel');
        const onlinePaymentPanel = document.getElementById('onlinePaymentPanel');
        const onlineSubtabs = document.querySelectorAll('.online-subtab');
        const channelCard = document.getElementById('channelCard');
        const channelWallet = document.getElementById('channelWallet');

        const voucherInput = document.getElementById('voucherInput');
        const applyVoucherBtn = document.getElementById('applyVoucherBtn');
        const voucherFeedback = document.getElementById('voucherFeedback');
        const voucherChips = document.querySelectorAll('.voucher-chip');

        const cardNumberInput = document.getElementById('cardNumber');
        const cardExpiryInput = document.getElementById('cardExpiry');

        const backToShippingBtn = document.getElementById('backToShippingBtn');
        const backToPaymentBtn = document.getElementById('backToPaymentBtn');
        const confirmOrderBtn = document.getElementById('confirmOrderBtn');
        const confirmTerms = document.getElementById('confirmTerms');
        const printOrderBtn = document.getElementById('printOrderBtn');

        // Totals calculation helper
        const computeTotals = () => {
            const subtotal = bagItems.reduce((sum, item) => sum + (item.price * item.qty), 0);
            const totalQty = bagItems.reduce((sum, item) => sum + item.qty, 0);

            if (bagItems.length === 0) {
                return { subtotal: 0, shippingCost: 0, discountAmount: 0, total: 0, totalQty: 0, baseShipping: 0 };
            }

            const standardCost = subtotal >= 20000 ? 0 : 450;
            const baseShipping = checkoutState.deliveryTier === 'express' ? 950 : standardCost;
            let shippingCost = baseShipping;
            let discountAmount = 0;

            if (checkoutState.voucherCode && VOUCHER_CATALOG[checkoutState.voucherCode]) {
                const rule = VOUCHER_CATALOG[checkoutState.voucherCode];
                if (rule.type === 'percent') {
                    discountAmount = Math.round(subtotal * (rule.value / 100));
                } else if (rule.type === 'fixed') {
                    discountAmount = Math.min(rule.value, subtotal);
                } else if (rule.type === 'freeship') {
                    shippingCost = 0;
                    discountAmount = baseShipping;
                }
            }

            const total = checkoutState.voucherCode === 'FREESHIP'
                ? Math.max(0, subtotal)
                : Math.max(0, subtotal - discountAmount + shippingCost);

            return { subtotal, shippingCost, discountAmount, total, totalQty, baseShipping };
        };

        // Render Order Summary Sidebar
        const renderOrderSummary = () => {
            const totals = computeTotals();

            if (previewBagNotice) {
                previewBagNotice.style.display = (isPreviewBag && bagItems.length > 0) ? 'flex' : 'none';
            }

            if (summaryItemBadge) {
                summaryItemBadge.textContent = `${totals.totalQty} Item${totals.totalQty === 1 ? '' : 's'}`;
            }

            if (standardShippingTag) {
                standardShippingTag.textContent = totals.subtotal >= 20000 || bagItems.length === 0 ? 'Free' : 'Rs. 450';
            }
            if (expressShippingTag) {
                expressShippingTag.textContent = checkoutState.voucherCode === 'FREESHIP' ? 'Free (FREESHIP)' : 'Rs. 950';
            }

            if (bagItems.length === 0) {
                if (summaryItemsList) summaryItemsList.innerHTML = '';
                if (summaryEmptyState) summaryEmptyState.style.display = 'block';
            } else {
                if (summaryEmptyState) summaryEmptyState.style.display = 'none';
                if (summaryItemsList) {
                    summaryItemsList.innerHTML = bagItems.map((item, idx) => `
                        <div class="summary-item" data-index="${idx}">
                            <img src="${getImgPrefix()}${escapeHtml(item.img)}" alt="${escapeHtml(item.name)}" class="summary-item-img">
                            <div class="summary-item-info">
                                <div class="summary-item-name">${escapeHtml(item.name)}</div>
                                <div class="summary-item-sub">${escapeHtml(item.brand)} &bull; ${escapeHtml(item.size)}</div>
                                <div class="summary-qty-bar">
                                    <button type="button" class="sum-qty-btn" data-action="dec" data-index="${idx}" aria-label="Decrease quantity">&minus;</button>
                                    <span class="sum-qty-val">${item.qty}</span>
                                    <button type="button" class="sum-qty-btn" data-action="inc" data-index="${idx}" aria-label="Increase quantity">&#43;</button>
                                </div>
                            </div>
                            <div class="summary-item-right">
                                <span class="summary-item-total">${formatCurrency(item.price * item.qty)}</span>
                                <button type="button" class="btn-remove-item" data-action="remove" data-index="${idx}">Remove</button>
                            </div>
                        </div>
                    `).join('');
                }
            }

            if (summarySubtotalEl) summarySubtotalEl.textContent = formatCurrency(totals.subtotal);
            if (summaryShippingEl) {
                if (bagItems.length === 0) {
                    summaryShippingEl.textContent = 'Rs. 0';
                } else if (totals.shippingCost === 0) {
                    summaryShippingEl.textContent = checkoutState.voucherCode === 'FREESHIP' ? 'Free (Voucher)' : 'Free';
                } else {
                    summaryShippingEl.textContent = formatCurrency(totals.shippingCost);
                }
            }

            const hasVoucher = Boolean(checkoutState.voucherCode && bagItems.length > 0);
            if (summaryVoucherRow) {
                summaryVoucherRow.style.display = hasVoucher ? 'flex' : 'none';
            }
            if (summaryVoucherCodeEl && hasVoucher) {
                summaryVoucherCodeEl.textContent = checkoutState.voucherCode;
            }
            if (summaryVoucherSavedEl && hasVoucher) {
                summaryVoucherSavedEl.textContent = totals.discountAmount > 0
                    ? `-${formatCurrency(totals.discountAmount)}`
                    : 'Free Shipping';
            }

            if (summaryDiscountRow) {
                summaryDiscountRow.style.display = (hasVoucher && checkoutState.voucherCode !== 'FREESHIP' && totals.discountAmount > 0) ? 'flex' : 'none';
            }
            if (summaryDiscountEl) {
                summaryDiscountEl.textContent = `-${formatCurrency(totals.discountAmount)}`;
            }

            if (summaryTotalEl) {
                summaryTotalEl.textContent = formatCurrency(totals.total);
            }
        };

        // Summary item quantity & remove delegation
        if (summaryItemsList) {
            summaryItemsList.addEventListener('click', (e) => {
                const target = e.target.closest('button[data-action]');
                if (!target) return;
                const idx = parseInt(target.getAttribute('data-index'), 10);
                const action = target.getAttribute('data-action');
                if (Number.isNaN(idx) || !bagItems[idx]) return;

                isPreviewBag = false;
                if (action === 'inc') {
                    bagItems[idx].qty = Math.min(20, bagItems[idx].qty + 1);
                } else if (action === 'dec') {
                    if (bagItems[idx].qty > 1) {
                        bagItems[idx].qty -= 1;
                    } else {
                        bagItems.splice(idx, 1);
                    }
                } else if (action === 'remove') {
                    bagItems.splice(idx, 1);
                }

                writeCartItems(bagItems);
                renderOrderSummary();
                if (checkoutState.currentStep === 3) {
                    populateConfirmationReview();
                }
            });
        }

        if (restoreSampleBagBtn) {
            restoreSampleBagBtn.addEventListener('click', () => {
                bagItems = SAMPLE_BAG_ITEMS.map(item => ({ ...item }));
                isPreviewBag = true;
                writeCartItems(bagItems);
                renderOrderSummary();
                if (checkoutState.currentStep === 3) {
                    populateConfirmationReview();
                }
            });
        }

        // Field error helpers
        const setFieldError = (fieldId, message) => {
            const input = document.getElementById(fieldId);
            const errEl = document.getElementById(`err-${fieldId}`);
            if (input) input.classList.toggle('input-invalid', Boolean(message));
            if (errEl) errEl.textContent = message || '';
        };

        const clearAllErrors = () => {
            document.querySelectorAll('.form-input.input-invalid').forEach(el => el.classList.remove('input-invalid'));
            document.querySelectorAll('.field-error').forEach(el => { el.textContent = ''; });
        };

        document.querySelectorAll('.checkout-form .form-input').forEach(input => {
            input.addEventListener('input', () => {
                if (input.id) setFieldError(input.id, '');
            });
        });

        // Step Navigation
        const goToStep = (stepNumber) => {
            if (checkoutState.orderCompleted && stepNumber < 4) return;

            checkoutState.currentStep = stepNumber;
            if (stepNumber > checkoutState.maxReachedStep) {
                checkoutState.maxReachedStep = stepNumber;
            }

            stepperItems.forEach(item => {
                const s = parseInt(item.getAttribute('data-step'), 10);
                item.classList.toggle('active', s === stepNumber);
                item.classList.toggle('completed', s < stepNumber);
            });

            if (stepNumber === 4) {
                checkoutWorkspace.style.display = 'none';
                if (stepThankYou) stepThankYou.style.display = 'block';
                window.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }

            checkoutWorkspace.style.display = 'grid';
            if (stepThankYou) stepThankYou.style.display = 'none';

            stepPanels.forEach(panel => {
                const pStep = parseInt(panel.getAttribute('data-step'), 10);
                panel.classList.toggle('active', pStep === stepNumber);
            });

            if (stepNumber === 3) {
                populateConfirmationReview();
            }

            checkoutWorkspace.scrollIntoView({ behavior: 'smooth', block: 'start' });
        };

        // Validate Step 1 (Shipping & Contact Info)
        const validateShippingStep = () => {
            clearAllErrors();
            let valid = true;

            const fullName = document.getElementById('fullName')?.value.trim() || '';
            const phoneNumber = document.getElementById('phoneNumber')?.value.trim() || '';
            const emailAddress = document.getElementById('emailAddress')?.value.trim() || '';
            const streetAddress = document.getElementById('streetAddress')?.value.trim() || '';
            const apartment = document.getElementById('apartment')?.value.trim() || '';
            const city = document.getElementById('city')?.value.trim() || '';
            const province = document.getElementById('province')?.value || '';
            const postalCode = document.getElementById('postalCode')?.value.trim() || '';
            const giftNote = document.getElementById('giftNote')?.value.trim() || '';

            if (fullName.length < 2) {
                setFieldError('fullName', 'Please enter your full name.');
                valid = false;
            }
            if (phoneNumber.replace(/\D/g, '').length < 7) {
                setFieldError('phoneNumber', 'Please enter a valid contact phone number.');
                valid = false;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddress)) {
                setFieldError('emailAddress', 'Please enter a valid email address.');
                valid = false;
            }
            if (streetAddress.length < 4) {
                setFieldError('streetAddress', 'Please enter your street address.');
                valid = false;
            }
            if (city.length < 2) {
                setFieldError('city', 'Please enter your city.');
                valid = false;
            }
            if (postalCode.length < 3) {
                setFieldError('postalCode', 'Please enter a valid postal code.');
                valid = false;
            }

            if (valid) {
                checkoutState.shipping = {
                    fullName,
                    phoneNumber,
                    emailAddress,
                    streetAddress,
                    apartment,
                    city,
                    province,
                    postalCode,
                    giftNote
                };
            }

            return valid;
        };

        // Validate Step 2 (Payment Method)
        const validatePaymentStep = () => {
            clearAllErrors();
            if (bagItems.length === 0) {
                if (voucherFeedback) {
                    voucherFeedback.textContent = 'Please add at least one fragrance to your bag before continuing.';
                    voucherFeedback.className = 'voucher-feedback error';
                }
                return false;
            }

            if (checkoutState.paymentMethod === 'cod') {
                return true;
            }

            let valid = true;
            if (checkoutState.onlineChannel === 'card') {
                const cardName = document.getElementById('cardName')?.value.trim() || '';
                const cardNumber = (cardNumberInput?.value || '').replace(/\s+/g, '');
                const cardExpiry = cardExpiryInput?.value.trim() || '';
                const cardCvv = document.getElementById('cardCvv')?.value.trim() || '';

                if (cardName.length < 2) {
                    setFieldError('cardName', 'Enter the name printed on your card.');
                    valid = false;
                }
                if (!/^\d{13,19}$/.test(cardNumber)) {
                    setFieldError('cardNumber', 'Enter a valid 13 to 19 digit card number.');
                    valid = false;
                }
                if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry)) {
                    setFieldError('cardExpiry', 'Enter expiry as MM/YY.');
                    valid = false;
                }
                if (!/^\d{3,4}$/.test(cardCvv)) {
                    setFieldError('cardCvv', 'Enter a valid 3 or 4 digit CVV.');
                    valid = false;
                }
            } else {
                const walletNumber = document.getElementById('walletNumber')?.value.trim() || '';
                if (walletNumber.length < 7) {
                    setFieldError('walletNumber', 'Enter a valid wallet mobile number or IBAN.');
                    valid = false;
                }
            }

            return valid;
        };

        // Delivery option selection
        deliveryCards.forEach(card => {
            const radio = card.querySelector('input[type="radio"]');
            if (!radio) return;
            radio.addEventListener('change', () => {
                deliveryCards.forEach(c => c.classList.remove('active'));
                card.classList.add('active');
                checkoutState.deliveryTier = radio.value;
                renderOrderSummary();
            });
        });

        // Payment option selection (COD vs Online Payment)
        paymentCards.forEach(card => {
            const radio = card.querySelector('input[type="radio"]');
            if (!radio) return;
            radio.addEventListener('change', () => {
                paymentCards.forEach(c => c.classList.remove('active'));
                card.classList.add('active');
                checkoutState.paymentMethod = radio.value;

                if (codDetailsPanel) {
                    codDetailsPanel.style.display = radio.value === 'cod' ? 'block' : 'none';
                }
                if (onlinePaymentPanel) {
                    onlinePaymentPanel.style.display = radio.value === 'online' ? 'block' : 'none';
                }
                clearAllErrors();
            });
        });

        // Online channel subtabs (Card vs Wallet)
        onlineSubtabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const channel = tab.getAttribute('data-channel');
                checkoutState.onlineChannel = channel;
                onlineSubtabs.forEach(t => {
                    const active = t === tab;
                    t.classList.toggle('active', active);
                    t.setAttribute('aria-selected', String(active));
                });
                if (channelCard) channelCard.style.display = channel === 'card' ? 'block' : 'none';
                if (channelWallet) channelWallet.style.display = channel === 'wallet' ? 'block' : 'none';
                clearAllErrors();
            });
        });

        // Card input formatting
        if (cardNumberInput) {
            cardNumberInput.addEventListener('input', (e) => {
                const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
                e.target.value = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
            });
        }

        if (cardExpiryInput) {
            cardExpiryInput.addEventListener('input', (e) => {
                const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
                e.target.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
            });
        }

        // Voucher application
        const applyVoucher = (rawCode) => {
            const code = String(rawCode || '').trim().toUpperCase();
            if (!code) {
                if (voucherFeedback) {
                    voucherFeedback.textContent = 'Please enter a voucher code first.';
                    voucherFeedback.className = 'voucher-feedback error';
                }
                return;
            }

            const rule = VOUCHER_CATALOG[code];
            if (!rule) {
                if (voucherFeedback) {
                    voucherFeedback.textContent = `Voucher "${code}" is not valid. Try OMNI10, ROSE2000, or FREESHIP.`;
                    voucherFeedback.className = 'voucher-feedback error';
                }
                return;
            }

            checkoutState.voucherCode = code;
            if (voucherInput) voucherInput.value = code;
            if (voucherFeedback) {
                voucherFeedback.textContent = `✓ Voucher ${code} applied (${rule.label}).`;
                voucherFeedback.className = 'voucher-feedback success';
            }
            renderOrderSummary();
        };

        if (applyVoucherBtn) {
            applyVoucherBtn.addEventListener('click', () => {
                applyVoucher(voucherInput?.value);
            });
        }

        if (voucherInput) {
            voucherInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    applyVoucher(voucherInput.value);
                }
            });
        }

        voucherChips.forEach(chip => {
            chip.addEventListener('click', () => {
                applyVoucher(chip.getAttribute('data-code'));
            });
        });

        if (removeVoucherBtn) {
            removeVoucherBtn.addEventListener('click', () => {
                checkoutState.voucherCode = null;
                if (voucherInput) voucherInput.value = '';
                if (voucherFeedback) {
                    voucherFeedback.textContent = 'Voucher removed.';
                    voucherFeedback.className = 'voucher-feedback';
                }
                renderOrderSummary();
                if (checkoutState.currentStep === 3) {
                    populateConfirmationReview();
                }
            });
        }

        // Populate Step 3 Review
        const getPaymentDisplayDetails = () => {
            if (checkoutState.paymentMethod === 'cod') {
                return {
                    title: 'Cash on Delivery (COD)',
                    sub: 'Pay in cash when your parcel is delivered.'
                };
            }
            if (checkoutState.onlineChannel === 'card') {
                const rawDigits = (cardNumberInput?.value || '').replace(/\D/g, '');
                const last4 = rawDigits.slice(-4) || '4242';
                return {
                    title: 'Online Payment — Credit / Debit Card',
                    sub: `Card ending in •••• ${last4}`
                };
            }
            const provider = document.getElementById('walletProvider')?.value || 'Digital Wallet';
            const walletNum = document.getElementById('walletNumber')?.value.trim() || '';
            return {
                title: `Online Payment — ${provider}`,
                sub: walletNum ? `Account: ${walletNum}` : 'Instant digital transfer'
            };
        };

        const populateConfirmationReview = () => {
            const s = checkoutState.shipping;
            const reviewContact = document.getElementById('reviewContact');
            const reviewAddress = document.getElementById('reviewAddress');
            const reviewDelivery = document.getElementById('reviewDelivery');
            const reviewGiftNote = document.getElementById('reviewGiftNote');
            const reviewPayment = document.getElementById('reviewPayment');
            const reviewPaymentSub = document.getElementById('reviewPaymentSub');
            const reviewVoucher = document.getElementById('reviewVoucher');
            const reviewItemsList = document.getElementById('reviewItemsList');

            if (reviewContact) {
                reviewContact.textContent = `${s.fullName} • ${s.phoneNumber} • ${s.emailAddress}`;
            }
            if (reviewAddress) {
                const aptPart = s.apartment ? `, ${s.apartment}` : '';
                reviewAddress.textContent = `${s.streetAddress}${aptPart}, ${s.city}, ${s.province} ${s.postalCode}`;
            }
            if (reviewDelivery) {
                reviewDelivery.textContent = checkoutState.deliveryTier === 'express'
                    ? 'Express Priority Dispatch (1–2 business days)'
                    : 'Standard Boutique Courier (3–5 business days)';
            }
            if (reviewGiftNote) {
                if (s.giftNote) {
                    reviewGiftNote.textContent = `Gift Note: "${s.giftNote}"`;
                    reviewGiftNote.style.display = 'block';
                } else {
                    reviewGiftNote.style.display = 'none';
                }
            }

            const payInfo = getPaymentDisplayDetails();
            if (reviewPayment) reviewPayment.textContent = payInfo.title;
            if (reviewPaymentSub) reviewPaymentSub.textContent = payInfo.sub;
            if (reviewVoucher) {
                reviewVoucher.textContent = checkoutState.voucherCode
                    ? `Voucher Applied: ${checkoutState.voucherCode} (${VOUCHER_CATALOG[checkoutState.voucherCode]?.label || ''})`
                    : 'No voucher applied';
                reviewVoucher.style.color = checkoutState.voucherCode ? '#2E7D4F' : 'var(--color-text-light)';
            }

            if (reviewItemsList) {
                reviewItemsList.innerHTML = bagItems.map(item => `
                    <div class="review-item-row">
                        <div class="review-item-left">
                            <img src="${getImgPrefix()}${escapeHtml(item.img)}" alt="${escapeHtml(item.name)}" class="review-item-thumb">
                            <div>
                                <div class="review-item-name">${escapeHtml(item.name)}</div>
                                <div class="review-item-meta">${escapeHtml(item.brand)} &bull; ${escapeHtml(item.size)} &bull; Qty ${item.qty}</div>
                            </div>
                        </div>
                        <span class="review-item-price">${formatCurrency(item.price * item.qty)}</span>
                    </div>
                `).join('');
            }
        };

        // Form Submissions & Back/Edit Buttons
        if (shippingForm) {
            shippingForm.addEventListener('submit', (e) => {
                e.preventDefault();
                if (validateShippingStep()) {
                    goToStep(2);
                }
            });
        }

        if (paymentForm) {
            paymentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                if (validatePaymentStep()) {
                    goToStep(3);
                }
            });
        }

        if (backToShippingBtn) {
            backToShippingBtn.addEventListener('click', () => goToStep(1));
        }

        if (backToPaymentBtn) {
            backToPaymentBtn.addEventListener('click', () => goToStep(2));
        }

        document.querySelectorAll('.btn-edit-step').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetStep = parseInt(btn.getAttribute('data-goto-step'), 10);
                if (targetStep) goToStep(targetStep);
            });
        });

        document.querySelectorAll('.stepper-btn[data-step-target]').forEach(btn => {
            btn.addEventListener('click', () => {
                if (checkoutState.orderCompleted) return;
                const target = parseInt(btn.getAttribute('data-step-target'), 10);
                if (target === checkoutState.currentStep) return;
                if (target < checkoutState.currentStep) {
                    goToStep(target);
                } else if (target === 2 && validateShippingStep()) {
                    goToStep(2);
                } else if (target === 3 && validateShippingStep() && validatePaymentStep()) {
                    goToStep(3);
                }
            });
        });

        // Final Order Confirmation -> Thank You Message
        if (confirmOrderBtn) {
            confirmOrderBtn.addEventListener('click', () => {
                clearAllErrors();
                if (bagItems.length === 0) {
                    setFieldError('confirmTerms', 'Your bag is empty. Please add a fragrance before confirming.');
                    return;
                }
                if (confirmTerms && !confirmTerms.checked) {
                    setFieldError('confirmTerms', 'Please confirm your order details to proceed.');
                    return;
                }

                const totals = computeTotals();
                const s = checkoutState.shipping;
                const payInfo = getPaymentDisplayDetails();
                const orderNum = `#OMN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
                const formattedDate = new Date().toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                });

                const setText = (id, val) => {
                    const el = document.getElementById(id);
                    if (el) el.textContent = val;
                };

                setText('tyCustomerName', s.fullName || 'Valued Guest');
                setText('tyCustomerEmail', s.emailAddress || 'your inbox');
                setText('tyOrderNumber', orderNum);
                setText('tyOrderDate', formattedDate);
                setText('tyEstDelivery', checkoutState.deliveryTier === 'express' ? '1–2 Business Days' : '3–5 Business Days');
                setText('tyPaymentMethod', payInfo.title);
                setText('tyRecipientName', s.fullName);

                const aptPart = s.apartment ? `, ${s.apartment}` : '';
                setText('tyShippingAddress', `${s.streetAddress}${aptPart}, ${s.city}, ${s.province} ${s.postalCode}`);
                setText('tyRecipientPhone', `${s.phoneNumber} • ${s.emailAddress}`);

                const tyGiftNote = document.getElementById('tyGiftNote');
                if (tyGiftNote) {
                    if (s.giftNote) {
                        tyGiftNote.textContent = `Gift Card: "${s.giftNote}"`;
                        tyGiftNote.style.display = 'block';
                    } else {
                        tyGiftNote.style.display = 'none';
                    }
                }

                const tyItemsList = document.getElementById('tyItemsList');
                if (tyItemsList) {
                    tyItemsList.innerHTML = bagItems.map(item => `
                        <div class="ty-item-row">
                            <span>${escapeHtml(item.name)} (${escapeHtml(item.size)}) &times; ${item.qty}</span>
                            <strong>${formatCurrency(item.price * item.qty)}</strong>
                        </div>
                    `).join('');
                }

                setText('tySubtotal', formatCurrency(totals.subtotal));
                setText('tyShipping', totals.shippingCost === 0 ? 'Free' : formatCurrency(totals.shippingCost));

                const tyDiscountRow = document.getElementById('tyDiscountRow');
                if (tyDiscountRow) {
                    if (checkoutState.voucherCode && totals.discountAmount > 0 && checkoutState.voucherCode !== 'FREESHIP') {
                        setText('tyVoucherCode', checkoutState.voucherCode);
                        setText('tyDiscount', `-${formatCurrency(totals.discountAmount)}`);
                        tyDiscountRow.style.display = 'flex';
                    } else {
                        tyDiscountRow.style.display = 'none';
                    }
                }

                setText('tyTotalLabel', checkoutState.paymentMethod === 'cod' ? 'Cash Due on Delivery' : 'Total Paid');
                setText('tyTotal', formatCurrency(totals.total));

                checkoutState.orderCompleted = true;
                bagItems = [];
                writeCartItems([]);
                goToStep(4);
            });
        }

        if (printOrderBtn) {
            printOrderBtn.addEventListener('click', () => window.print());
        }

        // Initial Render
        renderOrderSummary();
    }

    console.log('✨ Omniscent luxury scripts successfully initialized.');
});
