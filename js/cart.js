/**
 * OMNISCENT — Shopping Bag & Pricing Logic Engine (Rs.)
 * Persists cart items in localStorage (`omniscent_cart`) and syncs `omniscent_cart_count`
 * so the header badge remains consistent with the homepage and shop.html.
 */

(function (global) {
  "use strict";

  const CART_KEY = "omniscent_cart";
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
    return Array.isArray(items) ? items : [];
  }

  function saveCart(items) {
    global.OmniscentMemory.writeStorage(CART_KEY, items);
    const totalCount = items.reduce(function (sum, line) {
      return sum + (Number(line.quantity) || 0);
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
      cart.push({ productId: productId, ml: sizeMl, quantity: qty });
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
        return { productId: line.productId, ml: line.ml, quantity: qty };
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
