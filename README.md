# Not Your Bible Chat — chat AI cu abonament Premium

Aplicație web (PWA, se instalează pe telefon) în EN / RO / DE. Funcționează așa:

- **Gratuit:** 5 mesaje AI pe zi (setabil). La limită apare paywall-ul.
- **Premium:** abonament săptămânal / lunar / anual prin Stripe, până la 100 de mesaje pe zi.
- **Fără parole:** fiecare telefon primește un ID anonim semnat. Accesul Premium se recuperează pe alt telefon prin **link pe email** (magic link, valabil o dată, 15 minute) sau, ca rezervă, prin **cod de restaurare** (`NYBC-XXXX-XXXX-XXXX`) afișat după plată.
- **Siguranță:** mesajele despre suicid/autovătămare **nu ajung la AI**; se afișează resurse de ajutor și nu se consumă din limită.
- **Costuri sub control:** limită zilnică per dispozitiv + per adresă IP (hash) pe planul gratuit, plafon diferențiat pe răspuns (650 tokeni gratuit / 1400 tokeni Premium).

## Structura

```
public/                  interfața PWA Netlify (index.html, app.js, styles.css, sw.js, privacy/terms)
www/                     landing page 7-pillar + app web (GitHub Pages)
mobile/                  aplicația mobilă nativă-like (Capacitor Android/iOS + PWA offline)
api/                     endpoint-uri serverless Vercel (chat.js cu detecție criză, subscribe.js cu 5/20/200 + redeem_code)
netlify/functions/       status, chat (streaming), checkout, claim, webhook, portal, restore, login-request, login-verify
lib/                     common.mjs (limite, token, Stripe) · safety.mjs (criză RO/EN/DE + prompt AI)
tests/                   backend.test.mjs (23 teste) · dev-server.mjs (rulare locală cu AI și Stripe simulate)
```

## Lansare (≈ 30–40 min)

### 1. Cheia AI
Creează cont pe console.anthropic.com → API Keys. **Setează o limită lunară de cheltuieli** (Billing → Limits) înainte de lansare. Modelul implicit e `claude-haiku-5-5` (ieftin și rapid); îl poți schimba cu `ANTHROPIC_MODEL`. Verifică prețul curent pe pagina de prețuri și calculează costul/mesaj înainte să fixezi prețurile.

### 2. Stripe
1. dashboard.stripe.com → **Product catalog** → creează un produs „Premium” cu **3 prețuri recurente**: săptămânal, lunar, anual. Prețurile curente din interfață și `api/subscribe.js`: **5 / 20 / 200** (RON / EUR / USD). Pentru coduri de susținător/bursă în `api/subscribe.js`, setează `SUPPORTER_CODES` sau `SUPPORTER_CODE_HASHES` (SHA-256).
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
npm test                      # 23 teste backend + sincronizare mobile/content.js
npm run dev:mock              # http://localhost:8899 cu AI și Stripe simulate
npm run mobile:serve          # http://localhost:8124 (previzualizare aplicație mobilă)
npm run mobile:sync-content   # sincronizează www/content.js → mobile/js/content.js
```

## Limite cunoscute (spune-le sincer clienților dacă întreabă)
- Autentificarea merge doar pentru abonamentele plătite după această versiune și revendicate (la revenirea în aplicație după plată); abonații mai vechi folosesc codul. Dacă cineva plătește cu alt email decât cel pe care îl scrie la login, nu va fi găsit — are mesaj explicit în aplicație. Limită: 5 linkuri/zi/email.
- Istoricul conversațiilor e doar în browserul utilizatorului (bun pentru confidențialitate, dar se pierde la schimbarea telefonului).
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
Site-ul „Not Your Church” trimite vizitatorii în chat cu linkuri de forma:
`https://not-your-bible-chat.netlify.app/?topic=hurt&lang=ro`
- `topic`: `doubt`, `hurt`, `hell`, `psalm`, `pray` → chatul se deschide și trimite automat prima întrebare (doar dacă utilizatorul nu are deja o conversație).
- `lang`: `en`, `ro`, `de`.
Poți pune astfel de linkuri și în descrierile video TikTok/Instagram/YouTube (un link per subiect = măsori ce temă convertește).
