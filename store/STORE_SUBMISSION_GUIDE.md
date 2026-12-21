# Ghid Publicare Android (Google Play) & Apple (App Store)

Aplicația mobilă **Not Your Bible Chat** (`app.notyourchurch.biblechat`) este pregătită tehnic cu **Capacitor 7** și pipeline automat GitHub Actions care generează pachetele native (`.apk`, `.aab` și `.ipa` / proiect Xcode) direct din cloud — nu ai nevoie de Android Studio sau Xcode instalate local pe Mac pentru build.

---

## 1. Cum generezi pachetele Android & iOS (1 clic în GitHub)

1. Deschide repository-ul pe GitHub → tab-ul **Actions** → **Build Android & iOS Store Packages**.
2. Apasă **Run workflow**:
   - `version_name`: ex. `1.0.0`
   - `version_code`: `1` (crește cu +1 la fiecare upload nou în Play Console / App Store Connect)
3. După ~5–8 minute, descarcă din secțiunea **Artifacts**:
   - **Android:**
     - `not-your-bible-chat-debug.apk` — instalabil direct pe orice telefon Android pentru testare.
     - `not-your-bible-chat-signed.aab` (sau `unsigned.aab` înainte să adaugi keystore-ul) — pachetul oficial pentru **Google Play Console**.
   - **Apple iOS:**
     - `App.ipa` semnat + upload automat în **TestFlight** (când secretele Apple sunt setate), sau `not-your-bible-chat-ios-xcode-project.zip` (proiect Xcode complet cu `PrivacyInfo.xcprivacy`, iconițe și splash screens generate).

---

## 2. Secrete GitHub pentru semnare automată (o singură dată)

Adaugă-le în GitHub → **Settings → Secrets and variables → Actions → New repository secret**:

### Android (Google Play)
Generează cheia o singură dată (`keytool -genkey -v -keystore release.keystore -alias nybc -keyalg RSA -keysize 2048 -validity 10000`) și păstrează o copie sigură a fișierului `release.keystore`:
- `ANDROID_KEYSTORE_BASE64` — conținutul `base64 -i release.keystore`
- `ANDROID_KEYSTORE_PASSWORD` — parola keystore-ului
- `ANDROID_KEY_ALIAS` — ex. `nybc`
- `ANDROID_KEY_PASSWORD` — parola cheii

### Apple (App Store / TestFlight)
Din [Apple Developer Portal](https://developer.apple.com) & [App Store Connect](https://appstoreconnect.apple.com):
- `APPLE_TEAM_ID` — Team ID (10 caractere)
- `APPLE_CERT_P12_BASE64` — certificatul **Apple Distribution** exportat `.p12`, codat base64
- `APPLE_CERT_PASSWORD` — parola fișierului `.p12`
- `APPLE_PROVISIONING_PROFILE_BASE64` — profilul **App Store Connect** pentru Bundle ID `app.notyourchurch.biblechat`, codat base64
- *(Opțional, pentru upload automat în TestFlight)*:
  - `APP_STORE_CONNECT_API_KEY_ID`
  - `APP_STORE_CONNECT_ISSUER_ID`
  - `APP_STORE_CONNECT_API_KEY_P8` — conținutul fișierului `.p8`

---

## 3. Ce este deja configurat pentru a trece de Review (Apple & Google)

- **Apple Guideline 3.1.1 / Google Play Payments:** aplicația nativă detectează mediul Capacitor (`isNative()`) și ascunde linkurile externe Stripe Checkout / Customer Portal, afișând fluxul de activare cu cod de restaurare (model *Reader App*).
- **Apple Privacy Manifest (`store/ios/PrivacyInfo.xcprivacy`):** injectat automat în `.ipa` la fiecare build (`NSPrivacyTracking = false`, `UserDefaults / CA92.1`).
- **Apple Guideline 5.1.1 & Google Play Data Deletion:** Politica de confidențialitate (`privacy.html`) și Termenii (`terms.html`) se deschid nativ în interiorul aplicației (modal sigur pentru WKWebView, disponibil și offline), iar în Profil există buton explicit **Șterge cloud & oprește sync** + **Resetează datele locale**.
- **Google Play API 35+ & securitate:** `compileSdkVersion = 35`, `targetSdkVersion = 35`, `android:allowBackup="false"`, `android:usesCleartextTraffic="false"` (exclusiv HTTPS).
- **Localizări oficiale:** `CFBundleLocalizations` include `en`, `ro`, `de`; Export Compliance `ITSAppUsesNonExemptEncryption = false`.
- **Verificare automată locală:** rulează oricând `npm run check:store`.

---

## 4. Răspunsuri gata de copiat pentru formularele Store

### Google Play — Data Safety
- **Colectează sau distribuie date?** Da (opțional, pentru funcționalitatea aplicației; nu distribuie terților în scop publicitar).
- **Date colectate:**
  - *Device or other IDs* (ID anonim de dispozitiv semnat, strict pentru cota zilnică și sincronizare — criptat în tranzit, nelegat de reclame).
  - *User content* (mesajele trimise către AI și, doar pentru abonații Premium cu Cloud Sync activ, istoricul/jurnalul sincronizat — criptat în tranzit, cu buton de ștergere în aplicație).
- **Tracking / Reclame:** **Nu** (`0` SDK-uri de reclame, `0` trackere).
- **Ștergerea datelor:** Da — direct din aplicație (*Profil → Șterge cloud & oprește sync*) + URL de solicitare: pagina `privacy.html`.

### Apple App Store — Privacy Nutrition Labels
- **Data Used to Track You:** None.
- **Data Not Linked to You (App Functionality):** Device ID (anonim), Other User Content (mesaje chat & notițe sincronizate opțional pentru Premium).
- **Age Rating:** `12+` (teme mature/sensibile discutate compasiv + resurse de criză 112/988; fără conținut grafic).

---

## 5. Ultimele 2 verificări de business înainte de „Submit for Review”

1. **Datele juridice PFA:** completează cele 8 marcaje `[TODO_LAUNCH: ...]` din `shared/privacy.html` și `shared/terms.html`, apoi rulează `npm run sync:surfaces` și `npm run check:launch:strict`.
2. **Denumirea în magazine:** verifică riscul de confuzie al mărcii „Not Your Bible Chat” față de „Bible Chat” înainte de depunerea publică în App Store și Google Play.
