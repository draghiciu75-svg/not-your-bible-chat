# Changelog — Not Your Bible Chat

All notable changes to this project are documented in this file.

## [2.1.0] — 2026-12-20
### Added
- **Cross-device Premium Cloud Sync (`/api/sync`)** across `public/`, `www/`, and `mobile/` (chat history, journal, reading streak, spiritual plans, custom verses/characters).
- **Privacy-first aggregate metrics (`/api/metrics`)** for conversion funnel tracking (`chat_sent`, `paywall_view`, `checkout_start`, `premium_activated`, `restore_ok`, `crisis_shown`) with zero cookies or PII and `ADMIN_SECRET`-protected reporting.
- **Multilingual SEO on all 36 question pages** (`www/questions/{ro,en,de}/q01..q12.html`): cross-language `hreflang`, word-boundary meta descriptions, `FAQPage` JSON-LD rich snippets, and CSP headers.
- Lazy loading (`loading="lazy" decoding="async"`) on below-the-fold images.
- `LICENSE` (MIT) and `.github/dependabot.yml`.

### Changed & Security Hardened
- Unified `www/`, `offers.html`, and `mobile/` onto the single Netlify signed-token backend (`x-nybc-token`); deleted legacy unauthenticated Vercel `api/` endpoints and `vercel.json`.
- Removed client-side `supporterCodeHashes` bypass and unverified `?subscribed=1` activation.
- Added strict CORS allowlist + `OPTIONS` preflight across all Netlify Functions (`capacitor://localhost`, `https://draghiciu75-svg.github.io`, `https://not-your-bible-chat.netlify.app`).
- Added `<meta http-equiv="Content-Security-Policy">` to `www/` and `mobile/` HTML pages and `escHtml` escaping in `www/landing.js`.
- Upgraded crisis detection (`lib/safety.mjs`, `www/app.js`, `mobile/js/app.js`) to first-person intent analysis across RO / EN / DE (zero false positives on theological/third-person questions).
- Hardened restore codes (active-subscription renewal on `invoice.paid`, stale >30d device slot eviction, rate limits) and webhook event ordering while preserving `email` -> `customerId` mapping.
- Expanded CI syntax checks to cover all Netlify Functions and added `npm run check:launch:strict`.

## [2.0.0] — 2026-12-14
- 6-section mobile-first dashboard (`Home`, `Chat`, `Explore`, `Plans`, `Journal`, `Profile`), offline Bible reader, Stripe 5/20/200 pricing alignment, trilingual legal pages, and 7-pillar landing redesign.
