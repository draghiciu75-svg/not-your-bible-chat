# Checklist de Lansare Comercială — Not Your Bible Chat

Acest document reunește verificările obligatorii **înainte de a investi în publicitate** și înainte de publicarea oficială pe **Web (Netlify)**, **Google Play (Android)** și **Apple App Store (iPhone)**.

Rulează oricând verificatorul automat din terminal:

```bash
npm test
npm run check:launch
# Pentru audit strict în CI/producție (eșuează și pe avertismente):
node scripts/check-launch.mjs --strict
```

---

## 1. Documente Legale & GDPR (`public/privacy.html`, `public/terms.html`)

- [ ] Înlocuiește toate câmpurile `[TODO_LAUNCH: ...]` din `public/privacy.html` și `public/terms.html` (formă juridică PFA/SRL, CUI/UID, adresă sediu, jurisdicție, adresă oficială de email suport/GDPR).
- [ ] Revizuire juridică (avocat/consultant GDPR) pentru:
  - informarea privind **sincronizarea cloud Premium** (`/api/sync` în Netlify Blobs, legată exclusiv de Stripe Customer ID);
  - clauza UE de **retragere în 14 zile** pentru servicii digitale livrate imediat;
  - clauza de declinare a răspunderii AI + notificare de criză;
  - încheierea/verificarea DPA-urilor (Data Processing Agreements) cu **Anthropic**, **Stripe**, **Resend** și **Netlify**.
- [ ] Adaugă o adresă reală monitorizată pentru cereri GDPR (ștergere date cloud) și suport abonamente.

---

## 2. Configurația Stripe, TVA (Stripe Tax) și cele 3 abonamente

Prețurile sunt aliniate în cod la **5 / 20 / 200** (RON, EUR, USD). Înainte de lansare:

- [ ] **Stripe Dashboard → Products & Prices (Live Mode):** creează cele 3 prețuri recurente și copiază ID-urile în Netlify Environment Variables:
  - `PRICE_WEEKLY` (5 lei / 5 € / $5 săptămânal)
  - `PRICE_MONTHLY` (20 lei / 20 € / $20 lunar)
  - `PRICE_YEARLY` (200 lei / 200 € / $200 anual)
- [ ] **TVA / VAT (Stripe Tax):**
  1. Activează **Stripe Tax** în Stripe Dashboard → Settings → Tax (setează originea fiscală, pragurile OSS UE și categoria de produs **Software as a Service / Digital services**).
  2. Decide dacă prețurile `5 / 20 / 200` sunt **tax-inclusive** (recomandat pentru consumatori B2C în UE, ca utilizatorul să vadă exact suma afișată) sau **tax-exclusive**.
  3. Setează variabila `STRIPE_TAX_ENABLED=1` în Netlify (și Vercel, dacă folosești `api/subscribe.js`). Codul trimite automat `automatic_tax[enabled]=true` și `tax_id_collection[enabled]=true`.
- [ ] **Stripe Webhook (Live Mode):** configurează endpoint-ul `https://<DOMENIUL-TAU>/api/webhook` și copiază `whsec_...` în `STRIPE_WEBHOOK_SECRET`, cu evenimentele:
  - `checkout.session.completed`
  - `customer.subscription.created`
  - `customer.subscription.updated`
  - `customer.subscription.deleted`
- [ ] **Stripe Customer Portal:** activează Customer Portal (anulări, schimbare plan, descărcare facturi) pentru ca butonul *Profil → Administrează abonamentul* să funcționeze direct.
- [ ] **Test real end-to-end cu un card de test (și 1 tranzacție live de 5 lei rambursată):**
  - Checkout → Claim → activare Premium → verificare sincronizare `/api/sync` pe al doilea dispozitiv → restaurare prin email (Resend) → anulare din Portal → verificare webhook revenire la Free.

---

## 3. Resetare zilnică & Sincronizare conversații (Verificare UX)

- **Resetarea limitei zilnice** rămâne ancorată determinist pe server la `00:00 UTC` (pentru a preveni manipularea ceasului din browser), dar API-urile `/api/status` și `/api/chat` (`429`) returnează `resetAt` (epoch ms), iar interfața afișează ora exactă în **fusul orar local al utilizatorului** (ex. `02:00` / `03:00` în România, `01:00` / `02:00` în Germania).
- **Sincronizare Cloud Premium (`/api/sync`):** sincronizează automat între dispozitive ultimele 40 de mesaje din chat, până la 200 de intrări din Jurnal, seria zilnică și progresul din Planuri, plus buton manual *Sincronizează acum* și **Export/Import JSON complet** în *Profil → Date* (disponibil și pentru utilizatorii Free).

---

## 4. Protecția în situații de criză (RO / EN / DE)

- [ ] Verificat automat prin `npm test` și `npm run check:launch` pentru toate cele 3 limbi (inclusiv variante fără diacritice și fals-pozitive teologice despre moarte/înviere):
  - **RO:** interceptare fără apel AI, fără consum de limită, afișare link-uri apelabile `112`, `0800 801 200` și `https://findahelpline.com`.
  - **EN:** `988`, `116 123`, `911`, `999`, `112` și `https://findahelpline.com`.
  - **DE:** `0800 111 0 111`, `0800 111 0 222`, `112` și `https://findahelpline.com`.
- [ ] Recomandat test manual pe telefon real (iOS Safari + Android Chrome) pentru a confirma că tap pe numerele de telefon din mesajul de criză deschide dialer-ul (`tel:`).

---

## 5. Pregătire reală pentru Android (Google Play) & iPhone (App Store)

### Regula critică pentru plăți în magazinele mobile (Apple 3.1.1 & Google Play Billing)
- **Atenție:** Dacă aplicația din **Apple App Store** sau **Google Play** conține butoane directe către **Stripe Checkout** pentru un serviciu digital (chat AI / abonament Premium), Apple și Google o vor respinge (Guideline 3.1.1 / Payments Policy).
- **Două strategii sigure pentru lansare:**
  1. **Varianta rapidă (Reader / Free Companion — recomandată pentru v1.0):** Lansezi aplicația mobilă complet gratuită (fără link-uri externe de plată în UI-ul din store), oferind doar opțiunea de *Restaurare acces* pentru utilizatorii care au deja un cod/cont creat pe web (sau doar conținutul gratuit).
  2. **Varianta monetizare nativă (v1.1+):** Integrezi **RevenueCat** (`@revenuecat/purchases-capacitor`) pentru Apple In-App Purchase și Google Play Billing, păstrând Stripe doar pe web (Netlify) și sincronizând statusul abonamentului în backend.

### Google Play (Android)
- [ ] Creează cont **Google Play Console** (taxă unică $25) și finalizează verificarea identității (D-U-N-S pentru firmă sau verificare personală + **12 testeri timp de 14 zile** pentru conturi personale noi).
- [ ] Generează keystore de producție (`upload-keystore.jks`) și setează secretele GitHub Actions (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`) pentru build AAB semnat.
- [ ] Completează **Data Safety Form** (declară transmisia criptată a mesajelor AI, lipsa colectării datelor de publicitate și link-ul public de ștergere a datelor).
- [ ] Completează chestionarul **Content Rating (IARC)** și politica **AI-Generated Content** (buton de raportare / protecție criză).

### Apple App Store (iPhone / iPad)
- [ ] Cont **Apple Developer Program** ($99/an) + Mac cu Xcode pentru arhivare și încărcare în **App Store Connect / TestFlight**.
- [ ] Adaugă `ios/App/App/PrivacyInfo.xcprivacy` (declarație Required Reason APIs pentru `UserDefaults` / stocare locală, obligatorie la Apple).
- [ ] Setează `ITSAppUsesNonExemptEncryption = NO` în `Info.plist` (pentru a evita blocajul la Export Compliance — folosești doar HTTPS standard).
- [ ] Pregătește **App Privacy Nutrition Labels** în App Store Connect, capturi de ecran pentru iPhone 6.7" și 6.1", și note pentru reviewer (inclusiv mențiunea explicită a protecției anti-criză).

---

## 6. Analiza riscului de marcă: „Not Your Bible Chat” vs „Bible Chat”

### Unde este riscul real
- Există deja aplicații majore cu bugete mari de marketing și mărci înregistrate/solicitări în jurul numelui **„Bible Chat”** (ex. *Bible Chat: Daily Devotional*, lider global pe App Store / Google Play).
- Deși expresia „Not Your …” are o intenție editorială clară (legată de brandul tău existent **„Not your church”**), pe magazinele de aplicații și în dreptul mărcilor (EUIPO / OSIM / USPTO) **includerea integrală a mărcii unui competitor („Bible Chat”) în titlul propriu** creează două riscuri concrete:
  1. **Respingere sau delistare (Takedown / App Store Dispute)** pe motiv de *likelihood of confusion* (confuzie pentru utilizatori) sau *keyword stuffing*.
  2. **Pierderea investiției în reclame și branding** dacă primești o notificare *cease-and-desist* după ce ai investit bani în Facebook/Google/TikTok Ads.

### Recomandări practice înainte de a cheltui buget de publicitate
1. **Verificare rapidă de marcă** (gratuită preliminar, apoi confirmată de un consilier în proprietate intelectuală): caută în **EUIPO eSearch Plus**, **TMview**, **OSIM** și **USPTO** clasele **9** (aplicații mobile) și **42** (SaaS / AI) pentru „Bible Chat” și „Not Your Church”.
2. **Variantă mult mai sigură și mai puternică ca brand (păstrând identitatea ta):**
   - **Nume principal de brand în App Store / Google Play:**
     - **Not Your Church · Bible AI** (sau **Not Your Church Companion**)
     - **Unfiltered Bible** / **Honest Scripture** *(by Not Your Church)*
   - Folosești **„Not Your Church”** ca marcă-umbrelă distinctivă (care îți aparține deja și nu copiază „Bible Chat”), iar cuvintele descriptive (*AI Bible Companion*, *Daily Reflection & Journal*) merg în **Subtitlu / Descriere scurtă**, unde sunt complet sigure și ajută și la ASO (căutări în store).
3. **Nu bloca domeniul și conturile de ads pe un nume vulnerabil** — decide numele final de lansare *înainte* de a crea Bundle ID-ul definitiv în App Store Connect (`ro.notyourchurch.app` / `com.notyourchurch.companion`) și înainte de primele campanii plătite.
