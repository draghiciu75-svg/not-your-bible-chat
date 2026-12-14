# Cum adaugi content în fiecare zi (Admin Studio)

Aplicația e construită ca să poți publica **reflecții zilnice, întrebări, planuri și lecții** fără să redeployezi codul.

## Calendar gata: 30 de zile

În `public/dashboard-data.js` (trilingv) și `www/cloud-content.json` (RO pentru Admin) există deja **30 de reflecții** (`d01`–`d30`).

Teme: răni din biserică, odihnă, îndoială, vinovăție, teamă, har, așteptare, compasiune, limite, doliu, libertate.

Rotație automată pe Home: ziua anului % 30. Sau publică manual una pe zi din Admin.

### Sync cloud → public dashboard

```bash
npm run sync:cloud           # adaugă iteme noi din cloud în dashboard-data.js
npm run sync:cloud:replace   # înlocuiește complet DAILY_REFLECTIONS cu cloud.daily
```

Script: `scripts/sync-cloud-to-public.mjs`

## Unde publici

1. Deschide aplicația (GitHub Pages / Netlify).
2. Mergi la tab-ul **Admin Studio**.
3. Introdu parola de admin (sau token GitHub cu drept de write pe repo).
4. Completează formularul **Reflecție zilnică** (sau Lecție / Q&A / Plan).
5. Apasă **Publică** → conținutul apare instant la toți utilizatorii (via `cloud-content.json`).

Fișierul live: `www/cloud-content.json`  
Structură:

```json
{
  "notes": [],
  "daily": [
    {
      "id": "d-2026-12-14",
      "ref": "Psalm 23:1",
      "title": "Titlul reflecției",
      "verse": "Textul versetului (opțional)",
      "body": "Corpul reflecției — 2–5 propoziții calde, practice, fără limbaj de amvon.",
      "prompt": "O întrebare de jurnal / chat pentru azi",
      "lang": "ro"
    }
  ],
  "qas": [],
  "plans": [],
  "publicConfig": { ... },
  "updatedAt": "2026-12-14T08:00:00Z"
}
```

## Ritual recomandat (5–10 minute / zi)

| Pas | Ce faci |
|-----|---------|
| 1 | Alege un verset + o temă reală (îndoială, odihnă, iertare, teamă, biserică care doare). |
| 2 | Scrie un **titlu** care sună uman, nu de predică. |
| 3 | **Body**: 80–180 cuvinte, voce Constantin (umor blând când e cazul, seriozitate când doare). |
| 4 | **Prompt**: o întrebare care deschide chat-ul sau jurnalul. |
| 5 | Publică în Admin → verifică pe telefon că apare pe Acasă. |

### Template rapid (copiază în Admin)

```
Titlu: [o frază care oprește scroll-ul]
Ref: [carte capitol:verset]
Body: [2–4 propoziții. Începe cu realitatea omului, nu cu „Biblia spune”. Închide cu o invitație blândă.]
Prompt: [întrebare pentru chat / jurnal]
Limbă: ro | en | de | all
```

## De ce contează contentul zilnic

- thebiblechat.com crește și pe **ritual** (verset + reflecție + acțiune).
- Utilizatorul se întoarce dacă Acasă se schimbă în fiecare dimineață.
- Chat-ul AI rămâne motorul, dar **reflecția zilei** e ancora emoțională.

## Tips de calitate (voce „Not Your Bible Chat”)

- Zero vinovăție, zero trăsnete, zero „trebuie să”.
- Umor doar pe rigiditate / birocrație / sine — niciodată pe suferință.
- Dacă tema e grea (doliu, abuse, depression): ton calm, resurse, fără glume.
- Multilingv: dacă ai timp, publică același `id` în `ro`, `en`, `de`; altfel `lang: "all"` cu textul principal.

## Fallback fără Admin UI

Editezi direct `www/cloud-content.json` pe GitHub → commit pe `main` → Pages se actualizează automat.  
Pentru public (Netlify), folosește endpoint-ul `/api/notes` cu header `x-admin-password`.

## Checklist înainte de publish

- [ ] Titlul e specific, nu generic („Pace” → „Pace fără să te forțezi să zâmbești”)
- [ ] Body-ul are cel puțin o idee aplicabilă azi
- [ ] Prompt-ul poate fi trimis direct în Chat
- [ ] Limba e setată corect
- [ ] Ai citit o dată cu voce tare (sună natural?)
