/**
 * OMNISCENT — Product Catalog & Collection Metadata
 * Matches the Omniscent luxury fragrance catalog in Pakistani Rupees (Rs.),
 * featuring 18 curated scents across Women's, Men's, and Unisex & Niche collections.
 */

(function (global) {
  "use strict";

  const PRODUCTS = [
    /* ======================== WOMEN'S FRAGRANCES (6) ======================== */
    {
      id: "signature-rose",
      name: "Signature Rose",
      brand: "Omniscent",
      category: "women",
      scentFamily: "Floral",
      mood: "Evening Romance",
      concentration: "Eau de Parfum",
      season: "All-Season",
      topNotes: ["Grasse Rose", "Pink Pepper"],
      heartNotes: ["Saffron", "Golden Amber"],
      baseNotes: ["Sandalwood", "White Musk"],
      longevityHours: 10,
      sillage: "Strong",
      rating: 5.0,
      reviewCount: 128,
      badge: "Signature",
      badgeClass: "badge-signature",
      stock: 12,
      image: "../images/bottle-signature-rose.svg",
      description:
        "A transcendent symphony of hand-harvested imperial roses draped in saffron and warm Australian sandalwood. Formulated to evoke eternal poise and an unforgettable lingering presence.",
      sizes: [
        { ml: 30, price: 19000 },
        { ml: 50, price: 28000 },
        { ml: 100, price: 44800 }
      ],
      reviews: [
        { author: "Amina K.", rating: 5, text: "Pure velvet rose with saffron depth—receives compliments every evening." },
        { author: "Hira M.", rating: 5, text: "Lasts effortlessly from dinner through late night." }
      ]
    },
    {
      id: "miss-dior",
      name: "Miss Dior",
      brand: "Dior",
      category: "women",
      scentFamily: "Floral",
      mood: "Bridal & Silk",
      concentration: "Eau de Parfum",
      season: "Spring / Day",
      topNotes: ["Lily-of-the-Valley", "Peony", "Iris"],
      heartNotes: ["Centifolia Rose", "Peach", "Apricot"],
      baseNotes: ["Tonka Bean", "Musk", "Vanilla", "Sandalwood"],
      longevityHours: 8,
      sillage: "Moderate",
      rating: 4.9,
      reviewCount: 189,
      badge: "Best Seller",
      badgeClass: "badge-bestseller",
      stock: 15,
      image: "../images/bottle-miss-dior.svg",
      description:
        "A vibrant floral bouquet that sings with optimism and romance. Centered around velvety Grasse rose, tender lily-of-the-valley, and fresh peony enveloped in gentle musks.",
      sizes: [
        { ml: 30, price: 15600 },
        { ml: 50, price: 22999 },
        { ml: 100, price: 36798 }
      ],
      reviews: [
        { author: "Sana R.", rating: 5, text: "Soft, radiant rose and peach—timeless daytime femininity." }
      ]
    },
    {
      id: "si-edp",
      name: "Sì Eau de Parfum",
      brand: "Giorgio Armani",
      category: "women",
      scentFamily: "Gourmand",
      mood: "Cashmere Office",
      concentration: "Eau de Parfum",
      season: "Autumn / All-Day",
      topNotes: ["Blackcurrant Cassis Nectar"],
      heartNotes: ["May Rose", "Freesia"],
      baseNotes: ["Vanilla", "Patchouli", "Ambroxan", "Woody Notes"],
      longevityHours: 9,
      sillage: "Moderate-Strong",
      rating: 4.8,
      reviewCount: 142,
      badge: "Best Seller",
      badgeClass: "badge-bestseller",
      stock: 10,
      image: "../images/bottle-si-edp.svg",
      description:
        "Distinguished and elegant, Sì combines sweet nectar of blackcurrant, modern chypre, and blond wood musk. A tribute to modern femininity, grace, and unapologetic strength.",
      sizes: [
        { ml: 30, price: 14280 },
        { ml: 50, price: 20999 },
        { ml: 100, price: 33598 }
      ],
      reviews: [
        { author: "Zoya T.", rating: 5, text: "Polished blackcurrant and vanilla that feels chic from morning to dinner." }
      ]
    },
    {
      id: "ysl-libre",
      name: "Libre Eau de Parfum",
      brand: "Yves Saint Laurent",
      category: "women",
      scentFamily: "Amber",
      mood: "Evening Romance",
      concentration: "Eau de Parfum",
      season: "Autumn / Evening",
      topNotes: ["Mandarin Oil", "Petitgrain", "Lavender Oil", "Blackcurrant"],
      heartNotes: ["Lavender", "Jasmine Sambac", "Moroccan Orange Blossom"],
      baseNotes: ["Madagascar Vanilla", "Cedarwood", "Ambergris", "Musk"],
      longevityHours: 9,
      sillage: "Strong",
      rating: 4.8,
      reviewCount: 154,
      badge: "Popular",
      badgeClass: "badge-new",
      stock: 9,
      image: "../images/bottle-ysl-libre.svg",
      description:
        "The fragrance of freedom. The burning sensuality of noble Moroccan orange blossom blended with the aromatic boldness of French diva lavender for an unapologetically couture trail.",
      sizes: [
        { ml: 30, price: 16250 },
        { ml: 50, price: 23899 },
        { ml: 100, price: 38238 }
      ],
      reviews: [
        { author: "Meher A.", rating: 5, text: "Bold orange blossom and warm vanilla—commands a room effortlessly." }
      ]
    },
    {
      id: "delina",
      name: "Delina",
      brand: "Parfums de Marly",
      category: "women",
      scentFamily: "Floral",
      mood: "Bridal & Silk",
      concentration: "Eau de Parfum",
      season: "Spring / Formal",
      topNotes: ["Rhubarb", "Lychee", "Bergamot Essence", "Nutmeg"],
      heartNotes: ["Turkish Rose", "Peony", "Vanilla", "Musk"],
      baseNotes: ["Cashmeran", "Cedarwood", "Vetiver", "Frankincense"],
      longevityHours: 11,
      sillage: "Strong",
      rating: 4.9,
      reviewCount: 182,
      badge: "Niche",
      badgeClass: "badge-signature",
      stock: 6,
      image: "../images/bottle-delina.svg",
      description:
        "A charming and firmly modern floral bouquet. Delina is a highly nuanced fragrance which is both sweet and sensual, dominated by Turkish rose, lily of the valley, and peony.",
      sizes: [
        { ml: 30, price: 26180 },
        { ml: 50, price: 38500 },
        { ml: 100, price: 61600 }
      ],
      reviews: [
        { author: "Ayesha Z.", rating: 5, text: "Crisp tart lychee with royal Turkish rose. Unmatched projection." }
      ]
    },
    {
      id: "coco-mademoiselle",
      name: "Coco Mademoiselle",
      brand: "Chanel",
      category: "women",
      scentFamily: "Fresh",
      mood: "Cashmere Office",
      concentration: "Eau de Parfum",
      season: "All-Season",
      topNotes: ["Orange", "Bergamot", "Mandarin Orange"],
      heartNotes: ["Turkish Rose", "Jasmine", "Mimosa", "Ylang-Ylang"],
      baseNotes: ["Patchouli", "White Musk", "Vanilla", "Vetiver", "Tonka Bean"],
      longevityHours: 9,
      sillage: "Moderate-Strong",
      rating: 4.9,
      reviewCount: 289,
      badge: "Timeless",
      badgeClass: "badge-bestseller",
      stock: 0,
      image: "../images/bottle-coco-mademoiselle.svg",
      description:
        "The essence of a bold, free woman. An airy, feminine amber fragrance with a surprisingly fresh, vibrant personality that awakens with sparkling citrus.",
      sizes: [
        { ml: 30, price: 17340 },
        { ml: 50, price: 25499 },
        { ml: 100, price: 40798 }
      ],
      reviews: [
        { author: "Farah S.", rating: 5, text: "Sparkling citrus and clean patchouli—a forever wardrobe staple." }
      ]
    },

    /* ======================== MEN'S FRAGRANCES (6) ======================== */
    {
      id: "bleu-chanel",
      name: "Bleu de Chanel",
      brand: "Chanel",
      category: "men",
      scentFamily: "Woody",
      mood: "Boardroom Tailored",
      concentration: "Eau de Parfum",
      season: "All-Season",
      topNotes: ["Grapefruit", "Lemon", "Mint", "Pink Pepper"],
      heartNotes: ["Ginger", "Nutmeg", "Jasmine", "Iso E Super"],
      baseNotes: ["Incense", "Vetiver", "Cedar", "Sandalwood", "Patchouli"],
      longevityHours: 9,
      sillage: "Moderate-Strong",
      rating: 4.9,
      reviewCount: 214,
      badge: "Best Seller",
      badgeClass: "badge-bestseller",
      stock: 16,
      image: "../images/bottle-bleu-chanel.svg",
      description:
        "An ode to masculine freedom expressed in an aromatic-woody fragrance with a captivating trail. A resolute, enigmatic composition that reveals itself in three acts of independence.",
      sizes: [
        { ml: 30, price: 16999 },
        { ml: 50, price: 24999 },
        { ml: 100, price: 39998 }
      ],
      reviews: [
        { author: "Omar H.", rating: 5, text: "Effortlessly versatile—works in a crisp suit or casual weekend wear." }
      ]
    },
    {
      id: "sauvage-elixir",
      name: "Sauvage Elixir",
      brand: "Dior",
      category: "men",
      scentFamily: "Amber",
      mood: "Nocturnal Reserve",
      concentration: "Extrait de Parfum",
      season: "Autumn / Winter",
      topNotes: ["Nutmeg", "Cinnamon", "Cardamom", "Grapefruit"],
      heartNotes: ["Lavender Essence", "Licorice"],
      baseNotes: ["Sandalwood", "Amber", "Patchouli", "Haitian Vetiver"],
      longevityHours: 12,
      sillage: "Strong",
      rating: 4.9,
      reviewCount: 176,
      badge: "Best Seller",
      badgeClass: "badge-bestseller",
      stock: 8,
      image: "../images/bottle-sauvage-elixir.svg",
      description:
        "An extraordinarily concentrated fragrance steeped in the iconic freshness of Sauvage with an intoxicating heart of spices, bespoke lavender essence, and rich woods.",
      sizes: [
        { ml: 30, price: 18020 },
        { ml: 50, price: 26499 },
        { ml: 100, price: 42398 }
      ],
      reviews: [
        { author: "Danish R.", rating: 5, text: "Two sprays last 12+ hours. Warm spiced lavender perfection." }
      ]
    },
    {
      id: "creed-aventus",
      name: "Creed Aventus",
      brand: "Creed",
      category: "men",
      scentFamily: "Fresh",
      mood: "Boardroom Tailored",
      concentration: "Eau de Parfum",
      season: "Spring / All-Season",
      topNotes: ["Bergamot", "Blackcurrant Leaves", "Apple", "Pineapple"],
      heartNotes: ["Pinkberries", "Birch", "Patchouli", "Jasmine"],
      baseNotes: ["Musk", "Oakmoss", "Ambergris", "Vanilla"],
      longevityHours: 9,
      sillage: "Strong",
      rating: 5.0,
      reviewCount: 310,
      badge: "Ultra Luxury",
      badgeClass: "badge-luxury",
      stock: 5,
      image: "../images/bottle-creed-aventus.svg",
      description:
        "Celebrated for its iconic duality of crisp blackcurrant, Italian bergamot, and smoky birch bark. A masterpiece of distinction celebrating strength, power, and vision.",
      sizes: [
        { ml: 30, price: 28560 },
        { ml: 50, price: 42000 },
        { ml: 100, price: 67200 }
      ],
      reviews: [
        { author: "Taimur A.", rating: 5, text: "Crisp pineapple opening into smoky birch—unmistakable presence." }
      ]
    },
    {
      id: "acqua-di-gio",
      name: "Acqua di Giò Parfum",
      brand: "Giorgio Armani",
      category: "men",
      scentFamily: "Fresh",
      mood: "Crisp & Aquatic",
      concentration: "Eau de Parfum",
      season: "Summer / Day",
      topNotes: ["Marine Notes", "Bergamot"],
      heartNotes: ["Rosemary", "Clary Sage", "Geranium"],
      baseNotes: ["Frankincense", "Patchouli"],
      longevityHours: 8,
      sillage: "Moderate",
      rating: 4.8,
      reviewCount: 175,
      badge: "Classic",
      badgeClass: "badge-new",
      stock: 14,
      image: "../images/bottle-acqua-di-gio.svg",
      description:
        "A powerful, charismatic interpretation of the ocean's untamed spirit. Intense marine accords fuse with aromatic rosemary, clary sage, and a smoky incense trail.",
      sizes: [
        { ml: 30, price: 14620 },
        { ml: 50, price: 21500 },
        { ml: 100, price: 34400 }
      ],
      reviews: [
        { author: "Bilal Q.", rating: 5, text: "Built for warm Pakistani summers—crisp sea breeze with classy incense." }
      ]
    },
    {
      id: "terre-hermes",
      name: "Terre d'Hermès",
      brand: "Hermès",
      category: "men",
      scentFamily: "Woody",
      mood: "Crisp & Aquatic",
      concentration: "Eau de Toilette",
      season: "Spring / Autumn",
      topNotes: ["Orange", "Grapefruit"],
      heartNotes: ["Pepper", "Pelargonium", "Flint"],
      baseNotes: ["Vetiver", "Cedar", "Patchouli", "Benzoin"],
      longevityHours: 7,
      sillage: "Moderate",
      rating: 4.8,
      reviewCount: 148,
      badge: "Architect Pick",
      badgeClass: "badge-new",
      stock: 11,
      image: "../images/bottle-terre-hermes.svg",
      description:
        "An earthy dialogue between bitter citrus peel, mineral flint, and dry Atlas cedarwood—grounded, poised, and effortlessly refined.",
      sizes: [
        { ml: 30, price: 13940 },
        { ml: 50, price: 20500 },
        { ml: 100, price: 32800 }
      ],
      reviews: [
        { author: "Hamza N.", rating: 5, text: "Dry orange rind and vetiver—smells sharp and mature." }
      ]
    },
    {
      id: "gentleman-reserve",
      name: "Gentleman Réserve Privée",
      brand: "Givenchy",
      category: "men",
      scentFamily: "Gourmand",
      mood: "Nocturnal Reserve",
      concentration: "Eau de Parfum",
      season: "Winter / Evening",
      topNotes: ["Bergamot", "Whiskey Accord"],
      heartNotes: ["Roasted Chestnut", "Iris", "Benzoin"],
      baseNotes: ["Cedarwood", "Vetiver", "Amber"],
      longevityHours: 10,
      sillage: "Strong",
      rating: 4.7,
      reviewCount: 92,
      badge: "Restocking",
      badgeClass: "badge-out",
      stock: 0,
      image: "../images/bottle-gentleman-reserve.svg",
      description:
        "Smooth roasted chestnut and powdery Florentine iris warmed by smoky amber woods for black-tie evenings and crisp winter nights.",
      sizes: [
        { ml: 30, price: 15980 },
        { ml: 50, price: 23500 },
        { ml: 100, price: 37600 }
      ],
      reviews: [
        { author: "Saad K.", rating: 5, text: "Nutty iris elegance—waiting eagerly for the next restock." }
      ]
    },

    /* ======================== UNISEX & NICHE SCENTS (6) ======================== */
    {
      id: "baccarat-rouge",
      name: "Baccarat Rouge 540",
      brand: "Maison Francis Kurkdjian",
      category: "unisex",
      scentFamily: "Amber",
      mood: "Sculptural Amber",
      concentration: "Extrait de Parfum",
      season: "All-Season",
      topNotes: ["Jasmine Grandiflorum", "Saffron"],
      heartNotes: ["Bitter Almond", "Cedarwood"],
      baseNotes: ["Woody Musk", "Ambergris Accord"],
      longevityHours: 13,
      sillage: "Strong",
      rating: 5.0,
      reviewCount: 265,
      badge: "Iconic",
      badgeClass: "badge-signature",
      stock: 7,
      image: "../images/bottle-baccarat-rouge.svg",
      description:
        "Luminous and sophisticated, Baccarat Rouge 540 lays on the skin like an amber floral and woody breeze. Aerial notes of jasmine and saffron carry mineral ambergris.",
      sizes: [
        { ml: 30, price: 30600 },
        { ml: 50, price: 44999 },
        { ml: 100, price: 71998 }
      ],
      reviews: [
        { author: "Raza S.", rating: 5, text: "Airy spun saffron and ambergris—radiates for hours without heaviness." }
      ]
    },
    {
      id: "tomford-oud",
      name: "Tom Ford Oud Wood",
      brand: "Tom Ford",
      category: "unisex",
      scentFamily: "Woody",
      mood: "Smoky Reserve",
      concentration: "Eau de Parfum",
      season: "Autumn / Winter",
      topNotes: ["Rosewood", "Cardamom", "Chinese Pepper"],
      heartNotes: ["Oud Wood", "Sandalwood", "Vetiver"],
      baseNotes: ["Tonka Bean", "Vanilla", "Amber"],
      longevityHours: 9,
      sillage: "Moderate-Strong",
      rating: 4.9,
      reviewCount: 198,
      badge: "Private Blend",
      badgeClass: "badge-luxury",
      stock: 9,
      image: "../images/bottle-tomford-oud.svg",
      description:
        "Rare precious oud wood enveloped by rosewood and crushed cardamom, followed by a smoky blend of creamy sandalwood, vetiver, and warm tonka bean.",
      sizes: [
        { ml: 30, price: 26860 },
        { ml: 50, price: 39500 },
        { ml: 100, price: 63200 }
      ],
      reviews: [
        { author: "Ibrahim Y.", rating: 5, text: "Polished, wearable oud with smooth cardamom and rosewood." }
      ]
    },
    {
      id: "santal-33",
      name: "Santal 33",
      brand: "Le Labo",
      category: "unisex",
      scentFamily: "Woody",
      mood: "Botanical Studio",
      concentration: "Eau de Parfum",
      season: "All-Season",
      topNotes: ["Cardamom", "Violet Accord", "Papyrus"],
      heartNotes: ["Iris", "Ambrox", "Cedarwood"],
      baseNotes: ["Australian Sandalwood", "Leather Accord"],
      longevityHours: 10,
      sillage: "Moderate-Strong",
      rating: 4.9,
      reviewCount: 240,
      badge: "Cult Classic",
      badgeClass: "badge-signature",
      stock: 11,
      image: "../images/bottle-santal-33.svg",
      description:
        "An open fire, the soft drift of smoke, where sensuality rises. Cardamom, iris, violet, and ambrox crackle together to bring smoking Australian sandalwood to life.",
      sizes: [
        { ml: 30, price: 25160 },
        { ml: 50, price: 37000 },
        { ml: 100, price: 59200 }
      ],
      reviews: [
        { author: "Kiran D.", rating: 5, text: "Unmistakable woody signature. Layers wonderfully under crisp citrus." }
      ]
    },
    {
      id: "jazz-club",
      name: "Replica Jazz Club",
      brand: "Maison Margiela",
      category: "unisex",
      scentFamily: "Gourmand",
      mood: "Smoky Reserve",
      concentration: "Eau de Toilette",
      season: "Autumn / Winter",
      topNotes: ["Pink Pepper", "Neroli", "Lemon"],
      heartNotes: ["Rum Absolute", "Clary Sage", "Java Vetiver"],
      baseNotes: ["Tobacco Leaf", "Vanilla Bean", "Styrax Resin"],
      longevityHours: 8,
      sillage: "Moderate",
      rating: 4.8,
      reviewCount: 167,
      badge: "Curator Pick",
      badgeClass: "badge-new",
      stock: 13,
      image: "../images/bottle-jazz-club.svg",
      description:
        "An anthology of coppery tones through rich notes of rum absolute blended with warm tobacco leaf, pink pepper, and smooth Madagascar vanilla bean.",
      sizes: [
        { ml: 30, price: 16660 },
        { ml: 50, price: 24500 },
        { ml: 100, price: 39200 }
      ],
      reviews: [
        { author: "Sara J.", rating: 5, text: "Cozy vanilla and spiced tobacco leaf—amazing for cool nights." }
      ]
    },
    {
      id: "wood-sage",
      name: "Wood Sage & Sea Salt",
      brand: "Jo Malone",
      category: "unisex",
      scentFamily: "Fresh",
      mood: "Skin & Mineral",
      concentration: "Eau de Parfum",
      season: "Spring / Summer",
      topNotes: ["Ambrette Seeds", "Mineral Sea Salt"],
      heartNotes: ["Sea Salt", "Dried Fruit", "Buchu"],
      baseNotes: ["Sage", "Driftwood", "Guaiac Wood"],
      longevityHours: 6,
      sillage: "Intimate-Moderate",
      rating: 4.7,
      reviewCount: 135,
      badge: "Refreshing",
      badgeClass: "badge-new",
      stock: 17,
      image: "../images/bottle-wood-sage.svg",
      description:
        "Windswept walks along rugged cliffs, alive with mineral sea salt mingling with the woody earthiness of sage. Buoyant, clean, and ideal for layering.",
      sizes: [
        { ml: 30, price: 13460 },
        { ml: 50, price: 19800 },
        { ml: 100, price: 31680 }
      ],
      reviews: [
        { author: "Tariq W.", rating: 5, text: "Cleanest coastal mineral scent; layers effortlessly over Santal 33." }
      ]
    },
    {
      id: "angels-share",
      name: "Angels' Share",
      brand: "Kilian Paris",
      category: "unisex",
      scentFamily: "Gourmand",
      mood: "Sculptural Amber",
      concentration: "Extrait de Parfum",
      season: "Winter / Evening",
      topNotes: ["Cognac Essence", "Cognac Accord"],
      heartNotes: ["Cinnamon Bark", "Oak Absolute", "Tonka Bean"],
      baseNotes: ["Praline", "Vanilla", "Sandalwood"],
      longevityHours: 11,
      sillage: "Strong",
      rating: 4.9,
      reviewCount: 153,
      badge: "Prestige",
      badgeClass: "badge-signature",
      stock: 0,
      image: "../images/bottle-angels-share.svg",
      description:
        "Rich warm cinnamon bark, roasted tonka bean, and spiced praline cradled in toasted oak barrel wood for opulent winter evenings.",
      sizes: [
        { ml: 30, price: 25160 },
        { ml: 50, price: 36999 },
        { ml: 100, price: 59198 }
      ],
      reviews: [
        { author: "Zainab F.", rating: 5, text: "Warm spiced apple-pie elegance in an oak barrel. Restock soon!" }
      ]
    }
  ];

  const COLLECTIONS = {
    women: {
      key: "women",
      tagline: "CURATED FEMININE ATELIER",
      titleMain: "Women's",
      titleAccent: "Collection",
      subtitle:
        "From sunlit Grasse rose and peony bouquets to luminous orange blossom and velvety blackcurrant extraits—crafted to linger like silk.",
      heroImage: "../images/hero-women.jpg",
      heroAlt:
        "Luxury crystal women's perfume bottle resting on travertine stone beside ivory jasmine and blush rose petals",
      heroCaption: "Grasse Rose • Orange Blossom • Madagascar Vanilla",
      stats: [
        { value: "6 Icons", label: "Curated Feminine Scents" },
        { value: "8–11 hrs", label: "Skin Wear Longevity" },
        { value: "Rs. 20,999+", label: "50ml Signature Editions" }
      ],
      moods: [
        { key: "All", tag: "Full Edit", title: "All Women's Scents", desc: "Explore every floral, gourmand, amber, and fresh edition." },
        { key: "Bridal & Silk", tag: "Luminous Floral", title: "Bridal & Silk", desc: "Radiant Turkish rose, lychee, and tender peony bouquets." },
        { key: "Cashmere Office", tag: "Tailored Poise", title: "Cashmere Office", desc: "Polished blackcurrant chypre and sparkling citrus poise." },
        { key: "Evening Romance", tag: "Warm Opulence", title: "Evening Romance", desc: "Saffron-draped imperial rose and Moroccan orange blossom." }
      ],
      faqs: [
        {
          q: "What is the difference between 50ml and 100ml bottles at OMNISCENT?",
          a: "All Women's bottles use the same high-oil Eau de Parfum concentration across 30ml, 50ml, and 100ml sizes. Selecting 100ml (1.6× price) saves roughly 20% per millilitre compared to 50ml."
        },
        {
          q: "Which Women's perfume lasts longest for wedding or evening events?",
          a: "Delina and Signature Rose provide 10–11 hours of wear with strong floral-woody sillage, while Libre EDP delivers crisp orange blossom projection all evening."
        },
        {
          q: "Can I request a 2ml Discovery Trio before buying a full flacon?",
          a: "Yes—use the Bespoke Discovery Sample Trio form below to pick any 2 or 3 fragrances from this page and save your consultation profile."
        }
      ]
    },
    men: {
      key: "men",
      tagline: "ARCHITECTURAL MASCULINE EDIT",
      titleMain: "Men's",
      titleAccent: "Collection",
      subtitle:
        "Precision-blended cedarwood, spiced lavender elixirs, crisp coastal marine accords, and smoky birch icons built for commanding presence.",
      heroImage: "../images/hero-men.jpg",
      heroAlt:
        "Smoked-amber glass men's cologne bottle on dark basalt stone beside cedarwood bark and cardamom pods",
      heroCaption: "Atlas Cedar • Spiced Elixir • Smoky Birch",
      stats: [
        { value: "6 Icons", label: "Tailored Masculine Scents" },
        { value: "7–12 hrs", label: "Tested Projection" },
        { value: "Rs. 20,500+", label: "50ml Signature Editions" }
      ],
      moods: [
        { key: "All", tag: "Full Edit", title: "All Men's Scents", desc: "Browse crisp daytime aromatics, woods, and spiced extraits." },
        { key: "Boardroom Tailored", tag: "Executive", title: "Boardroom Tailored", desc: "Bleu de Chanel and Aventus for crisp confidence from desk to dinner." },
        { key: "Crisp & Aquatic", tag: "High-Heat Ready", title: "Crisp & Aquatic", desc: "Brisk marine bergamot, rosemary, and mineral flint for warm days." },
        { key: "Nocturnal Reserve", tag: "After Dark", title: "Nocturnal Reserve", desc: "Concentrated spiced lavender elixir and roasted chestnut iris." }
      ],
      faqs: [
        {
          q: "Which Men's fragrance handles high summer temperatures best?",
          a: "Acqua di Giò Parfum and Terre d'Hermès stay crisp and uplifting in warm weather thanks to marine bergamot, rosemary, and dry mineral flint."
        },
        {
          q: "How many sprays should I wear of Sauvage Elixir?",
          a: "Because Sauvage Elixir is highly concentrated, 1–2 sprays on pulse points easily project for 12 hours without overwhelming indoor rooms."
        },
        {
          q: "Do multi-bottle discounts apply when mixing 50ml and 100ml bottles?",
          a: "Yes! Any 2 bottles in your bag automatically unlock the 10% Duo Privilege, and 3+ bottles unlock the 15% Collector Trio Privilege."
        }
      ]
    },
    unisex: {
      key: "unisex",
      tagline: "GENDERLESS NICHE ATELIER",
      titleMain: "Unisex &",
      titleAccent: "Niche",
      subtitle:
        "Boundary-free masterpieces of spun saffron, precious oud wood, creamy Australian sandalwood, and mineral sea salt crafted for standalone wear or custom layering.",
      heroImage: "../images/hero-unisex.jpg",
      heroAlt:
        "Artisanal niche glass perfume bottle with brushed brass cap on raw limestone pedestal beside amber resin and incense wisps",
      heroCaption: "Saffron Ambergris • Oud Wood • Layering Lab",
      stats: [
        { value: "6 Icons", label: "Genderless Niche Editions" },
        { value: "6–13 hrs", label: "Extended Skin Trail" },
        { value: "30 Pairs", label: "Layering Combinations" }
      ],
      moods: [
        { key: "All", tag: "Full Atelier", title: "All Niche Scents", desc: "Discover all six genderless cult-classic fragrances." },
        { key: "Sculptural Amber", tag: "Luminous Icon", title: "Sculptural Amber", desc: "Spun saffron ambergris and cognac-oak warmth with effortless radiance." },
        { key: "Botanical Studio", tag: "Woody Cult", title: "Botanical Studio", desc: "Cardamom, violet, and dry Australian sandalwood." },
        { key: "Smoky Reserve", tag: "After Hours", title: "Smoky Reserve", desc: "Precious oud wood, rum absolute, and warm tobacco leaf." }
      ],
      faqs: [
        {
          q: "How do I layer two Unisex fragrances without muddying the notes?",
          a: "Apply the denser woody or amber base (such as Tom Ford Oud Wood or Santal 33) first, wait 60 seconds, then mist a lighter fresh top veil (such as Wood Sage & Sea Salt) above it."
        },
        {
          q: "Why are niche extraits like Baccarat Rouge 540 priced higher?",
          a: "Niche compositions use higher concentrations of rare absolutes—such as Spanish saffron, aged sandalwood, and ambergris accords—which deliver 11–13 hours of wear from just two sprays."
        },
        {
          q: "Is complimentary shipping available on Unisex & Niche orders?",
          a: "Yes—all orders of Rs. 25,000 or more automatically receive complimentary insured express courier delivery across Pakistan."
        }
      ]
    }
  };

  function getProductsByCategory(category) {
    if (!category || category === "all") {
      return PRODUCTS.slice();
    }
    return PRODUCTS.filter(function (item) {
      return item.category === category;
    });
  }

  function getProductById(id) {
    return PRODUCTS.find(function (item) {
      return item.id === id;
    }) || null;
  }

  function getPriceForSize(product, ml) {
    if (!product || !Array.isArray(product.sizes)) return 0;
    const match = product.sizes.find(function (s) {
      return Number(s.ml) === Number(ml);
    });
    return match ? match.price : product.sizes[1].price;
  }

  function formatCurrency(amount) {
    const num = Math.round(Number(amount) || 0);
    return "Rs. " + num.toLocaleString("en-US");
  }

  global.OMNISCENT_PRODUCTS = PRODUCTS;
  global.OMNISCENT_COLLECTIONS = COLLECTIONS;
  global.OmniscentCatalog = {
    getProductsByCategory: getProductsByCategory,
    getProductById: getProductById,
    getPriceForSize: getPriceForSize,
    formatCurrency: formatCurrency
  };
})(window);
