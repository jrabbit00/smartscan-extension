# SmartScan — v0.2.0

**One job:** put a scannable barcode for a product on screen, and show where that same product is cheaper.

Scan any product page → get its scannable barcode + UPC → compare prices across retailers.

## Features (this build)
- **Auto product detection** on any site via schema.org JSON-LD, meta tags, and body scan (UPC/GTIN 8/12/13/14)
- **Scannable barcode** (UPC-A / EAN-13 / EAN-8) rendered locally — show your phone or screen to any store scanner
- **Copyable UPC number**
- **Live price comparison** via UPCitemdb (keyless trial: ~100 lookups/day, no signup needed)
- **One-click retailer search**: eBay, Walmart, Google Shopping, AliExpress, Temu, Amazon
- **Right-click → copy UPC** on any page

## Install (dev mode, 2 minutes, free)
1. Open Chrome → go to `chrome://extensions`
2. Turn on **Developer mode** (top right)
3. Click **Load unpacked** → select the `smartscan` folder on the Desktop
4. Pin SmartScan to the toolbar
5. Open any product page (e.g. a Home Depot or eBay item) → click the SmartScan icon

## Optional upgrades (add keys in `config.js`)
- **UPCitemdb free key** (1000 lookups/day instead of 100): sign up at upcitemdb.com → paste into `config.js`
- **eBay Browse API** (live price + sold-price data): developer.ebay.com
- **Affiliate links**: eBay Partner Network (ebaypartnernetwork.com), AliExpress, Temu — swap the retailer search URLs in `popup.js` for your affiliate/tracking versions once approved

## Roadmap
- v0.2: eBay Browse API sold prices + "Flip Mode" (market value, suggested offer, margin)
- v0.3: Price-drop watchlist (5 items free)
- v1.0: Chrome Web Store submission ($5 one-time fee) + affiliate links live

## Monetization plan
1. Affiliate commissions on outbound clicks (eBay, AliExpress, Temu first — same-day approval)
2. Flip Mode subscription for resellers ($10–20/mo)
3. Price-alert premium later

## Files
- `manifest.json` — Chrome extension manifest (MV3)
- `content.js` — product detection on pages
- `popup.html` / `popup.css` / `popup.js` — the UI
- `background.js` — right-click menu
- `config.js` — API keys (all optional)
- `lib/JsBarcode.all.min.js` — barcode rendering (bundled, offline)
- `icons/` — placeholder icons (replace before store submission)

**Privacy policy:** https://jrabbit00.github.io/smartscan-extension/privacy.html
