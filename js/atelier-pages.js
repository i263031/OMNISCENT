(function () {
  "use strict";

  var CART_ITEMS = "omniscent_cart_items";
  var CART_COUNT = "omniscent_cart_count";
  var WISHLIST = "omniscent_wishlist";

  function read(key, fallback) {
    try {
      var value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getCart() {
    var items = read(CART_ITEMS, []);
    return Array.isArray(items) ? items : [];
  }

  function cartCount(items) {
    return items.reduce(function (total, item) {
      return total + (parseInt(item.qty, 10) || 0);
    }, 0);
  }

  function formatPrice(price) {
    return "Rs. " + Number(price || 0).toLocaleString("en-US");
  }

  function addToCart(item) {
    var product = productDetails(item.name);
    var size = String(item.size || "50ml").replace(/\s+/g, "");
    var productId = item.productId || product.id;
    var cart = getCart();
    var match = cart.find(function (line) {
      return String(line.productId || line.id) === String(productId) &&
        parseInt(line.size, 10) === parseInt(size, 10);
    });

    if (match) {
      match.qty = Math.min(10, (parseInt(match.qty, 10) || 1) + (item.qty || 1));
    } else {
      cart.push({
        cartId: productId + "-" + size,
        productId: productId,
        name: item.name,
        brand: item.brand || product.brand,
        size: size,
        price: Number(item.price) || 0,
        img: item.img || product.img,
        qty: item.qty || 1
      });
    }

    write(CART_ITEMS, cart);
    localStorage.setItem(CART_COUNT, String(cartCount(cart)));
    updateCart();
  }

  function productDetails(name) {
    var value = String(name || "").toLowerCase();
    if (value.indexOf("amber") !== -1) {
      return { id: "woody-amber", brand: "OMNISCENT", img: "bottle-woody-amber.svg" };
    }
    if (value.indexOf("signature floral") !== -1 || value.indexOf("signature rose") !== -1) {
      return { id: "signature-rose", brand: "OMNISCENT", img: "bottle-signature-rose.svg" };
    }
    if (value.indexOf("miss dior") !== -1) {
      return { id: "miss-dior", brand: "Dior", img: "bottle-miss-dior.svg" };
    }
    if (value.indexOf("sauvage") !== -1) {
      return { id: "sauvage-elixir", brand: "Dior", img: "bottle-sauvage-elixir.svg" };
    }
    if (value.indexOf("bleu") !== -1) {
      return { id: "bleu-chanel", brand: "Chanel", img: "bottle-bleu-chanel.svg" };
    }
    if (value.indexOf("si eau") !== -1) {
      return { id: "si-edp", brand: "Giorgio Armani", img: "bottle-si-edp.svg" };
    }
    return { id: value.replace(/[^a-z0-9]+/g, "-"), brand: "OMNISCENT", img: "" };
  }

  function updateCart() {
    var cart = getCart();
    var totalCount = cartCount(cart);
    var total = 0;

    document.querySelectorAll("#cartCountBadge, [data-cart-badge]").forEach(function (badge) {
      badge.textContent = String(totalCount);
    });

    var cartItems = document.getElementById("cartItemsList");
    if (cartItems) {
      if (!cart.length) {
        cartItems.innerHTML =
          '<div style="text-align:center;padding:40px 10px;color:var(--atelier-muted)">Your bag is empty.</div>';
      } else {
        cartItems.innerHTML = cart.map(function (item, index) {
          var linePrice = (Number(item.price) || 0) * (parseInt(item.qty, 10) || 1);
          total += linePrice;
          return (
            '<div class="cart-line">' +
              '<div class="cart-line-media">O</div>' +
              '<div><strong>' + escapeHtml(item.name) + '</strong><small>' +
              escapeHtml(item.size) + " · " + formatPrice(item.price) + " × " +
              (parseInt(item.qty, 10) || 1) +
              '</small></div>' +
              '<button type="button" data-remove-cart="' + index + '" aria-label="Remove ' +
              escapeHtml(item.name) + '">Remove</button>' +
            "</div>"
          );
        }).join("");
      }
    }

    var subtotal = document.getElementById("cartSubtotalDisplay");
    if (subtotal) subtotal.textContent = formatPrice(total);

    var checkout = document.getElementById("checkoutStubBtn");
    if (checkout) {
      checkout.onclick = function () {
        window.location.href = "12.  checkout-flow.html";
      };
    }
  }

  function escapeHtml(value) {
    return String(value || "").replace(/[&<>"']/g, function (character) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[character];
    });
  }

  function showToast(message) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(function () {
      toast.classList.remove("show");
    }, 2600);
  }

  function initHeader() {
    document.querySelectorAll("a[href]").forEach(function (link) {
      var label = link.textContent.replace(/\s+/g, " ").trim().toLowerCase();
      var route = "";
      if (link.classList.contains("brand") || /omniscent home/i.test(link.getAttribute("aria-label") || "")) {
        route = "../index.html";
      } else if (label === "shop all") {
        route = "../shop.html";
      } else if (label === "women" || label === "miss dior" || label.indexOf("si eau de parfum") === 0) {
        route = "women.html";
      } else if (label === "men" || label === "sauvage elixir" || label === "bleu de chanel") {
        route = "men.html";
      } else if (label.indexOf("unisex") === 0) {
        route = "unisex.html";
      } else if (label.indexOf("scents finder") !== -1 || label.indexOf("scent finder") !== -1 ||
          label.indexOf("fragrance quiz") !== -1 || label.indexOf("match your profile") !== -1) {
        route = "08.  scent-finder.html";
      } else if (label.indexOf("signature floral") !== -1) {
        route = "06.  product-floral.html";
      } else if (label.indexOf("woody amber") !== -1) {
        route = "07.  product-amber.html";
      }
      if (route) link.setAttribute("href", route);
    });

    var dropdown = document.querySelector(".nav-dropdown");
    var menuButton = document.getElementById("shopMenuBtn");
    if (dropdown && menuButton) {
      menuButton.addEventListener("click", function () {
        var open = dropdown.classList.toggle("open");
        menuButton.setAttribute("aria-expanded", String(open));
      });
      document.addEventListener("click", function (event) {
        if (!dropdown.contains(event.target)) {
          dropdown.classList.remove("open");
          menuButton.setAttribute("aria-expanded", "false");
        }
      });
    }

    var navToggle = document.getElementById("navToggle");
    var mobileNav = document.getElementById("mobileNav");
    if (navToggle && mobileNav) {
      function setMobileNavOpen(open) {
        mobileNav.classList.toggle("open", open);
        mobileNav.setAttribute("aria-hidden", String(!open));
        navToggle.setAttribute("aria-expanded", String(open));
      }
      navToggle.addEventListener("click", function () {
        setMobileNavOpen(navToggle.getAttribute("aria-expanded") !== "true");
      });
      mobileNav.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () { setMobileNavOpen(false); });
      });
      document.addEventListener("click", function (event) {
        if (!mobileNav.contains(event.target) && !navToggle.contains(event.target)) {
          setMobileNavOpen(false);
        }
      });
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") setMobileNavOpen(false);
      });
    }

    var searchButton = document.getElementById("searchToggleBtn");
    var searchDrawer = document.getElementById("searchDrawer");
    var searchInput = document.getElementById("searchInput");
    var searchResults = document.getElementById("searchResults");
    if (searchButton && searchDrawer) {
      searchButton.addEventListener("click", function () {
        searchDrawer.hidden = !searchDrawer.hidden;
        if (!searchDrawer.hidden && searchInput) searchInput.focus();
      });
    }
    if (searchInput && searchResults) {
      var matches = [
        { name: "Signature Floral EDP", detail: "Rose, peony & white musk", href: "06.  product-floral.html" },
        { name: "Woody Amber Extrait", detail: "Saffron, amber & sandalwood", href: "07.  product-amber.html" },
        { name: "Women’s Collection", detail: "Floral and modern signatures", href: "women.html" },
        { name: "Men’s Collection", detail: "Woody, fresh and amber fragrances", href: "men.html" },
        { name: "Unisex Collection", detail: "Niche and shared signatures", href: "unisex.html" },
        { name: "Scent Finder", detail: "Take the five-question fragrance quiz", href: "08.  scent-finder.html" }
      ];
      searchInput.addEventListener("input", function () {
        var query = searchInput.value.trim().toLowerCase();
        if (!query) {
          searchResults.innerHTML = "";
          searchResults.hidden = true;
          return;
        }
        var results = matches.filter(function (entry) {
          return (entry.name + " " + entry.detail).toLowerCase().indexOf(query) !== -1;
        });
        searchResults.innerHTML = results.length
          ? results.map(function (entry) {
            return '<a class="search-result" href="' + entry.href + '"><strong>' +
              escapeHtml(entry.name) + '</strong><span>' + escapeHtml(entry.detail) + '</span></a>';
          }).join("")
          : '<p class="search-empty">No fragrances found. Try “floral”, “amber”, or “scent finder”.</p>';
        searchResults.hidden = false;
      });
    }

    var cartDrawer = document.getElementById("cartDrawer");
    var cartButton = document.getElementById("cartToggleBtn");
    var closeButton = document.getElementById("closeCartBtn");
    var backdrop = document.getElementById("cartBackdrop");
    function openCart(open) {
      if (!cartDrawer) return;
      cartDrawer.classList.toggle("open", open);
      cartDrawer.setAttribute("aria-hidden", String(!open));
    }
    if (cartButton) cartButton.addEventListener("click", function () { openCart(true); updateCart(); });
    if (closeButton) closeButton.addEventListener("click", function () { openCart(false); });
    if (backdrop) backdrop.addEventListener("click", function () { openCart(false); });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") openCart(false);
    });

    document.addEventListener("click", function (event) {
      var removeButton = event.target.closest("[data-remove-cart]");
      if (!removeButton) return;
      var cart = getCart();
      cart.splice(parseInt(removeButton.getAttribute("data-remove-cart"), 10), 1);
      write(CART_ITEMS, cart);
      localStorage.setItem(CART_COUNT, String(cartCount(cart)));
      updateCart();
    });
  }

  function initNewsletter() {
    document.querySelectorAll(".newsletter-form").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var input = form.querySelector("input[type=email]");
        var message = form.parentElement.parentElement.querySelector
          ? form.parentElement.parentElement.querySelector(".newsletter-msg")
          : null;
        if (input && input.checkValidity()) {
          if (message) message.textContent = "Thank you — you are now on our list.";
          input.value = "";
        }
      });
    });
  }

  function initProductPage() {
    var sizeButtons = document.querySelectorAll(".size-pill");
    var qtyValue = document.getElementById("qtyValue");
    var quantity = 1;

    function activeSize() {
      var active = document.querySelector(".size-pill.active");
      return active || sizeButtons[0];
    }

    sizeButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        sizeButtons.forEach(function (item) { item.classList.remove("active"); });
        button.classList.add("active");
        var priceDisplay = document.getElementById("unitPriceDisplay");
        var noteDisplay = document.getElementById("sizeNoteDisplay");
        if (priceDisplay) priceDisplay.textContent = formatPrice(button.dataset.price);
        if (noteDisplay) noteDisplay.textContent = button.dataset.note || button.dataset.size;
      });
    });

    var minus = document.getElementById("qtyMinus");
    var plus = document.getElementById("qtyPlus");
    if (minus) minus.addEventListener("click", function () {
      quantity = Math.max(1, quantity - 1);
      if (qtyValue) qtyValue.textContent = String(quantity);
    });
    if (plus) plus.addEventListener("click", function () {
      quantity = Math.min(20, quantity + 1);
      if (qtyValue) qtyValue.textContent = String(quantity);
    });

    document.querySelectorAll(".thumb-btn").forEach(function (button) {
      button.addEventListener("click", function () {
        document.querySelectorAll(".thumb-btn").forEach(function (item) { item.classList.remove("active"); });
        button.classList.add("active");
        document.querySelectorAll(".bottle-visual").forEach(function (view) {
          var selected = view.dataset.view === button.dataset.target;
          view.hidden = !selected;
          view.classList.toggle("active", selected);
        });
        var caption = document.getElementById("galleryCaption");
        if (caption) caption.textContent = button.dataset.caption || caption.textContent;
      });
    });

    document.querySelectorAll(".note-card").forEach(function (card) {
      function activate() {
        document.querySelectorAll(".note-card").forEach(function (item) { item.classList.remove("active"); });
        card.classList.add("active");
      }
      card.addEventListener("click", activate);
      card.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") activate();
      });
    });

    var wishlistButton = document.getElementById("wishlistBtn");
    var productName = document.querySelector(".product-title") ? document.querySelector(".product-title").textContent.trim() : "OMNISCENT";
    var productId = productDetails(productName).id;
    var wishlist = read(WISHLIST, []);
    if (!Array.isArray(wishlist)) wishlist = [];
    var isSaved = wishlist.some(function (entry) {
      return String(typeof entry === "string" ? entry : entry.productId) === productId;
    });
    if (wishlistButton) {
      wishlistButton.setAttribute("aria-pressed", String(isSaved));
      wishlistButton.textContent = isSaved ? "♥" : "♡";
      wishlistButton.addEventListener("click", function () {
        var saved = read(WISHLIST, []);
        if (!Array.isArray(saved)) saved = [];
        var index = saved.findIndex(function (entry) {
          return String(typeof entry === "string" ? entry : entry.productId) === productId;
        });
        if (index >= 0) saved.splice(index, 1);
        else saved.push({
          productId: productId,
          size: "50ml",
          addedAt: new Date().toISOString()
        });
        write(WISHLIST, saved);
        var active = index < 0;
        wishlistButton.setAttribute("aria-pressed", String(active));
        wishlistButton.textContent = active ? "♥" : "♡";
        showToast(active ? "Saved to your wishlist" : "Removed from your wishlist");
      });
    }

    var addButton = document.getElementById("addToCartBtn");
    if (addButton) {
      addButton.addEventListener("click", function () {
        var size = activeSize();
        addToCart({
            productId: productDetails(productName).id,
          name: productName,
          size: size.dataset.size,
          price: Number(size.dataset.price),
          qty: quantity
        });
        showToast(productName + " added to your bag");
      });
    }

    document.querySelectorAll(".quick-add").forEach(function (button) {
      button.addEventListener("click", function () {
        addToCart({
            productId: productDetails(button.dataset.name).id,
          name: button.dataset.name,
          size: button.dataset.size,
          price: Number(button.dataset.price),
          qty: 1
        });
        showToast(button.dataset.name + " added to your bag");
      });
    });

    var monogram = document.getElementById("monogramInput");
    var monogramText = document.getElementById("svgMonogramText");
    var engravingStatus = document.getElementById("engravingStatus");
    if (monogram) {
      monogram.addEventListener("input", function () {
        var value = monogram.value.trim().toUpperCase();
        monogram.value = value;
        if (monogramText) monogramText.textContent = value;
        if (engravingStatus) engravingStatus.textContent = value ? "Engraving: " + value : "No engraving";
      });
    }

    document.querySelectorAll(".pyramid-tab").forEach(function (button) {
      button.addEventListener("click", function () {
        document.querySelectorAll(".pyramid-tab").forEach(function (tab) { tab.classList.remove("active"); });
        button.classList.add("active");
        var layers = {
          top: ["FIRST 25 MINUTES", "Kashmiri Saffron &amp; Crushed Cardamom", "A dry, glowing veil of red saffron threads, green cardamom pods, and bitter blood orange peel creates an immediate aura of quiet authority.", ["Kashmiri Saffron|Warm metallic spice", "Black Cardamom|Aromatic smoke", "Bitter Bergamot|Crisp lift"]],
          heart: ["25 MINUTES–6 HOURS", "Labdanum, Rosewood &amp; Smoked Tea", "A resinous heart of Spanish labdanum and rare rosewood settles into smoked black tea.", ["Spanish Labdanum|Ambered resin", "Rosewood|Velvet wood", "Smoked Tea|Dry aromatic"]],
          base: ["6–14+ HOURS", "Mysore Sandalwood &amp; Benzoin", "Creamy sandalwood and Madagascar benzoin create a warm, long-lasting skin trail.", ["Mysore Sandalwood|Creamy woods", "Madagascar Benzoin|Vanilla resin", "Aged Oud|Smoked depth"]]
        };
        var layer = layers[button.dataset.layer];
        if (!layer) return;
        document.getElementById("layerTime").textContent = layer[0];
        document.getElementById("layerTitle").innerHTML = layer[1];
        document.getElementById("layerDesc").textContent = layer[2];
        document.getElementById("layerIngredients").innerHTML = layer[3].map(function (ingredient) {
          var parts = ingredient.split("|");
          return '<div class="ing-pill"><strong>' + parts[0] + "</strong><span>" + parts[1] + "</span></div>";
        }).join("");
      });
    });

    document.querySelectorAll(".accordion-trigger").forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        var item = trigger.closest(".accordion-item");
        var open = item.classList.toggle("open");
        trigger.setAttribute("aria-expanded", String(open));
        var icon = trigger.querySelector(".acc-icon");
        if (icon) icon.textContent = open ? "−" : "+";
      });
    });

    initReviews();
  }

  function initReviews() {
    var feed = document.getElementById("reviewsFeed");
    var form = document.getElementById("reviewForm");
    var toggle = document.getElementById("toggleReviewFormBtn");
    var reviews = read("omniscent_reviews", [
      { name: "Ayesha K.", rating: 5, headline: "Elegant and long-lasting", body: "The dry-down is soft, polished, and lasts beautifully through the evening." },
      { name: "Mariam R.", rating: 5, headline: "My signature scent", body: "Luxurious florals without feeling too sweet. The presentation is exceptional." }
    ]);

    function render(filter) {
      if (!feed) return;
      var shown = filter && filter !== "all"
        ? reviews.filter(function (review) { return String(review.rating) === String(filter); })
        : reviews;
      feed.innerHTML = shown.map(function (review) {
        return '<article class="review-card"><div class="stars">' + "★".repeat(review.rating) + '</div><h4>' +
          escapeHtml(review.headline) + '</h4><p>' + escapeHtml(review.body) +
          '</p><small>' + escapeHtml(review.name) + " · Verified buyer</small></article>";
      }).join("");
    }

    if (toggle && form) {
      toggle.addEventListener("click", function () {
        form.hidden = !form.hidden;
      });
    }
    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        reviews.unshift({
          name: document.getElementById("reviewerName").value,
          rating: Number(document.getElementById("reviewerRating").value),
          headline: document.getElementById("reviewHeadline").value,
          body: document.getElementById("reviewBody").value
        });
        write("omniscent_reviews", reviews);
        form.reset();
        form.hidden = true;
        render("all");
      });
    }
    document.querySelectorAll(".filter-chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        document.querySelectorAll(".filter-chip").forEach(function (item) { item.classList.remove("active"); });
        chip.classList.add("active");
        render(chip.dataset.filter);
      });
    });
    render("all");
  }

  function initQuiz() {
    var optionsGrid = document.getElementById("optionsGrid");
    if (!optionsGrid) return;

    var questions = [
      {
        prompt: "When do you reach for fragrance most?",
        hint: "Choose the setting that feels most natural to your lifestyle.",
        options: [
          ["Everyday ritual", "A polished signature for work and leisure", "floral"],
          ["Evening occasions", "Warm presence for dinners and celebrations", "amber"],
          ["Weekend escapes", "Relaxed, fresh, and effortlessly personal", "floral"],
          ["Special moments", "Memorable, expressive, and unmistakable", "amber"]
        ]
      },
      {
        prompt: "Which atmosphere feels most like you?",
        hint: "Think of the mood you want to create.",
        options: [
          ["Soft and luminous", "Petals, sunshine, and graceful warmth", "floral"],
          ["Dark and magnetic", "Smoke, resin, and confident depth", "amber"],
          ["Clean and serene", "Quiet luxury with an airy finish", "floral"],
          ["Sensual and intimate", "Velvet woods close to the skin", "amber"]
        ]
      },
      {
        prompt: "Choose your preferred fragrance palette.",
        hint: "There are no wrong answers.",
        options: [
          ["Rose and peony", "Classic, romantic florals", "floral"],
          ["Saffron and sandalwood", "Golden, spiced, and woody", "amber"],
          ["Citrus and musk", "Bright opening with a soft trail", "floral"],
          ["Amber and oud", "Rich, smoky, and enveloping", "amber"]
        ]
      },
      {
        prompt: "How noticeable should your scent be?",
        hint: "Choose your ideal presence.",
        options: [
          ["Close and graceful", "A refined scent bubble", "floral"],
          ["Confident and lasting", "A warm trail that enters the room", "amber"],
          ["Balanced and versatile", "Present without overpowering", "floral"],
          ["Bold and expressive", "Maximum distinction and impact", "amber"]
        ]
      },
      {
        prompt: "Which season inspires you most?",
        hint: "Select the season you naturally gravitate toward.",
        options: [
          ["Spring", "Fresh blooms and soft sunshine", "floral"],
          ["Winter", "Golden smoke and candlelit warmth", "amber"],
          ["Summer", "Crisp, bright, and effortless", "floral"],
          ["Autumn", "Spice, woods, and layered velvet", "amber"]
        ]
      }
    ];

    var current = 0;
    var answers = [];

    function renderQuestion() {
      var question = questions[current];
      document.getElementById("questionBadge").textContent =
        "QUESTION " + String(current + 1).padStart(2, "0");
      document.getElementById("questionPrompt").textContent = question.prompt;
      document.getElementById("questionHint").textContent = question.hint;
      document.getElementById("stepCounter").innerHTML =
        "<strong>" + String(current + 1).padStart(2, "0") + "</strong> / 05";
      document.getElementById("progressFill").style.width =
        ((current + 1) / questions.length * 100) + "%";

      document.getElementById("prevStepBtn").disabled = current === 0;
      document.getElementById("nextStepBtn").disabled = !answers[current];
      document.getElementById("continueBtn").disabled = !answers[current];

      optionsGrid.innerHTML = question.options.map(function (option, index) {
        var selected = answers[current] === index;
        return '<button type="button" class="quiz-option' + (selected ? " selected" : "") +
          '" data-answer="' + index + '" data-family="' + option[2] + '">' +
          "<strong>" + escapeHtml(option[0]) + "</strong><span>" +
          escapeHtml(option[1]) + "</span></button>";
      }).join("");

      optionsGrid.querySelectorAll(".quiz-option").forEach(function (option) {
        option.addEventListener("click", function () {
          optionsGrid.querySelectorAll(".quiz-option").forEach(function (item) {
            item.classList.remove("selected");
            item.setAttribute("aria-pressed", "false");
          });
          option.classList.add("selected");
          option.setAttribute("aria-pressed", "true");
          answers[current] = Number(option.dataset.answer);
          document.getElementById("continueBtn").disabled = false;
          document.getElementById("nextStepBtn").disabled = false;
        });
      });
    }

    function showResult() {
      var floral = 0;
      var amber = 0;
      questions.forEach(function (question, questionIndex) {
        var answerIndex = answers[questionIndex];
        if (answerIndex === undefined) return;
        if (question.options[answerIndex][2] === "floral") floral++;
        else amber++;
      });

      var result = floral >= amber ? "floral" : "amber";
      var isFloral = result === "floral";
      document.getElementById("quizStage").hidden = true;
      var resultSection = document.getElementById("resultSection");
      resultSection.hidden = false;
      document.getElementById("matchPercentBadge").textContent =
        (isFloral ? 96 : 94) + "% SCENT MATCH";
      document.getElementById("archetypeLabel").textContent =
        isFloral ? "THE LUMINOUS ROMANTIC" : "THE MAGNETIC ENIGMA";
      document.getElementById("matchedProductName").innerHTML =
        isFloral ? "Signature <em>Floral</em> EDP" : "Woody <em>Amber</em> Extrait";
      document.getElementById("matchedPrice").textContent =
        isFloral ? "Rs. 22,999 · 50 ml" : "Rs. 26,499 · 50 ml";
      document.getElementById("resultSummary").textContent =
        isFloral
          ? "Your profile is drawn to luminous florals, graceful freshness, and a polished second-skin trail. Signature Floral EDP balances rose, peony, and soft musk with effortless elegance."
          : "Your profile is drawn to rich resins, spiced woods, and commanding warmth. Woody Amber Extrait creates a deep, elegant trail from saffron and amber into creamy sandalwood.";
      document.getElementById("resultNotesRow").innerHTML =
        (isFloral
          ? ["Damask Rose", "Pink Peony", "White Musk"]
          : ["Kashmiri Saffron", "Golden Amber", "Sandalwood"]
        ).map(function (note) { return "<span>" + note + "</span>"; }).join("");
      document.getElementById("runnerUpName").textContent =
        isFloral ? "Woody Amber Extrait" : "Signature Floral EDP";
      document.getElementById("runnerUpMeta").textContent =
        isFloral ? "Rs. 26,499 · 50 ml" : "Rs. 22,999 · 50 ml";

      var bars = isFloral
        ? [["Floral", 92], ["Citrus", 68], ["Woody", 54], ["Amber", 38]]
        : [["Amber", 94], ["Woody", 88], ["Spice", 76], ["Floral", 42]];
      document.getElementById("dnaBars").innerHTML = bars.map(function (bar) {
        return '<div class="dna-bar"><span>' + bar[0] + '</span><div class="dna-track"><i style="width:' +
          bar[1] + '%"></i></div><strong>' + bar[1] + '%</strong></div>';
      }).join("");

      var viewLink = document.getElementById("viewMatchLink");
      var runnerLink = document.getElementById("runnerUpLink");
      if (viewLink) viewLink.href = isFloral ? "06.  product-floral.html" : "07.  product-amber.html";
      if (runnerLink) runnerLink.href = isFloral ? "07.  product-amber.html" : "06.  product-floral.html";
    }

    document.getElementById("continueBtn").addEventListener("click", function () {
      if (answers[current] === undefined) return;
      if (current < questions.length - 1) {
        current++;
        renderQuestion();
      } else {
        showResult();
      }
    });
    document.getElementById("nextStepBtn").addEventListener("click", function () {
      if (answers[current] === undefined) return;
      if (current < questions.length - 1) {
        current++;
        renderQuestion();
      } else {
        showResult();
      }
    });
    document.getElementById("prevStepBtn").addEventListener("click", function () {
      if (current > 0) {
        current--;
        renderQuestion();
      }
    });
    document.getElementById("skipQuizBtn").addEventListener("click", resetQuiz);
    document.getElementById("retakeQuizBtn").addEventListener("click", resetQuiz);

    function resetQuiz() {
      current = 0;
      answers = [];
      document.getElementById("quizStage").hidden = false;
      document.getElementById("resultSection").hidden = true;
      renderQuestion();
    }

    var addMatch = document.getElementById("addMatchCartBtn");
    if (addMatch) {
      addMatch.addEventListener("click", function () {
        var name = document.getElementById("matchedProductName").textContent.trim();
        var amber = name.indexOf("Amber") >= 0;
        addToCart({
          productId: amber ? "woody-amber" : "signature-rose",
          name: amber ? "Woody Amber Extrait" : "Signature Floral EDP",
          size: "50 ml",
          price: amber ? 26499 : 22999,
          qty: 1
        });
        showToast("Matched scent added to your bag");
      });
    }

    renderQuestion();
  }

  document.addEventListener("DOMContentLoaded", function () {
    initHeader();
    initNewsletter();
    initProductPage();
    initQuiz();
    updateCart();
  });
})();
