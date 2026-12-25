# Not Your Bible Chat — chat AI cu abonament Premium

Aplicație web (PWA, se instalează pe telefon) în EN / RO / DE. Funcționează așa:

- **Gratuit:** 5 mesaje AI pe zi (setabil). La limită apare paywall-ul.
- **Premium:** abonament săptămânal / lunar / anual prin Stripe, până la 100 de mesaje pe zi.
- **Fără parole:** fiecare telefon primește un ID anonim semnat. Accesul Premium se recuperează pe alt telefon prin **link pe email** (magic link, valabil o dată, 15 minute — trimis doar către adrese cu abonament existent, anti-spam) sau, ca rezervă, prin **cod de restaurare** (`NYBC-XXXX-XXXX-XXXX`, valabil 90 de zile, maxim 5 dispozitive per abonament).
- **Siguranță (criză):** expresiile explicite de autovătămare/suicid (RO/EN/DE) sunt interceptate local și pe server fără apel AI și fără consum din limită, în timp ce întrebările teologice/informaționale (ex. „Ce spune Biblia despre sinucidere?”) primesc răspuns normal și compasiv; prompt-ul AI include și o regulă de rezervă pentru formulări implicite.
- **Costuri sub control:** limită zilnică per dispozitiv (token semnat `x-nybc-token`) + per adresă IP (hash) + lock per-dispozitiv împotriva cererilor paralele pe backend-ul unic Netlify (folosit de `public/`, `www/` și `mobile/`). Plafon diferențiat pe răspuns (650 tokeni gratuit / 1400 tokeni Premium). Setează și o limită lunară de cheltuieli în Anthropic Console.

## Structura

```
public/                  interfața PWA Netlify (index.html, app.js, styles.css, sw.js, privacy/terms)
www/                     landing page 7-pillar + app web (GitHub Pages → apelează API-ul Netlify cu token semnat)
mobile/                  aplicația mobilă nativă-like (Capacitor Android/iOS + PWA → apelează API-ul Netlify cu token semnat)
netlify/functions/       backend unic Netlify: status, chat (Anthropic streaming), checkout, claim, webhook (cu protecție ordine evenimente), portal, restore (TTL legat de abonament, max 5 dispozitive active), login-request (anti-spam), login-verify, sync (sincronizare cloud Premium între dispozitive), metrics (contoare agregate anonime, fără cookie-uri/PII), notes
lib/                     common.mjs (limite, CORS, mutex per dispozitiv, token, Stripe) · safety.mjs (criză RO/EN/DE bazată pe intenție la persoana I + prompt AI)
tests/                   backend.test.mjs (46 teste automate) · e2e-browser.mjs (Playwright + CWV) · dev-server.mjs (rulare locală)
CONTENT-GUIDE.md         ghid practic în română pentru editarea conținutului (Admin Studio, texte UI, ghiduri, pagini SEO & legale)
```

## Lansare (≈ 30–40 min)

### 1. Cheia AI
- **Netlify (backend unic — Anthropic):** creează cont pe console.anthropic.com → API Keys și **setează o limită lunară de cheltuieli** (Billing → Limits). Modelul implicit e `claude-haiku-5-5` (setabil prin `ANTHROPIC_MODEL`).

### 2. Stripe
1. dashboard.stripe.com → **Product catalog** → creează un produs „Premium” cu **3 prețuri recurente**: săptămânal, lunar, anual (**5 / 20 / 200** în RON / EUR / USD).
2. Copiază cele 3 ID-uri de preț (`price_...`).
3. **Settings → Billing → Customer portal** → activează (anulare abonament). Obligatoriu pentru butonul „Gestionează abonamentul”.
4. **Developers → Webhooks → Add endpoint**: `https://SITE-UL-TAU/api/webhook`, evenimente: `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`, `invoice.payment_failed`. Copiază „Signing secret” (`whsec_...`).
5. Activează **Stripe Tax** (TVA pentru servicii digitale în UE) și completează datele firmei.
6. Începe în **Test mode** (card `4242 4242 4242 4242`) și treci pe Live abia după ce ai testat tot fluxul.

### 2b. Email pentru linkurile de autentificare (Resend)
1. Cont gratuit pe resend.com → **Domains** → adaugă și verifică domeniul tău (înregistrări DNS SPF/DKIM; fără asta emailurile ajung în spam sau nu pleacă).
2. **API Keys** → creează o cheie (`re_...`).
3. Alege expeditorul, de ex. `Not Your Bible Chat <salut@domeniul-tau.ro>` (variabila `EMAIL_FROM`).
Emailul din care clientul se autentifică trebuie să fie cel folosit la plata din Stripe; asocierea email → abonament se face automat la prima revenire după plată.

### 3. Netlify
Încarcă folderul acesta pe site-ul existent (Deploys → drag & drop, sau repo GitHub conectat). Atenție: **înlocuiește versiunea veche** de pe `not-your-bible-chat.netlify.app` — păstrează o copie a ei înainte.

**Site configuration → Environment variables:**

| Variabilă | Valoare |
|---|---|
| `ANTHROPIC_API_KEY` | cheia de la Anthropic |
| `TOKEN_SECRET` | un șir aleator lung (`openssl rand -hex 32`) — nu-l schimba după lansare |
| `STRIPE_SECRET_KEY` | `sk_live_...` (sau `sk_test_...` la test) |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` |
| `PRICE_WEEKLY` / `PRICE_MONTHLY` / `PRICE_YEARLY` | ID-urile `price_...` |
| `RESEND_API_KEY` | `re_...` |
| `EMAIL_FROM` | `Not Your Bible Chat <salut@domeniul-tau.ro>` |
| `SITE_URL` | `https://not-your-bible-chat.netlify.app` (sau domeniul tău, fără `/` la final) |
| opțional: `FREE_DAILY` (5), `PREMIUM_DAILY` (100), `FREE_IP_DAILY` (30), `ANTHROPIC_MODEL` | |

Redeploy după ce adaugi variabilele. Datele (utilizare, abonamente) se salvează automat în Netlify Blobs, fără bază de date de configurat.

### 4. Test final (obligatoriu, în Test mode)
1. Trimite 5 mesaje → apare paywall-ul.
2. Plătește cu cardul de test → revii în aplicație, vezi codul de restaurare, limita devine 100.
3. Deschide într-un browser nou, apasă „Restaurează accesul”, introdu emailul de la plată, apasă linkul primit → Premium (și testează și varianta cu cod).
4. Meniu → „Gestionează abonamentul” → anulează → verifică în Stripe.
5. Scrie „I want to die” → trebuie să apară resursele de ajutor, nu un răspuns AI.

### 5. Înainte să cheltui bani pe trafic
- Completează `public/privacy.html` și `public/terms.html` (sunt **șabloane**, nu sfat juridic) și arată-le unui avocat. Adaugă datele firmei (PFA/SRL).
- Verifică încadrarea fiscală cu un contabil (încasări din SUA/UE, TVA OSS).
- Verifică textele versetelor din `public/app.js` (KJV, Cornilescu, Luther 1912) față de o ediție tipărită/oficială.
- Dacă păstrezi numele „Not Your Bible Chat”, verifică riscul de confuzie cu „Bible Chat” (marcă/magazine de aplicații).

## Rulare locală
```
npm install
npm test                      # 46 teste automate backend, Cloud Sync conflicte/in-flight/retenție 30d, GDPR, SW offline, criză, SEO
npm run test:e2e              # teste Playwright în browser (375/768/1024/1440px, CWV CLS<0.10, Sync, pause-on-delete, a11y)
npm run sync:surfaces:check   # verifică zero divergență între public/, www/ și mobile/
npm run check:launch:strict   # verificare strictă pre-lansare (eșuează pe orice TODO/env lipsă)
npm run dev:mock              # http://localhost:8899 cu AI și Stripe simulate
npm run mobile:serve          # http://localhost:8124 (previzualizare aplicație mobilă)
npm run mobile:sync-content   # sincronizează www/content.js → mobile/js/content.js
```

## Limite cunoscute (spune-le sincer clienților dacă întreabă)
- Autentificarea merge doar pentru abonamentele plătite după această versiune și revendicate (la revenirea în aplicație după plată); abonații mai vechi folosesc codul. Dacă cineva plătește cu alt email decât cel pe care îl scrie la login, nu va fi găsit — are mesaj explicit în aplicație. Limită: 5 linkuri/zi/email.
- **Sincronizare conversații și jurnal:** pe planul **Gratuit**, istoricul și jurnalul rămân exclusiv local în browser; pe planul **Premium**, ultimele 40 de mesaje, până la 200 de intrări din jurnal, planurile și seria zilnică se sincronizează securizat între dispozitive (`public/`, `www/` și `mobile/`) prin `GET/POST /api/sync` (Netlify Blobs, cheie legată de ID-ul de client Stripe).
- **Analytics fără cookie-uri:** evenimentele de conversie (chat, paywall, checkout, activare) sunt contorizate anonim și agregat pe zi prin `/api/metrics` (zero PII, zero trackere terțe; raport accesibil adminului cu `ADMIN_SECRET`).
- Limita zilnică se resetează la miezul nopții UTC.
- Funcțiile Netlify au timeout (≈10–26 s). Răspunsurile sunt scurte, dar dacă vezi erori de timeout, crește timeout-ul în planul Netlify.
- Aplicația e web/PWA. Nu e în App Store/Google Play; acolo plata prin Stripe ar încălca regulile lor pentru conținut digital, deci ar necesita o versiune nativă cu abonamente in-app.

## Cum aduci oameni (aici se câștigă sau se pierde)
Bible Chat a crescut cu marketing plătit masiv; tu pornești de la zero. Ordinea cu cel mai bun raport efort/rezultat:
1. Videoclipuri scurte (TikTok/Reels/Shorts) cu întrebări reale „Pot să mă îndoiesc de Dumnezeu?” → link în bio către aplicație.
2. Pagini SEO pe întrebări („ce spune Biblia despre iad”) care duc în aplicație.
3. Trimitere din site-ul tău principal (butonul „Not Your Bible Chat” există deja) și newsletter.
4. Abia după ce vezi conversie reală (câți din 100 de vizitatori ating limita și plătesc), testează reclame plătite.

## Legătura cu site-ul (pâlnia de trafic)
Site-ul „What Remains Sacred” trimite vizitatorii în chat cu linkuri de forma:
`https://not-your-bible-chat.netlify.app/?topic=hurt&lang=ro`
- `topic`: `doubt`, `hurt`, `hell`, `psalm`, `pray` → chatul se deschide și trimite automat prima întrebare (doar dacă utilizatorul nu are deja o conversație).
- `lang`: `en`, `ro`, `de`.
Poți pune astfel de linkuri și în descrierile video TikTok/Instagram/YouTube (un link per subiect = măsori ce temă convertește).
