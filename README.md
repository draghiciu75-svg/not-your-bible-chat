# Not Your Bible Chat — CONSTANTIN DANIEL

Aplicație mobilă pentru **Android** și **Apple (iOS)** pe modelul **Bible Chat**, cu interpretări hazlii, calde și oneste ale textelor biblice și doctrinei creștine — trilingvă (**RO / EN / DE**) și cu motor **Hibrid** (interpretări instant offline + Studio propriu + AI Live opțional).

## Structura proiectului
- `www/` — aplicația PWA completă (funcționează imediat pe iPhone, Android și desktop):
  - `index.html` — aplicația mobilă cu 4 tab-uri (*Chat*, *Doctrine*, *Studio Pastor*, *App & AI*)
  - `manifest.json` + `sw.js` + `icon.svg` — instalare pe ecranul principal & cache offline
  - `pastor.jpg` — portretul lui CONSTANTIN DANIEL
- `netlify/functions/chat.mjs` + `netlify.toml` — backend AI opțional prin **Netlify AI Gateway** (`/api/chat`)
- `capacitor.config.json` + `package.json` — configurare pregătită pentru pachetele native **Apple App Store (iOS)** și **Google Play (Android)**

## 1. Testare & Instalare imediată pe telefon (PWA)
1. Publică folderul `www/` (sau întregul repo) pe **Netlify**.
2. Pe **iPhone / iPad (Safari)**: deschide linkul → apasă **Share (↑)** → **Add to Home Screen**.
3. Pe **Android (Chrome)**: deschide linkul → apasă **Install app / Adaugă la ecranul principal**.

## 2. Împachetare nativă pentru App Store & Google Play (Capacitor)
Când vrei să publici și în magazinele Apple App Store și Google Play:
```bash
npm install
npm run cap:add:ios
npm run cap:add:android
npm run cap:sync
npm run cap:ios       # deschide în Xcode (Apple App Store)
npm run cap:android   # deschide în Android Studio (Google Play)
```
