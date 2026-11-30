/**
 * OMNISCENT — Page 14: Wishlist & Saved Scents Logic
 * Supports dynamic rendering from localStorage, category filter, sort, search,
 * 50ml/100ml bottle size toggle, notes modal, move-to-cart, undo on remove,
 * and a bundle/promo savings + shipping calculator.
 */

(function () {
  'use strict';

  var Store = window.OmniscentStore;
  if (!Store) return;

  var state = {
    category: 'All',
    sortBy: 'recent',
    search: '',
    promoCode: '',
    promoError: '',
    lastRemoved: null
  };

  var PROMO_CODES = {
    OMNI10: { rate: 0.10, label: '10% Atelier Promo (OMNI10)' },
    WELCOME5: { rate: 0.05, label: '5% Welcome Code (WELCOME5)' }
  };

  // Inline SVG generator for the 6 bottles ensuring distinct background, cap, label and label text
  function getBottleSvg(id) {
    if (id === 'si-edp') {
      return (
        '<svg viewBox="0 0 400 340" width="100%" height="100%" role="img" aria-label="Si Eau de Parfum bottle">' +
        '<defs>' +
        '<radialGradient id="bgSi" cx="50%" cy="45%" r="65%"><stop offset="0%" stop-color="#f8e5df"/><stop offset="100%" stop-color="#e2c4bb"/></radialGradient>' +
        '<linearGradient id="glassSi" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f6cbb9"/><stop offset="55%" stop-color="#e3a691"/><stop offset="100%" stop-color="#c9806b"/></linearGradient>' +
        '</defs>' +
        '<rect width="400" height="340" rx="20" fill="url(#bgSi)"/>' +
        '<circle cx="95" cy="245" r="28" fill="#f1b4b2" opacity="0.6"/>' +
        '<circle cx="305" cy="240" r="32" fill="#f1b4b2" opacity="0.6"/>' +
        '<ellipse cx="200" cy="74" rx="24" ry="32" fill="#181516"/>' +
        '<rect x="184" y="102" width="32" height="10" fill="#d9b492"/>' +
        '<rect x="146" y="112" width="108" height="166" rx="12" fill="url(#glassSi)" stroke="#ffffff" stroke-opacity="0.75" stroke-width="2"/>' +
        '<rect x="168" y="162" width="64" height="48" rx="4" fill="#ffffff" fill-opacity="0.88" stroke="#d9b492" stroke-width="1"/>' +
        '<text x="200" y="196" text-anchor="middle" fill="#231a18" font-family="Playfair Display, Georgia, serif" font-size="28" font-weight="bold">Sì</text>' +
        '</svg>'
      );
    }
    if (id === 'miss-dior') {
      return (
        '<svg viewBox="0 0 400 340" width="100%" height="100%" role="img" aria-label="Miss Dior Eau de Parfum bottle">' +
        '<defs>' +
        '<radialGradient id="bgMissDior" cx="50%" cy="45%" r="65%"><stop offset="0%" stop-color="#f7e1dc"/><stop offset="100%" stop-color="#dfbeb8"/></radialGradient>' +
        '<linearGradient id="glassMissDior" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f8c9c7"/><stop offset="55%" stop-color="#e49b99"/><stop offset="100%" stop-color="#c97d7b"/></linearGradient>' +
        '</defs>' +
        '<rect width="400" height="340" rx="20" fill="url(#bgMissDior)"/>' +
        '<circle cx="90" cy="240" r="30" fill="#f3b6b6" opacity="0.6"/>' +
        '<circle cx="315" cy="242" r="34" fill="#f3b6b6" opacity="0.6"/>' +
        '<rect x="170" y="52" width="60" height="38" rx="4" fill="#d9d0ce" stroke="#9e9290" stroke-width="1.5"/>' +
        '<path d="M148 92 L196 103 L148 114 Z" fill="#b3a5a3"/>' +
        '<path d="M252 92 L204 103 L252 114 Z" fill="#b3a5a3"/>' +
        '<circle cx="200" cy="103" r="9" fill="#c7bcb9"/>' +
        '<rect x="128" y="112" width="144" height="166" rx="10" fill="url(#glassMissDior)" stroke="#ffffff" stroke-opacity="0.75" stroke-width="2"/>' +
        '<rect x="160" y="156" width="80" height="64" rx="4" fill="#fbf3f1" stroke="#d9c0bc" stroke-width="1.2"/>' +
        '<text x="200" y="184" text-anchor="middle" fill="#2b2120" font-family="Playfair Display, Georgia, serif" font-style="italic" font-size="15" font-weight="bold">Miss</text>' +
        '<text x="200" y="206" text-anchor="middle" fill="#2b2120" font-family="Montserrat, sans-serif" font-size="14" letter-spacing="2" font-weight="600">DIOR</text>' +
        '</svg>'
      );
    }
    if (id === 'sauvage-elixir') {
      return (
        '<svg viewBox="0 0 400 340" width="100%" height="100%" role="img" aria-label="Sauvage Elixir bottle">' +
        '<defs>' +
        '<radialGradient id="bgSauvage" cx="50%" cy="45%" r="65%"><stop offset="0%" stop-color="#353133"/><stop offset="100%" stop-color="#141112"/></radialGradient>' +
        '<linearGradient id="cylinderSauvage" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#0d111a"/><stop offset="40%" stop-color="#242c3d"/><stop offset="100%" stop-color="#090c12"/></linearGradient>' +
        '</defs>' +
        '<rect width="400" height="340" rx="20" fill="url(#bgSauvage)"/>' +
        '<polygon points="20,300 85,190 140,260 180,300" fill="#1b1719" opacity="0.95"/>' +
        '<polygon points="230,300 295,185 365,270 385,300" fill="#161315" opacity="0.95"/>' +
        '<rect x="166" y="46" width="68" height="52" rx="5" fill="#121419" stroke="#3c424f" stroke-width="1.5"/>' +
        '<rect x="140" y="98" width="120" height="182" rx="18" fill="url(#cylinderSauvage)" stroke="#454e61" stroke-width="1.8"/>' +
        '<rect x="156" y="148" width="88" height="70" rx="4" fill="#090b10" stroke="#3a4252" stroke-width="1"/>' +
        '<text x="200" y="174" text-anchor="middle" fill="#e9edf4" font-family="Montserrat, sans-serif" font-size="12" letter-spacing="2" font-weight="700">SAUVAGE</text>' +
        '<text x="200" y="194" text-anchor="middle" fill="#c49f82" font-family="Playfair Display, Georgia, serif" font-size="11" letter-spacing="2">ELIXIR</text>' +
        '<text x="200" y="248" text-anchor="middle" fill="#b0bac9" font-family="Montserrat, sans-serif" font-size="11" letter-spacing="2">DIOR</text>' +
        '</svg>'
      );
    }
    if (id === 'bleu-de-chanel') {
      return (
        '<svg viewBox="0 0 400 340" width="100%" height="100%" role="img" aria-label="Bleu de Chanel bottle">' +
        '<defs>' +
        '<radialGradient id="bgBleu" cx="50%" cy="45%" r="65%"><stop offset="0%" stop-color="#3a3536"/><stop offset="100%" stop-color="#171415"/></radialGradient>' +
        '<linearGradient id="glassBleu" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#242e3d"/><stop offset="50%" stop-color="#0f1520"/><stop offset="100%" stop-color="#07090e"/></linearGradient>' +
        '</defs>' +
        '<rect width="400" height="340" rx="20" fill="url(#bgBleu)"/>' +
        '<polygon points="25,300 90,205 145,255 175,300" fill="#1d191b" opacity="0.95"/>' +
        '<polygon points="240,300 305,195 375,275 385,300" fill="#181517" opacity="0.95"/>' +
        '<rect x="165" y="46" width="70" height="44" rx="4" fill="#11151d" stroke="#3c4554" stroke-width="1.5"/>' +
        '<rect x="180" y="90" width="40" height="14" fill="#2b313c"/>' +
        '<rect x="120" y="104" width="160" height="174" rx="10" fill="url(#glassBleu)" stroke="#404b5e" stroke-width="2"/>' +
        '<rect x="130" y="114" width="140" height="154" rx="6" fill="none" stroke="#ffffff" stroke-opacity="0.1" stroke-width="1.5"/>' +
        '<text x="200" y="174" text-anchor="middle" fill="#e6ecf5" font-family="Montserrat, sans-serif" font-size="16" letter-spacing="3" font-weight="600">BLEU</text>' +
        '<text x="200" y="194" text-anchor="middle" fill="#b7c2d4" font-family="Montserrat, sans-serif" font-size="9" letter-spacing="2">DE</text>' +
        '<text x="200" y="216" text-anchor="middle" fill="#e6ecf5" font-family="Montserrat, sans-serif" font-size="14" letter-spacing="3" font-weight="600">CHANEL</text>' +
        '</svg>'
      );
    }
    if (id === 'velvet-rose') {
      return (
        '<svg viewBox="0 0 400 340" width="100%" height="100%" role="img" aria-label="Omniscent Velvet Rose bottle">' +
        '<defs>' +
        '<radialGradient id="bgVelvet" cx="50%" cy="45%" r="65%"><stop offset="0%" stop-color="#3d2426"/><stop offset="100%" stop-color="#180e0f"/></radialGradient>' +
        '<linearGradient id="bottleVelvet" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ebb4b0"/><stop offset="55%" stop-color="#c87d7b"/><stop offset="100%" stop-color="#7c3c3e"/></linearGradient>' +
        '</defs>' +
        '<rect width="400" height="340" rx="20" fill="url(#bgVelvet)"/>' +
        '<circle cx="200" cy="180" r="110" fill="none" stroke="#d9918f" stroke-opacity="0.18" stroke-width="3"/>' +
        '<rect x="172" y="52" width="56" height="38" rx="6" fill="#d7a79f" stroke="#b4837b" stroke-width="1"/>' +
        '<rect x="138" y="96" width="124" height="180" rx="16" fill="url(#bottleVelvet)" stroke="#f6d8d4" stroke-opacity="0.6" stroke-width="2"/>' +
        '<rect x="154" y="146" width="92" height="70" rx="4" fill="#ffffff" fill-opacity="0.9" stroke="#c87d7b" stroke-width="1"/>' +
        '<text x="200" y="172" text-anchor="middle" fill="#1e1414" font-family="Cinzel, serif" font-size="11" letter-spacing="2" font-weight="700">OMNISCENT</text>' +
        '<text x="200" y="196" text-anchor="middle" fill="#8c3e41" font-family="Playfair Display, Georgia, serif" font-style="italic" font-size="13" font-weight="bold">Velvet Rose</text>' +
        '</svg>'
      );
    }
    if (id === 'oud-royale') {
      return (
        '<svg viewBox="0 0 400 340" width="100%" height="100%" role="img" aria-label="Omniscent Oud Royale bottle">' +
        '<defs>' +
        '<radialGradient id="bgOudR" cx="50%" cy="45%" r="65%"><stop offset="0%" stop-color="#eeded6"/><stop offset="100%" stop-color="#cfb6aa"/></radialGradient>' +
        '<linearGradient id="glassOudR" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#5a413a"/><stop offset="55%" stop-color="#382521"/><stop offset="100%" stop-color="#1d1210"/></linearGradient>' +
        '</defs>' +
        '<rect width="400" height="340" rx="20" fill="url(#bgOudR)"/>' +
        '<rect x="172" y="50" width="56" height="40" rx="5" fill="#d4af37" stroke="#b89428" stroke-width="1.2"/>' +
        '<rect x="134" y="96" width="132" height="180" rx="14" fill="url(#glassOudR)" stroke="#d4af37" stroke-width="2"/>' +
        '<rect x="156" y="146" width="88" height="74" rx="4" fill="#faf1ec" stroke="#c79e7a" stroke-width="1"/>' +
        '<text x="200" y="172" text-anchor="middle" fill="#231a18" font-family="Cinzel, serif" font-size="10" letter-spacing="2" font-weight="700">OMNISCENT</text>' +
        '<text x="200" y="192" text-anchor="middle" fill="#231a18" font-family="Montserrat, sans-serif" font-size="11" letter-spacing="2" font-weight="700">OUD</text>' +
        '<text x="200" y="210" text-anchor="middle" fill="#8b5a55" font-family="Playfair Display, Georgia, serif" font-style="italic" font-size="13">Royale</text>' +
        '</svg>'
      );
    }
    return '';
  }

  function getHydratedWishlist() {
    var saved = Store.getWishlist();
    var merged = [];
    for (var i = 0; i < saved.length; i++) {
      var product = Store.findFragrance(saved[i].productId);
      if (product) {
        var size = saved[i].size === '50ml' ? '50ml' : '100ml';
        merged.push({
          product: product,
          size: size,
          price: Store.getPriceForSize(product, size),
          addedAt: saved[i].addedAt
        });
      }
    }
    return merged;
  }

  function renderWishlist() {
    var grid = document.getElementById('wishlist-grid');
    var countHeading = document.getElementById('wishlist-count-label');
    if (!grid) return;

    var allSaved = getHydratedWishlist();
    if (countHeading) {
      countHeading.textContent = allSaved.length + (allSaved.length === 1 ? ' saved scent' : ' saved scents');
    }

    var query = state.search.trim().toLowerCase();
    var filtered = allSaved.filter(function (entry) {
      var catMatch = state.category === 'All' || entry.product.category === state.category;
      if (!catMatch) return false;
      if (!query) return true;
      return (
        entry.product.name.toLowerCase().indexOf(query) !== -1 ||
        entry.product.notes.top.toLowerCase().indexOf(query) !== -1 ||
        entry.product.notes.heart.toLowerCase().indexOf(query) !== -1
      );
    });

    if (state.sortBy === 'price-asc') {
      filtered.sort(function (a, b) { return a.price - b.price; });
    } else if (state.sortBy === 'price-desc') {
      filtered.sort(function (a, b) { return b.price - a.price; });
    }

    if (allSaved.length === 0) {
      grid.innerHTML =
        '<div class="empty-state" style="grid-column:1/-1">' +
        '<h3 class="section-heading" style="font-size:1.5rem">Your Wishlist is Empty</h3>' +
        '<p class="lead-text" style="margin:0 auto 1.25rem">Save your favorite Omniscent fragrances below to compare notes, switch bottle sizes, or unlock our 3-bottle Curator Bundle discount.</p>' +
        '<a href="#discover-more" class="btn btn-primary btn-sm">Browse Signature Scents</a>' +
        '</div>';
      renderSummary(allSaved);
      renderDiscoverCatalog();
      return;
    }

    if (filtered.length === 0) {
      grid.innerHTML =
        '<div class="empty-state" style="grid-column:1/-1">' +
        '<h3 class="section-heading" style="font-size:1.35rem">No saved scents match that filter</h3>' +
        '<p class="lead-text" style="margin:0 auto 1rem">Try resetting your category or search query.</p>' +
        '<button type="button" class="btn btn-outline btn-sm" id="reset-wish-filters">Reset Filters</button>' +
        '</div>';
      var resetBtn = document.getElementById('reset-wish-filters');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          state.category = 'All';
          state.search = '';
          var searchEl = document.getElementById('wishlist-search');
          if (searchEl) searchEl.value = '';
          syncCategoryPills();
          renderWishlist();
        });
      }
      renderSummary(allSaved);
      renderDiscoverCatalog();
      return;
    }

    grid.innerHTML = filtered
      .map(function (entry) {
        var p = entry.product;
        return (
          '<article class="scent-card">' +
          '<div class="scent-thumb">' +
          getBottleSvg(p.id) +
          '<span class="scent-tag">' + Store.escapeHtml(p.category) + '</span>' +
          '<button type="button" class="scent-heart-btn" aria-label="Remove ' + Store.escapeHtml(p.name) + ' from wishlist" data-remove-wish="' + Store.escapeHtml(p.id) + '">♥</button>' +
          '</div>' +
          '<div class="scent-title-row">' +
          '<h3 class="scent-name">' + Store.escapeHtml(p.name) + '</h3>' +
          '<span class="scent-price">' + Store.formatPKR(entry.price) + '</span>' +
          '</div>' +
          '<p class="scent-notes-mini">' + Store.escapeHtml(p.concentration) + ' · ' + Store.escapeHtml(p.notes.top) + '</p>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem">' +
          '<div class="size-toggle-group" role="group" aria-label="Bottle size for ' + Store.escapeHtml(p.name) + '">' +
          '<button type="button" class="size-chip ' + (entry.size === '50ml' ? 'active' : '') + '" data-wish-size="50ml" data-product-id="' + Store.escapeHtml(p.id) + '">50ml</button>' +
          '<button type="button" class="size-chip ' + (entry.size === '100ml' ? 'active' : '') + '" data-wish-size="100ml" data-product-id="' + Store.escapeHtml(p.id) + '">100ml</button>' +
          '</div>' +
          '<button type="button" class="btn btn-outline btn-sm" data-notes-modal="' + Store.escapeHtml(p.id) + '">Notes</button>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-sm" data-move-cart="' + Store.escapeHtml(p.id) + '">Move to Bag →</button>' +
          '</article>'
        );
      })
      .join('');

    renderSummary(allSaved);
    renderDiscoverCatalog();
  }

  function renderSummary(savedEntries) {
    var subtotal = 0;
    for (var i = 0; i < savedEntries.length; i++) {
      subtotal += savedEntries[i].price;
    }

    // Automatic 10% Curator Bundle if 3+ items, or applied promo code (whichever is better)
    var discount = 0;
    var discountLabel = 'Bundle / Promo Discount';
    if (savedEntries.length >= 3) {
      discount = Math.round(subtotal * 0.10);
      discountLabel = '3+ Scents Bundle (10% Off)';
    } else if (state.promoCode && PROMO_CODES[state.promoCode]) {
      var promo = PROMO_CODES[state.promoCode];
      discount = Math.round(subtotal * promo.rate);
      discountLabel = promo.label;
    }

    var afterDiscount = Math.max(0, subtotal - discount);
    var shipping = 0; // Complimentary delivery on wishlist summary
    var finalTotal = afterDiscount + shipping;

    var subEl = document.getElementById('summary-subtotal');
    var discLabelEl = document.getElementById('summary-discount-label');
    var discValEl = document.getElementById('summary-discount');
    var shipEl = document.getElementById('summary-shipping');
    var totalEl = document.getElementById('summary-total');
    var bundleHintEl = document.getElementById('bundle-hint');
    var moveAllBtn = document.getElementById('move-all-btn');
    var clearBtn = document.getElementById('clear-wishlist-btn');

    if (subEl) subEl.textContent = Store.formatPKR(subtotal);
    if (discLabelEl) discLabelEl.textContent = discountLabel;
    if (discValEl) discValEl.textContent = '-' + Store.formatPKR(discount);
    if (shipEl) shipEl.textContent = afterDiscount === 0 ? 'Rs. 0' : 'Complimentary';
    if (totalEl) totalEl.textContent = Store.formatPKR(finalTotal);

    if (bundleHintEl) {
      if (savedEntries.length === 0) {
        bundleHintEl.textContent = 'Save 3 fragrances to unlock an automatic 10% Curator Bundle discount.';
      } else if (savedEntries.length < 3) {
        var needed = 3 - savedEntries.length;
        bundleHintEl.textContent = 'Add ' + needed + ' more ' + (needed === 1 ? 'scent' : 'scents') + ' to unlock 10% off automatically (or try code OMNI10).';
      } else {
        bundleHintEl.textContent = 'Curator Bundle unlocked! You save ' + Store.formatPKR(discount) + ' on your saved collection.';
      }
    }

    if (moveAllBtn) moveAllBtn.disabled = savedEntries.length === 0;
    if (clearBtn) clearBtn.disabled = savedEntries.length === 0;
  }

  function renderDiscoverCatalog() {
    var container = document.getElementById('discover-grid');
    if (!container) return;

    // Display the six fragrances ending with Unisex Velvet Rose and Oud Royale
    container.innerHTML = Store.FRAGRANCES.map(function (p) {
      var saved = Store.isWishlisted(p.id);
      return (
        '<article class="scent-card">' +
        '<div class="scent-thumb">' +
        getBottleSvg(p.id) +
        '<span class="scent-tag">' + Store.escapeHtml(p.category) + '</span>' +
        '</div>' +
        '<div class="scent-title-row">' +
        '<h3 class="scent-name" style="font-size:1.02rem">' + Store.escapeHtml(p.name) + '</h3>' +
        '<span class="scent-price">' + Store.formatPKR(p.price100) + '</span>' +
        '</div>' +
        '<p class="scent-notes-mini">' + Store.escapeHtml(p.notes.top) + '</p>' +
        '<button type="button" class="btn ' + (saved ? 'btn-soft' : 'btn-outline') + ' btn-sm" data-toggle-wish="' + Store.escapeHtml(p.id) + '">' +
        (saved ? '♥ Saved in Wishlist' : '♡ Save to Wishlist') +
        '</button>' +
        '</article>'
      );
    }).join('');
  }

  function removeWishlistItem(productId) {
    var list = Store.getWishlist();
    var removedItem = null;
    var next = [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].productId === productId) {
        removedItem = list[i];
      } else {
        next.push(list[i]);
      }
    }
    if (!removedItem) return;
    Store.saveWishlist(next);
    renderWishlist();

    var product = Store.findFragrance(productId);
    Store.showToast(
      (product ? product.name : 'Scent') + ' removed from wishlist.',
      'Undo',
      function () {
        var current = Store.getWishlist();
        current.unshift(removedItem);
        Store.saveWishlist(current);
        renderWishlist();
      }
    );
  }

  function openNotesModal(productId) {
    var p = Store.findFragrance(productId);
    var modal = document.getElementById('notes-modal');
    var title = document.getElementById('notes-modal-title');
    var body = document.getElementById('notes-modal-body');
    if (!p || !modal || !title || !body) return;

    title.textContent = p.name + ' — Fragrance Pyramid';
    body.innerHTML =
      '<p class="lead-text" style="margin-bottom:1rem">' + Store.escapeHtml(p.category) + ' · ' + Store.escapeHtml(p.concentration) + '</p>' +
      '<div class="soft-surface" style="display:grid;gap:0.75rem">' +
      '<div><strong>Top Notes:</strong> <span class="lead-text">' + Store.escapeHtml(p.notes.top) + '</span></div>' +
      '<div><strong>Heart Notes:</strong> <span class="lead-text">' + Store.escapeHtml(p.notes.heart) + '</span></div>' +
      '<div><strong>Base Notes:</strong> <span class="lead-text">' + Store.escapeHtml(p.notes.base) + '</span></div>' +
      '</div>' +
      '<p class="lead-text" style="font-size:0.84rem;margin-top:1rem">Available in 50ml (' + Store.formatPKR(p.price50) + ') and 100ml (' + Store.formatPKR(p.price100) + ').</p>';

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeNotesModal() {
    var modal = document.getElementById('notes-modal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function syncCategoryPills() {
    var pills = document.querySelectorAll('[data-wish-cat]');
    for (var i = 0; i < pills.length; i++) {
      pills[i].classList.toggle('active', pills[i].getAttribute('data-wish-cat') === state.category);
    }
  }

  function bindEvents() {
    // Category pills
    var pills = document.querySelectorAll('[data-wish-cat]');
    for (var i = 0; i < pills.length; i++) {
      pills[i].addEventListener('click', function () {
        state.category = this.getAttribute('data-wish-cat');
        syncCategoryPills();
        renderWishlist();
      });
    }

    // Sort select
    var sortSelect = document.getElementById('wishlist-sort');
    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        state.sortBy = sortSelect.value;
        renderWishlist();
      });
    }

    // Search input
    var searchInput = document.getElementById('wishlist-search');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.search = searchInput.value;
        renderWishlist();
      });
    }

    // Promo code form
    var promoForm = document.getElementById('promo-form');
    var promoInput = document.getElementById('promo-input');
    var promoMsg = document.getElementById('promo-message');
    if (promoForm && promoInput && promoMsg) {
      promoForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var code = promoInput.value.trim().toUpperCase();
        if (!code) {
          promoMsg.textContent = 'Enter a promo code (try OMNI10 or WELCOME5).';
          promoMsg.style.color = 'var(--danger)';
          return;
        }
        if (!PROMO_CODES[code]) {
          promoMsg.textContent = 'Code "' + code + '" is invalid. Valid codes: OMNI10, WELCOME5.';
          promoMsg.style.color = 'var(--danger)';
          return;
        }
        state.promoCode = code;
        promoMsg.textContent = PROMO_CODES[code].label + ' applied!';
        promoMsg.style.color = 'var(--success)';
        renderSummary(getHydratedWishlist());
      });
    }

    // Move all to bag
    var moveAllBtn = document.getElementById('move-all-btn');
    if (moveAllBtn) {
      moveAllBtn.addEventListener('click', function () {
        var saved = Store.getWishlist();
        if (saved.length === 0) return;
        for (var i = 0; i < saved.length; i++) {
          Store.addToCart(saved[i].productId, saved[i].size, 1);
        }
        Store.saveWishlist([]);
        renderWishlist();
        Store.showToast(saved.length + ' saved fragrance(s) moved to your bag.');
      });
    }

    // Clear wishlist
    var clearBtn = document.getElementById('clear-wishlist-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        var backup = Store.getWishlist();
        if (backup.length === 0) return;
        Store.saveWishlist([]);
        renderWishlist();
        Store.showToast('Wishlist cleared.', 'Undo', function () {
          Store.saveWishlist(backup);
          renderWishlist();
        });
      });
    }

    // Share wishlist link
    var shareBtn = document.getElementById('share-wishlist-btn');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        var url = window.location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () {
            Store.showToast('Wishlist link copied to clipboard.');
          });
        } else {
          Store.showToast('Wishlist URL ready to share: ' + url);
        }
      });
    }

    // Delegated card actions
    document.addEventListener('click', function (event) {
      var removeId = event.target.getAttribute('data-remove-wish');
      if (removeId) {
        removeWishlistItem(removeId);
        return;
      }

      var sizeChoice = event.target.getAttribute('data-wish-size');
      if (sizeChoice) {
        var pid = event.target.getAttribute('data-product-id');
        var list = Store.getWishlist();
        for (var i = 0; i < list.length; i++) {
          if (list[i].productId === pid) {
            list[i].size = sizeChoice;
            break;
          }
        }
        Store.saveWishlist(list);
        renderWishlist();
        return;
      }

      var moveId = event.target.getAttribute('data-move-cart');
      if (moveId) {
        var current = Store.getWishlist();
        var size = '100ml';
        for (var k = 0; k < current.length; k++) {
          if (current[k].productId === moveId) {
            size = current[k].size;
            break;
          }
        }
        Store.addToCart(moveId, size, 1);
        var filtered = current.filter(function (item) {
          return item.productId !== moveId;
        });
        Store.saveWishlist(filtered);
        renderWishlist();
        var prod = Store.findFragrance(moveId);
        Store.showToast((prod ? prod.name : 'Item') + ' (' + size + ') moved to bag.');
        return;
      }

      var notesId = event.target.getAttribute('data-notes-modal');
      if (notesId) {
        openNotesModal(notesId);
        return;
      }

      var toggleId = event.target.getAttribute('data-toggle-wish');
      if (toggleId) {
        var added = Store.toggleWishlist(toggleId, '100ml');
        renderWishlist();
        var item = Store.findFragrance(toggleId);
        Store.showToast((item ? item.name : 'Scent') + (added ? ' saved to wishlist.' : ' removed from wishlist.'));
      }
    });

    // Notes modal close
    var closeBtn = document.getElementById('notes-modal-close');
    var backdrop = document.getElementById('notes-modal');
    if (closeBtn) closeBtn.addEventListener('click', closeNotesModal);
    if (backdrop) {
      backdrop.addEventListener('click', function (event) {
        if (event.target === backdrop) closeNotesModal();
      });
    }
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeNotesModal();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    Store.initSharedShell();
    renderWishlist();
    bindEvents();
  });
})();