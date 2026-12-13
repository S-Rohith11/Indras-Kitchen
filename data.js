(function (global) {
  'use strict';

  const IK_DATA = {
    brand: {
      name: "Indra's Kitchen",
      subtitle: "Suryapet Cloud Kitchen · Homestyle Telangana Meals, Biryanis & Tiffins",
      owner: "Naraboina Indra Kiran",
      address: "Road No: 4, Behind D-Mart, Srinivasa Colony, Suryapet, Telangana 508213",
      landmark: "Near D-Mart, Srinivasa Colony",
      city: "Suryapet",
      state: "Telangana",
      pincode: "508213",
      fssai: "23626031004488",
      phone: "918121447973",
      phoneDisplay: "+91 81214 47973",
      email: "indraskitchen.srpt@gmail.com",
      hours: {
        windows: [
          { label: "Lunch", start: 12 * 60 + 30, end: 15 * 60, endLabel: "3:00 PM", startLabel: "12:30 PM" },
          { label: "Dinner", start: 19 * 60, end: 21 * 60 + 30, endLabel: "9:30 PM", startLabel: "7:00 PM" }
        ],
        label: "12:30 PM – 3:00 PM · 7:00 PM – 9:30 PM"
      },
      platforms: {
        // Update swiggyUrl / zomatoUrl directly here when exact live slugs change
        swiggyUrl: "https://www.swiggy.com/search?query=Indra%27s+Kitchen+Suryapet",
        zomatoUrl: "https://www.zomato.com/restaurants/23033784",
        zomatoResId: "23033784",
        whatsappBase: "https://wa.me/918121447973",
        instagramUrl: "https://www.instagram.com/indrascloudkitchen/"
      }
    },

    categories: [
      { id: "all", label: "All 9 Items" },
      { id: "biryani", label: "Weekend Biryanis" },
      { id: "bagara", label: "Bagara & Chicken" },
      { id: "meals", label: "Rice & Veg Meals" },
      { id: "tiffins", label: "Tiffins" }
    ],

    dishes: [
      {
        id: "chicken-biryani",
        name: "Chicken Dum Biryani",
        displayLines: ["CHICKEN DUM", "BIRYANI"],
        category: "biryani",
        categoryLabel: "WEEKEND BIRYANI · FRI–SUN",
        price: 199,
        veg: false,
        badge: "Signature Dum",
        shortDesc: "Slow-cooked Telangana dum chicken biryani layered with saffron basmati, mint & caramelized onions.",
        fullDesc: "Fragrant long-grain basmati rice sealed on dum with marinated bone-in chicken, fresh pudina, fried onions, and Indra's signature garam masala. Served hot with raita & mirchi ka salan.",
        image: "assets/images/dishes/chicken-biryani.jpg",
        ingredients: ["Saffron Basmati", "Tender Chicken", "Mint & Coriander", "Crispy Onions", "Whole Spices", "Lime Wedge"]
      },
      {
        id: "chicken-fry-biryani",
        name: "Chicken Fry Biryani",
        displayLines: ["CHICKEN FRY", "BIRYANI"],
        category: "biryani",
        categoryLabel: "WEEKEND BIRYANI · FRI–SUN",
        price: 245,
        veg: false,
        badge: "Spice Lover's Pick",
        shortDesc: "Aromatic biryani rice crowned with crispy roasted Telangana-style chicken fry pieces & cashews.",
        fullDesc: "Our top-selling weekend feast: spiced bagara-style biryani rice generously topped with fiery pan-roasted chicken fry pieces tossed in curry leaves, crushed pepper, and golden cashews.",
        image: "assets/images/dishes/chicken-fry-biryani.jpg",
        ingredients: ["Crispy Chicken Fry", "Spiced Biryani Rice", "Curry Leaves", "Roasted Cashews", "Guntur Chilli"]
      },
      {
        id: "bagara-chicken-curry",
        name: "Bagara with Chicken Curry",
        displayLines: ["BAGARA &", "CHICKEN CURRY"],
        category: "bagara",
        categoryLabel: "EVERYDAY SPECIAL",
        price: 179,
        veg: false,
        badge: "Chef's Pick",
        shortDesc: "Aromatic whole-spice Bagara rice paired with rich homestyle Telangana chicken curry.",
        fullDesc: "Warm, comforting Telangana everyday classic: fragrant ghee-kissed bagara rice cooked with bay leaf and star anise, served alongside slow-simmered bone-in chicken curry.",
        image: "assets/images/dishes/bagara-chicken-curry.jpg",
        ingredients: ["Bagara Rice", "Homestyle Chicken Curry", "Star Anise", "Fresh Coriander", "Onion & Lemon"]
      },
      {
        id: "bagara-chicken-fry",
        name: "Bagara with Chicken Fry",
        displayLines: ["BAGARA &", "CHICKEN FRY"],
        category: "bagara",
        categoryLabel: "EVERYDAY SPECIAL",
        price: 189,
        veg: false,
        badge: "Bestseller",
        shortDesc: "Fragrant Telangana Bagara rice served with crispy peppery chicken fry & curry leaves.",
        fullDesc: "The ultimate contrast of textures: fluffy, mildly spiced bagara rice paired with crisp, masala-coated Telangana chicken fry tossed with fresh curry leaves and red chillies.",
        image: "assets/images/dishes/bagara-chicken-fry.jpg",
        ingredients: ["Bagara Rice", "Pepper Chicken Fry", "Curry Leaves", "Cashews", "Red Chilli"]
      },
      {
        id: "rice-meals",
        name: "Rice Meals (Potato Curry + Dal)",
        displayLines: ["RICE MEALS", "POTATO + DAL"],
        category: "meals",
        categoryLabel: "EVERYDAY VEG MEAL",
        price: 129,
        veg: true,
        badge: "Homestyle Meal",
        shortDesc: "Wholesome steamed rice meal served with homestyle potato curry, tempered dal, pickle & papad.",
        fullDesc: "Prepared fresh every afternoon like a warm home lunch: fluffy steamed rice paired with spiced aloo curry, golden tempered pappu (dal), traditional mango avakaya, and crisp appadam.",
        image: "assets/images/dishes/rice-meals.jpg",
        ingredients: ["Steamed Rice", "Spiced Potato Curry", "Tempered Dal", "Mango Pickle", "Crispy Papad"]
      },
      {
        id: "white-rice",
        name: "White Rice",
        displayLines: ["STEAMED", "WHITE RICE"],
        category: "meals",
        categoryLabel: "EVERYDAY STAPLE",
        price: 50,
        veg: true,
        badge: "Daily Staple",
        shortDesc: "Fluffy steamed Sona Masoori white rice cooked fresh per batch with a light touch of ghee.",
        fullDesc: "Light, non-sticky steamed Sona Masoori white rice ready to pair with our homestyle chicken curry, chicken fry, or dal.",
        image: "assets/images/dishes/white-rice.jpg",
        ingredients: ["Sona Masoori Rice", "Pure Ghee Finish", "Fresh Coriander"]
      },
      {
        id: "bagara-rice",
        name: "Bagara Rice",
        displayLines: ["TELANGANA", "BAGARA RICE"],
        category: "bagara",
        categoryLabel: "TELANGANA CLASSIC",
        price: 80,
        veg: true,
        badge: "Aromatic Veg",
        shortDesc: "Classic Telangana spiced rice infused with mint, bay leaf, star anise, cloves & roasted cashews.",
        fullDesc: "Fragrant basmati rice sauteed with whole spices, caramelized onions, green chillies, fresh mint, and ghee — comforting on its own or with any chicken curry or fry.",
        image: "assets/images/dishes/bagara-rice.jpg",
        ingredients: ["Basmati Rice", "Bay Leaf & Cloves", "Fresh Mint", "Fried Cashews", "Black Peppercorns"]
      },
      {
        id: "idly",
        name: "Idly",
        displayLines: ["STEAMED", "IDLY"],
        category: "tiffins",
        categoryLabel: "TIFFIN · LUNCH & DINNER",
        price: 40,
        veg: true,
        badge: "Soft & Fluffy",
        shortDesc: "Three pillowy steamed idlis served hot with aromatic sambar and fresh groundnut chutney.",
        fullDesc: "Naturally fermented rice-and-urad batter steamed to cloud-soft perfection. Served with freshly ground groundnut chutney and homestyle drumstick sambar.",
        image: "assets/images/dishes/idly.jpg",
        ingredients: ["3 Soft Idlis", "Hot Sambar", "Groundnut Chutney", "Curry Leaf Tempering"]
      },
      {
        id: "dosa",
        name: "Dosa",
        displayLines: ["CRISPY", "DOSA"],
        category: "tiffins",
        categoryLabel: "TIFFIN · LUNCH & DINNER",
        price: 60,
        veg: true,
        badge: "Golden Crisp",
        shortDesc: "Golden pan-crisped South Indian dosa served with tangy sambar and creamy groundnut chutney.",
        fullDesc: "Griddled to a crisp golden-brown sheen on a seasoned tawa with a whisper of ghee. Packed warm with fresh groundnut chutney and homestyle sambar.",
        image: "assets/images/dishes/dosa.jpg",
        ingredients: ["Crispy Golden Dosa", "Tangy Sambar", "Groundnut Chutney", "Ghee Finish"]
      }
    ],

    combos: [
      {
        id: "bagara-combo",
        tag: "CHEF'S PICK",
        badge: "FEAST",
        rating: "4.9",
        reviews: "1.2K",
        title: "Bagara Feast Combo",
        subtitle: "Bagara Rice + Chicken Fry + Chicken Curry",
        price: 229,
        oldPrice: 280,
        saving: "Save ₹51",
        image: "assets/images/bagara-feast-combo.jpg",
        dishIds: ["bagara-chicken-curry", "bagara-chicken-fry"]
      },
      {
        id: "weekend-biryani",
        tag: "WEEKEND SPECIAL",
        badge: "BIRYANI",
        rating: "4.9",
        reviews: "980",
        title: "Twin Biryani Pack",
        subtitle: "Chicken Dum Biryani + Chicken Fry Biryani",
        price: 429,
        oldPrice: 444,
        saving: "Save ₹15",
        image: "assets/images/twin-biryani-combo.jpg",
        dishIds: ["chicken-biryani", "chicken-fry-biryani"]
      },
      {
        id: "everyday-veg",
        tag: "HOMESTYLE",
        badge: "VEG MEAL",
        rating: "4.8",
        reviews: "640",
        title: "Comfort Rice Meal",
        subtitle: "White Rice + Potato Curry + Dal + Papad",
        price: 129,
        oldPrice: 155,
        saving: "Save ₹26",
        image: "assets/images/dishes/rice-meals.jpg",
        dishIds: ["rice-meals"]
      },
      {
        id: "tiffin-duo",
        tag: "TIFFIN SPECIAL",
        badge: "TIFFINS",
        rating: "4.9",
        reviews: "810",
        title: "Idly & Dosa Tiffin Combo",
        subtitle: "Steamed Idly + Crispy Dosa + Sambar & Groundnut Chutney",
        price: 95,
        oldPrice: 100,
        saving: "Save ₹5",
        image: "assets/images/idly-dosa-combo.jpg",
        dishIds: ["idly", "dosa"]
      }
    ],

    bookSpreads: [
      {
        id: "biryani",
        chip: "Biryanis",
        chapter: "CHAPTER I",
        title: "WEEKEND BIRYANIS",
        subtitle: "Slow-sealed dum & fiery fry-piece biryanis every Friday to Sunday",
        photo: "assets/images/dishes/chicken-biryani.jpg",
        dishIds: ["chicken-biryani", "chicken-fry-biryani"]
      },
      {
        id: "bagara",
        chip: "Bagara & Chicken",
        chapter: "CHAPTER II",
        title: "BAGARA & CHICKEN",
        subtitle: "Telangana's signature spiced rice paired with homestyle chicken",
        photo: "assets/images/bagara-feast-combo.jpg",
        dishIds: ["bagara-chicken-curry", "bagara-chicken-fry", "bagara-rice"]
      },
      {
        id: "meals",
        chip: "Rice & Meals",
        chapter: "CHAPTER III",
        title: "HOMESTYLE RICE MEALS",
        subtitle: "Comforting everyday lunches cooked fresh with potato curry & dal",
        photo: "assets/images/dishes/rice-meals.jpg",
        dishIds: ["rice-meals", "white-rice"]
      },
      {
        id: "tiffins",
        chip: "Tiffins",
        chapter: "CHAPTER IV",
        title: "HOT TIFFINS",
        subtitle: "Steamed idly & crisp golden dosa with sambar and groundnut chutney",
        photo: "assets/images/idly-dosa-combo.jpg",
        dishIds: ["idly", "dosa"]
      }
    ],

    tickerItems: [
      "OPEN DAILY · 12:30 PM – 3:00 PM & 7:00 PM – 9:30 PM",
      "DELIVERING EXCLUSIVELY IN SURYAPET (508213)",
      "FRESH HOMESTYLE COOKING · ORDER DIRECTLY",
      "WEEKEND DUM & CHICKEN FRY BIRYANI · FRI–SUN",
      "FRESH IDLY & CRISPY DOSA FOR LUNCH & DINNER",
      "FRESH HOMESTYLE BAGARA & CHICKEN CURRY DAILY",
      "FSSAI CERTIFIED · REG NO. 23626031004488"
    ],

    suryapetLocalities: [
      { id: "srinivasa-colony", label: "Srinivasa Colony (Near D-Mart)", pincode: "508213", serviceable: true },
      { id: "jammigadda", label: "Jammigadda, Suryapet", pincode: "508213", serviceable: true },
      { id: "pillala-marri", label: "Pillala Marri, Suryapet", pincode: "508213", serviceable: true },
      { id: "mg-road", label: "MG Road & Bus Stand, Suryapet", pincode: "508213", serviceable: true },
      { id: "vidyanagar", label: "Vidyanagar / Kudakuda Rd, Suryapet", pincode: "508213", serviceable: true },
      { id: "housing-board", label: "Housing Board Colony, Suryapet", pincode: "508213", serviceable: true },
      { id: "other-suryapet", label: "Other Area in Suryapet Town", pincode: "508213", serviceable: true },
      { id: "hyderabad", label: "Hyderabad (Outside Suryapet)", pincode: "500001", serviceable: false },
      { id: "kodad", label: "Kodad (Outside Suryapet)", pincode: "508206", serviceable: false },
      { id: "nalgonda", label: "Nalgonda (Outside Suryapet)", pincode: "508001", serviceable: false },
      { id: "khammam", label: "Khammam (Outside Suryapet)", pincode: "507001", serviceable: false },
      { id: "other-city", label: "Other City / Outside Suryapet", pincode: "", serviceable: false }
    ]
  };

  function deepFreeze(obj) {
    if (!obj || typeof obj !== 'object') return obj;
    Object.freeze(obj);
    Object.keys(obj).forEach((key) => {
      deepFreeze(obj[key]);
    });
    return obj;
  }

  deepFreeze(IK_DATA);

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = IK_DATA;
  } else {
    global.IK_DATA = IK_DATA;
  }
})(typeof window !== 'undefined' ? window : globalThis);
