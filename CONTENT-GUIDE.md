# Ghid de editare a conținutului — Not Your Bible Chat

Acest ghid arată exact **unde** și **cum** poți adăuga sau modifica conținut (reflecții, lecții, ghiduri, texte UI, întrebări SEO, pagini legale) fără să atingi codul de funcționare.

---

## Rezumat rapid — ce editezi unde

| Ce vrei să schimbi | Unde | Comenzi necesare |
| --- | --- | --- |
| **Reflecția zilei, lecții, întrebări tabu, planuri (live)** | **Admin Studio** din aplicație (`?app=1`) | Niciuna pentru `www/` (e live instant). Opțional `npm run sync:cloud` pentru a copia și în `public/` |
| **Texte UI (butoane, meniuri, mesaje RO/EN/DE)** | `www/content.js` | `npm run sync:surfaces` (sincronizează automat `mobile/js/content.js`), apoi commit + push |
| **Ghiduri lungi & scripturi podcast (în app)** | `www/editorial-data.js` | Commit + push pe `main` |
| **Pagini SEO ghid (HTML)** | `www/ghid/*.html` | Commit + push pe `main` |
| **Pagini SEO întrebări (36 pagini RO/EN/DE)** | `www/questions/{ro,en,de}/q01.html`–`q12.html` | Commit + push pe `main` |
| **Landing page (prezentare, hero, carduri, prețuri)** | `www/index.html`, `www/landing-i18n.js`, `www/landing.js` | Commit + push pe `main` |
| **Conținut PWA Netlify (versete, reflecții, planuri, quiz)** | `public/dashboard-data.js` și `public/app.js` | Commit + push pe `main` |
| **Politica de confidențialitate & Termeni (GDPR / PFA)** | `shared/privacy.html`, `shared/terms.html` | `npm run sync:surfaces` (copiază în `www/`, `public/`, `mobile/`), apoi commit + push |

---

## 1. Cel mai ușor: Admin Studio (publicare live, fără editare de fișiere)

1. Deschide aplicația: `https://not-your-church-org.github.io/not-your-bible-chat/?app=1`
2. Intră în meniul **Admin Studio**.
3. Introdu fie:
   - un **GitHub Personal Access Token** (`ghp_...` / `github_pat_...`) pentru publicare direct în repository, **sau**
   - parola configurată în Netlify la *Site configuration → Environment variables →* **`ADMIN_PASSWORD`** (folosită de `netlify/functions/notes.mts`).
4. De aici poți publica live:
   - **+ Reflecția Zilei** (apare pe tab-ul „Astăzi”)
   - **+ Lecție / Interpretare**
   - **+ Întrebare Tabu**
   - **+ Plan de Studiu (3 zile)**
   - **AI & Plăți** (instrucțiuni pentru chat, linkuri Stripe, coduri de bursă)

> **Notă:** conținutul publicat în cloud din Admin Studio apare imediat în aplicația de pe GitHub Pages (`www/`). Dacă vrei să aduci acest conținut și în pachetul PWA Netlify (`public/`), rulează local `npm run sync:cloud` și fă commit.

---

## 2. Texte de interfață (butoane, mesaje — RO / EN / DE)

- **Fișier:** `www/content.js` (obiectul `window.NYBC_UI` cu secțiunile `ro`, `en`, `de`).
- După orice modificare în `www/content.js`, rulează obligatoriu:
  ```bash
  npm run sync:surfaces
  ```
  *(echivalent cu `npm run mobile:sync-content` — copiază automat `www/content.js` în `mobile/js/content.js`; verificarea CI verifică această sincronizare).*

---

## 3. Ghiduri editoriale, podcast și pagini SEO

- **Ghiduri & scripturi podcast din aplicație:** editează `www/editorial-data.js` (păstrează cheile obiectelor și cele 3 limbi `ro` / `en` / `de`).
- **Pagini SEO ghid (HTML):** editează fișierele din `www/ghid/`:
  - `church-hurt.html`
  - `anxietate-si-pace.html`
  - `cand-dumnezeu-tace.html`
  - `doliu-si-pierdere.html`
  - `iertare-fara-vinovatie.html`
  - `indoiala-si-credinta.html`
- **Pagini SEO întrebări (36 pagini):** editează fișierele `q01.html` … `q12.html` din `www/questions/ro/`, `www/questions/en/` și `www/questions/de/`.

---

## 4. Landing page (pagina de prezentare)

- **Texte RO / EN / DE:** `www/index.html` (textele implicite RO), `www/landing-i18n.js` și `www/landing.js` (traduceri hero, carduri, onboarding, prețuri, quiz).
- **Stiluri vizuale (doar cod/design):** `www/landing.css`, `www/styles.css`, `www/visuals.css`.

---

## 5. Aplicația PWA Netlify (`public/`)

- **Versete, reflecții zilnice, planuri spirituale, întrebări quiz & personaje:** `public/dashboard-data.js`
- **Texte UI ale aplicației PWA (EN / RO / DE):** `public/app.js`

---

## 6. Pagini legale (Confidențialitate & Termeni)

Nu edita direct copiile din `www/`, `public/` sau `mobile/`. Editează **doar sursa unică**:
- `shared/privacy.html`
- `shared/terms.html`

Apoi rulează:
```bash
npm run sync:surfaces
npm run check:launch
```
Aceasta propagă automat modificările în toate cele 3 suprafețe și verifică dacă mai rămân câmpuri `[TODO_LAUNCH: ...]` necompletate.

---

## Sfaturi practice înainte de push

- **Nu modifica numele cheilor** din obiectele JS/JSON — modifică doar valorile textelor.
- **Păstrează cele 3 limbi (`ro`, `en`, `de`) sincronizate.**
- **Verificare rapidă înainte de commit:**
  ```bash
  npm run sync:surfaces:check
  npm test
  ```
- **După push pe `main`:** așteaptă ~1–2 minute ca GitHub Pages să publice și folosește hard-refresh (`Cmd+Shift+R` pe Mac / `Ctrl+Shift+R` pe Windows).
