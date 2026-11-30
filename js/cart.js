/**
 * OMNISCENT — Shopping Bag & Pricing Logic Engine (Rs.)
 * Persists cart items in localStorage (`omniscent_cart_items`) and syncs `omniscent_cart_count`
 * so the header badge remains consistent with the homepage and shop.html.
 */

(function (global) {
  "use strict";

  const CART_KEY = "omniscent_cart_items";
  const CART_COUNT_KEY = "omniscent_cart_count";
  const PROMO_KEY = "omniscent_promo";
  const FREE_SHIPPING_THRESHOLD = 25000;
  const STANDARD_SHIPPING_FEE = 1000;
  const TAX_RATE = 0.05;
  const MAX_QTY_PER_LINE = 10;

  const PROMO_CODES = {
    OMNI10: {
      code: "OMNI10",
      rate: 0.1,
      minSubtotal: 0,
      label: "10% Atelier Welcome"
    },
    FIRST15: {
      code: "FIRST15",
      rate: 0.15,
      minSubtotal: 30000,
      label: "15% First Order (Rs. 30,000+)"
    },
    NICHE20: {
      code: "NICHE20",
      rate: 0.2,
      minSubtotal: 50000,
      label: "20% Collector Reserve (Rs. 50,000+)"
    }
  };

  function getCart() {
    const items = global.OmniscentMemory.readStorage(CART_KEY, []);
    if (!Array.isArray(items)) return [];
    return items.filter(function (line) {
      return line && typeof line === "object";
    }).map(function (line) {
      const ml = Number(line.ml) || parseInt(line.size, 10) || 50;
      const quantity = Number(line.quantity) || Number(line.qty) || 1;
      return Object.assign({}, line, {
        productId: line.productId || line.id,
        ml: ml,
        quantity: quantity
      });
    });
  }

  function saveCart(items) {
    const savedItems = items.map(function (line) {
      const product = global.OmniscentCatalog.getProductById(line.productId);
      const ml = Number(line.ml) || parseInt(line.size, 10) || 50;
      const quantity = Number(line.quantity) || Number(line.qty) || 1;
      const image = line.img || (product && product.image) || "";
      return Object.assign({}, line, {
        cartId: line.cartId || line.productId + "-" + ml + "ml",
        productId: line.productId,
        name: line.name || (product && product.name) || "Fragrance",
        brand: line.brand || (product && product.brand) || "OMNISCENT",
        img: image.split("/").pop(),
        size: ml + "ml",
        price: Number(line.price) || (product && global.OmniscentCatalog.getPriceForSize(product, ml)) || 0,
        qty: quantity,
        ml: ml,
        quantity: quantity
      });
    });
    global.OmniscentMemory.writeStorage(CART_KEY, savedItems);
    const totalCount = savedItems.reduce(function (sum, line) {
      return sum + (Number(line.qty) || 0);
    }, 0);
    try {
      global.localStorage.setItem(CART_COUNT_KEY, String(totalCount));
    } catch (e) {}
    return items;
  }

  function getSavedPromo() {
    return global.OmniscentMemory.readStorage(PROMO_KEY, "");
  }

  function savePromo(code) {
    global.OmniscentMemory.writeStorage(PROMO_KEY, code || "");
  }

  function addItem(productId, ml, quantity) {
    const product = global.OmniscentCatalog.getProductById(productId);
    if (!product) {
      return { ok: false, error: "Fragrance not found in catalog." };
    }
    if (product.stock <= 0) {
      return { ok: false, error: product.name + " is currently out of stock." };
    }

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY_PER_LINE) {
      return { ok: false, error: "Quantity must be a whole number between 1 and " + MAX_QTY_PER_LINE + "." };
    }

    const sizeMl = Number(ml) || 50;
    const cart = getCart();
    const existing = cart.find(function (line) {
      return line.productId === productId && Number(line.ml) === sizeMl;
    });

    const newQty = existing ? existing.quantity + qty : qty;
    const stockCap = Math.min(product.stock, MAX_QTY_PER_LINE);
    if (newQty > stockCap) {
      return {
        ok: false,
        error: "Only " + stockCap + " bottle(s) of " + product.name + " available for this order."
      };
    }

    if (existing) {
      existing.quantity = newQty;
    } else {
      cart.push({
        productId: productId,
        ml: sizeMl,
        quantity: qty,
        name: product.name,
        brand: product.brand,
        price: global.OmniscentCatalog.getPriceForSize(product, sizeMl),
        img: product.image
      });
    }

    saveCart(cart);
    return { ok: true, cart: cart, product: product, ml: sizeMl, quantity: qty };
  }

  function updateQuantity(productId, ml, nextQty) {
    const qty = Number(nextQty);
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY_PER_LINE) {
      return { ok: false, error: "Enter a whole number between 1 and " + MAX_QTY_PER_LINE + "." };
    }

    const product = global.OmniscentCatalog.getProductById(productId);
    const maxAllowed = product ? Math.min(product.stock, MAX_QTY_PER_LINE) : MAX_QTY_PER_LINE;
    if (qty > maxAllowed) {
      return { ok: false, error: "Maximum available stock for this item is " + maxAllowed + "." };
    }

    const cart = getCart().map(function (line) {
      if (line.productId === productId && Number(line.ml) === Number(ml)) {
        return Object.assign({}, line, { quantity: qty, qty: qty });
      }
      return line;
    });
    saveCart(cart);
    return { ok: true, cart: cart };
  }

  function removeItem(productId, ml) {
    const cart = getCart().filter(function (line) {
      return !(line.productId === productId && Number(line.ml) === Number(ml));
    });
    saveCart(cart);
    return cart;
  }

  function clearCart() {
    saveCart([]);
    savePromo("");
    return [];
  }

  function validatePromoCode(rawCode, subtotal) {
    const normalized = String(rawCode || "").trim().toUpperCase();
    if (!normalized) {
      return { ok: false, error: "Please enter a promo code (try OMNI10, FIRST15, or NICHE20)." };
    }
    const rule = PROMO_CODES[normalized];
    if (!rule) {
      return { ok: false, error: 'Code "' + normalized + '" is not recognized. Try OMNI10, FIRST15, or NICHE20.' };
    }
    if (subtotal < rule.minSubtotal) {
      return {
        ok: false,
        error: normalized + " requires a minimum subtotal of " + global.OmniscentCatalog.formatCurrency(rule.minSubtotal) + "."
      };
    }
    return { ok: true, rule: rule };
  }

  function calculateSummary() {
    const cart = getCart();
    let totalBottles = 0;
    let totalMl = 0;
    let subtotal = 0;

    const lines = cart
      .map(function (line) {
        const product = global.OmniscentCatalog.getProductById(line.productId);
        if (!product) return null;
        const unitPrice = global.OmniscentCatalog.getPriceForSize(product, line.ml);
        const lineTotal = unitPrice * line.quantity;
        totalBottles += line.quantity;
        totalMl += Number(line.ml) * line.quantity;
        subtotal += lineTotal;
        return {
          product: product,
          ml: Number(line.ml),
          quantity: line.quantity,
          unitPrice: unitPrice,
          lineTotal: lineTotal
        };
      })
      .filter(Boolean);

    let tierDiscountRate = 0;
    let tierLabel = "";
    if (totalBottles >= 3) {
      tierDiscountRate = 0.15;
      tierLabel = "15% Collector Trio Privilege";
    } else if (totalBottles === 2) {
      tierDiscountRate = 0.1;
      tierLabel = "10% Duo Privilege";
    }
    const tierDiscountAmount = Math.round(subtotal * tierDiscountRate);

    const savedCode = getSavedPromo();
    let promoDiscountAmount = 0;
    let promoLabel = "";
    let activePromoCode = "";
    if (savedCode) {
      const check = validatePromoCode(savedCode, subtotal);
      if (check.ok) {
        promoDiscountAmount = Math.round(subtotal * check.rule.rate);
        promoLabel = check.rule.code + " (" + check.rule.label + ")";
        activePromoCode = check.rule.code;
      }
    }

    let discountAmount = 0;
    let discountReason = "No discount applied";
    if (promoDiscountAmount > tierDiscountAmount) {
      discountAmount = promoDiscountAmount;
      discountReason = promoLabel;
    } else if (tierDiscountAmount > 0) {
      discountAmount = tierDiscountAmount;
      discountReason = tierLabel;
    }

    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const shipping =
      lines.length === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : STANDARD_SHIPPING_FEE;
    const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal);
    const shippingProgressPct = Math.min(100, Math.round((discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100));
    const estimatedTax = Math.round(discountedSubtotal * TAX_RATE);
    const grandTotal = discountedSubtotal + shipping + estimatedTax;

    return {
      lines: lines,
      totalBottles: totalBottles,
      totalMl: totalMl,
      subtotal: subtotal,
      discountAmount: discountAmount,
      discountReason: discountReason,
      activePromoCode: activePromoCode,
      discountedSubtotal: discountedSubtotal,
      shipping: shipping,
      remainingForFreeShipping: remainingForFreeShipping,
      shippingProgressPct: shippingProgressPct,
      estimatedTax: estimatedTax,
      grandTotal: grandTotal
    };
  }

  global.OmniscentCart = {
    FREE_SHIPPING_THRESHOLD: FREE_SHIPPING_THRESHOLD,
    MAX_QTY_PER_LINE: MAX_QTY_PER_LINE,
    getCart: getCart,
    getSavedPromo: getSavedPromo,
    savePromo: savePromo,
    addItem: addItem,
    updateQuantity: updateQuantity,
    removeItem: removeItem,
    clearCart: clearCart,
    validatePromoCode: validatePromoCode,
    calculateSummary: calculateSummary
  };
})(window);
/*
 * ==========================================================================
 * OMNISCENT — Page 11: Shopping Bag / Cart
 * Script: js/cart.js
 * Language: JavaScript (ECMAScript 6+)
 *
 * Modules:
 *  A. State & Persistence   — load/save cart items in localStorage
 *  B. Render Cart           — dynamically build item rows / empty state
 *  C. Quantity Controls     — +/− buttons with live subtotal recalculation
 *  D. Invalid Quantity Guard— clamp at 1, show error message
 *  E. Remove Item           — splice item, re-render, show empty state
 *  F. Order Summary         — subtotal + total live calculation
 *  G. Checkout              — validate → show confirmed screen → clear cart
 *  H. Add-to-Cart Bridge    — window.omniscentAddToCart() hook for script.js
 *  I. Status Banner         — inline success/error feedback messages
 *  J. Navigation            — sticky header, mobile drawer, search fallback
 *  K. Newsletter            — email validation + feedback
 *
 * localStorage keys used:
 *   omniscent_cart_items  — JSON array of cart item objects
 *   omniscent_cart_count  — integer: total quantity (synced to nav badge)
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
    'use strict';


    /* ==========================================================================
       CONSTANTS & CONFIGURATION
       ========================================================================== */
    const STORAGE_KEY_ITEMS = 'omniscent_cart_items';
    const STORAGE_KEY_COUNT = 'omniscent_cart_count';
    const MAX_QTY           = 10;
    const MIN_QTY           = 1;

    // Resolve image path prefix (matches script.js logic)
    const isSubdirectory = window.location.pathname.includes('/Pages/') ||
                           window.location.pathname.includes('\\Pages\\') ||
                           Boolean(document.querySelector('link[href^="../"]'));
    const IMG_PREFIX = isSubdirectory ? '../images/' : 'images/';


    /* ==========================================================================
       DOM REFERENCES
       ========================================================================== */
    const cartLayout          = document.getElementById('cartLayout');
    const cartItemsHeader     = document.getElementById('cartItemsHeader');
    const cartRule            = document.querySelector('.cart-rule');
    const cartItemsList       = document.getElementById('cartItemsList');
    const cartEmptyState      = document.getElementById('cartEmptyState');
    const cartSummaryCol      = document.getElementById('cartSummaryCol');
    const cartContinueRow     = document.getElementById('cartContinueRow');
    const cartItemsCountLabel = document.getElementById('cartItemsCountLabel');
    const summarySubtotal     = document.getElementById('summarySubtotal');
    const summaryTotal        = document.getElementById('summaryTotal');
    const checkoutBtn         = document.getElementById('checkoutBtn');
    const cartSection         = document.getElementById('cartSection');
    const cartConfirmedSection= document.getElementById('cartConfirmedSection');
    const confirmedTotal      = document.getElementById('confirmedTotal');
    const statusBanner        = document.getElementById('cartStatusBanner');
    const navCartCount        = document.getElementById('cartCount');


    /* ==========================================================================
       MODULE A: STATE & PERSISTENCE
       ========================================================================== */
    let cartItems = [];

    /**
     * Compute total quantity directly from saved items and sync to badge & count key
     * @returns {number}
     */
    const syncBadge = () => {
        const totalQty = cartItems.reduce((sum, item) => sum + (parseInt(item.qty, 10) || 0), 0);
        try {
            localStorage.setItem(STORAGE_KEY_COUNT, String(totalQty));
        } catch (e) {}

        if (navCartCount) {
            navCartCount.textContent = totalQty;
        }
        return totalQty;
    };

    /**
     * Load cart items array from localStorage.
     * Falls back to [] on parse errors or private-browsing restrictions.
     * Immediately syncs header badge to match actual stored items.
     */
    const loadCart = () => {
        try {
            let raw = localStorage.getItem(STORAGE_KEY_ITEMS);
            if (raw === null) raw = localStorage.getItem('omniscent_cart');
            const parsed = raw ? JSON.parse(raw) : [];
            cartItems = Array.isArray(parsed) ? parsed.filter(i => i && typeof i === 'object').map(item => {
                const productId = String(item.productId || item.id || item.name || '');
                const size = String(item.size || ((Number(item.ml) || 50) + 'ml')).replace(/\s+/g, '');
                const qty = Math.max(1, Math.min(MAX_QTY, parseInt(item.qty || item.quantity, 10) || 1));
                return {
                    ...item,
                    cartId: item.cartId || productId + '-' + size,
                    productId: productId,
                    name: item.name || productId || 'Fragrance',
                    brand: item.brand || 'OMNISCENT',
                    img: String(item.img || item.image || '').split('/').pop(),
                    size: size,
                    price: Number(item.price || item.unitPrice) || 0,
                    qty: qty
                };
            }) : [];
            localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(cartItems));
            localStorage.removeItem('omniscent_cart');
        } catch (e) {
            cartItems = [];
        }
        syncBadge();
    };

    /**
     * Persist cart items to localStorage and sync the global nav badge count.
     */
    const saveCart = () => {
        try {
            localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(cartItems));
        } catch (e) {
            // Sandboxed / private browsing — fail silently
        }
        syncBadge();
    };


    /* ==========================================================================
       HELPERS
       ========================================================================== */
    /**
     * Format a number as Pakistani Rupee string.
     * e.g. 4500 → "Rs. 4,500"
     */
    const formatPrice = (n) => {
        const num = Math.round(n);
        return 'Rs. ' + num.toLocaleString('en-PK');
    };

    /**
     * Generate a stable cart-item key from product id + size.
     * Allows the same fragrance in two sizes to be separate rows.
     */
    const makeCartId = (productId, size) => `${productId}-${size}`;


    /* ==========================================================================
       MODULE I: STATUS BANNER
       ========================================================================== */
    let statusTimeout = null;

    /**
     * Show an inline status banner above the cart layout.
     * @param {string} message
     * @param {'success'|'error'} type
     */
    const showStatus = (message, type = 'success') => {
        if (!statusBanner) return;
        statusBanner.textContent = message;
        statusBanner.className = `cart-status-banner cart-status-${type} active`;
        clearTimeout(statusTimeout);
        statusTimeout = setTimeout(() => {
            statusBanner.classList.remove('active');
        }, 3200);
    };


    /* ==========================================================================
       MODULE F: ORDER SUMMARY CALCULATION
       ========================================================================== */
    /**
     * Recalculate subtotal + total from current cartItems and update DOM.
     * @returns {number} computed subtotal (= total; delivery calculated at checkout)
     */
    const calcTotals = () => {
        const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
        if (summarySubtotal) summarySubtotal.textContent = formatPrice(subtotal);
        if (summaryTotal)    summaryTotal.textContent    = formatPrice(subtotal);
        return subtotal;
    };


    /* ==========================================================================
       MODULE B: RENDER CART
       ========================================================================== */
    /**
     * Full re-render of the cart items list.
     * Toggles empty-state vs filled-state visibility.
     * Called after every state mutation (add, update qty, remove).
     */
    const renderCart = () => {
        // Only run on the cart page (guard for other pages that might load this script)
        if (!cartItemsList) return;

        const hasItems = cartItems.length > 0;

        // Toggle visibility of main sections
        if (cartLayout)       cartLayout.classList.toggle('is-empty', !hasItems);
        if (cartItemsHeader)  cartItemsHeader.style.display  = hasItems ? 'flex'  : 'none';
        if (cartRule)         cartRule.style.display         = hasItems ? 'block' : 'none';
        cartItemsList.style.display   = hasItems ? 'flex'  : 'none';
        if (cartEmptyState)   cartEmptyState.style.display   = hasItems ? 'none'  : 'flex';
        if (cartSummaryCol)   cartSummaryCol.style.display   = hasItems ? ''      : 'none';
        if (cartContinueRow)  cartContinueRow.style.display  = hasItems ? 'block' : 'none';

        // Update item count label and sync badge
        const totalQty = syncBadge();
        if (cartItemsCountLabel) {
            cartItemsCountLabel.textContent = `${totalQty} item${totalQty !== 1 ? 's' : ''}`;
        }

        // Build item rows
        cartItemsList.innerHTML = '';
        cartItems.forEach(item => {
            const li = document.createElement('li');
            li.className = 'cart-item';
            li.dataset.cartId = item.cartId;

            li.innerHTML = `
                <div class="cart-item-img-wrap">
                    <img
                        src="${IMG_PREFIX}${item.img}"
                        alt="${escapeHTML(item.name)}"
                        class="cart-item-img"
                        onerror="this.style.display='none'; this.parentElement.classList.add('no-img');">
                </div>

                <div class="cart-item-info">
                    <p class="cart-item-brand">${escapeHTML(item.brand)}</p>
                    <h3 class="cart-item-name">${escapeHTML(item.name)}</h3>
                    <p class="cart-item-meta">${escapeHTML(item.size)} &middot; Eau de Parfum</p>
                    <p class="cart-item-unit-price">${formatPrice(item.price)} each</p>
                </div>

                <div class="cart-item-actions">
                    <p class="cart-item-line-total">${formatPrice(item.price * item.qty)}</p>

                    <div class="qty-stepper" role="group" aria-label="Quantity for ${escapeHTML(item.name)}">
                        <button class="qty-btn qty-minus"
                                data-id="${item.cartId}"
                                aria-label="Decrease quantity of ${escapeHTML(item.name)}"
                                ${item.qty <= MIN_QTY ? 'aria-disabled="true"' : ''}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                 stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
                                <line x1="5" y1="12" x2="19" y2="12"/>
                            </svg>
                        </button>
                        <span class="qty-value" aria-label="Quantity: ${item.qty}">${item.qty}</span>
                        <button class="qty-btn qty-plus"
                                data-id="${item.cartId}"
                                aria-label="Increase quantity of ${escapeHTML(item.name)}"
                                ${item.qty >= MAX_QTY ? 'aria-disabled="true"' : ''}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                 stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
                                <line x1="12" y1="5" x2="12" y2="19"/>
                                <line x1="5" y1="12" x2="19" y2="12"/>
                            </svg>
                        </button>
                    </div>

                    <button class="cart-item-remove"
                            data-id="${item.cartId}"
                            aria-label="Remove ${escapeHTML(item.name)} from your bag">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                             stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"
                             aria-hidden="true">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6l-1 14H6L5 6"/>
                            <path d="M10 11v6"/><path d="M14 11v6"/>
                            <path d="M9 6V4h6v2"/>
                        </svg>
                        Remove
                    </button>
                </div>
            `;

            cartItemsList.appendChild(li);
        });

        // Recalculate totals and bind controls
        calcTotals();
        bindCartControls();
    };

    /**
     * Basic HTML-escape to prevent XSS when injecting user/data strings into innerHTML.
     */
    const escapeHTML = (str) => {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    };


    /* ==========================================================================
       MODULES C, D, E: QUANTITY CONTROLS & REMOVE
       ========================================================================== */
    /**
     * Attach click listeners to all quantity and remove buttons.
     * Called after every renderCart() to rebind freshly created DOM nodes.
     */
    const bindCartControls = () => {

        // ---- Decrease quantity (Module C/D) ----
        document.querySelectorAll('.qty-minus').forEach(btn => {
            btn.addEventListener('click', () => {
                const cartId = btn.dataset.id;
                const item   = cartItems.find(i => i.cartId === cartId);
                if (!item) return;

                // Module D: Invalid quantity guard — do not allow below minimum
                if (item.qty <= MIN_QTY) {
                    showStatus(
                        'Quantity cannot be zero or less. Use Remove to delete this item.',
                        'error'
                    );
                    return;
                }

                // Module C: Decrease and update
                item.qty--;
                saveCart();
                renderCart();
                showStatus('Quantity updated successfully!', 'success');
            });
        });

        // ---- Increase quantity (Module C) ----
        document.querySelectorAll('.qty-plus').forEach(btn => {
            btn.addEventListener('click', () => {
                const cartId = btn.dataset.id;
                const item   = cartItems.find(i => i.cartId === cartId);
                if (!item) return;

                if (item.qty >= MAX_QTY) {
                    showStatus(`Maximum quantity is ${MAX_QTY} per item.`, 'error');
                    return;
                }

                item.qty++;
                saveCart();
                renderCart();
                showStatus('Quantity updated successfully!', 'success');
            });
        });

        // ---- Remove item (Module E) ----
        document.querySelectorAll('.cart-item-remove').forEach(btn => {
            btn.addEventListener('click', () => {
                const cartId = btn.dataset.id;
                const item   = cartItems.find(i => i.cartId === cartId);
                const name   = item ? item.name : 'Item';

                // Animate the row out before removing
                const row = btn.closest('.cart-item');
                if (row) {
                    row.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
                    row.style.opacity    = '0';
                    row.style.transform  = 'translateX(-16px)';
                    setTimeout(() => {
                        cartItems = cartItems.filter(i => i.cartId !== cartId);
                        saveCart();
                        renderCart();
                    }, 240);
                } else {
                    cartItems = cartItems.filter(i => i.cartId !== cartId);
                    saveCart();
                    renderCart();
                }

                showStatus(`"${name}" removed from your bag.`, 'success');
            });
        });
    };


    /* ==========================================================================
       MODULE G: CHECKOUT
       ========================================================================== */
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cartItems.length === 0) {
                showStatus('Your bag is empty. Add some fragrances first!', 'error');
                return;
            }
            window.location.href = '12.  checkout-flow.html';
        });
    }


    /* ==========================================================================
       MODULE H: GLOBAL ADD-TO-CART BRIDGE
       Defines window.omniscentAddToCart so that script.js (which handles the
       Quick-View modal and grid Add-to-Bag buttons on other pages) can persist
       full item data to localStorage whenever a product is added to the bag.
       This function is safe to call from any page — it only updates localStorage
       and refreshes the cart render if the user is currently on the cart page.
       ========================================================================== */

    /**
     * Add or merge an item into the cart.
     * Called by script.js via the window.omniscentAddToCart hook.
     *
     * @param {{
     *   productId: number,
     *   name:      string,
     *   brand:     string,
     *   img:       string,   — filename only (e.g. "product-signature-rose.png")
     *   size:      string,   — e.g. "50ml" | "100ml"
     *   price:     number,   — price in PKR for the selected size
     *   qty:       number    — quantity being added
     * }} item
     */
    window.omniscentAddToCart = (item) => {
        // Load fresh from storage in case another page has updated it
        loadCart();

        const cartId   = makeCartId(item.productId, item.size);
        const existing = cartItems.find(i => i.cartId === cartId);

        if (existing) {
            // Merge quantities, clamped to MAX_QTY
            existing.qty = Math.min(existing.qty + (parseInt(item.qty, 10) || 1), MAX_QTY);
        } else {
            cartItems.push({
                cartId,
                productId: item.productId,
                name:      item.name,
                brand:     item.brand,
                img:       item.img,
                size:      item.size,
                price:     item.price,
                qty:      Math.min(parseInt(item.qty, 10) || 1, MAX_QTY)
            });
        }

        saveCart();

        // If we're on the cart page, re-render immediately
        if (cartItemsList) {
            renderCart();
            showStatus(`"${item.name}" added to your bag!`, 'success');
        }
    };

    window.omniscentOnCartUpdated = () => {
        loadCart();
        renderCart();
    };


    /* ==========================================================================
       MODULE J: NAVIGATION — Sticky header, mobile drawer, search fallback
       Guards prevent double-binding when script.js also runs on the same page.
       ========================================================================== */

    // Sticky header scroll effect
    const siteHeader = document.getElementById('siteHeader');
    if (siteHeader && !siteHeader.dataset.cartScrollBound) {
        siteHeader.dataset.cartScrollBound = 'true';
        const handleScroll = () => {
            siteHeader.classList.toggle('scrolled', window.scrollY > 40);
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
    }

    // Mobile navigation drawer toggle
    const navToggle = document.getElementById('navToggle');
    const mobileNav = document.getElementById('mobileNav');
    if (navToggle && mobileNav && !navToggle.dataset.sharedNavBound) {
        navToggle.dataset.sharedNavBound = 'true';
        navToggle.dataset.cartNavBound = 'true';
        navToggle.addEventListener('click', () => {
            const isOpen = mobileNav.classList.toggle('open');
            navToggle.setAttribute('aria-expanded', String(isOpen));
            mobileNav.setAttribute('aria-hidden',   String(!isOpen));
        });
        mobileNav.querySelectorAll('.mobile-nav-link').forEach(link => {
            link.addEventListener('click', () => {
                mobileNav.classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false');
                mobileNav.setAttribute('aria-hidden',   'true');
            });
        });
    }

    // Search button fallback: redirect to Shop All if no search modal present
    const searchBtn   = document.getElementById('searchBtn');
    const searchModal = document.getElementById('searchModal');
    if (searchBtn && !searchModal && !searchBtn.dataset.cartSearchBound) {
        searchBtn.dataset.cartSearchBound = 'true';
        searchBtn.addEventListener('click', () => {
            window.location.href = '02.  shop.html';
        });
    }


    /* ==========================================================================
       MODULE K: NEWSLETTER FORM
       Reuses the same validation pattern as gift-sets.js and script.js.
       ========================================================================== */
    const newsletterForm     = document.getElementById('newsletterForm');
    const newsletterFeedback = document.getElementById('newsletterFeedback');
    const newsletterEmail    = document.getElementById('newsletterEmail');

    if (newsletterForm && newsletterEmail && newsletterFeedback) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email      = newsletterEmail.value.trim();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailRegex.test(email)) {
                newsletterFeedback.style.color = 'var(--color-accent-rose)';
                newsletterFeedback.textContent = 'Please enter a valid email address.';
                newsletterEmail.focus();
                return;
            }

            newsletterFeedback.style.color = '#81C995';
            newsletterFeedback.textContent = '✓ Thank you! Check your inbox for exclusive offers.';
            newsletterEmail.value       = '';
            newsletterEmail.placeholder = 'Subscribed successfully!';

            setTimeout(() => {
                newsletterFeedback.textContent = '';
                newsletterEmail.placeholder    = 'Enter your email address';
            }, 5000);
        });
    }


    /* ==========================================================================
       INITIALIZE
       ========================================================================== */
    loadCart();

    if (cartItemsList) {
        // On the cart page — render the full cart UI
        renderCart();
    } else {
        // On other pages — just keep the nav badge in sync
        const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
        if (navCartCount) navCartCount.textContent = totalQty;
    }

    console.log('🛍️ Omniscent Cart initialized.');
});
