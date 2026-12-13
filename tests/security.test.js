const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const DATA = require('../data.js');
const REGION = require('../region.js');
const { createAppServer } = require('../server.js');

function requestServer(port, method, urlPath) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, method, path: urlPath }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: Buffer.concat(chunks).toString('utf8')
        });
      });
    });
    req.on('error', reject);
    req.end();
  });
}

test('rejects region bypass attempts (mixed pincodes, negations, tampered state)', () => {
  assert.equal(REGION.validateRegionInput('508213 500001').valid, false);
  assert.equal(REGION.validateRegionInput('Not Suryapet').valid, false);
  assert.equal(REGION.validateRegionInput('Outside Suryapet').valid, false);
  assert.equal(REGION.validateRegionInput('Anywhere except Suryapet').valid, false);

  // Tampered state with valid: true but invalid area must be blocked
  const forgedText = REGION.buildPlatformRedirect(
    'whatsapp',
    [{ name: 'Idly', price: 40, qty: 1 }],
    { valid: true, code: 'SURYAPET_OK', area: 'Hyderabad 500001' },
    DATA.brand
  );
  assert.equal(forgedText.allowed, false);

  // Tampered GPS state with coordinates outside Suryapet must be blocked
  const forgedGps = REGION.buildPlatformRedirect(
    'swiggy',
    [],
    { valid: true, code: 'SURYAPET_GPS_OK', lat: 17.385, lng: 78.4867, area: 'Suryapet' },
    DATA.brand
  );
  assert.equal(forgedGps.allowed, false);
});

test('blocks untrusted redirect URLs and clamps quantities', () => {
  const evilBrand = {
    name: "Indra's Kitchen",
    phone: '918121447973',
    platforms: {
      swiggyUrl: 'https://evil.example.com/phish',
      zomatoUrl: 'javascript:alert(1)',
      whatsappBase: 'https://evil.example.com/wa'
    }
  };

  const regionOk = { valid: true, code: 'SURYAPET_OK', area: 'Suryapet 508213', pincode: '508213' };
  assert.equal(REGION.buildPlatformRedirect('swiggy', [], regionOk, evilBrand).allowed, false);
  assert.equal(REGION.buildPlatformRedirect('zomato', [], regionOk, evilBrand).allowed, false);
  assert.equal(REGION.buildPlatformRedirect('whatsapp', [], regionOk, evilBrand).allowed, false);

  const msg = REGION.formatWhatsAppMessage(
    [{ name: 'Idly\r\nFakeLine', price: 40, qty: 999 }],
    { area: 'Suryapet\u202E 508213' },
    DATA.brand
  );
  assert.ok(msg.includes('• 20 × Idly FakeLine — ₹800'));
  assert.ok(!msg.includes('\u202E'));
});

test('DATA and REGION exports are frozen against runtime tampering', () => {
  assert.equal(Object.isFrozen(DATA), true);
  assert.equal(Object.isFrozen(DATA.brand), true);
  assert.equal(Object.isFrozen(DATA.brand.platforms), true);
  assert.equal(Object.isFrozen(REGION), true);
});

test('hardened server enforces headers, blocks sensitive PDFs/paths, and rejects non-GET', async () => {
  const server = createAppServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const home = await requestServer(port, 'GET', '/');
    assert.equal(home.status, 200);
    assert.ok(home.headers['content-security-policy'].includes("script-src 'self'"));
    assert.equal(home.headers['x-frame-options'], 'DENY');
    assert.equal(home.headers['x-content-type-options'], 'nosniff');
    assert.ok(home.headers['permissions-policy'].includes('geolocation=(self)'));

    const dishImg = await requestServer(port, 'GET', '/assets/images/dishes/chicken-biryani.jpg');
    assert.equal(dishImg.status, 200);

    // Sensitive files and traversal paths must never be served
    for (const blockedPath of [
      '/FSSAI.pdf',
      '/Swiggy%20contract.pdf',
      '/Zomato%20Contract.pdf',
      '/server.js',
      '/tests/region.test.js',
      '/Junk/Logo.png',
      '/.gitignore',
      '/../FSSAI.pdf',
      '/assets/images/%2e%2e/%2e%2e/FSSAI.pdf'
    ]) {
      const res = await requestServer(port, 'GET', blockedPath);
      assert.ok(res.status === 403 || res.status === 404, `Expected 403/404 for ${blockedPath}, got ${res.status}`);
    }

    const postRes = await requestServer(port, 'POST', '/');
    assert.equal(postRes.status, 405);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
