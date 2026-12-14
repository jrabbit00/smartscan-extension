// SmartScan content script: detect product info (UPC/GTIN, title, image, price) on any page.
(function () {
  function cleanGTIN(v) {
    if (!v) return null;
    const s = String(v).replace(/[^0-9Xx]/g, '').toUpperCase();
    if (/^\d{12}$/.test(s) || /^\d{13}$/.test(s) || /^\d{14}$/.test(s) || /^\d{8}$/.test(s) || /^\d{10}$/.test(s)) return s;
    return null;
  }

  function fromJSONLD() {
    const blocks = document.querySelectorAll('script[type="application/ld+json"]');
    for (const b of blocks) {
      try {
        const data = JSON.parse(b.textContent);
        const nodes = Array.isArray(data) ? data : [data, ...((data && (data['@graph'])) || [])];
        for (const n of nodes) {
          if (!n || typeof n !== 'object') continue;
          if ((n['@type'] || '').toString().toLowerCase().includes('product')) {
            const upc = cleanGTIN(n.gtin13 || n.gtin14 || n.gtin12 || n.gtin8 || n.upc || n['@id']);
            const offers = Array.isArray(n.offers) ? n.offers[0] : n.offers;
            const price = offers && (offers.price || offers.lowPrice);
            return { upc, title: n.name || null, image: n.image || null, price: price || null, brand: n.brand && (n.brand.name || n.brand) || null };
          }
        }
      } catch (e) { /* skip bad json */ }
    }
    return null;
  }

  function fromMeta() {
    const g = (sel) => { const el = document.querySelector(sel); return el ? (el.getAttribute('content') || el.getAttribute('value')) : null; };
    const upc = cleanGTIN(g('meta[property="gtin13"]') || g('meta[property="gtin14"]') || g('meta[property="og:barcode"]') ||
      g('meta[itemprop="gtin13"]') || g('[itemprop="gtin13"]') || g('[itemprop="upc"]') || g('#upc') ||
      document.body.innerHTML.match(/\b(?:UPC|GTIN)[:\s#-]*(\d{12,14})\b/i)?.[1]);
    const title = g('meta[property="og:title"]') || g('meta[name="twitter:title"]') || document.title;
    const image = g('meta[property="og:image"]');
    const price = g('meta[property="product:price:amount"]') || g('meta[property="og:price:amount"]') ||
      document.body.innerHTML.match(/"price"\s*:\s*"?([0-9]+\.?[0-9]{0,2})"?/)?.[1];
    return { upc, title, image, price, brand: null };
  }

  // Prefer a scraped page price so the savings banner can work on UPC-less pages.
function pagePriceFromDOM() {
  const re = /\$\s?(\d{1,4}(?:\.\d{2})?)/;
  const cands = [
    '[data-price-price]', '[itemprop="price"]', '[itemprop="priceCurrency"]',
    '.price', '.product-price', '[class*="price"]', '[class*="Price"]'
  ];
  for (const sel of cands) {
    const el = document.querySelector(sel);
    if (!el) continue;
    const text = el.getAttribute('content') || el.getAttribute('data-price') || el.innerText || '';
    const m = text.match(re);
    if (m) return parseFloat(m[1]);
  }
  return null;
}

function detect() {
  const a = fromJSONLD() || {};
  const b = fromMeta() || {};
  const title = a.title || b.title || document.title || '';
  const price = a.price || b.price || pagePriceFromDOM();
  return {
    upc: a.upc || b.upc || null,
    title: title.slice(0, 200),
    image: a.image || b.image || null,
    price: price || null,
    brand: a.brand || null,
    url: location.href
  };
}

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg && msg.type === 'GET_PRODUCT') sendResponse(detect());
    return true;
  });
})();
