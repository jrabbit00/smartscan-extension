# SmartScan popup — live capture notes

Goal: capture the REAL extension popup (not a recreation) after the recent edits.

## What is needed
- Google Chrome 158 at /Applications/Google Chrome.app/Contents/MacOS/Google Chrome
- Extension unpacked from /Users/ashleegrider/Desktop/smartscan (MV3, popup.html)
- A real GUI session so the toolbar action can be clicked

## Why not headless Chromium
- Playwright's bundled Chromium does not support extensions (all three modes in
  older versions; new headless still lacks them).
- `chrome://extensions` shows the ID but clicking the toolbar action is a GUI
  operation that headless automation cannot perform.

## Options that actually work
1. Manual: load unpacked → pin SmartScan → open any product page → click icon →
   screenshot the popup window. (Fastest, trusted, includes the real chrome.* runtime.)
2. UI Automation (macOS) to click the toolbar icon — possible but brittle.

## What was tried
- Playwright + bundled Chromium: no extension support (headless limitations).
- Attempted a scripted popup launch: MV3 popup pages opened as tabs lose the
  action context, so a render would not be the real popup. Removed the scratch
  script rather than present a partial render as evidence.

## Recommendation
Do it manually: load unpacked → pin SmartScan → open any product page → click
the toolbar icon → screenshot. 60 seconds, true evidence, and it exercises the
real `chrome.*` runtime — including the new "No product detected" form, the
quiet-zone barcode, skeletons on load, and the copy reset.
