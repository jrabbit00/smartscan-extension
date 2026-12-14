# SmartScan — Chrome Web Store Listing

## Title (45 char limit)
`SmartScan: Scan Product, Compare Prices`

## Short description (132 char limit)
`Scan any product page: get its barcode/UPC and compare prices across retailers like Amazon, eBay & AliExpress.`

## Category
**Productivity** (primary) / **Shopping** (secondary, if available)

## Detailed description (up to 16,000 chars)

**SmartScan — see the barcode, beat the price.**

Every product page hides a barcode (UPC/GTIN) and a price — but rarely shows you where else that same item is cheaper. SmartScan does both in one click, and it tells you exactly how much you're saving.

**THE SMARTSCAN EXPERIENCE**
- Open any product page (Amazon, eBay, a retailer, a marketplace).
- Click the SmartScan toolbar icon (or right-click → "SmartScan: copy product UPC").
- A premium popup opens showing, at a glance:
  - **Savings banner** — "Save $7.00 (9%) — lowest: B&H Photo" (fires whenever the lowest offer beats your page price)
  - The detected product (title, image, current price)
  - A clean **barcode + UPC** — ready to copy or scan
  - **Prices found** sorted cheapest-first, with the **lowest price highlighted** (green, bold)
  - **Compare everywhere** buttons (Amazon, eBay, AliExpress, Temu, Walmart, Google Shopping) to jump to listings

**WHY SMARTSCAN**
- **Instant** — no accounts, no sign-ups, no setup.
- **Accurate barcodes** — reads the UPC/GTIN from product metadata (JSON-LD, meta tags, page text).
- **Price comparison with savings math** — queries UPCitemdb + eBay, sorts by price, and highlights the lowest + your savings.
- **One-click copy** — grab the UPC for your own shopping lists or price alerts.
- **Privacy-first** — reads page content only when you click. No tracking, no history, no selling of data.

**DESIGN THAT REMAINS ON YOUR SCREEN**
- Unified brand: emerald (#16a34e) + coral (#ff6b4a) accents, consistent with the app icon
- Rounded cards, soft shadows, generous spacing, clear visual hierarchy
- The "best deal" is impossible to miss — it's highlighted and called out in a banner

**WHO IT'S FOR**
- Shoppers comparing prices before buying
- Deal hunters and coupon users
- Resellers and flippers who need barcodes/identifiers fast
- Anyone tired of checking 5 tabs for the same item

**PERMISSIONS (why)**
- `activeTab` / `scripting` — read the current page only when you invoke the extension.
- `storage` — cache the matched UPC locally so the barcode works when lookup services are rate-limited.
- `contextMenus` — right-click quick action.
- Host permissions for UPCitemdb and Bing Shopping — price lookup by UPC/title.

**BILLING / MONETIZATION**
SmartScan is free. Later versions may add affiliate links (commission) or a paid "Flip Mode" for resellers. Nothing extra to install today.

**FEEDBACK**
Found a bug or want a feature? Open the popup menu or email support (see privacy policy). Reviews help the extension grow.

**Privacy:** SmartScan does not collect browsing history, passwords, location, or personal data. Page content is read only when you invoke the extension, and product title or UPC lookups go to UPCitemdb and Bing Shopping. Full privacy policy: https://jrabbit00.github.io/smartscan-extension/privacy.html

---

## Screenshot specs (Chrome Web Store)
- **1280×800** (min 1, max 5) — main listing image
- **640×400** (optional extra)
- **440×280** small promo tile
- **920×680** large promo tile
- **1400×560** marquee (optional, for featured placements)

Generated: `screenshot-1.png` (1280×800), `screenshot-2.png` (640×400), `promo-small.png`, `promo-large.png`, `promo-marquee.png`.

## Submission checklist
- [x] manifest.json (MV3)
- [x] icons 16/48/128
- [x] ZIP package
- [x] Privacy policy (MD + PDF)
- [ ] Developer account ($5 one-time)
- [ ] Upload ZIP + screenshots + promo tiles
- [ ] Write description (above)
- [ ] Submit for review (1–3 days typical)
