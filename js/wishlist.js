/**
 * OMNISCENT — State & Memory Manager (localStorage)
 * Persists Wishlist, Comparison Tray (up to 3 scents), Recently Viewed scents,
 * Custom Wearer Reviews, and Sample Trio Requests safely across reloads & pages.
 */

(function (global) {
  "use strict";

  const KEYS = {
    WISHLIST: "omniscent_wishlist",
    COMPARE: "omniscent_compare",
    RECENT: "omniscent_recent",
    REVIEWS: "omniscent_custom_reviews",
    SAMPLES: "omniscent_sample_requests"
  };

  function readStorage(key, fallback) {
    try {
      const raw = global.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && typeof parsed !== "undefined" ? parsed : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  /* ---------------- Wishlist ---------------- */
  function getWishlist() {
    const list = readStorage(KEYS.WISHLIST, []);
    return Array.isArray(list) ? list : [];
  }

  function isWishlisted(productId) {
    return getWishlist().indexOf(productId) !== -1;
  }

  function toggleWishlist(productId) {
    const list = getWishlist();
    const index = list.indexOf(productId);
    let added = false;
    if (index === -1) {
      list.push(productId);
      added = true;
    } else {
      list.splice(index, 1);
    }
    writeStorage(KEYS.WISHLIST, list);
    return { added: added, list: list };
  }

  /* ---------------- Comparison Tray (Max 3) ---------------- */
  function getCompareList() {
    const list = readStorage(KEYS.COMPARE, []);
    return Array.isArray(list) ? list : [];
  }

  function isInCompare(productId) {
    return getCompareList().indexOf(productId) !== -1;
  }

  function toggleCompare(productId) {
    const list = getCompareList();
    const index = list.indexOf(productId);
    if (index !== -1) {
      list.splice(index, 1);
      writeStorage(KEYS.COMPARE, list);
      return { ok: true, added: false, list: list };
    }
    if (list.length >= 3) {
      return {
        ok: false,
        added: false,
        list: list,
        error: "You can compare up to 3 fragrances at once. Remove one from the tray first."
      };
    }
    list.push(productId);
    writeStorage(KEYS.COMPARE, list);
    return { ok: true, added: true, list: list };
  }

  function clearCompare() {
    writeStorage(KEYS.COMPARE, []);
    return [];
  }

  /* ---------------- Recently Viewed (Max 4) ---------------- */
  function getRecentList() {
    const list = readStorage(KEYS.RECENT, []);
    return Array.isArray(list) ? list : [];
  }

  function recordRecent(productId) {
    const filtered = getRecentList().filter(function (id) {
      return id !== productId;
    });
    filtered.unshift(productId);
    const trimmed = filtered.slice(0, 4);
    writeStorage(KEYS.RECENT, trimmed);
    return trimmed;
  }

  /* ---------------- Custom Reviews ---------------- */
  function getCustomReviews(productId) {
    const map = readStorage(KEYS.REVIEWS, {});
    return Array.isArray(map[productId]) ? map[productId] : [];
  }

  function addCustomReview(productId, review) {
    const map = readStorage(KEYS.REVIEWS, {});
    const existing = Array.isArray(map[productId]) ? map[productId] : [];
    existing.unshift(review);
    map[productId] = existing;
    writeStorage(KEYS.REVIEWS, map);
    return existing;
  }

  /* ---------------- Saved Sample Trio Requests ---------------- */
  function getSampleRequests() {
    const list = readStorage(KEYS.SAMPLES, []);
    return Array.isArray(list) ? list : [];
  }

  function saveSampleRequest(entry) {
    const list = getSampleRequests();
    list.unshift(entry);
    const capped = list.slice(0, 5);
    writeStorage(KEYS.SAMPLES, capped);
    return capped;
  }

  function deleteSampleRequest(requestId) {
    const list = getSampleRequests().filter(function (item) {
      return item.id !== requestId;
    });
    writeStorage(KEYS.SAMPLES, list);
    return list;
  }

  global.OmniscentMemory = {
    readStorage: readStorage,
    writeStorage: writeStorage,
    getWishlist: getWishlist,
    isWishlisted: isWishlisted,
    toggleWishlist: toggleWishlist,
    getCompareList: getCompareList,
    isInCompare: isInCompare,
    toggleCompare: toggleCompare,
    clearCompare: clearCompare,
    getRecentList: getRecentList,
    recordRecent: recordRecent,
    getCustomReviews: getCustomReviews,
    addCustomReview: addCustomReview,
    getSampleRequests: getSampleRequests,
    saveSampleRequest: saveSampleRequest,
    deleteSampleRequest: deleteSampleRequest
  };
})(window);
