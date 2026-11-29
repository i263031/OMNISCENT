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
