(function (global) {
  'use strict';

  const SURYAPET_CENTER = Object.freeze({ lat: 17.1397, lng: 79.6239 });
  const SURYAPET_MAX_RADIUS_KM = 12;
  const MAX_REGION_INPUT_LEN = 80;
  const MAX_QTY_PER_ITEM = 20;

  const VALID_SURYAPET_PINCODES = new Set(['508213', '508212', '508214']);

  const ALLOWED_PLATFORM_ORIGINS = Object.freeze({
    swiggy: 'https://www.swiggy.com',
    zomato: 'https://www.zomato.com',
    whatsapp: 'https://wa.me'
  });

  const SURYAPET_KEYWORDS = [
    'suryapet',
    'srinivasa colony',
    'jammigadda',
    'pillala marri',
    'pillalamarri',
    'kudakuda',
    'vidyanagar',
    'tallagadda',
    'shantinagar',
    'housing board',
    'mg road',
    'd-mart',
    'dmart',
    'srpt'
  ];

  const OUTSIDE_KEYWORDS = [
    'outside suryapet',
    'hyderabad',
    'secunderabad',
    'nalgonda',
    'kodad',
    'khammam',
    'miryalaguda',
    'warangal',
    'karimnagar',
    'nizamabad',
    'vijayawada',
    'guntur',
    'visakhapatnam',
    'bengaluru',
    'bangalore',
    'chennai',
    'mumbai',
    'delhi',
    'pune',
    'nakrekal',
    'huzurnagar',
    'thungathurthy',
    'choutuppal',
    'bhongir'
  ];

  const NEGATION_RE = /\b(not|non|outside|except|exclude|other than|away from|without)\b/i;

  function sanitizeText(raw, maxLen = MAX_REGION_INPUT_LEN) {
    return String(raw || '')
      .replace(/[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, maxLen);
  }

  function toRad(deg) {
    return (deg * Math.PI) / 180;
  }

  function distanceKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function outOfRegionError(detectedLabel) {
    const clean = sanitizeText(detectedLabel, 48);
    const where = clean ? ` ("${clean}")` : '';
    return {
      valid: false,
      code: 'OUTSIDE_SURYAPET',
      title: 'Delivery Unavailable Outside Suryapet',
      message: `Sorry! Your selected location${where} is outside our Suryapet delivery zone. Indra's Kitchen currently serves only Suryapet, Telangana (508213). Please choose a Suryapet locality to order via Swiggy, Zomato, or WhatsApp.`
    };
  }

  function validateRegionInput(rawInput) {
    const text = sanitizeText(rawInput, MAX_REGION_INPUT_LEN);
    if (!text) {
      return {
        valid: false,
        code: 'REGION_REQUIRED',
        title: 'Enter Your Suryapet Area or Pincode',
        message: 'Please select a Suryapet locality or enter pincode 508213 to verify delivery availability.'
      };
    }

    const lower = text.toLowerCase();

    if (NEGATION_RE.test(lower)) {
      return outOfRegionError(text);
    }

    for (const bad of OUTSIDE_KEYWORDS) {
      if (lower.includes(bad)) {
        return outOfRegionError(text);
      }
    }

    const allPins = lower.match(/\b\d{6}\b/g);
    if (allPins && allPins.length > 0) {
      const invalidPin = allPins.find((pin) => !VALID_SURYAPET_PINCODES.has(pin));
      if (invalidPin) {
        return outOfRegionError(text);
      }
      return {
        valid: true,
        code: 'SURYAPET_OK',
        area: text,
        pincode: allPins[0],
        message: `Verified! Delivering fresh from Behind D-Mart, Suryapet (${allPins[0]}).`
      };
    }

    for (const good of SURYAPET_KEYWORDS) {
      if (lower.includes(good)) {
        return {
          valid: true,
          code: 'SURYAPET_OK',
          area: text,
          pincode: '508213',
          message: `Verified! Delivering to ${text} in Suryapet (508213).`
        };
      }
    }

    return outOfRegionError(text);
  }

  function validateStructuredAddress(rawAddr) {
    const addr = rawAddr || {};
    const addressLine = sanitizeText(addr.addressLine, 80);
    const landmark = sanitizeText(addr.landmark, 60);
    const city = sanitizeText(addr.city, 40);
    const district = sanitizeText(addr.district, 40);
    const state = sanitizeText(addr.state, 40);
    const pincode = sanitizeText(addr.pincode, 12).replace(/\s+/g, '');

    if (!addressLine || !city || !district || !state || !pincode) {
      return {
        valid: false,
        code: 'ADDRESS_INCOMPLETE',
        title: 'Complete Your Delivery Address',
        message: 'Please enter Address Line, City, District, State, and 6-digit Pin Code, then click Check.'
      };
    }

    if (!/^\d{6}$/.test(pincode)) {
      return {
        valid: false,
        code: 'INVALID_PINCODE',
        title: 'Invalid 6-Digit Pin Code',
        message: 'Please enter a valid 6-digit Suryapet Pin Code (e.g. 508213).'
      };
    }

    const combined = `${addressLine} ${landmark} ${city} ${district} ${state}`.toLowerCase();
    if (NEGATION_RE.test(combined)) {
      return outOfRegionError(`${city}, ${district} ${pincode}`);
    }

    for (const bad of OUTSIDE_KEYWORDS) {
      if (combined.includes(bad)) {
        return outOfRegionError(`${city}, ${district} ${pincode}`);
      }
    }

    if (!VALID_SURYAPET_PINCODES.has(pincode)) {
      return outOfRegionError(`Pin Code ${pincode}`);
    }

    const cityLower = city.toLowerCase();
    const distLower = district.toLowerCase();
    const stateLower = state.toLowerCase();

    const cityOk = SURYAPET_KEYWORDS.some((kw) => cityLower.includes(kw));
    const distOk = distLower.includes('suryapet') || distLower === 'srpt';
    const stateOk = stateLower.includes('telangana') || stateLower === 'ts' || stateLower === 'tg';

    if (!cityOk || !distOk || !stateOk) {
      return outOfRegionError(`${city}, ${district}, ${state} (${pincode})`);
    }

    const parts = [addressLine];
    if (landmark) {
      parts.push(/^near\b/i.test(landmark) ? landmark : `Near ${landmark}`);
    }
    parts.push(`${city}, ${district} Dist., ${state} - ${pincode}`);
    const fullArea = parts.join(', ');

    return {
      valid: true,
      code: 'SURYAPET_ADDRESS_OK',
      area: fullArea,
      pincode,
      address: { addressLine, landmark, city, district, state, pincode },
      message: `Verified! Delivering to ${fullArea}.`
    };
  }

  function validateCoordinates(lat, lng) {
    if (
      typeof lat !== 'number' ||
      typeof lng !== 'number' ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 || lat > 90 ||
      lng < -180 || lng > 180
    ) {
      return {
        valid: false,
        code: 'INVALID_COORDS',
        title: 'Location Could Not Be Read',
        message: 'Could not read your GPS coordinates. Please select your Suryapet locality manually.'
      };
    }

    const km = distanceKm(SURYAPET_CENTER.lat, SURYAPET_CENTER.lng, lat, lng);
    if (km <= SURYAPET_MAX_RADIUS_KM) {
      return {
        valid: true,
        code: 'SURYAPET_GPS_OK',
        area: `Suryapet (${km.toFixed(1)} km from kitchen)`,
        pincode: '508213',
        lat,
        lng,
        distanceKm: Number(km.toFixed(2)),
        message: `GPS Verified! You are ${km.toFixed(1)} km from Indra's Kitchen in Suryapet.`
      };
    }

    return {
      valid: false,
      code: 'OUTSIDE_SURYAPET',
      distanceKm: Number(km.toFixed(2)),
      title: 'Outside Suryapet Service Zone',
      message: `Your GPS location is ~${Math.round(km)} km away from Suryapet. Indra's Kitchen only delivers within Suryapet (Telangana – 508213).`
    };
  }

  function formatWhatsAppMessage(items, regionState, brand) {
    const areaText = sanitizeText(regionState && regionState.area ? regionState.area : 'Suryapet (508213)', 64) || 'Suryapet (508213)';
    const safeBrand = sanitizeText(brand && brand.name ? brand.name : "Indra's Kitchen", 40);
    const lines = [
      `Namaste ${safeBrand}!`,
      `I would like to place an order (Delivery in ${areaText}):`,
      ''
    ];

    let total = 0;
    let totalSavings = 0;
    items.forEach((entry) => {
      const qty = Math.min(MAX_QTY_PER_ITEM, Math.max(1, Math.floor(Number(entry.qty) || 1)));
      const price = Math.max(0, Number(entry.price) || 0);
      const oldPrice = Math.max(0, Number(entry.oldPrice) || 0);
      const lineTotal = price * qty;
      const lineSaving = oldPrice > price ? (oldPrice - price) * qty : 0;
      total += lineTotal;
      totalSavings += lineSaving;
      const savingSuffix = lineSaving > 0 ? ` (Combo Save ₹${lineSaving})` : '';
      lines.push(`• ${qty} × ${sanitizeText(entry.name, 60)} — ₹${lineTotal}${savingSuffix}`);
    });

    lines.push('');
    if (totalSavings > 0) {
      lines.push(`Combo Discount Applied: -₹${totalSavings}`);
    }
    lines.push(`Total: ₹${total}`);
    lines.push(`Delivery Region: ${areaText} (Suryapet)`);
    lines.push('Please confirm order & delivery time.');
    return lines.join('\n');
  }

  function assertSafeRedirectUrl(platform, candidateUrl, brand) {
    const expectedOrigin = ALLOWED_PLATFORM_ORIGINS[platform];
    if (!expectedOrigin) return null;
    try {
      const parsed = new URL(candidateUrl);
      if (parsed.protocol !== 'https:' || parsed.origin !== expectedOrigin) {
        return null;
      }
      if (platform === 'whatsapp') {
        const expectedWaPath = `/${(brand && brand.phone) || '918121447973'}`;
        if (parsed.pathname !== expectedWaPath) return null;
      }
      return parsed.toString();
    } catch {
      return null;
    }
  }

  function reverifyRegionState(regionState) {
    if (!regionState || regionState.valid !== true) {
      return {
        valid: false,
        error: regionState && regionState.message
          ? regionState
          : outOfRegionError(regionState && regionState.area ? regionState.area : '')
      };
    }

    if (regionState.code === 'SURYAPET_ADDRESS_OK') {
      const addrCheck = validateStructuredAddress(regionState.address);
      return addrCheck.valid ? { valid: true } : { valid: false, error: addrCheck };
    }

    if (regionState.code === 'SURYAPET_GPS_OK') {
      const gpsCheck = validateCoordinates(regionState.lat, regionState.lng);
      return gpsCheck.valid ? { valid: true } : { valid: false, error: gpsCheck };
    }

    const inputCheck = validateRegionInput(regionState.area || regionState.pincode || '');
    return inputCheck.valid ? { valid: true } : { valid: false, error: inputCheck };
  }

  function buildPlatformRedirect(platform, cartItems, regionState, brand, singleDish) {
    const check = reverifyRegionState(regionState);
    if (!check.valid) {
      return {
        allowed: false,
        error: check.error
      };
    }

    const platforms = (brand && brand.platforms) || {};
    const itemsToOrder =
      Array.isArray(cartItems) && cartItems.length > 0
        ? cartItems
        : singleDish
          ? [{ name: singleDish.name, price: singleDish.price, qty: 1 }]
          : [];

    if (platform === 'swiggy') {
      const base = platforms.swiggyUrl || "https://www.swiggy.com/search?query=Indra%27s+Kitchen+Suryapet";
      const candidate = singleDish && base.includes('search?query=')
        ? `https://www.swiggy.com/search?query=${encodeURIComponent("Indra's Kitchen " + sanitizeText(singleDish.name, 50) + " Suryapet")}`
        : base;
      const safeUrl = assertSafeRedirectUrl('swiggy', candidate, brand);
      if (!safeUrl) {
        return { allowed: false, error: outOfRegionError('Blocked redirect') };
      }
      return { allowed: true, platform: 'swiggy', url: safeUrl };
    }

    if (platform === 'zomato') {
      const candidate = platforms.zomatoUrl || 'https://www.zomato.com/restaurants/23033784';
      const safeUrl = assertSafeRedirectUrl('zomato', candidate, brand);
      if (!safeUrl) {
        return { allowed: false, error: outOfRegionError('Blocked redirect') };
      }
      return { allowed: true, platform: 'zomato', url: safeUrl };
    }

    if (platform === 'whatsapp') {
      const waBase = platforms.whatsappBase || 'https://wa.me/918121447973';
      const cleanArea = sanitizeText(regionState.area || 'Suryapet (508213)', 64);
      const message =
        itemsToOrder.length > 0
          ? formatWhatsAppMessage(itemsToOrder, regionState, brand)
          : `Namaste Indra's Kitchen! I'm ordering from ${cleanArea}. Please share today's availability.`;
      const candidate = `${waBase}?text=${encodeURIComponent(message)}`;
      const safeUrl = assertSafeRedirectUrl('whatsapp', candidate, brand);
      if (!safeUrl) {
        return { allowed: false, error: outOfRegionError('Blocked redirect') };
      }
      return {
        allowed: true,
        platform: 'whatsapp',
        url: safeUrl,
        previewMessage: message
      };
    }

    return {
      allowed: false,
      error: {
        valid: false,
        code: 'UNKNOWN_PLATFORM',
        title: 'Unsupported Order Channel',
        message: 'Please choose Swiggy, Zomato, or WhatsApp.'
      }
    };
  }

  const IK_REGION = Object.freeze({
    SURYAPET_CENTER,
    SURYAPET_MAX_RADIUS_KM,
    VALID_SURYAPET_PINCODES,
    sanitizeText,
    distanceKm,
    validateRegionInput,
    validateStructuredAddress,
    validateCoordinates,
    buildPlatformRedirect,
    formatWhatsAppMessage
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = IK_REGION;
  } else {
    global.IK_REGION = IK_REGION;
  }
})(typeof window !== 'undefined' ? window : globalThis);
