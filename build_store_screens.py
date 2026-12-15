import pathlib

out = pathlib.Path('store-screens')
out.mkdir(exist_ok=True)

slides = [
    {
        "n": 1,
        "headline": "See the barcode.<br><em>Beat the price.</em>",
        "body": "One click on any product page reveals the UPC barcode and what the same item costs at other US stores.",
        "points": ["Scannable UPC / GTIN", "US prices, lowest first", "Savings vs. this page"],
        "spots": [],
    },
    {
        "n": 2,
        "headline": "The barcode.<br><em>Instantly.</em>",
        "body": "SmartScan turns the product's UPC or GTIN into a clean, scannable barcode — even when the page never shows one.",
        "points": ["EAN, UPC & GTIN support", "One-click copy UPC", "Works on any product page"],
        "spots": [{"top": 153, "height": 159, "label": "BARCODE"}],
    },
    {
        "n": 3,
        "headline": "Cheaper<br><em>somewhere else?</em>",
        "body": "US offers are sorted cheapest-first. The lowest gets highlighted and the savings banner does the math against the page price.",
        "points": ["Prices from multiple US stores", "Lowest price highlighted", "Savings calculated for you"],
        "spots": [
            {"top": 32, "height": 45, "label": "YOUR SAVINGS"},
            {"top": 309, "height": 160, "label": "US PRICES"},
        ],
    },
    {
        "n": 4,
        "headline": "Then check<br><em>everywhere.</em>",
        "body": "Six one-click retailer searches take you from the product page straight to Amazon, eBay, Walmart, Google Shopping, AliExpress, or Temu.",
        "points": ["Amazon, eBay, Walmart", "Google Shopping & more", "Opens in a new tab"],
        "spots": [{"top": 464, "height": 144, "label": "COMPARE EVERYWHERE"}],
    },
]

template = r'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>SmartScan store screenshot {n}</title>
<style>
  * {{ box-sizing: border-box; }}
  html, body {{ margin: 0; padding: 0; width: 1280px; height: 800px; overflow: hidden; }}
  body {{
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    background: linear-gradient(135deg, #03261a 0%, #064b33 46%, #0a6f49 100%);
    color: #fff; position: relative;
  }}
  .glow1 {{ position: absolute; width: 700px; height: 700px; right: -220px; top: -300px; border-radius: 50%;
    background: radial-gradient(circle, rgba(40,205,122,0.28) 0%, rgba(40,205,122,0) 68%); }}
  .glow2 {{ position: absolute; width: 520px; height: 520px; left: -250px; bottom: -240px; border-radius: 50%;
    background: radial-gradient(circle, rgba(255,107,74,0.22) 0%, rgba(255,107,74,0) 70%); }}
  .copy {{ position: absolute; left: 46px; top: 46px; width: 320px; }}
  .brand {{ display: flex; align-items: center; gap: 9px; margin-bottom: 54px; }}
  .brand img {{ width: 34px; height: 34px; }}
  .brand span {{ font-size: 19px; font-weight: 800; letter-spacing: -0.4px; color: #fff; }}
  .eyebrow {{ font-size: 11px; font-weight: 800; letter-spacing: 1.7px; text-transform: uppercase; color: #7ce0b0; margin-bottom: 14px; }}
  h1 {{ margin: 0; font-size: 43px; line-height: 1.04; letter-spacing: -1.8px; font-weight: 800; color: #fff; }}
  h1 em {{ font-style: normal; color: #7ce0b0; }}
  .body {{ margin-top: 20px; font-size: 16px; line-height: 1.48; color: rgba(232,255,243,0.84); max-width: 300px; }}
  ul {{ list-style: none; margin: 28px 0 0; padding: 0; }}
  li {{ display: flex; align-items: center; gap: 9px; font-size: 14.5px; font-weight: 600; color: #effff7; margin-bottom: 12px; }}
  li::before {{ content: "✓"; display: inline-flex; width: 20px; height: 20px; align-items: center; justify-content: center;
    border-radius: 50%; background: rgba(124,224,176,0.18); color: #7ce0b0; font-size: 12px; font-weight: 800; flex: 0 0 auto; }}
  .badge {{ position: absolute; left: 46px; bottom: 46px; display: inline-flex; align-items: center; gap: 7px;
    background: rgba(255,255,255,0.10); border: 1px solid rgba(255,255,255,0.18); border-radius: 999px;
    padding: 7px 13px; font-size: 12px; font-weight: 700; color: #d9ffed; }}
  .badge .dot {{ width: 7px; height: 7px; border-radius: 50%; background: #ff6b4a; }}

  .browser {{ position: absolute; left: 392px; top: 66px; width: 842px; height: 678px; background: #f3f6f4; border-radius: 18px;
    box-shadow: 0 30px 70px rgba(0,20,12,0.45), 0 8px 24px rgba(0,20,12,0.28); overflow: hidden; }}
  .chrome {{ height: 52px; background: #e8eeea; border-bottom: 1px solid #d8e1dc; display: flex; align-items: center; padding: 0 16px; gap: 14px; }}
  .lights {{ display: flex; gap: 8px; }}
  .lights i {{ width: 11px; height: 11px; border-radius: 50%; display: block; }}
  .lights i:nth-child(1) {{ background: #ff5f57; }} .lights i:nth-child(2) {{ background: #febc2e; }} .lights i:nth-child(3) {{ background: #28c840; }}
  .tab {{ flex: 0 0 190px; height: 32px; background: #f8faf9; border-radius: 9px 9px 0 0; align-self: flex-end; display: flex; align-items: center; padding: 0 12px;
    font-size: 11px; color: #32463c; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; border: 1px solid #dbe3de; border-bottom: 0; }}
  .url {{ flex: 1; height: 30px; background: #f8faf9; border: 1px solid #d8e1dc; border-radius: 999px; display: flex; align-items: center; padding: 0 13px;
    font-size: 11px; color: #577064; gap: 7px; min-width: 0; }}
  .lock {{ color: #3b8b63; font-size: 11px; }}

  .page {{ position: absolute; left: 0; top: 52px; width: 100%; height: 626px; background: #fff; padding: 26px 28px; }}
  .crumbs {{ font-size: 11px; color: #7d8e84; margin-bottom: 14px; letter-spacing: .1px; }}
  .product {{ display: flex; gap: 20px; width: 460px; }}
  .photo {{ width: 196px; height: 196px; border-radius: 14px; border: 1px solid #e4ebe7; background: #fbfcfb; padding: 12px; flex: 0 0 auto; }}
  .photo img {{ width: 100%; height: 100%; object-fit: contain; display: block; }}
  .info {{ padding-top: 2px; min-width: 0; }}
  .info h2 {{ margin: 0; font-size: 20px; line-height: 1.17; letter-spacing: -0.5px; color: #16261f; font-weight: 800; max-width: 244px; }}
  .stars {{ margin-top: 8px; font-size: 11px; color: #7a8a81; }}
  .stars b {{ color: #f0a020; letter-spacing: 1px; }}
  .price {{ margin-top: 15px; display: flex; align-items: baseline; gap: 8px; }}
  .price strong {{ font-size: 30px; color: #0c7d49; letter-spacing: -0.8px; }}
  .price s {{ font-size: 12px; color: #97a59d; }}
  .stock {{ margin-top: 5px; font-size: 11.5px; color: #408162; font-weight: 600; }}
  .meta {{ margin-top: 12px; font-size: 11px; color: #6e8076; line-height: 1.55; }}
  .meta b {{ color: #31453a; }}
  .cart {{ margin-top: 15px; background: #0e7d4c; color: #fff; border-radius: 999px; padding: 9px 17px; font-size: 12px; font-weight: 800; display: inline-block; }}
  .extra {{ margin-top: 24px; width: 460px; border-top: 1px solid #edf1ef; padding-top: 14px; display: flex; gap: 28px; }}
  .extra div {{ font-size: 10.5px; line-height: 1.45; color: #718279; }}
  .extra b {{ display: block; font-size: 11px; color: #2f4639; margin-bottom: 2px; }}

  .related {{ margin-top: 22px; width: 460px; }}
  .related > b {{ font-size: 12px; color: #2f4639; display: block; margin-bottom: 10px; }}
  .related-grid {{ display: flex; gap: 12px; }}
  .related-grid i {{ width: 140px; height: 82px; background: #f7faf8; border: 1px solid #edf2ef; border-radius: 12px; display: block; }}
  .popup-wrap {{ position: absolute; right: 14px; top: 60px; width: 312px; height: 604px; border-radius: 18px; border: 1px solid rgba(9,44,31,0.10);
    box-shadow: 0 24px 46px rgba(11,35,25,0.30), 0 3px 10px rgba(11,35,25,0.18); background: #f4f7f5; overflow: hidden; }}
  .popup-wrap iframe {{ width: 380px; height: 736px; border: 0; transform: scale(0.82); transform-origin: top left; display: block; background: #f4f7f5; }}
  .spot {{ position: absolute; left: 5px; right: 5px; border: 3px solid #ff6b4a; border-radius: 15px;
    box-shadow: 0 0 0 5px rgba(255,107,74,0.18), 0 0 22px rgba(255,107,74,0.36); }}
  .spot-label {{ position: absolute; top: -14px; left: 10px; background: #ff6b4a; color: #fff; font-size: 9px; letter-spacing: 0.8px; font-weight: 800;
    padding: 3px 7px; border-radius: 999px; white-space: nowrap; box-shadow: 0 3px 8px rgba(0,0,0,0.18); }}
</style>
</head>
<body>
  <div class="glow1"></div>
  <div class="glow2"></div>

  <div class="copy">
    <div class="brand"><img src="../icons/icon128.png" alt=""><span>SmartScan</span></div>
    <div class="eyebrow">Barcode + price compare</div>
    <h1>{headline}</h1>
    <div class="body">{body}</div>
    <ul>{points}</ul>
  </div>
  <div class="badge"><span class="dot"></span>Free · No account · No tracking</div>

  <div class="browser">
    <div class="chrome">
      <div class="lights"><i></i><i></i><i></i></div>
      <div class="tab">JLab Go Pods ANC — Earbuds</div>
      <div class="url"><span class="lock">◆</span> shop.example.com/audio/jlab-go-pods-anc</div>
    </div>
    <div class="page">
      <div class="crumbs">Home / Audio / Wireless Earbuds / JLab Go Pods ANC</div>
      <div class="product">
        <div class="photo"><img src="../store-assets/earbuds.jpg" alt=""></div>
        <div class="info">
          <h2>JLab Go Pods ANC True Wireless Earbuds — Black</h2>
          <div class="stars"><b>★★★★★</b> 4.5 · 7,226 ratings</div>
          <div class="price"><strong>$26.99</strong><s>was $31.99</s></div>
          <div class="stock">● In stock · Ships free</div>
          <div class="meta"><b>UPC</b> 0810119073013<br><b>Model</b> EBGOPODSRBLK124<br><b>Color</b> Black</div>
          <div class="cart">Add to cart</div>
        </div>
      </div>
      <div class="extra">
        <div><b>Active noise cancellation</b>24-hour battery with case</div>
        <div><b>Bluetooth 5.4</b>Fast pairing and touch controls</div>
        <div><b>Free returns</b>30-day no-hassle policy</div>
      </div>
      <div class="related"><b>Customers also viewed</b><div class="related-grid"><i></i><i></i><i></i></div></div>
    </div>

    <div class="popup-wrap">
      <iframe src="../store-popup.html" scrolling="no"></iframe>
      {spots}
    </div>
  </div>
</body>
</html>'''

for s in slides:
    points = ''.join(f'<li>{p}</li>' for p in s['points'])
    spots = ''.join(
        f'<div class="spot" style="top:{sp["top"]}px;height:{sp["height"]}px"><span class="spot-label">{sp["label"]}</span></div>'
        for sp in s['spots']
    )
    html = template.format(
        n=s['n'], headline=s['headline'], body=s['body'], points=points, spots=spots
    )
    (out / f'slide-{s["n"]}.html').write_text(html)
    print('wrote', out / f'slide-{s["n"]}.html')
