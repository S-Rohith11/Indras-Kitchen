const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const DATA = require('../data.js');
const REGION = require('../region.js');

const EXPECTED_ITEMS = [
  'Chicken Dum Biryani',
  'Chicken Fry Biryani',
  'Bagara with Chicken Curry',
  'Bagara with Chicken Fry',
  'Rice Meals (Potato Curry + Dal)',
  'White Rice',
  'Bagara Rice',
  'Idly',
  'Dosa'
];

test('all 9 requested dishes exist with image files on disk', () => {
  assert.equal(DATA.dishes.length, 9);
  const names = DATA.dishes.map((d) => d.name);
  for (const expected of EXPECTED_ITEMS) {
    assert.ok(names.includes(expected), `Missing dish: ${expected}`);
  }
  for (const dish of DATA.dishes) {
    const imgPath = path.join(__dirname, '..', dish.image);
    assert.ok(fs.existsSync(imgPath), `Missing dish image: ${imgPath}`);
  }
  for (const combo of DATA.combos) {
    const imgPath = path.join(__dirname, '..', combo.image);
    assert.ok(fs.existsSync(imgPath), `Missing combo image: ${imgPath}`);
  }
  for (const spread of DATA.bookSpreads) {
    const imgPath = path.join(__dirname, '..', spread.photo);
    assert.ok(fs.existsSync(imgPath), `Missing spread photo: ${imgPath}`);
  }
});

test('accepts Suryapet localities and pincodes', () => {
  for (const input of [
    'Suryapet',
    '508213',
    'Srinivasa Colony, Suryapet',
    'Jammigadda',
    'Pillala Marri',
    '508212'
  ]) {
    const res = REGION.validateRegionInput(input);
    assert.equal(res.valid, true, `Expected "${input}" to be valid`);
    assert.equal(res.code, 'SURYAPET_OK');
  }
});

test('rejects regions and pincodes outside Suryapet with error', () => {
  for (const input of [
    'Hyderabad',
    '500001',
    'Kodad (Outside Suryapet)',
    'Kodad 508206',
    'Khammam',
    'Nalgonda',
    'Warangal',
    'Near Suryapet Road, Khammam',
    ''
  ]) {
    const res = REGION.validateRegionInput(input);
    assert.equal(res.valid, false, `Expected "${input}" to be rejected`);
  }
});

test('GPS validation accepts Suryapet coordinates and rejects outside cities', () => {
  // Suryapet center
  const ok = REGION.validateCoordinates(17.1397, 79.6239);
  assert.equal(ok.valid, true);
  assert.equal(ok.code, 'SURYAPET_GPS_OK');

  // Hyderabad (~135 km away)
  const bad = REGION.validateCoordinates(17.385, 78.4867);
  assert.equal(bad.valid, false);
  assert.equal(bad.code, 'OUTSIDE_SURYAPET');
});

test('platform redirects work only when Suryapet is verified', () => {
  const sampleItems = [
    { name: 'Chicken Biryani', price: 199, qty: 2 },
    { name: 'Idly', price: 40, qty: 1 }
  ];

  const blocked = REGION.buildPlatformRedirect(
    'whatsapp',
    sampleItems,
    { valid: false, code: 'OUTSIDE_SURYAPET', message: 'Outside Suryapet' },
    DATA.brand
  );
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.error);

  const swiggy = REGION.buildPlatformRedirect('swiggy', sampleItems, { valid: true, area: 'Suryapet 508213' }, DATA.brand);
  assert.equal(swiggy.allowed, true);
  assert.ok(swiggy.url.includes('swiggy.com'));

  const zomato = REGION.buildPlatformRedirect('zomato', sampleItems, { valid: true, area: 'Suryapet 508213' }, DATA.brand);
  assert.equal(zomato.allowed, true);
  assert.ok(zomato.url.includes('23033784'));

  const wa = REGION.buildPlatformRedirect('whatsapp', sampleItems, { valid: true, area: 'Srinivasa Colony, Suryapet' }, DATA.brand);
  assert.equal(wa.allowed, true);
  assert.ok(wa.url.startsWith('https://wa.me/918121447973?text='));
  assert.ok(wa.previewMessage.includes('2 × Chicken Biryani'));
  assert.ok(wa.previewMessage.includes('Total: ₹438'));
});

test('structured address validation accepts Suryapet and rejects outside regions or incomplete fields', () => {
  const validAddr = REGION.validateStructuredAddress({
    addressLine: 'Road No: 4, Srinivasa Colony',
    landmark: 'Near D-Mart',
    city: 'Suryapet',
    district: 'Suryapet',
    state: 'Telangana',
    pincode: '508213'
  });
  assert.equal(validAddr.valid, true);
  assert.equal(validAddr.code, 'SURYAPET_ADDRESS_OK');

  const outsideCity = REGION.validateStructuredAddress({
    addressLine: 'H.No 12, Madhapur',
    landmark: 'Metro',
    city: 'Hyderabad',
    district: 'Hyderabad',
    state: 'Telangana',
    pincode: '500081'
  });
  assert.equal(outsideCity.valid, false);
  assert.equal(outsideCity.code, 'OUTSIDE_SURYAPET');

  const missingField = REGION.validateStructuredAddress({
    addressLine: 'Street 1',
    landmark: '',
    city: '',
    district: 'Suryapet',
    state: 'Telangana',
    pincode: '508213'
  });
  assert.equal(missingField.valid, false);
  assert.equal(missingField.code, 'ADDRESS_INCOMPLETE');
});

test('strict lunch/dinner kitchen hours and combo discount calculations', () => {
  assert.equal(DATA.brand.hours.windows.length, 2);
  assert.deepEqual(
    DATA.brand.hours.windows.map((w) => [w.start, w.end]),
    [[12 * 60 + 30, 15 * 60], [19 * 60, 21 * 60 + 30]]
  );
  assert.equal(DATA.brand.platforms.instagramUrl, 'https://www.instagram.com/indrascloudkitchen/');

  const comboMsg = REGION.formatWhatsAppMessage(
    [{ name: 'Bagara Feast Combo', price: 229, oldPrice: 280, qty: 1 }],
    { area: 'Suryapet 508213' },
    DATA.brand
  );
  assert.ok(comboMsg.includes('(Combo Save ₹51)'));
  assert.ok(comboMsg.includes('Combo Discount Applied: -₹51'));
  assert.ok(comboMsg.includes('Total: ₹229'));
});
