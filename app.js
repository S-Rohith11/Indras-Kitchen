(function () {
  'use strict';

  // CSP-safe Vercel Web Analytics queue initializer
  window.va = window.va || function () {
    (window.vaq = window.vaq || []).push(arguments);
  };

  const DATA = window.IK_DATA;
  const REGION = window.IK_REGION;
  if (!DATA || !REGION) return;

  const dishes = DATA.dishes;
  const dishMap = new Map(dishes.map((d) => [d.id, d]));
  const comboMap = new Map(DATA.combos.map((c) => [c.id, c]));
  const STEP_DEG = 360 / dishes.length;
  const BASE_ANGLE_DEG = 180; // 9 o'clock faces hero copy

  const state = {
    heroIndex: 0,
    tableAngle: 0,
    activeCategory: 'all',
    cart: {}, // dishId -> qty
    comboCart: {}, // comboId -> qty
    bookSpreadIndex: 0, // 0 = Cover, 1..4 = spreads
    modalDishId: null,
    region: {
      valid: true,
      checked: false,
      code: 'SURYAPET_OK',
      area: 'Suryapet (508213)',
      pincode: '508213',
      title: 'Verify Delivery Address',
      message: 'Enter your Suryapet address & click Check to unlock Swiggy, Zomato & WhatsApp.'
    }
  };

  // DOM refs
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const mobileLinks = Array.from(document.querySelectorAll('.mobile-link'));
  const navBurger = document.getElementById('navBurger');
  const mobileDrawer = document.getElementById('mobileDrawer');

  const regionToast = document.getElementById('regionToast');
  const regionToastTitle = document.getElementById('regionToastTitle');
  const regionToastMsg = document.getElementById('regionToastMsg');
  const toastResetSuryapet = document.getElementById('toastResetSuryapet');
  const toastCloseBtn = document.getElementById('toastCloseBtn');

  const heroCounter = document.getElementById('heroCounter');
  const heroCategory = document.getElementById('heroCategory');
  const heroTitle = document.getElementById('heroTitle');
  const heroDesc = document.getElementById('heroDesc');
  const heroVegMark = document.getElementById('heroVegMark');
  const heroPrice = document.getElementById('heroPrice');
  const heroViewBtn = document.getElementById('heroViewBtn');
  const heroAddBtn = document.getElementById('heroAddBtn');
  const heroPrev = document.getElementById('heroPrev');
  const heroNext = document.getElementById('heroNext');
  const heroDashes = document.getElementById('heroDashes');
  const tableViewport = document.getElementById('tableViewport');
  const tableTurntable = document.getElementById('tableTurntable');
  const tableDishesLayer = document.getElementById('tableDishesLayer');
  const openStatusPill = document.getElementById('openStatusPill');
  const openStatusText = document.getElementById('openStatusText');
  const tickerTrack = document.getElementById('tickerTrack');

  const platterEmpty = document.getElementById('platterEmpty');
  const platterItems = document.getElementById('platterItems');
  const categoryTabs = document.getElementById('categoryTabs');
  const dishList = document.getElementById('dishList');
  const ticketCard = document.getElementById('ticketCard');
  const ticketItemCount = document.getElementById('ticketItemCount');
  const ticketLines = document.getElementById('ticketLines');
  const ticketSavingsRow = document.getElementById('ticketSavingsRow');
  const ticketSavingsAmount = document.getElementById('ticketSavingsAmount');
  const ticketTotal = document.getElementById('ticketTotal');
  const ticketClearBtn = document.getElementById('ticketClearBtn');

  const addrLine = document.getElementById('addrLine');
  const addrLandmark = document.getElementById('addrLandmark');
  const addrCity = document.getElementById('addrCity');
  const addrDistrict = document.getElementById('addrDistrict');
  const addrState = document.getElementById('addrState');
  const addrPincode = document.getElementById('addrPincode');
  const ticketVerifyBtn = document.getElementById('ticketVerifyBtn');
  const ticketGpsBtn = document.getElementById('ticketGpsBtn');
  const ticketRegionBanner = document.getElementById('ticketRegionBanner');
  const ticketRegionStatusTitle = document.getElementById('ticketRegionStatusTitle');
  const ticketRegionStatusMsg = document.getElementById('ticketRegionStatusMsg');
  const ticketRedirectHint = document.getElementById('ticketRedirectHint');
  const ticketRedirectStack = document.getElementById('ticketRedirectStack');

  const combosGrid = document.getElementById('combosGrid');
  const bookWrapper = document.getElementById('bookWrapper');
  const book3d = document.getElementById('book3d');
  const bookChips = document.getElementById('bookChips');
  const bookPrevBtn = document.getElementById('bookPrevBtn');
  const bookNextBtn = document.getElementById('bookNextBtn');
  const bookPrintedBtn = document.getElementById('bookPrintedBtn');

  const dishModal = document.getElementById('dishModal');
  const dishModalClose = document.getElementById('dishModalClose');
  const modalIngredients = document.getElementById('modalIngredients');
  const modalDishImg = document.getElementById('modalDishImg');
  const modalDishCat = document.getElementById('modalDishCat');
  const modalVegMark = document.getElementById('modalVegMark');
  const modalDishTitle = document.getElementById('modalDishTitle');
  const modalDishDesc = document.getElementById('modalDishDesc');
  const modalDishPrice = document.getElementById('modalDishPrice');
  const modalAddBtn = document.getElementById('modalAddBtn');
  const modalSwiggy = document.getElementById('modalSwiggy');
  const modalZomato = document.getElementById('modalZomato');
  const modalWhatsapp = document.getElementById('modalWhatsapp');

  const printedModal = document.getElementById('printedModal');
  const printedModalClose = document.getElementById('printedModalClose');
  const openPrintedMenuBtn = document.getElementById('openPrintedMenuBtn');
  const kitchenPrintedBtn = document.getElementById('kitchenPrintedBtn');

  /* =========================================================
     HELPERS
     ========================================================= */
  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (v === null || v === undefined || v === false) return;
      if (k === 'className') {
        node.className = v;
      } else if (k === 'text') {
        node.textContent = v;
      } else {
        node.setAttribute(k, String(v));
      }
    });
    children.flat().forEach((child) => {
      if (child === null || child === undefined || child === false) return;
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    });
    return node;
  }

  function vegMarkEl(isVeg) {
    return el(
      'span',
      { className: `veg-mark ${isVeg ? '' : 'non-veg'}`, title: isVeg ? 'Veg' : 'Non-Veg' },
      el('span', { className: 'veg-dot' })
    );
  }

  function wrapIndex(i, len) {
    return ((i % len) + len) % len;
  }

  function getCartItemsArray() {
    const dishItems = Object.entries(state.cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const d = dishMap.get(id);
        return d
          ? { id: d.id, name: d.name, price: d.price, oldPrice: d.price, qty, image: d.image, isCombo: false }
          : null;
      })
      .filter(Boolean);

    const comboItems = Object.entries(state.comboCart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const c = comboMap.get(id);
        return c
          ? {
              id: c.id,
              name: c.title,
              price: c.price,
              oldPrice: c.oldPrice,
              qty,
              image: c.image,
              isCombo: true,
              dishIds: c.dishIds
            }
          : null;
      })
      .filter(Boolean);

    return [...comboItems, ...dishItems];
  }

  function updateOpenStatus() {
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    const windows = DATA.brand.hours.windows;
    const active = windows.find((w) => mins >= w.start && mins <= w.end);

    if (active) {
      openStatusPill.classList.remove('is-closed');
      openStatusText.textContent = `OPEN NOW (${active.label.toUpperCase()}) · UNTIL ${active.endLabel}`;
    } else {
      openStatusPill.classList.add('is-closed');
      const next = windows.find((w) => mins < w.start);
      openStatusText.textContent = next
        ? `CLOSED · OPENS AT ${next.startLabel}`
        : `CLOSED · OPENS AT 12:30 PM`;
    }
  }

  /* =========================================================
     SURYAPET REGION STATE & ERROR DISPLAY
     ========================================================= */
  function showRegionErrorToast(title, message) {
    regionToastTitle.textContent = title || 'Delivery Unavailable Outside Suryapet';
    regionToastMsg.textContent = message;
    regionToast.hidden = false;
  }

  function hideRegionErrorToast() {
    regionToast.hidden = true;
  }

  function applyRegionResult(res, options = { showToastOnError: true }) {
    if (res.valid) {
      state.region = {
        valid: true,
        checked: true,
        code: res.code,
        area: res.area || 'Suryapet',
        pincode: res.pincode || '508213',
        address: res.address,
        lat: res.lat,
        lng: res.lng,
        title: `✓ Suryapet Verified (${res.pincode || '508213'})`,
        message: res.message
      };
      hideRegionErrorToast();
    } else {
      state.region = {
        valid: false,
        checked: false,
        code: res.code || 'OUTSIDE_SURYAPET',
        area: res.area || '',
        pincode: '',
        title: `✕ ${res.title || 'Delivery Unavailable Outside Suryapet'}`,
        message: res.message
      };
      if (options.showToastOnError) {
        showRegionErrorToast(res.title, res.message);
      }
    }
    syncRegionUI();
  }

  function syncRegionUI() {
    const ok = state.region.valid;
    const checked = Boolean(state.region.checked);

    ticketRegionBanner.classList.toggle('is-valid', checked && ok);
    ticketRegionBanner.classList.toggle('is-error', !ok);
    ticketRegionBanner.classList.toggle('is-pending', !checked && ok);
    ticketRegionStatusTitle.textContent = state.region.title;
    ticketRegionStatusMsg.textContent = state.region.message;

    // Show Swiggy, Zomato, WhatsApp inside cart only after Check succeeds
    const showCartPlatforms = checked && ok;
    ticketRedirectStack.hidden = !showCartPlatforms;
    ticketRedirectHint.hidden = showCartPlatforms;

    document.querySelectorAll('[data-redirect]').forEach((btn) => {
      btn.classList.toggle('is-blocked', !ok);
    });
  }

  function invalidateAddressCheck() {
    state.region = {
      valid: true,
      checked: false,
      code: 'SURYAPET_OK',
      area: 'Suryapet (508213)',
      pincode: '508213',
      title: 'Verify Delivery Address',
      message: 'Enter your Suryapet address & click Check to unlock Swiggy, Zomato & WhatsApp.'
    };
    hideRegionErrorToast();
    syncRegionUI();
  }

  function resetToSuryapet() {
    addrLine.value = 'Road No: 4, Srinivasa Colony';
    addrLandmark.value = 'Near D-Mart';
    addrCity.value = 'Suryapet';
    addrDistrict.value = 'Suryapet';
    addrState.value = 'Telangana';
    addrPincode.value = '508213';
    handleStructuredAddressCheck();
  }

  function handleStructuredAddressCheck() {
    const res = REGION.validateStructuredAddress({
      addressLine: addrLine.value,
      landmark: addrLandmark.value,
      city: addrCity.value,
      district: addrDistrict.value,
      state: addrState.value,
      pincode: addrPincode.value
    });
    applyRegionResult(res, { showToastOnError: !res.valid });
  }

  function handleGpsCheck() {
    if (!navigator.geolocation) {
      applyRegionResult({
        valid: false,
        code: 'GPS_UNSUPPORTED',
        title: 'GPS Unavailable in Browser',
        message: 'Your browser does not support Geolocation. Please select your Suryapet locality or enter pincode 508213.'
      });
      return;
    }

    ticketGpsBtn.textContent = 'Locating…';

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        ticketGpsBtn.textContent = '📍 Detect GPS';
        const res = REGION.validateCoordinates(pos.coords.latitude, pos.coords.longitude);
        applyRegionResult(res, { showToastOnError: !res.valid });
      },
      () => {
        ticketGpsBtn.textContent = '📍 Detect GPS';
        applyRegionResult({
          valid: false,
          code: 'GPS_DENIED',
          title: 'Location Permission Needed',
          message: 'GPS access was blocked. Select your Suryapet locality or enter pincode 508213 to verify delivery.'
        });
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }

  function attemptPlatformRedirect(platform, singleDish) {
    const items = getCartItemsArray();
    const res = REGION.buildPlatformRedirect(platform, items, state.region, DATA.brand, singleDish);
    if (!res.allowed || typeof res.url !== 'string' || !res.url.startsWith('https://')) {
      showRegionErrorToast(res.error && res.error.title, res.error && res.error.message);
      ticketCard.classList.remove('shake');
      void ticketCard.offsetWidth;
      ticketCard.classList.add('shake');
      return;
    }
    window.open(res.url, '_blank', 'noopener,noreferrer');
  }

  /* =========================================================
     HERO ROTATING TABLE
     ========================================================= */
  function createMandalaRingEl() {
    return el('img', {
      className: 'dish-mandala-ring',
      src: 'assets/images/brass-mandala.webp',
      alt: '',
      decoding: 'async',
      'aria-hidden': 'true'
    });
  }

  function buildHeroTable() {
    tableDishesLayer.replaceChildren();
    heroDashes.replaceChildren();

    dishes.forEach((dish, idx) => {
      const angleDeg = BASE_ANGLE_DEG + idx * STEP_DEG;
      const rad = (angleDeg * Math.PI) / 180;
      const radiusPct = 36.5;
      const xPct = 50 + radiusPct * Math.cos(rad);
      const yPct = 50 + radiusPct * Math.sin(rad);

      const slot = document.createElement('div');
      slot.className = 'table-dish-slot';
      slot.style.left = `${xPct}%`;
      slot.style.top = `${yPct}%`;
      slot.dataset.index = String(idx);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'table-dish-btn';
      btn.setAttribute('aria-label', `${dish.name} — ₹${dish.price}`);

      const mandalaRing = createMandalaRingEl();

      const upright = document.createElement('div');
      upright.className = 'table-dish-upright';

      const plate = document.createElement('div');
      plate.className = 'table-dish-plate';

      const img = document.createElement('img');
      img.src = dish.image;
      img.alt = dish.name;
      img.decoding = 'async';
      img.loading = 'eager';

      plate.appendChild(img);
      upright.appendChild(plate);
      btn.appendChild(mandalaRing);
      btn.appendChild(upright);
      slot.appendChild(btn);
      tableDishesLayer.appendChild(slot);

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (idx === state.heroIndex) {
          openDishModal(dish.id);
        } else {
          goToHeroDish(idx);
        }
      });

      const dash = document.createElement('button');
      dash.type = 'button';
      dash.className = 'hero-dash';
      dash.setAttribute('aria-label', `Show ${dish.name}`);
      dash.addEventListener('click', () => goToHeroDish(idx));
      heroDashes.appendChild(dash);
    });
  }

  function updateHeroDisplay() {
    const dish = dishes[state.heroIndex];
    const num = String(state.heroIndex + 1).padStart(2, '0');
    const total = String(dishes.length).padStart(2, '0');

    heroCounter.textContent = `${num} / ${total}`;
    heroCategory.textContent = dish.categoryLabel;
    heroTitle.replaceChildren(
      el('span', { className: 'title-line-top', text: dish.displayLines[0] }),
      el('span', { className: 'title-line-accent', text: dish.displayLines[1] || '' })
    );
    heroDesc.textContent = dish.shortDesc;
    heroPrice.textContent = `₹${dish.price}`;

    heroVegMark.className = `veg-mark ${dish.veg ? '' : 'non-veg'}`;
    heroVegMark.title = dish.veg ? 'Veg' : 'Non-Veg';

    tableTurntable.style.transform = `rotate(${state.tableAngle}deg)`;

    const slots = tableDishesLayer.querySelectorAll('.table-dish-slot');
    slots.forEach((slot, idx) => {
      slot.classList.toggle('is-active', idx === state.heroIndex);
      const upright = slot.querySelector('.table-dish-upright');
      if (upright) {
        upright.style.transform = `rotate(${-state.tableAngle}deg)`;
      }
    });

    const dashes = heroDashes.querySelectorAll('.hero-dash');
    dashes.forEach((d, idx) => d.classList.toggle('active', idx === state.heroIndex));
  }

  function goToHeroDish(targetIdx) {
    const nextIdx = wrapIndex(targetIdx, dishes.length);
    let delta = nextIdx - state.heroIndex;
    if (delta > dishes.length / 2) delta -= dishes.length;
    if (delta < -dishes.length / 2) delta += dishes.length;
    state.heroIndex = nextIdx;
    state.tableAngle -= delta * STEP_DEG;
    updateHeroDisplay();
  }

  function setupTableDrag() {
    let dragging = false;
    let startAngle = 0;
    let startTableAngle = 0;

    function pointerAngle(ev) {
      const rect = tableViewport.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      return (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI;
    }

    tableViewport.addEventListener('pointerdown', (ev) => {
      if (ev.target.closest('.table-dish-btn')) return;
      dragging = true;
      startAngle = pointerAngle(ev);
      startTableAngle = state.tableAngle;
      tableTurntable.classList.add('is-dragging');
      tableViewport.setPointerCapture(ev.pointerId);
    });

    tableViewport.addEventListener('pointermove', (ev) => {
      if (!dragging) return;
      const cur = pointerAngle(ev);
      let diff = cur - startAngle;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      state.tableAngle = startTableAngle + diff;
      tableTurntable.style.transform = `rotate(${state.tableAngle}deg)`;
      tableDishesLayer.querySelectorAll('.table-dish-upright').forEach((upright) => {
        upright.style.transform = `rotate(${-state.tableAngle}deg)`;
      });
    });

    function endDrag() {
      if (!dragging) return;
      dragging = false;
      tableTurntable.classList.remove('is-dragging');
      const snappedSteps = Math.round(-state.tableAngle / STEP_DEG);
      state.heroIndex = wrapIndex(snappedSteps, dishes.length);
      state.tableAngle = -snappedSteps * STEP_DEG;
      updateHeroDisplay();
    }

    tableViewport.addEventListener('pointerup', endDrag);
    tableViewport.addEventListener('pointercancel', endDrag);
  }

  /* =========================================================
     TICKER
     ========================================================= */
  function buildTicker() {
    const items = [...DATA.tickerItems, ...DATA.tickerItems];
    const nodes = [];
    items.forEach((txt) => {
      nodes.push(el('span', { className: 'ticker-item', text: txt }));
      nodes.push(el('span', { className: 'ticker-star', text: '✦' }));
    });
    tickerTrack.replaceChildren(...nodes);
  }

  /* =========================================================
     SET YOUR OWN TABLE (Platter, Menu List & Ticket)
     ========================================================= */
  const PLATTER_SLOTS = [
    { x: 50, y: 24 },
    { x: 76, y: 40 },
    { x: 68, y: 72 },
    { x: 32, y: 72 },
    { x: 24, y: 40 },
    { x: 50, y: 50 },
    { x: 36, y: 27 },
    { x: 64, y: 27 },
    { x: 50, y: 80 }
  ];

  function addDishToCart(dishId, delta = 1) {
    if (!dishMap.has(dishId)) return;
    const next = Math.min(20, (state.cart[dishId] || 0) + delta);
    if (next <= 0) {
      delete state.cart[dishId];
    } else {
      state.cart[dishId] = next;
    }
    renderOrderUI();
  }

  function addComboToCart(comboId, delta = 1) {
    if (!comboMap.has(comboId)) return;
    const next = Math.min(20, (state.comboCart[comboId] || 0) + delta);
    if (next <= 0) {
      delete state.comboCart[comboId];
    } else {
      state.comboCart[comboId] = next;
    }
    renderOrderUI();
  }

  function renderCategoryTabs() {
    categoryTabs.replaceChildren();
    DATA.categories.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cat-tab ${state.activeCategory === cat.id ? 'active' : ''}`;
      btn.textContent = cat.label;
      btn.addEventListener('click', () => {
        state.activeCategory = cat.id;
        renderCategoryTabs();
        renderDishList();
      });
      categoryTabs.appendChild(btn);
    });
  }

  function renderDishList() {
    const filtered = state.activeCategory === 'all'
      ? dishes
      : dishes.filter((d) => d.category === state.activeCategory);

    dishList.replaceChildren();
    filtered.forEach((dish) => {
      const qty = state.cart[dish.id] || 0;
      const thumbCircle = el(
        'div',
        { className: 'dish-thumb-circle', title: `Inspect ${dish.name}` },
        el('img', { src: dish.image, alt: dish.name, loading: 'lazy', decoding: 'async' })
      );
      const nameEl = el('h3', { className: 'dish-row-name', text: dish.name });
      const addBtn = el('button', { type: 'button', className: 'qty-circle-btn', 'aria-label': `Add ${dish.name}`, text: '+' });

      const row = el(
        'article',
        { className: 'dish-row' },
        el(
          'div',
          { className: 'dish-thumb-wrap' },
          thumbCircle,
          qty > 0 ? el('span', { className: 'dish-thumb-qty', text: String(qty) }) : null
        ),
        el(
          'div',
          {},
          el('div', { className: 'dish-row-title-line' }, nameEl, vegMarkEl(dish.veg)),
          el('p', { className: 'dish-row-desc', text: dish.shortDesc })
        ),
        el(
          'div',
          { className: 'dish-row-actions' },
          el('span', { className: 'dish-row-price', text: `₹${dish.price}` }),
          addBtn
        )
      );

      thumbCircle.addEventListener('click', () => openDishModal(dish.id));
      nameEl.addEventListener('click', () => openDishModal(dish.id));
      addBtn.addEventListener('click', () => addDishToCart(dish.id, 1));
      dishList.appendChild(row);
    });
  }

  function renderOrderUI() {
    const items = getCartItemsArray();
    const totalCount = items.reduce((sum, x) => sum + x.qty, 0);
    const totalPrice = items.reduce((sum, x) => sum + x.price * x.qty, 0);
    const totalSavings = items.reduce((sum, x) => {
      const diff = (x.oldPrice || x.price) - x.price;
      return sum + (diff > 0 ? diff * x.qty : 0);
    }, 0);

    // Platter rendering
    platterEmpty.hidden = items.length > 0;
    platterItems.replaceChildren();
    items.forEach((item, idx) => {
      const pos = PLATTER_SLOTS[idx % PLATTER_SLOTS.length];
      const plateBtn = el(
        'button',
        { type: 'button', className: 'platter-plate', title: `${item.name} (Click to inspect)` },
        el('div', { className: 'platter-plate-img-wrap' }, el('img', { src: item.image, alt: item.name, loading: 'lazy', decoding: 'async' })),
        item.qty > 1 ? el('span', { className: 'platter-qty-badge', text: `×${item.qty}` }) : null
      );
      plateBtn.style.left = `${pos.x}%`;
      plateBtn.style.top = `${pos.y}%`;
      plateBtn.addEventListener('click', () => {
        const inspectId = item.isCombo && item.dishIds && item.dishIds[0] ? item.dishIds[0] : item.id;
        openDishModal(inspectId);
      });
      platterItems.appendChild(plateBtn);
    });

    // Ticket lines & combo savings
    ticketItemCount.textContent = `${totalCount} ${totalCount === 1 ? 'ITEM' : 'ITEMS'}`;
    if (totalSavings > 0) {
      ticketSavingsRow.hidden = false;
      ticketSavingsAmount.textContent = `-₹${totalSavings}`;
    } else {
      ticketSavingsRow.hidden = true;
    }
    ticketTotal.textContent = `₹${totalPrice}`;

    if (items.length === 0) {
      ticketLines.replaceChildren(
        el('p', {
          className: 'ticket-empty-msg',
          text: 'No dishes added yet. Add Chicken Dum Biryani, Bagara, Rice Meals, Idly, Dosa, or a discounted Combo to build your order.'
        })
      );
    } else {
      ticketLines.replaceChildren();
      items.forEach((item) => {
        const decBtn = el('button', { type: 'button', className: 'ticket-mini-btn', 'aria-label': `Decrease ${item.name}`, text: '−' });
        const incBtn = el('button', { type: 'button', className: 'ticket-mini-btn', 'aria-label': `Increase ${item.name}`, text: '+' });
        const priceEl = el('span', { className: 'ticket-line-price' });
        if (item.isCombo && item.oldPrice > item.price) {
          priceEl.appendChild(el('span', { className: 'ticket-line-old', text: `₹${item.oldPrice * item.qty}` }));
        }
        priceEl.appendChild(document.createTextNode(`₹${item.price * item.qty}`));

        const line = el(
          'div',
          { className: 'ticket-line' },
          el('div', { className: 'ticket-line-name' }, el('strong', { text: `${item.qty} ×` }), ` ${item.name}`),
          el('div', { className: 'ticket-mini-qty' }, decBtn, incBtn),
          priceEl
        );
        const adjust = (delta) => (item.isCombo ? addComboToCart(item.id, delta) : addDishToCart(item.id, delta));
        decBtn.addEventListener('click', () => adjust(-1));
        incBtn.addEventListener('click', () => adjust(1));
        ticketLines.appendChild(line);
      });
    }

    renderDishList();
  }

  /* =========================================================
     COMBOS
     ========================================================= */
  function renderCombos() {
    combosGrid.replaceChildren();
    DATA.combos.forEach((combo) => {
      const saveBtn = el('button', { type: 'button', className: 'combo-save-btn', text: `${combo.saving} · + Add` });
      const card = el(
        'article',
        { className: 'combo-card' },
        el(
          'div',
          { className: 'combo-media' },
          el('img', { src: combo.image, alt: combo.title, loading: 'lazy', decoding: 'async' }),
          el('span', { className: 'combo-tag', text: combo.tag }),
          el('span', { className: 'combo-badge', text: combo.badge })
        ),
        el(
          'div',
          { className: 'combo-body' },
          el('h3', { text: combo.title }),
          el('p', { className: 'combo-sub', text: combo.subtitle }),
          el(
            'div',
            { className: 'combo-footer' },
            el(
              'div',
              { className: 'combo-price-group' },
              el('span', { className: 'combo-old', text: `₹${combo.oldPrice}` }),
              el('strong', { className: 'combo-price', text: `₹${combo.price}` })
            ),
            saveBtn
          )
        )
      );
      saveBtn.addEventListener('click', () => {
        addComboToCart(combo.id, 1);
        lockNavScroll('build-order');
        document.getElementById('build-order').scrollIntoView({ behavior: 'smooth' });
      });
      combosGrid.appendChild(card);
    });
  }

  /* =========================================================
     MENU BOOK
     ========================================================= */
  const TOTAL_BOOK_STATES = DATA.bookSpreads.length + 1;
  let activeBookAnimCleanup = null;
  let suppressBookClickUntil = 0;

  function isBookClickSuppressed() {
    return Date.now() < suppressBookClickUntil;
  }

  function cloneCleanBookNode(node) {
    if (!node) return null;
    const copy = node.cloneNode(true);
    if (copy.removeAttribute) copy.removeAttribute('id');
    copy.querySelectorAll('[id]').forEach((child) => child.removeAttribute('id'));
    return copy;
  }

  function cleanupBookTurnAnim() {
    if (activeBookAnimCleanup) {
      activeBookAnimCleanup();
      activeBookAnimCleanup = null;
    }
  }

  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function goToBookSpread(targetIdx, direction, swipeOpts = {}) {
    const nextIdx = wrapIndex(targetIdx, TOTAL_BOOK_STATES);
    const prevIdx = state.bookSpreadIndex;
    if (nextIdx === prevIdx) return;

    const dir = direction || (nextIdx > prevIdx ? 'next' : 'prev');
    cleanupBookTurnAnim();

    if (prefersReducedMotion() || !bookWrapper || !book3d) {
      state.bookSpreadIndex = nextIdx;
      renderMenuBook();
      return;
    }

    const rect = {
      left: book3d.offsetLeft,
      top: book3d.offsetTop,
      width: book3d.offsetWidth,
      height: book3d.offsetHeight
    };

    const useDesktopLeafFlip =
      prevIdx > 0 &&
      nextIdx > 0 &&
      window.innerWidth > 900 &&
      !swipeOpts.forceSwipe;

    if (useDesktopLeafFlip) {
      const oldLeft = cloneCleanBookNode(book3d.querySelector('.book-page-left'));
      const oldRight = cloneCleanBookNode(book3d.querySelector('.book-page-right'));

      state.bookSpreadIndex = nextIdx;
      renderMenuBook();

      const newLeft = cloneCleanBookNode(book3d.querySelector('.book-page-left'));
      const newRight = cloneCleanBookNode(book3d.querySelector('.book-page-right'));

      if (oldLeft && oldRight && newLeft && newRight) {
        const stage = el('div', { className: 'book-flip-stage', 'aria-hidden': 'true' });
        stage.style.left = `${rect.left}px`;
        stage.style.top = `${rect.top}px`;
        stage.style.width = `${rect.width}px`;
        stage.style.height = `${rect.height}px`;

        const under = el(
          'div',
          { className: `book-flip-under ${dir === 'next' ? 'is-left' : 'is-right'}` },
          dir === 'next' ? oldLeft : oldRight
        );

        const leaf = el(
          'div',
          { className: `book-flip-leaf ${dir === 'next' ? 'is-next' : 'is-prev'}` },
          el('div', { className: 'book-flip-face is-front' }, dir === 'next' ? oldRight : oldLeft),
          el('div', { className: 'book-flip-face is-back' }, dir === 'next' ? newLeft : newRight)
        );

        stage.append(under, leaf);
        bookWrapper.appendChild(stage);

        let done = false;
        const cleanup = () => {
          if (done) return;
          done = true;
          stage.remove();
          window.clearTimeout(timer);
          if (activeBookAnimCleanup === cleanup) activeBookAnimCleanup = null;
        };
        const timer = window.setTimeout(cleanup, 560);
        leaf.addEventListener('animationend', cleanup, { once: true });
        activeBookAnimCleanup = cleanup;
        return;
      }
    }

    // Mobile swipe / cover page-turn effect
    const outgoing = cloneCleanBookNode(book3d);
    if (outgoing) {
      outgoing.classList.remove('is-swiping', 'is-swipe-in-next', 'is-swipe-in-prev');
      outgoing.classList.add('book-swipe-outgoing', dir === 'next' ? 'is-swipe-out-next' : 'is-swipe-out-prev');
      outgoing.setAttribute('aria-hidden', 'true');
      outgoing.style.left = `${rect.left}px`;
      outgoing.style.top = `${rect.top}px`;
      outgoing.style.width = `${rect.width}px`;
      outgoing.style.height = `${rect.height}px`;
      outgoing.style.transform = '';
      outgoing.style.opacity = '';
      outgoing.style.setProperty('--swipe-start-x', `${swipeOpts.startX || 0}px`);
      outgoing.style.setProperty('--swipe-start-tilt', `${swipeOpts.startTilt || 0}deg`);
    }

    state.bookSpreadIndex = nextIdx;
    renderMenuBook();

    const inClass = dir === 'next' ? 'is-swipe-in-next' : 'is-swipe-in-prev';
    book3d.classList.add(inClass);
    if (outgoing) {
      bookWrapper.appendChild(outgoing);
    }

    let done = false;
    const cleanup = () => {
      if (done) return;
      done = true;
      book3d.classList.remove('is-swipe-in-next', 'is-swipe-in-prev');
      if (outgoing) outgoing.remove();
      window.clearTimeout(timer);
      if (activeBookAnimCleanup === cleanup) activeBookAnimCleanup = null;
    };
    const timer = window.setTimeout(cleanup, 460);
    book3d.addEventListener('animationend', cleanup, { once: true });
    activeBookAnimCleanup = cleanup;
  }

  function turnBookPage(direction, swipeOpts) {
    const step = direction === 'prev' ? -1 : 1;
    goToBookSpread(state.bookSpreadIndex + step, direction, swipeOpts);
  }

  function setupBookSwipe() {
    if (!bookWrapper || !book3d) return;

    let activePointerId = null;
    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let axisLocked = null;
    let currentDx = 0;
    let visualX = 0;
    let tiltDeg = 0;

    function resetDragVisual() {
      book3d.classList.remove('is-swiping');
      book3d.style.transform = '';
      book3d.style.opacity = '';
    }

    bookWrapper.addEventListener('pointerdown', (ev) => {
      const canSwipe = ev.pointerType !== 'mouse' || window.innerWidth <= 900;
      if (!canSwipe) return;
      if (ev.button !== 0 && ev.pointerType === 'mouse') return;

      activePointerId = ev.pointerId;
      startX = ev.clientX;
      startY = ev.clientY;
      startTime = Date.now();
      axisLocked = null;
      currentDx = 0;
      visualX = 0;
      tiltDeg = 0;
    });

    bookWrapper.addEventListener('pointermove', (ev) => {
      if (activePointerId !== ev.pointerId) return;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;

      if (!axisLocked) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          axisLocked = 'y';
          activePointerId = null;
          return;
        }
        axisLocked = 'x';
        book3d.classList.add('is-swiping');
        try {
          bookWrapper.setPointerCapture(ev.pointerId);
        } catch (_) {
          // Ignore if pointer capture is unsupported
        }
      }

      if (axisLocked === 'x') {
        currentDx = dx;
        visualX = Math.max(-180, Math.min(180, dx * 0.65));
        tiltDeg = Math.max(-14, Math.min(14, -dx / 16));
        const opacity = Math.max(0.72, 1 - Math.abs(dx) / 520);
        book3d.style.transform = `translateX(${visualX}px) rotateY(${tiltDeg}deg)`;
        book3d.style.opacity = String(opacity);
      }
    });

    function finishSwipe(ev, cancelled) {
      if (activePointerId !== ev.pointerId) return;
      const wasHorizontal = axisLocked === 'x';
      const dx = currentDx;
      const elapsed = Math.max(1, Date.now() - startTime);
      const velocity = Math.abs(dx) / elapsed;
      const releaseX = visualX;
      const releaseTilt = tiltDeg;

      activePointerId = null;
      axisLocked = null;
      currentDx = 0;

      if (!wasHorizontal) return;

      suppressBookClickUntil = Date.now() + 350;
      resetDragVisual();

      if (!cancelled && (Math.abs(dx) >= 42 || (Math.abs(dx) >= 20 && velocity > 0.35))) {
        const dir = dx < 0 ? 'next' : 'prev';
        turnBookPage(dir, {
          forceSwipe: true,
          startX: releaseX,
          startTilt: releaseTilt
        });
      }
    }

    bookWrapper.addEventListener('pointerup', (ev) => finishSwipe(ev, false));
    bookWrapper.addEventListener('pointercancel', (ev) => finishSwipe(ev, true));
  }

  function renderMenuBook() {
    const idx = state.bookSpreadIndex;
    book3d.classList.toggle('is-cover', idx === 0);

    if (idx === 0) {
      const openBtn = el('button', { type: 'button', className: 'book-cover-open-btn', id: 'openBookCoverBtn', text: 'OPEN THE MENU →' });
      const coverFace = el(
        'div',
        { className: 'book-cover-face', title: 'Click or swipe to open the menu book' },
        el('img', { src: 'assets/images/logo.webp', alt: "Indra's Kitchen Emblem", className: 'book-cover-logo', loading: 'lazy', decoding: 'async' }),
        el(
          'div',
          {},
          el('span', { className: 'hero-cat', text: 'SURYAPET · TELANGANA 508213' }),
          el('h3', { text: "INDRA'S KITCHEN" }),
          el('p', { className: 'book-cover-sub', text: 'Everyday Menu & Weekend Biryanis' })
        ),
        openBtn
      );
      book3d.replaceChildren(coverFace);
      coverFace.addEventListener('click', () => {
        if (isBookClickSuppressed()) return;
        turnBookPage('next');
      });
    } else {
      const spread = DATA.bookSpreads[idx - 1];
      const spreadDishes = spread.dishIds.map((id) => dishMap.get(id)).filter(Boolean);
      const pageLeftNum = String(idx * 2).padStart(2, '0');
      const pageRightNum = String(idx * 2 + 1).padStart(2, '0');

      const container = el('div', { className: 'book-dish-items', id: 'bookDishItems' });
      spreadDishes.forEach((dish) => {
        const miniAdd = el('button', { type: 'button', className: 'book-mini-add', text: '+ Add' });
        miniAdd.addEventListener('click', () => addDishToCart(dish.id, 1));
        const entry = el(
          'div',
          { className: 'book-dish-entry' },
          el(
            'div',
            { className: 'book-dish-top' },
            vegMarkEl(dish.veg),
            el('span', { className: 'book-dish-title', text: dish.name }),
            el('span', { className: 'book-leader', 'aria-hidden': 'true' }),
            el('span', { className: 'book-dish-price', text: `₹${dish.price}` }),
            miniAdd
          ),
          el('p', { className: 'book-dish-sub', text: dish.shortDesc })
        );
        container.appendChild(entry);
      });

      const leftPage = el(
        'div',
        { className: 'book-page-left', title: 'Click left page for previous spread' },
        el(
          'div',
          {},
          el('div', { className: 'book-photo-box' }, el('img', { src: spread.photo, alt: spread.title, loading: 'lazy', decoding: 'async' })),
          el('span', { className: 'book-left-chapter', text: spread.chapter }),
          el('h3', { className: 'book-left-title', text: spread.title }),
          el('p', { className: 'book-left-desc', text: spread.subtitle })
        ),
        el(
          'div',
          { className: 'book-page-num' },
          el('span', { className: 'book-turn-hint', 'aria-hidden': 'true', text: '‹ PREV' }),
          el('span', { text: `${pageLeftNum} · INDRA'S KITCHEN SURYAPET` })
        )
      );

      const rightPage = el(
        'div',
        { className: 'book-page-right', title: 'Click right page for next spread' },
        el(
          'div',
          { className: 'book-right-head' },
          el('h4', { text: spread.title }),
          el('span', { className: 'book-stamp', text: 'SURYAPET' })
        ),
        container,
        el(
          'div',
          { className: 'book-page-num book-page-num--right' },
          el('span', { text: pageRightNum }),
          el('span', { className: 'book-turn-hint', 'aria-hidden': 'true', text: 'NEXT ›' })
        )
      );

      leftPage.addEventListener('click', (e) => {
        if (isBookClickSuppressed()) return;
        if (e.target.closest('button, a, input, select, textarea')) return;
        turnBookPage('prev');
      });

      rightPage.addEventListener('click', (e) => {
        if (isBookClickSuppressed()) return;
        if (e.target.closest('button, a, input, select, textarea')) return;
        turnBookPage('next');
      });

      book3d.replaceChildren(leftPage, rightPage);
    }

    // Render chapter chips
    bookChips.replaceChildren();
    const chipLabels = ['Cover', ...DATA.bookSpreads.map((s) => s.chip)];
    chipLabels.forEach((label, chipIdx) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `book-chip ${state.bookSpreadIndex === chipIdx ? 'active' : ''}`;
      chip.textContent = label;
      chip.addEventListener('click', () => {
        const dir = chipIdx >= state.bookSpreadIndex ? 'next' : 'prev';
        goToBookSpread(chipIdx, dir);
      });
      bookChips.appendChild(chip);
    });
  }

  /* =========================================================
     MODALS
     ========================================================= */
  function openDishModal(dishId) {
    const dish = dishMap.get(dishId);
    if (!dish) return;
    state.modalDishId = dish.id;

    modalDishImg.src = dish.image;
    modalDishImg.alt = dish.name;
    modalDishCat.textContent = dish.categoryLabel;
    modalVegMark.className = `veg-mark ${dish.veg ? '' : 'non-veg'}`;
    modalDishTitle.textContent = dish.name;
    modalDishDesc.textContent = dish.fullDesc;
    modalDishPrice.textContent = `₹${dish.price}`;

    // Flying ingredient chips positioned cleanly around the plate
    const positions = [
      { top: '6%', left: '6%' },
      { top: '8%', right: '6%' },
      { bottom: '8%', left: '6%' },
      { bottom: '8%', right: '6%' },
      { top: '24%', left: '3%' },
      { bottom: '24%', right: '3%' }
    ];
    modalIngredients.replaceChildren();
    dish.ingredients.slice(0, positions.length).forEach((ing, i) => {
      const chip = document.createElement('span');
      chip.className = 'ing-chip';
      chip.textContent = ing;
      Object.assign(chip.style, positions[i]);
      chip.style.animationDelay = `${i * 55}ms`;
      modalIngredients.appendChild(chip);
    });

    dishModal.hidden = false;
  }

  function closeDishModal() {
    dishModal.hidden = true;
    state.modalDishId = null;
  }

  /* =========================================================
     NAVBAR SCROLL-SPY
     ========================================================= */
  const NAV_SECTION_IDS = ['hero', 'combos', 'menu-book', 'build-order'];
  let activeNavId = 'hero';
  let navScrollLockId = null;
  let navScrollLockTimer = null;
  let navSpyRaf = 0;

  function setActiveNav(sectionId) {
    if (!sectionId) return;
    activeNavId = sectionId;
    navLinks.forEach((link) => {
      const isMatch = link.dataset.nav === sectionId;
      link.classList.toggle('active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
    mobileLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === `#${sectionId}`;
      link.classList.toggle('active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function clearNavScrollLock() {
    navScrollLockId = null;
    if (navScrollLockTimer) {
      window.clearTimeout(navScrollLockTimer);
      navScrollLockTimer = null;
    }
  }

  function lockNavScroll(sectionId) {
    if (!NAV_SECTION_IDS.includes(sectionId)) return;
    setActiveNav(sectionId);
    navScrollLockId = sectionId;
    if (navScrollLockTimer) window.clearTimeout(navScrollLockTimer);
    navScrollLockTimer = window.setTimeout(() => {
      clearNavScrollLock();
      updateActiveNavFromScroll();
    }, 900);
  }

  function getActiveSectionId() {
    const sections = NAV_SECTION_IDS
      .map((id) => ({ id, el: document.getElementById(id) }))
      .filter((entry) => entry.el);

    if (sections.length === 0) return 'hero';
    if (window.scrollY <= 30) return sections[0].id;

    const docEl = document.documentElement;
    if (window.innerHeight + window.scrollY >= docEl.scrollHeight - 24) {
      return sections[sections.length - 1].id;
    }

    const triggerY = Math.min(220, Math.max(110, window.innerHeight * 0.34));
    let current = sections[0].id;
    for (const entry of sections) {
      if (entry.el.getBoundingClientRect().top <= triggerY) {
        current = entry.id;
      }
    }
    return current;
  }

  function updateActiveNavFromScroll() {
    if (navScrollLockId) return;
    const nextId = getActiveSectionId();
    if (nextId !== activeNavId) {
      setActiveNav(nextId);
    }
  }

  function scheduleNavSpy() {
    if (navSpyRaf) return;
    navSpyRaf = window.requestAnimationFrame(() => {
      navSpyRaf = 0;
      updateActiveNavFromScroll();
    });
  }

  function setupNavScrollSpy() {
    window.addEventListener('scroll', scheduleNavSpy, { passive: true });
    window.addEventListener('resize', scheduleNavSpy, { passive: true });
    window.addEventListener('load', updateActiveNavFromScroll, { once: true });

    const unlockAndUpdate = () => {
      if (!navScrollLockId) return;
      clearNavScrollLock();
      scheduleNavSpy();
    };
    window.addEventListener('wheel', unlockAndUpdate, { passive: true });
    window.addEventListener('touchstart', unlockAndUpdate, { passive: true });
    window.addEventListener('scrollend', unlockAndUpdate, { passive: true });

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', () => {
        const targetId = (anchor.getAttribute('href') || '').slice(1);
        if (NAV_SECTION_IDS.includes(targetId)) {
          lockNavScroll(targetId);
        }
      });
    });

    updateActiveNavFromScroll();
  }

  /* =========================================================
     EVENT LISTENERS
     ========================================================= */
  function wireEvents() {
    // Mobile nav
    navBurger.addEventListener('click', () => {
      const open = !mobileDrawer.hidden;
      mobileDrawer.hidden = open;
      navBurger.setAttribute('aria-expanded', String(!open));
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.hidden = true;
        navBurger.setAttribute('aria-expanded', 'false');
      });
    });

    // Toast controls
    toastResetSuryapet.addEventListener('click', resetToSuryapet);
    toastCloseBtn.addEventListener('click', hideRegionErrorToast);

    // Hero controls
    heroPrev.addEventListener('click', () => goToHeroDish(state.heroIndex - 1));
    heroNext.addEventListener('click', () => goToHeroDish(state.heroIndex + 1));
    heroViewBtn.addEventListener('click', () => openDishModal(dishes[state.heroIndex].id));
    heroAddBtn.addEventListener('click', () => {
      addDishToCart(dishes[state.heroIndex].id, 1);
      lockNavScroll('build-order');
      document.getElementById('build-order').scrollIntoView({ behavior: 'smooth' });
    });

    document.querySelectorAll('[data-hero-platform]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const platform = btn.getAttribute('data-hero-platform');
        attemptPlatformRedirect(platform, dishes[state.heroIndex]);
      });
    });

    // Ticket controls
    ticketClearBtn.addEventListener('click', () => {
      state.cart = {};
      state.comboCart = {};
      renderOrderUI();
    });

    [addrLine, addrLandmark, addrCity, addrDistrict, addrState, addrPincode].forEach((input) => {
      input.addEventListener('input', () => {
        if (state.region.checked || !state.region.valid) {
          invalidateAddressCheck();
        }
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleStructuredAddressCheck();
        }
      });
    });

    ticketVerifyBtn.addEventListener('click', handleStructuredAddressCheck);
    ticketGpsBtn.addEventListener('click', handleGpsCheck);

    // All redirect buttons (Ticket, Footer)
    document.querySelectorAll('[data-redirect]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const platform = btn.getAttribute('data-redirect');
        attemptPlatformRedirect(platform);
      });
    });

    // Book arrows
    bookPrevBtn.addEventListener('click', () => turnBookPage('prev'));
    bookNextBtn.addEventListener('click', () => turnBookPage('next'));

    // Dish modal actions
    dishModalClose.addEventListener('click', closeDishModal);
    dishModal.addEventListener('click', (e) => {
      if (e.target === dishModal) closeDishModal();
    });
    modalAddBtn.addEventListener('click', () => {
      if (!state.modalDishId) return;
      addDishToCart(state.modalDishId, 1);
      closeDishModal();
      lockNavScroll('build-order');
      document.getElementById('build-order').scrollIntoView({ behavior: 'smooth' });
    });

    [
      [modalSwiggy, 'swiggy'],
      [modalZomato, 'zomato'],
      [modalWhatsapp, 'whatsapp']
    ].forEach(([btn, platform]) => {
      btn.addEventListener('click', () => {
        const dish = state.modalDishId ? dishMap.get(state.modalDishId) : null;
        attemptPlatformRedirect(platform, dish);
      });
    });

    // Printed menu lightbox
    const openPrinted = () => { printedModal.hidden = false; };
    const closePrinted = () => { printedModal.hidden = true; };
    if (bookPrintedBtn) bookPrintedBtn.addEventListener('click', openPrinted);
    if (openPrintedMenuBtn) openPrintedMenuBtn.addEventListener('click', openPrinted);
    if (kitchenPrintedBtn) kitchenPrintedBtn.addEventListener('click', openPrinted);
    printedModalClose.addEventListener('click', closePrinted);
    printedModal.addEventListener('click', (e) => {
      if (e.target === printedModal) closePrinted();
    });

    // Escape closes modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeDishModal();
        closePrinted();
      }
    });
  }

  /* =========================================================
     1s PRELOADER (Appears on every load & reload)
     ========================================================= */
  function initPreloader() {
    const preloader = document.getElementById('sitePreloader');
    if (!preloader) {
      document.body.classList.remove('is-preloading');
      return;
    }

    let dismissed = false;
    let minElapsed = false;
    let pageLoaded = document.readyState === 'complete';

    const finishPreloader = () => {
      if (dismissed) return;
      dismissed = true;
      preloader.classList.add('is-done');
      document.body.classList.remove('is-preloading');
      window.setTimeout(() => {
        preloader.hidden = true;
      }, 340);
    };

    const tryDismiss = () => {
      if (minElapsed && pageLoaded) {
        finishPreloader();
      }
    };

    window.setTimeout(() => {
      minElapsed = true;
      tryDismiss();
    }, 1000);

    if (!pageLoaded) {
      window.addEventListener('load', () => {
        pageLoaded = true;
        tryDismiss();
      }, { once: true });
    }

    // Safety cap so slow external resources never trap the preloader
    window.setTimeout(finishPreloader, 2500);
  }

  /* =========================================================
     INIT
     ========================================================= */
  initPreloader();
  buildHeroTable();
  setupTableDrag();
  updateHeroDisplay();
  updateOpenStatus();
  buildTicker();
  renderCategoryTabs();
  renderOrderUI();
  renderCombos();
  renderMenuBook();
  setupBookSwipe();
  syncRegionUI();
  setupNavScrollSpy();
  wireEvents();
})();
