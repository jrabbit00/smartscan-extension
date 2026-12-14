// SmartScan configuration.
// Leave keys empty — the extension works without them (UPCitemdb free trial: ~100 lookups/day).
// Add keys later to unlock higher limits and richer data.

const SMARTSCAN_CONFIG = {
  // Free signup: https://www.upcitemdb.com/wp/docs/main/development/getting-started (1000/day free)
  upcitemdb: {
    key: '',          // e.g. 'YOUR_UPCITEMDB_FREE_KEY' (trial endpoint used when empty)
    trial: true       // true = use keyless trial endpoint (100/day)
  },
  // eBay Partner Network + developer keys later: https://developer.ebay.com
  ebay: {
    clientId: '',     // for live price+sold data via Browse API (optional in MVP)
    campaignId: ''    // EPN campaign id for affiliate links (later)
  }
};
