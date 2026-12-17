# SmartScan — Build Instructions

SmartScan has **no build step**: the extension is plain HTML, CSS, and JavaScript.
Nothing is transpiled, bundled, or minified by us. "Building" means running syntax
checks and zipping the runtime files listed below. The zip that is uploaded to the
store is the build output.

## Environment

| Item | Value |
|---|---|
| OS | macOS 26.5.1 (build 25F80), arm64 (Apple silicon) |
| Zip | Info-ZIP 3.0 (Apple Inc. build, `/usr/bin/zip`) |
| Python | 3.9.6 (system Python — only used for `json.tool` validation) |
| Node.js | v22.23.1 (only used for `node --check` syntax checks; optional) |
| npm / yarn / grunt / gulp / webpack / rollup | Not used — no `package.json`, no dependencies, no `npm install` |

Third-party code: `lib/JsBarcode.all.min.js` — vendored, unmodified, minified upstream
release of JsBarcode (https://github.com/lindell/JsBarcode), included as-is.

## Build file list (11 files)

```
manifest.json
background.js
config.js
content.js
popup.html
popup.css
popup.js
lib/JsBarcode.all.min.js
icons/icon16.png
icons/icon48.png
icons/icon128.png
```

## Step-by-step

```bash
# 1. Extract the attached source archive (or clone the repo)
unzip smartscan-v0.2.1.zip -d smartscan-src
cd smartscan-src

# 2. Validate the manifest is well-formed JSON
python3 -m json.tool manifest.json > /dev/null

# 3. Syntax-check the JavaScript (optional; Node is not required to build)
node --check background.js
node --check config.js
node --check content.js
node --check popup.js

# 4. Zip exactly the runtime files (this IS the build output)
zip -r ../smartscan-opera-v0.2.1.zip \
  manifest.json background.js config.js content.js \
  popup.html popup.css popup.js \
  lib/JsBarcode.all.min.js \
  icons/icon16.png icons/icon48.png icons/icon128.png

# 5. Verify the package contents and record its checksum
unzip -l ../smartscan-opera-v0.2.1.zip
shasum -a 256 ../smartscan-opera-v0.2.1.zip
```

Expected output: 11 files, ~41 KB.

Reference checksum of the submitted build (`smartscan-v0.2.1.zip`):

```
b2a5924e7f36f8387934f26beca36f0aee19cf10e98ed71e69934cbf197a0525
```

## Notes

- `manifest.json` is Manifest V3; `background.service_worker` points to `background.js`.
- `content.js` is injected on demand via `chrome.scripting.executeScript` after the
  user clicks the SmartScan toolbar icon or its right-click menu item (activeTab).
  There is no `<all_urls>` content script and no broad host permission.
- To load unpacked for testing (any Chromium browser, including Opera):
  open the extensions page (Opera: `opera://extensions`), enable Developer mode,
  click **Load unpacked**, and select the `smartscan-src` folder.
