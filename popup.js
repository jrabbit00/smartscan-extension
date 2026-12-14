// SmartScan popup: detect product, render barcode, compare prices.
const $ = (id) => document.getElementById(id);
const status = (t) => { $('status').textContent = t; };

async function getProduct(tab) {
  try {
    return await chrome.tabs.sendMessage(tab.id, { type: 'GET_PRODUCT' });
  } catch (e) {
    // content script not injected (e.g. chrome:// page) — try scripting fallback
    if (chrome.scripting && /^https?/.test(tab.url || '')) {
      const [res] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          const m = document.body.innerHTML.match(/\b(?:UPC|GTIN)[:\s#-]*(\d{12,14})\b/i);
          return { upc: m ? m[1] : null, title: document.title, url: location.href, image: null, price: null };
        }
      });
      return res && res.result;
    }
    return null;
  }
}

function renderBarcode(upc, note) {
  const fmt = upc.length === 13 ? 'EAN13' : (upc.length === 8 ? 'EAN8'
    : (upc.length === 12 ? 'UPC' : 'CODE128'));
  try {
    JsBarcode('#barcode', upc, { format: fmt, width: 2, height: 64, displayValue: false, margin: 4 });
  } catch (e) {
    JsBarcode('#barcode', upc, { width: 2, height: 64, displayValue: false, margin: 4 });
  }
  $('barcodeCard').classList.remove('hidden');
  $('upc').textContent = note ? (upc + ' · ' + note) : upc;
  $('copyUpc').onclick = () => {
    navigator.clipboard.writeText(upc).then(() => {
      $('copyUpc').textContent = 'copied!';
      setTimeout(() => { $('copyUpc').textContent = 'copy UPC'; }, 1500);
    });
  };
}

function showSkeletons() {
  const wrap = $('offers');
  wrap.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const s = document.createElement('div');
    s.className = 'skeleton';
    wrap.appendChild(s);
  }
  $('offersCard').classList.remove('hidden');
}

async function lookupOffers(upc) {
  // UPCitemdb: keyless trial (100/day) or free key (1000/day)
  const cfg = (typeof SMARTSCAN_CONFIG !== 'undefined' && SMARTSCAN_CONFIG.upcitemdb) || {};
  const url = (cfg.key && !cfg.trial)
    ? `https://api.upcitemdb.com/prod/v1/lookup?upc=${upc}`
    : `https://api.upcitemdb.com/prod/trial/lookup?upc=${upc}`;
  const headers = cfg.key ? { 'user_key': cfg.key, 'key_type': 'user' } : {};
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error('lookup HTTP ' + r.status);
  const d = await r.json();
  const items = (d.code === 'OK' && d.items && d.items[0]) || null;
  const offers = (items && items.offers) || [];
  return { title: items && items.title, offers, code: d.code };
}

// Rank search hits against the page title so we pick the closest match,
// and don't surface "Pre-Owned"/"Refurbished" listings as the cheapest deal.
function scoreTitle(candidate, pageTitle) {
  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ')
    .filter((w) => w.length > 1 && !['the', 'and', 'with', 'for', 'inch', 'laptop'].includes(w));
  const a = new Set(norm(candidate));
  const b = norm(pageTitle);
  let score = 0;
  for (const w of new Set(b)) if (a.has(w)) score++;
  const bad = /pre-?owned|refurb|renewed|used|open.?box/i;
  if (bad.test(candidate || '')) score -= 3;
  return score;
}

// Turn a long storefront title into a query the catalog search understands.
// Store titles are stuffed with marketing words, colors and spec noise that
// make the search too specific (e.g. full Best Buy titles return NOT_FOUND).
function buildSearchQuery(title) {
  const STOP = new Set(['with', 'and', 'for', 'the', 'a', 'an', 'new', 'latest', 'laptop',
    'computer', 'pc', 'memory', 'ram', 'ssd', 'hdd', 'storage', 'chip', 'cpu', 'gpu', 'core',
    'cores', 'processor', 'inch', 'inches', 'in', 'series', 'edition', 'model', 'display',
    'screen', 'retina', 'touch', 'id', 'wifi', 'wi', 'fi', 'camera', 'battery',
    'best', 'buy', 'amazon', 'walmart', 'target', 'ebay', 'etsy', 'costco', 'store', 'shop', 'online']);
  const COLORS = new Set(['midnight', 'starlight', 'silver', 'gray', 'grey', 'space', 'blue',
    'pink', 'gold', 'purple', 'green', 'black', 'white']);
  let toks = String(title || '').toLowerCase()
    .replace(/[^a-z0-9.\-]+/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^[-.]+|[-.]+$/g, ''))
    .filter(Boolean);
  const out = [];
  const seen = new Set();
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    const next = toks[i + 1];
    if (STOP.has(t) || COLORS.has(t)) continue;
    // drop hyphenated core-count tokens like "10-core" / "8-core"
    if (/^\d+-cores?$/.test(t)) continue;
    // combine a screen-size number with a following "inch" word: 13-inch
    if (/^\d{1,2}$/.test(t) && (next === 'inch' || next === 'inches' || next === 'in')) {
      out.push(t); seen.add(t); i++; continue;
    }
    // drop short bare numbers (core counts, etc.) unless they are screen sizes
    if (/^\d{1,2}$/.test(t) && !(Number(t) >= 11 && Number(t) <= 18)) continue;
    if (seen.has(t)) continue;
    seen.add(t);
    out.push(t);
  }
  return out.slice(0, 8).join(' ').slice(0, 80);
}

function decodeHtml(s) {
  return String(s || '').replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
    const k = e.toLowerCase();
    if (k === 'amp') return '&';
    if (k === 'quot') return '"';
    if (k === 'lt') return '<';
    if (k === 'gt') return '>';
    if (k === 'nbsp') return ' ';
    if (k === 'apos' || k === '#39') return "'";
    if (k[0] === '#') {
      const code = k[1] === 'x' ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10);
      return isFinite(code) ? String.fromCharCode(code) : m;
    }
    return m;
  });
}

function titleTokens(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
}

// Only accept listings that carry every spec token from the query (model,
// storage, screen size...), so M2/M3/15-inch/24GB items don't get compared.
function isComparableTitle(candidate, query) {
  if (/refurbish|renewed|pre-?owned|open.?box|used\b|geek squad|damaged|for parts/i.test(candidate || '')) return false;
  if (/\bbox\b\s*\+|\bbox only\b|\bbrick\b|\bcharger\b|\badapter\b|\bcase\b|\bcover\b|\bskin\b|\bsleeve\b/i.test(candidate || '')) return false;
  const c = titleTokens(candidate);
  const req = titleTokens(query).filter(t => /\d/.test(t));
  if (!req.length) return true;
  return req.every(t => c.includes(t));
}

function validGTIN(digits) {
  if (!/^\d{8,14}$/.test(digits)) return false;
  const d = digits.split('').map(Number);
  const check = d.pop();
  let sum = 0;
  for (let i = d.length - 1, w = 3; i >= 0; i--, w = w === 3 ? 1 : 3) sum += d[i] * w;
  return (10 - (sum % 10)) % 10 === check;
}

// Some Bing Shopping cards link to merchant pages like /p/00195950688795.
// Recover a valid UPC/EAN from those URLs so we can still draw the barcode
// when the catalog lookup is rate-limited.
function extractUpcFromHtml(html) {
  const toCandidates = (raw) => {
    const out = [];
    if (raw.length === 14 && raw.startsWith('00')) out.push(raw.slice(2));
    if (raw.length === 13 && raw.startsWith('0')) out.push(raw.slice(1));
    out.push(raw);
    return out;
  };
  const patterns = [/\/p\/(\d{12,14})/g, /[?&"](?:upc|gtin|ean)=0*(\d{8,14})/gi];
  for (const re of patterns) {
    let m;
    while ((m = re.exec(html)) !== null) {
      for (const c of toCandidates(m[1])) {
        if ((c.length === 12 || c.length === 13 || c.length === 8) && validGTIN(c)) return c;
      }
    }
  }
  return null;
}

async function cacheUpcGet(title) {
  try {
    if (!chrome.storage || !chrome.storage.local) return null;
    const k = 'upc::' + buildSearchQuery(title);
    const o = await chrome.storage.local.get(k);
    return o && o[k] ? o[k] : null;
  } catch (e) { return null; }
}

async function cacheUpcSet(title, upc) {
  try {
    if (!chrome.storage || !chrome.storage.local) return;
    const k = 'upc::' + buildSearchQuery(title);
    await chrome.storage.local.set({ [k]: upc });
  } catch (e) { /* cache is best-effort */ }
}

// US retail prices from Bing Shopping (server-rendered, so it works from the
// extension without a key). Returns the same offer shape as lookupOffers.
async function lookupBingOffers(titleOrQuery) {
  const q = buildSearchQuery(titleOrQuery) || String(titleOrQuery || '').trim();
  if (!q) return { offers: [], code: 'EMPTY' };
  const url = `https://www.bing.com/shop?q=${encodeURIComponent(q)}&form=SHOPTB&cc=US&setlang=en-us`;
  let r;
  try { r = await fetch(url); } catch (e) { return { offers: [], code: 'NETWORK' }; }
  if (!r.ok) return { offers: [], code: 'HTTP_' + r.status };
  let html;
  try { html = await r.text(); } catch (e) { return { offers: [], code: 'BAD_BODY' }; }
  const offers = [];
  const parts = html.split('<div class="br-offTtl').slice(1);
  for (const part of parts) {
    const tM = part.match(/title="([^"]+)"/);
    const pM = part.match(/class="br-price"[^>]*>\s*([^<]+)</);
    const sM = part.match(/class="br-offSlrTxt">([^<]+)</);
    if (!tM || !pM || !sM) continue;
    const title = decodeHtml(tM[1]);
    const priceText = decodeHtml(pM[1]);
    const merchant = decodeHtml(sM[1]).trim();
    const pm = priceText.match(/(\d[\d,]*\.\d{2})/);
    if (!pm || !merchant) continue;
    const price = parseFloat(pm[1].replace(/,/g, ''));
    if (!isFinite(price)) continue;
    if (!isComparableTitle(title, q)) continue;
    offers.push({
      merchant,
      title,
      price,
      currency: 'USD',
      link: `https://www.bing.com/shop?q=${encodeURIComponent(merchant + ' ' + title)}&form=SHOPTB&cc=US`
    });
  }
  const upc = extractUpcFromHtml(html);
  if (!offers.length) return { offers: [], upc, code: 'NO_RESULTS' };
  return { offers, upc, code: 'OK' };
}

// Title-based fallback for UPC-less pages: search the same catalog by query.
// Returns the same shape as lookupOffers so callers don't care which happened.
async function lookupOffersByTitle(title) {
  const pageTitle = String(title || '').trim();
  const q = encodeURIComponent(buildSearchQuery(pageTitle) || pageTitle.slice(0, 80));
  if (!q) return { title: null, offers: [], code: 'EMPTY' };
  // UPCitemdb's search parameter is `s`, not `query`.
  const url = `https://api.upcitemdb.com/prod/trial/search?s=${q}`;
  let r;
  try {
    r = await fetch(url);
  } catch (e) {
    return { title: null, offers: [], code: 'NETWORK' };
  }
  let d;
  try { d = await r.json(); } catch (e) {
    return { title: null, offers: [], code: r.ok ? 'BAD_JSON' : 'HTTP_' + r.status };
  }
  // Honor the API's own status codes so rate limits and bad queries aren't
  // reported as "no matches" (which would push users to paste a UPC for a
  // problem that is really the lookup service).
  if (d.code && d.code !== 'OK') {
    return { title: null, offers: [], code: d.code };
  }
  if (!r.ok) return { title: null, offers: [], code: 'HTTP_' + r.status };
  const items = Array.isArray(d.items) ? d.items : [];
  if (!items.length) return { title: null, offers: [], code: 'NO_RESULTS' };
  let best = items[0];
  let bestScore = scoreTitle(best.title, pageTitle);
  for (let i = 1; i < Math.min(items.length, 5); i++) {
    const s = scoreTitle(items[i].title, pageTitle);
    if (s > bestScore) { best = items[i]; bestScore = s; }
  }
  // Keep every offer, but carry its currency through: some catalog entries are
  // priced in CAD/EUR, and pretending they're dollars would be wrong.
  const offers = (best.offers || []).map((o) => ({ ...o, currency: o.currency || 'USD' }));
  const matchedUpc = String(best.upc || best.ean || '').replace(/\D/g, '');
  return {
    title: best.title || null,
    upc: /^\d{8,14}$/.test(matchedUpc) ? matchedUpc : null,
    offers,
    code: offers.length ? 'OK' : 'NO_RESULTS',
  };
}

function renderOffers(offers, pagePrice, sourceLabel) {
  const isUsdOffer = (o) => !o.currency || /^USD$/i.test(o.currency);
  // US prices only — never show CAD/other-currency listings next to a US page.
  const seen = new Set();
  const sorted = offers
    .filter(o => o.price != null && isUsdOffer(o))
    .sort((a, b) => a.price - b.price)
    .filter(o => {
      const k = String(o.merchant || o.source || '').toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, 8);
  if (!sorted.length) {
    $('offers').innerHTML = '';
    $('offersCard').classList.add('hidden');
    $('savings').classList.add('hidden');
    $('savings').style.display = 'none';
    return false;
  }
  const isUsd = isUsdOffer;
  $('offersCard').classList.remove('hidden');
  $('offerCount').textContent = `(${sorted.length} cheapest)${sourceLabel ? ' · ' + sourceLabel : ''}`;

  // savings banner: compare page price to lowest offer (same currency only)
  if (pagePrice != null && sorted[0].price != null && sorted[0].price < pagePrice && isUsd(sorted[0])) {
    const pct = Math.round((1 - sorted[0].price / pagePrice) * 100);
    const $s = $('savings');
    // write the text first, then reveal — the banner must never appear empty
    $('savingsText').textContent = `Save $${(pagePrice - sorted[0].price).toFixed(2)} (${pct}%) — lowest: ${sorted[0].merchant || sorted[0].source || 'another store'}`;
    $s.classList.remove('hidden');
    $s.style.display = 'flex';
  } else {
    $('savings').classList.add('hidden');
    $('savings').style.display = 'none';
  }

  const wrap = $('offers');
  wrap.innerHTML = '';
  for (let i = 0; i < sorted.length; i++) {
    const o = sorted[i];
    const row = document.createElement('div');
    row.className = 'offer' + (i === 0 ? ' lowest' : '');
    const left = document.createElement('span');
    left.className = 'm';
    left.textContent = o.merchant || o.source || 'Store';
    const mid = document.createElement('a');
    mid.textContent = o.title ? o.title.slice(0, 40) : 'view';
    if (o.link) { mid.href = o.link; mid.target = '_blank'; } else { mid.replaceWith(document.createTextNode('')); }
    const right = document.createElement('span');
    right.className = 'p';
    right.textContent = (isUsd(o) ? '$' : (o.currency + ' ')) + Number(o.price).toFixed(2);
    row.append(left, mid, right);
    wrap.appendChild(row);
  }
  return true;
}

function renderRetailers(upc, title) {
  const q = upc || title || '';
  const links = [
    ['eBay', `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(q)}`],
    ['Walmart', `https://www.walmart.com/search?q=${encodeURIComponent(q)}`],
    ['Google Shopping', `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(q)}`],
    ['AliExpress', `https://www.aliexpress.com/wholesale?SearchText=${encodeURIComponent(q)}`],
    ['Temu', `https://www.temu.com/search_result.html?search_key=${encodeURIComponent(q)}`],
    ['Amazon', `https://www.amazon.com/s?k=${encodeURIComponent(q)}`]
  ];
  const grid = $('retailers');
  grid.innerHTML = '';
  for (const [name, url] of links) {
    const a = document.createElement('a');
    a.className = 'retailer-btn';
    a.href = url;
    a.target = '_blank';
    a.textContent = name;
    grid.appendChild(a);
  }
  $('retailersCard').classList.remove('hidden');
}

async function runLookup(upc, pagePrice, title) {
  const cleaned = String(upc || '').replace(/\D/g, '');
  if (!cleaned) {
    $('upcInput').focus();
    status('');
    return;
  }
  const fmt = cleaned.length === 13 ? 'EAN13' : (cleaned.length === 8 ? 'EAN8' : 'UPC');
  renderBarcode(cleaned);
  status('finding prices…');
  showSkeletons();
  try {
    const { offers } = await lookupOffers(cleaned);
    if (!renderOffers(offers, pagePrice)) $('offersCard').classList.add('hidden');
  } catch (e) {
    $('offersCard').classList.add('hidden');
    status('');
  }
  renderRetailers(cleaned, title);
  status('');
}

function wireManualUpc() {
  const submit = async () => {
    const raw = $('upcInput').value;
    if (!raw || !raw.replace(/\D/g, '')) return;
    $('noProduct').classList.add('hidden');
    $('product').classList.remove('hidden');
    $('ptitle').textContent = 'Lookup by UPC';
    $('pprice').textContent = '';
    $('pimg').style.display = 'none';
    await runLookup(raw, null, null);
  };
  $('manualUpc').addEventListener('click', submit);
  $('upcInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); submit(); }
  });
}

async function init() {
  wireManualUpc();
  status('scanning…');
  if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.getURL) {
    $('noProduct').classList.remove('hidden');
    const msg = $('noProduct');
    msg.innerHTML = '<div class="card-label">Open in the extension</div>' +
      '<p class="noProductText">This popup needs the SmartScan extension to read the page. ' +
      'Click the SmartScan icon in the toolbar, then try again.</p>';
    return;
  }
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const p = tab && await getProduct(tab);

  // No UPC and no title => nothing useful to show; offer manual entry.
  if (!p || (!p.upc && !p.title)) {
    $('noProduct').classList.remove('hidden');
    status('');
    $('upcInput').focus();
    return;
  }

  // UPC-less page: the title-based path is still useful, but hide the
  // barcode card instead of showing an empty "BARCODE / copy UPC" block,
  // and say so honestly in the status line.
  $('product').classList.remove('hidden');
  $('ptitle').textContent = p.title || '(no title)';
  const pagePrice = p.price ? parseFloat(p.price) : null;
  $('pprice').textContent = pagePrice ? ('$' + pagePrice.toFixed(2) + ' on this page') : '';
  if (p.image) { $('pimg').src = p.image; } else { $('pimg').style.display = 'none'; }

  if (p.upc) {
    renderBarcode(p.upc);
    status('finding US prices…');
    showSkeletons();
    let offers = [];
    try {
      const bing = await lookupBingOffers(p.title || p.upc);
      offers = bing.offers || [];
    } catch (e) { /* try catalog fallback below */ }
    if (!offers.length) {
      try {
        const catalog = await lookupOffers(p.upc);
        offers = catalog.offers || [];
      } catch (e) { /* no catalog offers either */ }
    }
    if (!renderOffers(offers, pagePrice, 'US stores')) $('offersCard').classList.add('hidden');
    renderRetailers(p.upc, p.title);
    status(offers.length ? '' : 'no US price matches — try a retailer below');
  } else {
    // UPC-less page: title-based search is the main path now, not just buttons.
    $('barcodeCard').classList.add('hidden');
    renderRetailers(null, p.title);
    // Keep manual UPC entry available: it is the way to draw a real barcode
    // when the page itself doesn't expose one.
    $('noProduct').classList.remove('hidden');
    status('no UPC — searching by title…');
    showSkeletons();
    try {
      const { offers, code, upc: catalogUpc } = await lookupOffersByTitle(p.title);
      let matchedUpc = catalogUpc || await cacheUpcGet(p.title);
      let usOffers = [];
      try {
        const bing = await lookupBingOffers(p.title);
        usOffers = bing.offers || [];
        if (!matchedUpc && bing.upc) matchedUpc = bing.upc;
      } catch (e) { /* fall through to catalog offers */ }
      if (matchedUpc) {
        renderBarcode(matchedUpc, 'matched from listings');
        cacheUpcSet(p.title, matchedUpc);
      }
      const shownOffers = usOffers.length ? usOffers : offers;
      const matched = renderOffers(shownOffers, pagePrice, usOffers.length ? 'US stores' : 'title search');
      if (matched) {
        status('');
      } else if (code === 'NO_RESULTS' || code === 'NOT_FOUND') {
        $('offersCard').classList.add('hidden');
        status('no price matches for that title — paste a UPC or try a retailer');
      } else if (code === 'EMPTY') {
        $('offersCard').classList.add('hidden');
        status('');
      } else {
        // Rate-limited / unavailable / network: don't blame the page.
        $('offersCard').classList.add('hidden');
        status(code === 'NETWORK' ? 'offline — prices unavailable'
          : code === 'LIMIT_EXCEEDED' || code === 'OVER_QUERY_LIMIT' || code === 'TOO_FAST'
            ? 'price lookup rate-limited — wait a minute, or paste a UPC'
            : 'price lookup unavailable — paste a UPC to retry');
      }
    } catch (e) {
      $('offersCard').classList.add('hidden');
      status('price lookup failed — paste a UPC to retry');
    }
    renderRetailers(null, p.title);
  }
}

document.addEventListener('DOMContentLoaded', init);
