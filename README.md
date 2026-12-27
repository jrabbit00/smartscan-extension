# SmartScan — v0.2.1

**One job:** put a scannable barcode for a product on screen, and show where that same product is cheaper.

Scan any product page → get its scannable barcode + UPC → compare prices across US retailers.

![SmartScan screenshot](screenshot-1.png)

## Install

| Browser | Store link |
|---|---|
| **Chrome** | https://chromewebstore.google.com/detail/eollakikekoeefahhnepokcffdabkgap |
| **Edge** | *Submitted — link pending review* |
| **Firefox** | https://addons.mozilla.org/en-US/firefox/addon/smartscan/ |
| **Opera** | *Submitted — link pending review* |

**Live demo:** https://jrabbit00.github.io/smartscan-extension/demo.html
**Privacy policy:** https://jrabbit00.github.io/smartscan-extension/privacy.html
**License:** MIT — https://github.com/jrabbit00/smartscan-extension/blob/main/LICENSE

## Features
- **Auto product detection** on any site via schema.org JSON-LD, meta tags, and body scan (UPC/GTIN 8/12/13/14)
- **Scannable barcode** (UPC-A / EAN-13 / EAN-8) rendered locally — show your phone or screen to any store scanner
- **Copyable UPC number**
- **Live price comparison** via UPCitemdb (keyless trial: ~100 lookups/day) and Bing Shopping US offers
- **Savings banner** — highlights the lowest price and calculates how much you save
- **One-click retailer search**: eBay, Walmart, Google Shopping, AliExpress, Temu, Amazon
- **Right-click → copy UPC** on any page
- **Minimal permissions** — `activeTab` only; no `<all_urls>` access, no tracking, no account

## Install from source (dev mode, 2 minutes)

```bash
git clone https://github.com/jrabbit00/smartscan-extension.git
# Chrome/Edge/Opera: open chrome://extensions, enable Developer mode, Load unpacked → select the folder
# Firefox: about:debugging → This Firefox → Load Temporary Add-on → select manifest.json (use the firefox/ folder)
```

## Optional upgrades (add keys in `config.js`)
- **UPCitemdb free key** (1000 lookups/day instead of 100): sign up at upcitemdb.com → paste into `config.js`
- **eBay Browse API** (live price + sold-price data): developer.ebay.com
- **Affiliate links**: eBay Partner Network, AliExpress, Temu — swap the retailer search URLs in `popup.js` for your affiliate versions once approved

## Roadmap
- v0.2: eBay Browse API sold prices + "Flip Mode" (market value, suggested offer, margin)
- v0.3: Price-drop watchlist (5 items free)
- v1.0: affiliate links live + Flip Mode subscription

### Companion app (after SmartScan proves traction)

**Idea:** a phone scanner that pairs with the extension — extension handles desktop product pages, the app handles in-store shelves (phone camera → UPC → same price compare).

**App v1 scope**
- Camera barcode scan (UPC/EAN) → same lookup + price comparison as the extension
- "Scan list" / saved items — sync with the extension via a 6-character code or share link (no account required)
- Deep link: `smartscan.app/scan?upc=<UPC>` → opens the app, falls back to web

**Build path (cheapest → hardest)**
1. **PWA first** (free, no store) — reuse the extension's lookup logic; camera via `getUserMedia` + `BarcodeDetector`. Works on iPhone + Android from a URL, and is the "link to" target for the extension.
2. **Android wrapper** — Capacitor or Trusted Web Activity wrapping the PWA ($25 one-time Play fee; 12-tester / 14-day closed test required for new personal accounts).
3. **iOS** — only if numbers justify the $99/yr Apple Developer fee + Xcode work; same Capacitor project.

**Linking**
- Extension popup gets a "Scan with phone" button → shows a QR of the current UPC or a share link (no backend needed for the link itself).
- Sync list: serverless free tier (Firebase / Supabase) or a share code that encodes the item — zero hosting cost at this scale.

**Trigger to start:** only after extension installs show real traction.

## Monetization plan
1. Affiliate commissions on outbound clicks (eBay, AliExpress, Temu)
2. Flip Mode subscription for resellers ($10–20/mo)
3. Price-alert premium later

## Files
- `manifest.json` — Manifest V3 (activeTab, scripting, storage, contextMenus)
- `content.js` — product detection on pages (injected on demand after the user clicks SmartScan)
- `popup.html` / `popup.css` / `popup.js` — the UI
- `background.js` — right-click "copy product UPC" action
- `config.js` — optional API keys
- `lib/JsBarcode.all.min.js` — barcode rendering (vendored, MIT, offline)
- `icons/` — 16/48/128 (+ 64 master) icons
- `firefox/` — Firefox-compatible manifest copy
- `smartscan-v0.2.1.zip` — store upload package
