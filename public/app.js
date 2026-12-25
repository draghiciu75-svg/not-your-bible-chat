// Not Your Bible Chat — 6-Section Editorial Dashboard (Home, Chat, Explore, Spiritual Plans, Journal, Profile).
// Zero framework; all dynamic text & AI output rendered safely via DOM nodes (zero untrusted innerHTML).
import { BIBLE_BOOKS } from "./bible-books.js";
import { BIBLE_TABS, BIBLE_VERSIONS, COMMENTS } from "./bible-data.js";
import { VERSES, MOODS, DAILY_REFLECTIONS, PLANS, TABOO_QAS, TRIVIA, JOURNAL_PROMPTS, ORACLE_THOUGHTS, CERTIFICATE_TITLES, CHARACTERS } from "./dashboard-data.js";

/* ---------- Displayed Pricing (aligned 5 / 20 / 200 in RON, EUR, USD) ---------- */
const PRICES = {
  weekly:  { amount: { en: "$5",   ro: "5 lei",   de: "5 €"   }, per: { en: "/ week",  ro: "/ săptămână", de: "/ Woche" } },
  monthly: { amount: { en: "$20",  ro: "20 lei",  de: "20 €"  }, per: { en: "/ month", ro: "/ lună",      de: "/ Monat" } },
  yearly:  { amount: { en: "$200", ro: "200 lei", de: "200 €" }, per: { en: "/ year",  ro: "/ an",        de: "/ Jahr"  } },
};

const T = {
  en: {
    nav: { home: "Home", chat: "Chat", bible: "Bible", explore: "Explore", plans: "Plans", journal: "Journal", profile: "Profile" },
    navFull: { home: "Home", chat: "Chat", bible: "Bible", explore: "Explore", plans: "Spiritual Plans", journal: "Journal", profile: "Profile" },
    morning: "Good morning", afternoon: "Good afternoon", evening: "Good evening",
    homeSub: "A Bible companion that laughs with you, never at you. Doubters, seekers and the church-hurt welcome — halo optional.",
    streak: "Daily streak", streakDays: (n) => n === 1 ? "1 day" : `${n} days`,
    votd: "Verse of the day", listen: "Listen", nextVerse: "Next", explain: "Discuss in Chat →",
    howFeel: "How are you feeling today?", quick: "Quick actions", reflection: "Today's reflection",
    qAsk: "Ask anything", qAskS: "24/7 AI Chat", qPray: "Honest prayer", qPrayS: "Personalized", qVerse: "Find a verse", qVerseS: "By life topic", qQuiz: "Bible quiz", qQuizS: "5 quick questions",
    prayPrompt: "Write me a short, honest, grounded prayer for today — zero clichés.",
    markRead: "Mark as read", readDone: "Read today ✓",
    title: "Ask the questions church never answered.",
    sub: "Doubters, seekers and the church-hurt welcome — zero sermons, zero guilt.",
    chatSub: "AI Companion · 24/7",
    placeholder: "Ask anything. Heaven has seen weirder…",
    left: (n) => `${n} free ${n === 1 ? "question" : "questions"} left today`,
    leftP: (n) => `Premium · ${n} messages left today`,
    noneLeft: "Out of free questions. Even oracles take breaks.", unlock: "Go Premium",
    resetsAt: (tm) => `Resets at ${tm} (your local time)`,
    syncPremiumOn: (tm) => tm ? `Cloud Sync active ✓ · Last synced ${tm}` : "Cloud Sync active ✓ (Chat, Journal, Plans & Streak)",
    syncFreeNote: "Saved locally in this browser. Go Premium for automatic Cloud Sync across devices, or use JSON Backup below.",
    syncNow: "Sync now", syncedOk: "Synced to cloud ✓",
    backupExport: "Backup (.json)", backupImport: "Restore backup", backupRestored: "Backup restored ✓", backupInvalid: "Invalid backup file.",
    disc: "I’m an AI: confident, tireless and occasionally wrong. Double-check the big stuff with real humans.",
    pwTitle: "Plot twist: you ran out of free messages",
    pwSub: "Premium removes the daily limit. Deeper answers, Cloud Sync across devices, still zero sermons.",
    perks: ["Up to 100 messages a day", "Deeper, longer answers with real context", "Automatic Cloud Sync (Chat, Journal & Plans)", "Support an independent, ad-free project", "Cancel anytime in two taps"],
    best: "BEST VALUE", weekly: "Weekly", monthly: "Monthly", yearly: "Yearly", save: "2 months free",
    restore: "Already subscribed? Restore access",
    fine: "Payments by Stripe. Exact price, billing period & applicable tax (VAT) are shown before payment; subscriptions renew automatically and can be cancelled in 2 taps anytime in Profile. Not a substitute for pastoral or professional care.",
    exEyebrow: "Library & Discovery", exTitle: "Explore",
    exTabs: { verses: "Verses", qa: "Taboo Q&A", quiz: "Bible Quiz", characters: "Characters", share: "Oracle & Card" },
    candleTitle: "100% Eco Virtual Candle",
    candleSub: "Pause for 5 seconds and light a quiet candle for someone — or for yourself.",
    candleBtn: "Light a candle",
    candleLitBtn: "Candle lit today ✓",
    candleCount: (n) => `${n} ${n === 1 ? "candle lit" : "candles lit"}`,
    candleToast: "Candle lit. Take one slow breath.",
    oracleEyebrow: "Optimistic Oracle",
    oracleNext: "Another cheerful thought",
    certEyebrow: "Honorary Certificate · Shareable PNG",
    certTitle: "Issue your honorary certificate",
    certNameLbl: "Your name (or nickname)",
    certNamePh: "Alex the Honest Seeker",
    certRankLbl: "Honorary title",
    certPng: "Download PNG",
    certShare: "Copy Stories text",
    certIssuedBy: "Issued by Not Your Bible Chat · “What Remains Sacred”",
    certPngSaved: "Certificate PNG downloaded ✓",
    communitySub: "Human community & 1-on-1 sessions",
    exSearch: "Search verses, books, or topics…", all: "All", noResults: "Nothing found. Try another keyword.",
    quizStart: "Start quiz", quizSub: "5 honest Bible questions with witty, no-preaching explanations.",
    quizNext: "Next question", quizFinish: "See score", quizAgain: "Play again",
    quizScore: (a, b) => `You scored ${a} out of ${b}`,
    quizProgress: (i, total) => `Question ${i} of ${total}`, quizLiveScore: (s) => `Score: ${s}`,
    quizFive: "5 questions", quizAll: (n) => `All (${n})`,
    quizDiffs: { all: "All", easy: "Easy", medium: "Medium", hard: "Hard" },
    addVerseBtn: "+ My verse", vMine: "Mine", myVerseTag: "My verse",
    vRefPh: "Reference (e.g. Psalm 23:1)", vTextPh: "Verse text…", vNotePh: "Personal note (optional)…",
    vSave: "Save verse", vSaved: "Verse saved ✓", vDelTitle: "Delete verse?", vDelBody: "Removes this personal verse from this browser.",
    charSearch: "Search characters…", charEmpty: "No character entries yet.", addCharBtn: "+ Add character",
    myCharTag: "Personal", cNamePh: "Name", cRolePh: "Role (optional)", cSummaryPh: "Study notes (optional)…", cRefPh: "Scripture refs (optional)",
    cSave: "Save", cSaved: "Saved ✓", cDelTitle: "Delete entry?", cDelBody: "Removes this entry from this browser.",
    offlineNote: "Offline mode · local library (no quota used)",
    pEyebrow: "Guided Journeys", pTitle: "Spiritual Plans", pSub: "Short, realistic reflection plans — zero guilt, go at your own pace.",
    dayLbl: (n) => `Day ${n}`, markDone: "Mark complete", doneLbl: "Completed ✓", reflectChat: "Reflect in Chat →",
    jEyebrow: "Private · Local Only (Free)", jTitle: "Journal", jSub: "On the Free plan, your notes stay strictly in this browser. With Premium, notes sync over HTTPS to Netlify Blobs and can be deleted anytime from Profile.",
    jEyebrowPro: "Private · Cloud Synced (Premium)", jSubPro: "Synced over HTTPS to your Premium account (Netlify Blobs). Export or delete your cloud copy anytime from Profile.",
    deleteCloudBtn: "Delete cloud data & pause sync", deleteCloudTitle: "Delete all cloud data?", deleteCloudBody: "Permanently deletes your synced chat history, journal, and progress from our servers and pauses automatic Cloud Sync until you explicitly re-enable it. Local data on this browser is unaffected.", cloudDeleted: "Cloud data deleted & Cloud Sync paused ✓",
    syncPausedNote: "Cloud Sync paused — your data stays strictly on this browser until you re-enable sync.",
    resumeSyncBtn: "Re-enable Cloud Sync",
    jTitlePh: "Title (optional)", jCats: { all: "All", journal: "Journal", prayer: "Prayer", chat: "From Chat" },
    jPh: "Write an honest thought, doubt, or prayer…", jPrompt: "Prompt idea", jSave: "Save note", jUpdate: "Update note", jCancel: "Cancel",
    jSearch: "Search your notes…", jEmpty: "No journal entries yet. Your first honest thought belongs here.",
    jEdit: "Edit", jDel: "Delete", jDelTitle: "Delete note?", jDelBody: "This removes the note permanently from this browser.",
    saveToJournal: "Save to journal", savedToJournal: "Saved to journal ✓",
    prEyebrow: "Account & Preferences", prTitle: "Profile", prPrefs: "Study & Appearance", prData: "Your Data & Privacy", prDataNote: "Your chat history and journal are stored only in this browser. Export them before clearing browser data or switching devices.", installApp: "Install app", installed: "App installed.",
    prHelp: "Need real human support?", prHelpBody: "If you are in acute pain or thinking of harming yourself, please contact a real person right now:",
    resetBtn: "Reset all local data", resetTitle: "Reset local data?", resetBody: "This clears your chat history, journal, plan progress, and preferences on this browser.",
    denomLabel: "Your tradition (optional)", transLabel: "Preferred translation", langLabel: "Language", themeLabel: "Theme",
    themes: { auto: "Auto", light: "Light", dark: "Dark" },
    newChat: "New chat", exportChat: "Export chat (.md)", exportJournal: "Export journal (.md)", upgrade: "Go Premium", manage: "Manage subscription", restoreBtn: "Restore access",
    free: "Free plan", premium: "Premium active", renewsOn: (d) => `Renews ${d}`, endsOn: (d) => `Active until ${d}`, privacy: "Privacy", terms: "Terms",
    cdTitle: "You're Premium 🎉", cdBody: "Save this code. If you switch devices or clear your browser, enter it under “Restore access”.", copy: "Copy", copyCode: "Copy code", copied: "Copied ✓",
    tabEmail: "Email link", tabCode: "Restore code", rcBody: "Enter your personal restore code (NYBC-XXXX-XXXX-XXXX).", rcSubmit: "Restore with code",
    crisisTag: "Real human support is available right now", canceledCheckout: "Checkout canceled — no charge was made.", exported: "Exported ✓",
    restored: "Premium restored ✓", badCode: "Code not found.",
    lgTitle: "Restore Premium access", lgBody: "Enter the email you paid with. We’ll send a one-time link, no password.", lgPh: "you@email.com", lgSend: "Send me the link", lgSent: "Check your inbox (and spam) — the link works for 15 minutes.", lgNone: "No Premium subscription found for this email. Use the email you paid with.", lgBad: "This link is invalid or expired. Request a new one.", lgMany: "Too many attempts. Try again later.",
    thinking: ["Consulting the heavenly WiFi…", "Dusting off the concordance…", "Asking Moses to hold the tablets…", "Counting angels on the head of a pin…", "Reading the footnotes so you don’t have to…", "Praying the server doesn’t crash…"],
    toneLabel: "Chat tone", toneOpts: ["Playful & witty", "Gentle & serious"],
    errGeneric: "Even angels have bad WiFi days. Try again?", errOffline: "You seem offline. Even prayers need signal.",
    denoms: ["", "Catholic", "Orthodox", "Protestant", "Baptist", "Pentecostal", "Evangelical", "Not sure / none"],
    starters: ["Is it okay to doubt God?", "I was hurt by church. Where do I start?", "What does the Bible really say about hell?", "Help me understand Psalm 23", "How do I pray when I feel nothing?", "Why do the four Gospels differ on some details?"],
    wd: "MTWTFSS",
  },
  ro: {
    nav: { home: "Acasă", chat: "Chat", bible: "Biblia", explore: "Explorează", plans: "Planuri", journal: "Jurnal", profile: "Profil" },
    navFull: { home: "Acasă", chat: "Chat", bible: "Biblia", explore: "Explorează", plans: "Planuri spirituale", journal: "Jurnal", profile: "Profil" },
    morning: "Bună dimineața", afternoon: "Bună ziua", evening: "Bună seara",
    homeSub: "Un însoțitor biblic care râde cu tine, nu de tine. Cei care se îndoiesc, caută sau au fost răniți de biserică sunt bineveniți — aureola e opțională.",
    streak: "Serie zilnică", streakDays: (n) => n === 1 ? "1 zi" : `${n} zile`,
    votd: "Versetul zilei", listen: "Ascultă", nextVerse: "Alt verset", explain: "Discută în Chat →",
    howFeel: "Cum te simți azi?", quick: "Acțiuni rapide", reflection: "Reflecția zilei",
    qAsk: "Întreabă orice", qAskS: "Chat AI 24/7", qPray: "Rugăciune sinceră", qPrayS: "Personalizată", qVerse: "Caută verset", qVerseS: "După stare", qQuiz: "Quiz biblic", qQuizS: "5 întrebări",
    prayPrompt: "Scrie-mi o rugăciune scurtă, sinceră și fără clișee pentru ziua de azi.",
    markRead: "Marchează citit", readDone: "Citit azi ✓",
    title: "Întreabă ce nu ți-a răspuns biserica.",
    sub: "Fără judecată, fără predici, fără vinovăție.",
    chatSub: "Însoțitor AI · 24/7",
    placeholder: "Întreabă orice. Cerul a auzit și mai rele…",
    left: (n) => `${n} ${n === 1 ? "întrebare gratuită rămasă" : "întrebări gratuite rămase"} azi`,
    leftP: (n) => `Premium · ${n} mesaje rămase azi`,
    noneLeft: "Ai terminat întrebările gratuite. Până și oracolele fac pauză.", unlock: "Treci pe Premium",
    resetsAt: (tm) => `Se resetează la ${tm} (ora ta locală)`,
    syncPremiumOn: (tm) => tm ? `Sincronizare Cloud activă ✓ · Ultima: ${tm}` : "Sincronizare Cloud activă ✓ (Chat, Jurnal, Planuri și Serie)",
    syncFreeNote: "Salvat local în acest browser. Cu Premium ai sincronizare automată între dispozitive, sau poți folosi Backup JSON mai jos.",
    syncNow: "Sincronizează acum", syncedOk: "Sincronizat în cloud ✓",
    backupExport: "Backup (.json)", backupImport: "Importă backup", backupRestored: "Backup restaurat ✓", backupInvalid: "Fișier backup invalid.",
    disc: "Sunt un AI: sigur pe mine, neobosit și uneori greșit. Verifică lucrurile mari cu oameni reali.",
    pwTitle: "Răsturnare de situație: ți-ai epuizat mesajele gratuite",
    pwSub: "Premium scoate limita zilnică. Răspunsuri mai profunde, sincronizare Cloud între dispozitive, predici tot zero.",
    perks: ["Până la 100 de mesaje pe zi", "Răspunsuri mai profunde și mai lungi", "Sincronizare Cloud (Chat, Jurnal & Planuri)", "Susții un proiect independent, fără reclame", "Anulezi oricând, în două atingeri"],
    best: "CEL MAI AVANTAJOS", weekly: "Săptămânal", monthly: "Lunar", yearly: "Anual", save: "2 luni gratuit",
    restore: "Ai deja abonament? Restaurează accesul",
    fine: "Plăți securizate prin Stripe. Prețul exact, perioada de facturare și TVA-ul aplicabil apar înainte de plată; abonamentele se reînnoiesc automat și pot fi anulate oricând în 2 click-uri din Profil. Nu înlocuiește consilierea pastorală sau profesională.",
    exEyebrow: "Bibliotecă & Descoperire", exTitle: "Explorează",
    exTabs: { verses: "Versete", qa: "Întrebări Tabu", quiz: "Quiz Biblic", characters: "Personaje", share: "Oracol & Certificat" },
    candleTitle: "Lumânare virtuală 100% eco",
    candleSub: "Oprește-te 5 secunde și aprinde o lumânare liniștită pentru cineva drag — sau pentru tine.",
    candleBtn: "Aprinde o lumânare",
    candleLitBtn: "Lumânare aprinsă azi ✓",
    candleCount: (n) => `${n} ${n === 1 ? "lumânare aprinsă" : "lumânări aprinse"}`,
    candleToast: "Lumânare aprinsă. Ia o gură lentă de aer.",
    oracleEyebrow: "Oracolul Optimist",
    oracleNext: "Alt gând bun",
    certEyebrow: "Certificat Onorific · PNG pentru Stories",
    certTitle: "Emite-ți certificatul onorific",
    certNameLbl: "Numele tău (sau porecla)",
    certNamePh: "Alex Căutătorul Sincer",
    certRankLbl: "Titlu onorific",
    certPng: "Descarcă PNG",
    certShare: "Copiază text Stories",
    certIssuedBy: "Emis de Not Your Bible Chat · “What Remains Sacred”",
    certPngSaved: "Certificatul PNG a fost descărcat ✓",
    communitySub: "Comunitate umană & sesiuni 1-la-1",
    exSearch: "Caută versete, cărți sau teme…", all: "Toate", noResults: "Nimic găsit. Încearcă alt cuvânt.",
    quizStart: "Începe quizul", quizSub: "5 întrebări sincere despre Biblie, cu explicații fără predici.",
    quizNext: "Următoarea", quizFinish: "Vezi scorul", quizAgain: "Joacă din nou",
    quizScore: (a, b) => `Ai obținut ${a} din ${b}`,
    quizProgress: (i, total) => `Întrebarea ${i} din ${total}`, quizLiveScore: (s) => `Scor: ${s}`,
    quizFive: "5 întrebări", quizAll: (n) => `Toate (${n})`,
    quizDiffs: { all: "Toate", easy: "Ușor", medium: "Mediu", hard: "Greu" },
    addVerseBtn: "+ Verset propriu", vMine: "Ale mele", myVerseTag: "Verset propriu",
    vRefPh: "Referință (ex. Psalmul 23:1)", vTextPh: "Textul versetului…", vNotePh: "Notiță personală (opțional)…",
    vSave: "Salvează versetul", vSaved: "Verset salvat ✓", vDelTitle: "Ștergi versetul?", vDelBody: "Șterge acest verset personal din browser.",
    charSearch: "Caută personaje…", charEmpty: "Încă nu există personaje adăugate.", addCharBtn: "+ Adaugă personaj",
    myCharTag: "Personal", cNamePh: "Nume", cRolePh: "Rol (opțional)", cSummaryPh: "Notițe de studiu (opțional)…", cRefPh: "Referințe biblice (opțional)",
    cSave: "Salvează", cSaved: "Salvat ✓", cDelTitle: "Ștergi intrarea?", cDelBody: "Șterge această intrare din browser.",
    offlineNote: "Mod offline · din biblioteca locală (fără consum din limită)",
    pEyebrow: "Călătorii ghidate", pTitle: "Planuri spirituale", pSub: "Planuri scurte și realiste de reflecție — fără vinovăție, în ritmul tău.",
    dayLbl: (n) => `Ziua ${n}`, markDone: "Marchează finalizat", doneLbl: "Finalizat ✓", reflectChat: "Reflectează în Chat →",
    jEyebrow: "Privat · Doar pe dispozitiv (Gratuit)", jTitle: "Jurnal", jSub: "Pe planul Gratuit, notele rămân exclusiv în acest browser. Cu Premium, se sincronizează prin HTTPS în Netlify Blobs și pot fi șterse oricând din Profil.",
    jEyebrowPro: "Privat · Sincronizat în Cloud (Premium)", jSubPro: "Sincronizat criptat prin HTTPS în contul tău Premium (Netlify Blobs). Poți exporta sau șterge copia din cloud oricând din Profil.",
    deleteCloudBtn: "Șterge cloud & oprește sync", deleteCloudTitle: "Ștergi toate datele din cloud?", deleteCloudBody: "Șterge definitiv istoricul, jurnalul și progresul sincronizate pe server și oprește sincronizarea automată până când alegi tu să o reactivezi. Datele locale din acest browser rămân intacte.", cloudDeleted: "Datele din cloud au fost șterse și sincronizarea oprită ✓",
    syncPausedNote: "Sincronizarea în cloud este oprită — datele rămân exclusiv în acest browser până o reactivezi.",
    resumeSyncBtn: "Reactivează Cloud Sync",
    jTitlePh: "Titlu (opțional)", jCats: { all: "Toate", journal: "Jurnal", prayer: "Rugăciune", chat: "Din Chat" },
    jPh: "Scrie un gând sincer, o îndoială sau o rugăciune…", jPrompt: "Idee de jurnal", jSave: "Salvează nota", jUpdate: "Actualizează", jCancel: "Anulează",
    jSearch: "Caută în jurnal…", jEmpty: "Încă nu ai note în jurnal. Primul gând sincer merită salvat aici.",
    jEdit: "Editează", jDel: "Șterge", jDelTitle: "Ștergi nota?", jDelBody: "Nota va fi ștearsă definitiv din acest browser.",
    saveToJournal: "Salvează în jurnal", savedToJournal: "Salvat în jurnal ✓",
    prEyebrow: "Cont & Preferințe", prTitle: "Profil", prPrefs: "Studiu & Aspect", prData: "Date & Confidențialitate", prDataNote: "Istoricul conversațiilor și jurnalul sunt păstrate numai în acest browser. Exportă-le înainte să ștergi datele browserului sau să schimbi dispozitivul.", installApp: "Instalează aplicația", installed: "Aplicația a fost instalată.",
    prHelp: "Ai nevoie de sprijin uman real?", prHelpBody: "Dacă treci printr-o criză sau te gândești să-ți faci rău, vorbește cu un om real chiar acum:",
    resetBtn: "Șterge datele locale", resetTitle: "Ștergi toate datele locale?", resetBody: "Șterge istoricul chat, jurnalul, progresul planurilor și preferințele din acest browser.",
    denomLabel: "Tradiția ta (opțional)", transLabel: "Traducere preferată", langLabel: "Limbă", themeLabel: "Temă",
    themes: { auto: "Auto", light: "Deschis", dark: "Întunecat" },
    newChat: "Conversație nouă", exportChat: "Exportă chat (.md)", exportJournal: "Exportă jurnal (.md)", upgrade: "Treci pe Premium", manage: "Gestionează abonamentul", restoreBtn: "Restaurează accesul",
    free: "Plan gratuit", premium: "Premium activ", renewsOn: (d) => `Se reînnoiește pe ${d}`, endsOn: (d) => `Activ până pe ${d}`, privacy: "Confidențialitate", terms: "Termeni",
    cdTitle: "Ești Premium 🎉", cdBody: "Salvează acest cod. Dacă schimbi telefonul sau ștergi browserul, îl introduci la „Restaurează accesul”.", copy: "Copiază", copyCode: "Copiază codul", copied: "Copiat ✓",
    tabEmail: "Link pe email", tabCode: "Cod de rezervă", rcBody: "Introdu codul personal de restaurare (NYBC-XXXX-XXXX-XXXX).", rcSubmit: "Restaurează cu cod",
    crisisTag: "Sprijin uman real disponibil chiar acum", canceledCheckout: "Plata a fost anulată — nu s-a retras nicio sumă.", exported: "Exportat ✓",
    restored: "Premium restaurat ✓", badCode: "Cod negăsit.",
    lgTitle: "Restaurează accesul Premium", lgBody: "Introdu emailul cu care ai plătit. Îți trimitem un link de unică folosință, fără parolă.", lgPh: "tu@email.ro", lgSend: "Trimite-mi linkul", lgSent: "Verifică inbox-ul (și spam) — linkul e valabil 15 minute.", lgNone: "Nu există abonament Premium pentru acest email. Folosește emailul cu care ai plătit.", lgBad: "Linkul e invalid sau a expirat. Cere altul.", lgMany: "Prea multe încercări. Încearcă mai târziu.",
    thinking: ["Consult WiFi-ul ceresc…", "Șterg praful de pe concordanță…", "Îi cer lui Moise să țină tablele o clipă…", "Număr îngerii de pe vârful acului…", "Citesc notele de subsol în locul tău…", "Mă rog să nu pice serverul…"],
    toneLabel: "Tonul chatului", toneOpts: ["Jucăuș și spiritual", "Blând și serios"],
    errGeneric: "Până și îngerii au zile cu WiFi prost. Mai încerci?", errOffline: "Pari offline. Până și rugăciunile au nevoie de semnal.",
    denoms: ["", "Catolic", "Ortodox", "Protestant", "Baptist", "Penticostal", "Evanghelic", "Nu știu / niciuna"],
    starters: ["E în regulă să mă îndoiesc de Dumnezeu?", "Am fost rănit de biserică. De unde încep?", "Ce spune de fapt Biblia despre iad?", "Ajută-mă să înțeleg Psalmul 23", "Cum mă rog când nu simt nimic?", "De ce diferă cele patru Evanghelii în unele detalii?"],
    wd: "LMMJVSD",
  },
  de: {
    nav: { home: "Start", chat: "Chat", bible: "Bibel", explore: "Entdecken", plans: "Pläne", journal: "Tagebuch", profile: "Profil" },
    navFull: { home: "Start", chat: "Chat", bible: "Bibel", explore: "Entdecken", plans: "Spirituelle Pläne", journal: "Tagebuch", profile: "Profil" },
    morning: "Guten Morgen", afternoon: "Guten Tag", evening: "Guten Abend",
    homeSub: "Ein Bibel-Begleiter, der mit dir lacht, nie über dich. Zweifler, Suchende und Kirchen-Verletzte willkommen — Heiligenschein optional.",
    streak: "Tagesserie", streakDays: (n) => n === 1 ? "1 Tag" : `${n} Tage`,
    votd: "Vers des Tages", listen: "Anhören", nextVerse: "Nächster", explain: "Im Chat vertiefen →",
    howFeel: "Wie fühlst du dich heute?", quick: "Schnellzugriff", reflection: "Impuls des Tages",
    qAsk: "Alles fragen", qAskS: "KI-Chat 24/7", qPray: "Ehrliches Gebet", qPrayS: "Persönlich", qVerse: "Vers finden", qVerseS: "Nach Thema", qQuiz: "Bibel-Quiz", qQuizS: "5 Fragen",
    prayPrompt: "Schreibe mir ein kurzes, ehrliches Gebet für heute — ohne Floskeln.",
    markRead: "Als gelesen markieren", readDone: "Heute gelesen ✓",
    title: "Stell die Fragen, die die Kirche offen ließ.",
    sub: "Ohne Urteil, ohne Predigt, ohne Schuldgefühle.",
    chatSub: "KI-Begleiter · 24/7",
    placeholder: "Frag alles. Der Himmel hat Schlimmeres gehört…",
    left: (n) => `${n} ${n === 1 ? "kostenlose Frage" : "kostenlose Fragen"} heute übrig`,
    leftP: (n) => `Premium · ${n} Nachrichten heute übrig`,
    noneLeft: "Gratis-Fragen aufgebraucht. Auch Orakel machen Pause.", unlock: "Premium holen",
    resetsAt: (tm) => `Wird um ${tm} (deine Ortszeit) zurückgesetzt`,
    syncPremiumOn: (tm) => tm ? `Cloud-Sync aktiv ✓ · Zuletzt: ${tm}` : "Cloud-Sync aktiv ✓ (Chat, Tagebuch, Pläne & Serie)",
    syncFreeNote: "Lokal in diesem Browser gespeichert. Mit Premium werden Geräte automatisch synchronisiert, oder nutze das JSON-Backup.",
    syncNow: "Jetzt synchronisieren", syncedOk: "In der Cloud synchronisiert ✓",
    backupExport: "Backup (.json)", backupImport: "Backup importieren", backupRestored: "Backup wiederhergestellt ✓", backupInvalid: "Ungültige Backup-Datei.",
    disc: "Ich bin eine KI: selbstsicher, unermüdlich und gelegentlich falsch. Große Fragen bitte mit echten Menschen prüfen.",
    pwTitle: "Plot-Twist: Deine Gratis-Nachrichten sind weg",
    pwSub: "Premium hebt das Tageslimit auf. Tiefere Antworten, Cloud-Sync zwischen Geräten, weiterhin null Predigten.",
    perks: ["Bis zu 100 Nachrichten pro Tag", "Tiefere, längere Antworten mit Kontext", "Automatischer Cloud-Sync (Chat, Tagebuch & Pläne)", "Unterstütze ein unabhängiges, werbefreies Projekt", "Jederzeit mit zwei Taps kündbar"],
    best: "BESTER PREIS", weekly: "Wöchentlich", monthly: "Monatlich", yearly: "Jährlich", save: "2 Monate gratis",
    restore: "Schon abonniert? Zugang wiederherstellen",
    fine: "Zahlung über Stripe. Endpreis, Abrechnungszeitraum und ggf. MwSt. werden vor der Zahlung angezeigt; Abos verlängern sich automatisch und sind jederzeit mit zwei Taps im Profil kündbar. Kein Ersatz für seelsorgerliche oder professionelle Hilfe.",
    exEyebrow: "Bibliothek & Entdecken", exTitle: "Entdecken",
    exTabs: { verses: "Verse", qa: "Tabu-Fragen", quiz: "Bibel-Quiz", characters: "Personen", share: "Orakel & Zertifikat" },
    candleTitle: "100 % Öko-Kerze",
    candleSub: "Halte 5 Sekunden inne und zünde eine stille Kerze für jemanden — oder für dich selbst — an.",
    candleBtn: "Kerze anzünden",
    candleLitBtn: "Heute angezündet ✓",
    candleCount: (n) => `${n} ${n === 1 ? "Kerze angezündet" : "Kerzen angezündet"}`,
    candleToast: "Kerze angezündet. Einmal tief durchatmen.",
    oracleEyebrow: "Optimistisches Orakel",
    oracleNext: "Noch ein freundlicher Gedanke",
    certEyebrow: "Ehren-Zertifikat · Teilbares PNG",
    certTitle: "Dein Ehren-Zertifikat erstellen",
    certNameLbl: "Dein Name (oder Spitzname)",
    certNamePh: "Alex der ehrliche Sucher",
    certRankLbl: "Ehrentitel",
    certPng: "PNG herunterladen",
    certShare: "Text für Stories kopieren",
    certIssuedBy: "Ausgestellt von Not Your Bible Chat · “What Remains Sacred”",
    certPngSaved: "Zertifikat als PNG gespeichert ✓",
    communitySub: "Echte Community & 1-zu-1-Gespräche",
    exSearch: "Verse, Bücher oder Themen suchen…", all: "Alle", noResults: "Nichts gefunden. Versuche ein anderes Wort.",
    quizStart: "Quiz starten", quizSub: "5 ehrliche Bibelfragen mit witzigen Erklärungen ohne Predigt.",
    quizNext: "Weiter", quizFinish: "Ergebnis", quizAgain: "Nochmal spielen",
    quizScore: (a, b) => `Du hast ${a} von ${b} richtig`,
    quizProgress: (i, total) => `Frage ${i} von ${total}`, quizLiveScore: (s) => `Punkte: ${s}`,
    quizFive: "5 Fragen", quizAll: (n) => `Alle (${n})`,
    quizDiffs: { all: "Alle", easy: "Leicht", medium: "Mittel", hard: "Schwer" },
    addVerseBtn: "+ Eigener Vers", vMine: "Meine", myVerseTag: "Eigener Vers",
    vRefPh: "Bibelstelle (z. B. Psalm 23,1)", vTextPh: "Verstext…", vNotePh: "Persönliche Notiz (optional)…",
    vSave: "Vers speichern", vSaved: "Vers gespeichert ✓", vDelTitle: "Vers löschen?", vDelBody: "Entfernt diesen eigenen Vers aus diesem Browser.",
    charSearch: "Personen suchen…", charEmpty: "Noch keine Einträge vorhanden.", addCharBtn: "+ Person hinzufügen",
    myCharTag: "Persönlich", cNamePh: "Name", cRolePh: "Rolle (optional)", cSummaryPh: "Studiennotizen (optional)…", cRefPh: "Bibelstellen (optional)",
    cSave: "Speichern", cSaved: "Gespeichert ✓", cDelTitle: "Eintrag löschen?", cDelBody: "Entfernt diesen Eintrag aus diesem Browser.",
    offlineNote: "Offline-Modus · lokale Bibliothek (kein Kontingent verbraucht)",
    pEyebrow: "Geführte Impulse", pTitle: "Spirituelle Pläne", pSub: "Kurze, realistische Pläne — ohne Druck, in deinem Tempo.",
    dayLbl: (n) => `Tag ${n}`, markDone: "Als erledigt markieren", doneLbl: "Erledigt ✓", reflectChat: "Im Chat vertiefen →",
    jEyebrow: "Privat · Nur lokal (Gratis)", jTitle: "Tagebuch", jSub: "Im kostenlosen Plan bleiben deine Notizen ausschließlich in diesem Browser. Mit Premium werden sie per HTTPS in Netlify Blobs synchronisiert und sind im Profil jederzeit löschbar.",
    jEyebrowPro: "Privat · Cloud-Sync aktiv (Premium)", jSubPro: "Per HTTPS mit deinem Premium-Konto (Netlify Blobs) synchronisiert. Export oder sofortige Cloud-Löschung jederzeit im Profil.",
    deleteCloudBtn: "Cloud-Daten löschen & Sync pausieren", deleteCloudTitle: "Alle Cloud-Daten löschen?", deleteCloudBody: "Löscht deinen synchronisierten Chatverlauf, dein Tagebuch und Fortschritte dauerhaft vom Server und pausiert die automatische Synchronisierung, bis du sie bewusst wieder aktivierst. Lokale Daten bleiben erhalten.", cloudDeleted: "Cloud-Daten gelöscht & Sync pausiert ✓",
    syncPausedNote: "Cloud-Sync pausiert — deine Daten bleiben nur lokal in diesem Browser, bis du Sync wieder aktivierst.",
    resumeSyncBtn: "Cloud-Sync wieder aktivieren",
    jTitlePh: "Titel (optional)", jCats: { all: "Alle", journal: "Tagebuch", prayer: "Gebet", chat: "Aus Chat" },
    jPh: "Schreibe einen ehrlichen Gedanken, Zweifel oder ein Gebet…", jPrompt: "Impuls-Idee", jSave: "Speichern", jUpdate: "Aktualisieren", jCancel: "Abbrechen",
    jSearch: "Notizen durchsuchen…", jEmpty: "Noch keine Einträge. Dein erster ehrlicher Gedanke gehört hierher.",
    jEdit: "Bearbeiten", jDel: "Löschen", jDelTitle: "Notiz löschen?", jDelBody: "Die Notiz wird dauerhaft aus diesem Browser entfernt.",
    saveToJournal: "Im Tagebuch speichern", savedToJournal: "Im Tagebuch gespeichert ✓",
    prEyebrow: "Konto & Einstellungen", prTitle: "Profil", prPrefs: "Studium & Darstellung", prData: "Daten & Datenschutz", prDataNote: "Dein Chatverlauf und Tagebuch werden nur in diesem Browser gespeichert. Exportiere sie, bevor du Browserdaten löschst oder das Gerät wechselst.", installApp: "App installieren", installed: "App installiert.",
    prHelp: "Brauchst du echte menschliche Hilfe?", prHelpBody: "Wenn du in akuter Not bist, wende dich bitte sofort an echte Hilfe:",
    resetBtn: "Lokale Daten löschen", resetTitle: "Alle lokalen Daten löschen?", resetBody: "Löscht Chatverlauf, Tagebuch, Planfortschritt und Einstellungen in diesem Browser.",
    denomLabel: "Deine Tradition (optional)", transLabel: "Bevorzugte Übersetzung", langLabel: "Sprache", themeLabel: "Design",
    themes: { auto: "Auto", light: "Hell", dark: "Dunkel" },
    newChat: "Neuer Chat", exportChat: "Chat exportieren (.md)", exportJournal: "Tagebuch exportieren (.md)", upgrade: "Premium holen", manage: "Abo verwalten", restoreBtn: "Zugang wiederherstellen",
    free: "Kostenloser Plan", premium: "Premium aktiv", renewsOn: (d) => `Verlängert am ${d}`, endsOn: (d) => `Aktiv bis ${d}`, privacy: "Datenschutz", terms: "AGB",
    cdTitle: "Du bist Premium 🎉", cdBody: "Speichere diesen Code. Bei Gerätewechsel gib ihn unter „Zugang wiederherstellen“ ein.", copy: "Kopieren", copyCode: "Code kopieren", copied: "Kopiert ✓",
    tabEmail: "E-Mail-Link", tabCode: "Backup-Code", rcBody: "Gib deinen Wiederherstellungscode ein (NYBC-XXXX-XXXX-XXXX).", rcSubmit: "Mit Code wiederherstellen",
    crisisTag: "Echte menschliche Hilfe ist jetzt erreichbar", canceledCheckout: "Bezahlung abgebrochen — nichts abgebucht.", exported: "Exportiert ✓",
    restored: "Premium wiederhergestellt ✓", badCode: "Code nicht gefunden.",
    lgTitle: "Premium wiederherstellen", lgBody: "Gib die E-Mail der Zahlung ein. Wir senden einen Einmal-Link, kein Passwort.", lgPh: "du@email.de", lgSend: "Link senden", lgSent: "Prüfe dein Postfach (und Spam) — der Link gilt 15 Minuten.", lgNone: "Für diese E-Mail wurde kein Premium-Abo gefunden.", lgBad: "Der Link ist ungültig oder abgelaufen. Fordere einen neuen an.", lgMany: "Zu viele Versuche. Bitte später erneut.",
    thinking: ["Befrage das himmlische WLAN…", "Staube die Konkordanz ab…", "Bitte Mose, kurz die Tafeln zu halten…", "Zähle Engel auf einer Nadelspitze…", "Lese die Fußnoten, damit du es nicht musst…", "Bete, dass der Server nicht abstürzt…"],
    toneLabel: "Ton des Chats", toneOpts: ["Verspielt & witzig", "Sanft & ernst"],
    errGeneric: "Auch Engel haben schlechte WLAN-Tage. Nochmal versuchen?", errOffline: "Du bist offline. Auch Gebete brauchen Empfang.",
    denoms: ["", "Katholisch", "Orthodox", "Evangelisch", "Baptistisch", "Pfingstlich", "Freikirchlich", "Unsicher / keine"],
    starters: ["Darf ich an Gott zweifeln?", "Die Kirche hat mich verletzt. Wo fange ich an?", "Was sagt die Bibel wirklich über die Hölle?", "Hilf mir, Psalm 23 zu verstehen", "Wie bete ich, wenn ich nichts fühle?", "Warum unterscheiden sich die vier Evangelien in Details?"],
    wd: "MDMDFSS",
  },
};

const NAV_ICONS = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  chat: "M21 12a8 8 0 0 1-11.7 7L3 21l2-5.5A8 8 0 1 1 21 12z",
  bible: "M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5v-17zM12 6v8M9 9h6",
  explore: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm3.5 6.5-2 5-5 2 2-5 5-2z",
  plans: "M4 6h16M4 12h16M4 18h10M18 16l2 2 4-4",
  journal: "M4 5a2 2 0 0 1 2-2h13v17H6a2 2 0 0 0-2 2V5zm4 2h7m-7 4h5",
  profile: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9a8 8 0 0 1 16 0",
};
const NAV_ORDER = ["home", "chat", "bible", "explore", "plans", "journal", "profile"];

const $ = (id) => document.getElementById(id);
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const ymd = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/* ---------- State ---------- */
const urlParams = new URLSearchParams(location.search);
const urlLang = urlParams.get("lang");
let lang = (["en", "ro", "de"].includes(urlLang) ? urlLang : null) || store.get("lang", null) || (navigator.language || "en").slice(0, 2);
if (!T[lang]) lang = "en";
let themePref = store.get("nybc-theme-pref", "auto");
let token = store.get("token", null);
let history = store.get("history", []);
let visits = store.get("visits", []);
let readDays = store.get("readDays", {});
let planDone = store.get("planDone", {});
let journal = store.get("journal", []);
let customVerses = store.get("customVerses", []);
let customCharacters = store.get("customCharacters", []);
let candles = store.get("candles", { count: 0, lastDay: "" });
let oracleIdx = Math.floor(Date.now() / 86400e3) % ORACLE_THOUGHTS.length;
let certName = "";
let certTitleId = CERTIFICATE_TITLES[0].id;
let st = { plan: "free", remaining: 5, limit: 5, resetAt: null, periodEnd: null, cancelAtPeriodEnd: false };
let lastSyncAt = store.get("lastSyncAt", null);
let syncTimer = null;

let activeView = "home";
let bibleBook = store.get("bibleBook", "JHN");
let bibleChapter = store.get("bibleChapter", 1);
let bibleTab = store.get("bibleTab", BIBLE_TABS[0].id);
let verseIdx = Math.floor(Date.now() / 86400e3) % VERSES.length;
let selectedMood = null;
let exploreTab = "verses";
let verseFilter = "all";
let verseQuery = "";
let verseFormOpen = false;
let editingVerseId = null;
let charQuery = "";
let charFormOpen = false;
let editingCharId = null;
let quiz = null;
let quizMode = "five";
let quizDiff = "all";
let editingNoteId = null;
let journalCat = "journal";
let journalFilter = "all";
let journalQuery = "";
let busy = false;
let deferredInstallPrompt = null;
let activeAbort = null;
let confirmCb = null;

const t = () => T[lang];

/* ---------- Helpers ---------- */
function toast(message, kind = "info", duration = 3200) {
  const host = $("toasts");
  if (!host) return;
  const el = document.createElement("div");
  el.className = `toast ${kind}`;
  el.textContent = message;
  host.append(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transition = "opacity 0.2s ease";
    setTimeout(() => el.remove(), 220);
  }, duration);
}

function makeSvg(pathD) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const p = document.createElementNS(ns, "path");
  p.setAttribute("d", pathD);
  svg.append(p);
  return svg;
}

function speakText(text) {
  if (!("speechSynthesis" in window)) return;
  if (speechSynthesis.speaking) { speechSynthesis.cancel(); return; }
  const u = new SpeechSynthesisUtterance(String(text || "").replace(/[*_>#]/g, ""));
  u.lang = { ro: "ro-RO", en: "en-US", de: "de-DE" }[lang];
  u.rate = 0.96;
  speechSynthesis.speak(u);
}

function openConfirm(title, body, okLabel, onOk) {
  $("cfTitle").textContent = title;
  $("cfBody").textContent = body;
  $("cfCancel").textContent = t().jCancel;
  $("cfOk").textContent = okLabel;
  confirmCb = onOk;
  $("confirmDlg").showModal();
}

function touchVisit() {
  const d = ymd();
  if (!visits.includes(d)) {
    visits.push(d);
    visits = visits.slice(-120);
    store.set("visits", visits);
  }
}

function streakCount() {
  let n = 0;
  const d = new Date();
  if (!visits.includes(ymd(d))) d.setDate(d.getDate() - 1);
  while (visits.includes(ymd(d))) { n++; d.setDate(d.getDate() - 1); }
  return Math.max(n, 1);
}

/* ---------- Theme ---------- */
function applyTheme() {
  const isDark = themePref === "dark" || (themePref === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  const icon = isDark ? "☀" : "☾";
  $("themeBtn").textContent = icon;
  $("themeBtnSide").textContent = icon;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = isDark ? "#101a15" : "#f4f0e7";
  renderThemeSeg();
}
matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", () => { if (themePref === "auto") applyTheme(); });

/* ---------- Navigation ---------- */
function bindTabKeyboard(container) {
  if (!container || container.dataset.kbBound) return;
  container.dataset.kbBound = "1";
  container.addEventListener("keydown", (e) => {
    const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"];
    if (!keys.includes(e.key)) return;
    const tabs = [...container.querySelectorAll('[role="tab"]')];
    const idx = tabs.indexOf(document.activeElement);
    if (idx < 0) return;
    e.preventDefault();
    let next = idx;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (idx + 1) % tabs.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    tabs[next].focus();
    tabs[next].click();
  });
}

function renderNav() {
  const x = t();
  $("sideNav").replaceChildren(...NAV_ORDER.map((key) => {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.nav = key;
    b.className = "nav-item" + (activeView === key ? " active" : "");
    b.role = "tab";
    b.setAttribute("aria-selected", String(activeView === key));
    b.setAttribute("aria-controls", `view-${key}`);
    b.tabIndex = activeView === key ? 0 : -1;
    b.append(makeSvg(NAV_ICONS[key]), Object.assign(document.createElement("span"), { textContent: x.navFull[key] }));
    b.onclick = () => switchView(key);
    return b;
  }));

  $("bottomNav").replaceChildren(...NAV_ORDER.map((key) => {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.nav = key;
    b.className = "bnav-item" + (activeView === key ? " active" : "");
    b.role = "tab";
    b.setAttribute("aria-selected", String(activeView === key));
    b.setAttribute("aria-controls", `view-${key}`);
    b.tabIndex = activeView === key ? 0 : -1;
    b.append(makeSvg(NAV_ICONS[key]), Object.assign(document.createElement("span"), { textContent: x.nav[key] }));
    b.onclick = () => switchView(key);
    return b;
  }));
  bindTabKeyboard($("sideNav"));
  bindTabKeyboard($("bottomNav"));
}

function updateViewProgress() {
  const bar = $("viewProgress");
  if (!bar) return;
  const el = document.querySelector(`.view[data-view="${activeView}"]`);
  if (!el || activeView === "chat") { bar.style.width = "0%"; return; }
  const max = el.scrollHeight - el.clientHeight;
  const pct = max > 20 ? (el.scrollTop / max) * 100 : 0;
  bar.style.width = `${Math.max(0, Math.min(100, pct))}%`;
}

function switchView(view) {
  if (!NAV_ORDER.includes(view)) view = "home";
  activeView = view;
  document.querySelectorAll(".view").forEach((el) => {
    el.classList.toggle("active", el.dataset.view === view);
  });
  const pill = $("topSectionPill");
  if (pill) pill.textContent = `• ${t().nav[view]}`;
  renderNav();
  if (view === "home") renderHome();
  else if (view === "chat") { renderChatBar(); updateScrollUI(); }
  else if (view === "bible") renderBible();
  else if (view === "explore") renderExplore();
  else if (view === "plans") renderPlansView();
  else if (view === "journal") renderJournal();
  else if (view === "profile") renderProfile();
  updateViewProgress();
}

function askInChat(promptText) {
  switchView("chat");
  send(promptText);
}

function formatLocalReset(ms) {
  if (!ms) return "";
  try {
    const locale = lang === "ro" ? "ro-RO" : lang === "de" ? "de-DE" : "en-US";
    const timeStr = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(new Date(ms));
    return t().resetsAt(timeStr);
  } catch {
    return "";
  }
}

/* ---------- Cloud Sync (Premium cross-device) ---------- */
let cloudSyncPaused = Boolean(store.get("cloudSyncPaused", false));
let syncStatusState = { status: cloudSyncPaused ? "paused" : "idle", lastAt: lastSyncAt || null, error: null };
let chatClearedAt = Number(store.get("chatClearedAt", 0)) || 0;
let syncEpoch = 0;
let activeSyncAbort = null;

function makeMsgId() {
  return `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function isLegacyMsgId(id) {
  return typeof id === "string" && (id.startsWith("m-leg-") || id.startsWith("legacy_"));
}

function normalizeHistoryItem(m, fallbackTs, occ = 0) {
  if (!m || typeof m !== "object") return null;
  const role = m.role === "assistant" ? "assistant" : "user";
  const content = String(m.content || "").trim();
  if (!content) return null;
  const ts = Number.isFinite(Number(m.ts)) && Number(m.ts) > 0 ? Number(m.ts) : fallbackTs;
  const id = typeof m.id === "string" && m.id.trim()
    ? m.id.trim().slice(0, 64)
    : `legacy_${role}_${occ}_${content.slice(0, 48)}`;
  return { id, role, content, ts, ...(m.crisis ? { crisis: true } : {}), ...(m.offline ? { offline: true } : {}) };
}

function mergeChatHistories(localList, remoteList, clearedAtCutoff = chatClearedAt) {
  const byId = new Map();
  let seq = 0;
  for (const list of [localList || [], remoteList || []]) {
    const seenLeg = new Map();
    for (const raw of list) {
      if (!raw || !raw.content) continue;
      const role = raw.role === "assistant" ? "assistant" : "user";
      const legKey = `${role}|${String(raw.content).trim()}`;
      const occ = seenLeg.get(legKey) || 0;
      seenLeg.set(legKey, occ + 1);
      const m = normalizeHistoryItem(raw, seq + 1, occ);
      seq++;
      if (!m) continue;
      if (clearedAtCutoff && m.ts <= clearedAtCutoff) continue;
      const prev = byId.get(m.id);
      if (!prev || (m.ts && (!prev.ts || m.ts < prev.ts))) byId.set(m.id, m);
    }
  }
  const sorted = [...byId.values()].sort((a, b) => (a.ts - b.ts) || a.id.localeCompare(b.id));
  const deduped = [];
  for (const m of sorted) {
    const prev = deduped[deduped.length - 1];
    if (
      prev &&
      prev.role === m.role &&
      prev.content === m.content &&
      (isLegacyMsgId(prev.id) || isLegacyMsgId(m.id)) &&
      Math.abs((m.ts || 0) - (prev.ts || 0)) <= 2000
    ) {
      if (isLegacyMsgId(prev.id) && !isLegacyMsgId(m.id)) deduped[deduped.length - 1] = m;
      continue;
    }
    deduped.push(m);
  }
  return deduped.slice(-40);
}

function formatSyncDateTime(ms) {
  if (!ms) return "";
  try {
    const locale = lang === "ro" ? "ro-RO" : lang === "de" ? "de-DE" : "en-US";
    return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(ms));
  } catch {
    return "";
  }
}

function syncStatusMessage(reason) {
  if (reason === "offline") {
    return lang === "ro" ? "Offline — sincronizarea se va relua la revenirea conexiunii."
      : lang === "de" ? "Offline — Synchronisierung startet wieder bei Verbindung."
      : "Offline — sync will resume when you're back online.";
  }
  if (reason === "auth") {
    return lang === "ro" ? "Sesiune expirată — reconectează Premium pentru sincronizare."
      : lang === "de" ? "Sitzung abgelaufen — Premium für Sync erneut verbinden."
      : "Session expired — reconnect Premium to sync.";
  }
  if (reason === "syncing") {
    return lang === "ro" ? "Se sincronizează…" : lang === "de" ? "Synchronisiere…" : "Syncing…";
  }
  return lang === "ro" ? "Sincronizarea a eșuat. Verifică conexiunea și încearcă din nou."
    : lang === "de" ? "Synchronisierung fehlgeschlagen. Bitte erneut versuchen."
    : "Sync failed. Check your connection and try again.";
}

function applySyncedData(data) {
  if (!data || typeof data !== "object") return;
  let changed = false;
  if (Number(data.clearedAt) > chatClearedAt) {
    chatClearedAt = Number(data.clearedAt);
    store.set("chatClearedAt", chatClearedAt);
  }
  if (Array.isArray(data.history) || chatClearedAt > 0) {
    const mergedH = mergeChatHistories(history, Array.isArray(data.history) ? data.history : [], chatClearedAt);
    if (JSON.stringify(mergedH) !== JSON.stringify(history)) {
      history = mergedH;
      store.set("history", history);
      changed = true;
    }
  }
  if (Array.isArray(data.journal)) {
    const map = new Map();
    for (const n of journal) map.set(String(n.id), n);
    for (const n of data.journal) {
      const key = String(n.id);
      const prev = map.get(key);
      if (!prev || Number(n.updatedAt || n.ts || 0) >= Number(prev.updatedAt || prev.ts || 0)) map.set(key, n);
    }
    const merged = [...map.values()].sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 200);
    if (JSON.stringify(merged) !== JSON.stringify(journal)) { journal = merged; store.set("journal", journal); changed = true; }
  }
  if (Array.isArray(data.customVerses)) {
    const vMap = new Map();
    for (const v of customVerses) vMap.set(String(v.id), v);
    for (const v of data.customVerses) {
      const key = String(v.id);
      const prev = vMap.get(key);
      if (!prev || Number(v.updatedAt || v.ts || 0) >= Number(prev.updatedAt || prev.ts || 0)) vMap.set(key, v);
    }
    const mergedV = [...vMap.values()].sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 150);
    if (JSON.stringify(mergedV) !== JSON.stringify(customVerses)) { customVerses = mergedV; store.set("customVerses", customVerses); changed = true; }
  }
  if (Array.isArray(data.customCharacters)) {
    const cMap = new Map();
    for (const c of customCharacters) cMap.set(String(c.id), c);
    for (const c of data.customCharacters) {
      const key = String(c.id);
      const prev = cMap.get(key);
      if (!prev || Number(c.updatedAt || c.ts || 0) >= Number(prev.updatedAt || prev.ts || 0)) cMap.set(key, c);
    }
    const mergedC = [...cMap.values()].sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 100);
    if (JSON.stringify(mergedC) !== JSON.stringify(customCharacters)) { customCharacters = mergedC; store.set("customCharacters", customCharacters); changed = true; }
  }
  if (Array.isArray(data.visits)) {
    visits = [...new Set([...visits, ...data.visits])].sort().slice(-120);
    store.set("visits", visits);
  }
  if (data.readDays && typeof data.readDays === "object") {
    readDays = { ...readDays, ...data.readDays };
    store.set("readDays", readDays);
  }
  if (data.planDone && typeof data.planDone === "object") {
    for (const [k, arr] of Object.entries(data.planDone)) {
      if (Array.isArray(arr)) planDone[k] = [...new Set([...(planDone[k] || []), ...arr])].sort((a, b) => a - b);
    }
    store.set("planDone", planDone);
  }
  if (data.updatedAt) { lastSyncAt = data.updatedAt; store.set("lastSyncAt", lastSyncAt); syncStatusState.lastAt = lastSyncAt; }
  if (changed) {
    const w = $("welcome"); w.hidden = history.length > 0; $("chat").replaceChildren(w);
    restoreHistory();
    if (activeView === "home") renderHome();
    if (activeView === "explore") renderExplore();
    if (activeView === "journal") renderJournal();
    if (activeView === "plans") renderPlansView();
    if (activeView === "profile") renderProfile();
  }
}

async function pullCloudSync() {
  if (st.plan !== "premium") return { ok: false, reason: "auth" };
  if (cloudSyncPaused) return { ok: false, reason: "paused" };
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    syncStatusState = { ...syncStatusState, status: "offline", error: "offline" };
    if (activeView === "profile") renderProfile();
    return { ok: false, reason: "offline" };
  }
  const myEpoch = syncEpoch;
  syncStatusState = { ...syncStatusState, status: "syncing", error: null };
  if (activeView === "profile") renderProfile();
  try {
    const res = await api("/api/sync");
    if (myEpoch !== syncEpoch || cloudSyncPaused) return { ok: false, reason: "paused" };
    if (res.status === 401 || res.status === 403) {
      syncStatusState = { ...syncStatusState, status: "auth", error: "auth" };
      if (activeView === "profile") renderProfile();
      return { ok: false, reason: "auth" };
    }
    if (!res.ok) {
      syncStatusState = { ...syncStatusState, status: "error", error: `http_${res.status}` };
      if (activeView === "profile") renderProfile();
      return { ok: false, reason: "error" };
    }
    const j = await res.json();
    if (myEpoch !== syncEpoch || cloudSyncPaused) return { ok: false, reason: "paused" };
    if (j.data) applySyncedData(j.data);
    lastSyncAt = j.updatedAt || j.data?.updatedAt || Date.now();
    store.set("lastSyncAt", lastSyncAt);
    syncStatusState = { status: "ok", lastAt: lastSyncAt, error: null };
    if (activeView === "profile") renderProfile();
    return { ok: true, reason: "ok" };
  } catch {
    if (myEpoch !== syncEpoch || cloudSyncPaused) return { ok: false, reason: "paused" };
    const reason = (typeof navigator !== "undefined" && navigator.onLine === false) ? "offline" : "error";
    syncStatusState = { ...syncStatusState, status: reason, error: reason };
    if (activeView === "profile") renderProfile();
    return { ok: false, reason };
  }
}

async function pushCloudSync(replace = false, notify = false, explicitResume = false) {
  if (st.plan !== "premium") {
    if (notify) toast(syncStatusMessage("auth"), "err", 3000);
    return { ok: false, reason: "auth" };
  }
  if (cloudSyncPaused) {
    if (!explicitResume) return { ok: false, reason: "paused" };
    cloudSyncPaused = false;
    store.set("cloudSyncPaused", false);
  }
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    syncStatusState = { ...syncStatusState, status: "offline", error: "offline" };
    if (activeView === "profile") renderProfile();
    if (notify) toast(syncStatusMessage("offline"), "err", 3000);
    return { ok: false, reason: "offline" };
  }
  const myEpoch = syncEpoch;
  const startedAt = Date.now();
  activeSyncAbort?.abort();
  const ac = new AbortController();
  activeSyncAbort = ac;
  syncStatusState = { ...syncStatusState, status: "syncing", error: null };
  if (activeView === "profile") renderProfile();
  try {
    const res = await api("/api/sync", {
      history,
      clearedAt: chatClearedAt,
      journal,
      customVerses,
      customCharacters,
      visits,
      readDays,
      planDone,
      replace,
      clientSyncStartedAt: startedAt,
    }, ac.signal);
    if (myEpoch !== syncEpoch || cloudSyncPaused) return { ok: false, reason: "paused" };
    if (res.status === 409) {
      cloudSyncPaused = true;
      store.set("cloudSyncPaused", true);
      syncStatusState = { status: "paused", lastAt: null, error: null };
      if (activeView === "profile") renderProfile();
      return { ok: false, reason: "paused" };
    }
    if (res.status === 401 || res.status === 403) {
      syncStatusState = { ...syncStatusState, status: "auth", error: "auth" };
      if (activeView === "profile") renderProfile();
      if (notify) { toast(syncStatusMessage("auth"), "err", 3200); openRestore("email"); }
      return { ok: false, reason: "auth" };
    }
    if (!res.ok) {
      syncStatusState = { ...syncStatusState, status: "error", error: `http_${res.status}` };
      if (activeView === "profile") renderProfile();
      if (notify) toast(syncStatusMessage("error"), "err", 3000);
      return { ok: false, reason: "error" };
    }
    const j = await res.json();
    if (myEpoch !== syncEpoch || cloudSyncPaused) return { ok: false, reason: "paused" };
    if (j.data) applySyncedData(j.data);
    lastSyncAt = j.updatedAt || Date.now();
    store.set("lastSyncAt", lastSyncAt);
    st.hasCloudData = true;
    syncStatusState = { status: "ok", lastAt: lastSyncAt, error: null };
    if (activeView === "profile") renderProfile();
    if (activeView === "journal") renderJournal();
    if (notify) toast(t().syncedOk, "ok", 2200);
    return { ok: true, reason: "ok" };
  } catch (e) {
    if (e?.name === "AbortError" || myEpoch !== syncEpoch || cloudSyncPaused) return { ok: false, reason: "paused" };
    const reason = (typeof navigator !== "undefined" && navigator.onLine === false) ? "offline" : "error";
    syncStatusState = { ...syncStatusState, status: reason, error: reason };
    if (activeView === "profile") renderProfile();
    if (notify) toast(syncStatusMessage(reason), "err", 3000);
    return { ok: false, reason };
  } finally {
    if (activeSyncAbort === ac) activeSyncAbort = null;
  }
}

function scheduleCloudSync(replace = false) {
  if (st.plan !== "premium" || cloudSyncPaused) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => { pushCloudSync(replace, false); }, 1200);
}

async function deleteCloudData() {
  if (st.plan !== "premium" && !st.hasCloudData) return false;
  // Immediately pause auto-sync, cancel pending timers and abort any in-flight sync so data cannot re-upload!
  clearTimeout(syncTimer);
  syncEpoch++;
  activeSyncAbort?.abort();
  cloudSyncPaused = true;
  store.set("cloudSyncPaused", true);
  try {
    const res = await fetch("/api/sync", {
      method: "DELETE",
      headers: { "content-type": "application/json", ...(token ? { "x-nybc-token": token } : {}) },
    });
    if (!res.ok) {
      toast(syncStatusMessage(res.status === 401 || res.status === 403 ? "auth" : "error"), "err", 3000);
      return false;
    }
    lastSyncAt = null;
    st.hasCloudData = false;
    store.set("lastSyncAt", null);
    syncStatusState = { status: "paused", lastAt: null, error: null };
    if (activeView === "profile") renderProfile();
    if (activeView === "journal") renderJournal();
    toast(t().cloudDeleted, "ok", 2800);
    return true;
  } catch {
    toast(syncStatusMessage(navigator.onLine ? "error" : "offline"), "err", 3000);
    return false;
  }
}

/* ---------- API ---------- */
async function api(path, body, signal) {
  return fetch(path, {
    method: body === undefined ? "GET" : "POST",
    headers: { "content-type": "application/json", ...(token ? { "x-nybc-token": token } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });
}

async function refreshStatus() {
  try {
    const res = await api("/api/status");
    if (!res.ok) return;
    const j = await res.json();
    if (j.token) { token = j.token; store.set("token", token); }
    const wasPrem = st.plan === "premium";
    st = j;
    const isPro = st.plan === "premium";
    $("proBadge").hidden = !isPro;
    $("proBadgeSide").hidden = !isPro;
    renderQuota();
    if (isPro && !wasPrem) pullCloudSync();
    if (activeView === "profile") renderProfile();
  } catch {}
}

/* ---------- Safe Rich Text Formatter (pure DOM) ---------- */
const VERSE_RE = /\b((?:[1-3]\s+)?(?:Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|Samuel|Kings|Chronicles|Ezra|Nehemiah|Esther|Job|Psalms?|Proverbs|Ecclesiastes|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|Corinthians|Galatians|Ephesians|Philippians|Colossians|Thessalonians|Timothy|Titus|Philemon|Hebrews|James|Peter|Jude|Revelation|Geneza|Exodul|Psalmul|Psalmii|Proverbe|Isaia|Matei|Marcu|Luca|Ioan|Faptele|Romani|Corinteni|Galateni|Efeseni|Filipeni|Evrei|Iacov|Apocalipsa|Mose|Psalm|Sprüche|Jesaja|Matthäus|Markus|Lukas|Johannes|Römer|Korinther|Offenbarung)\s+\d{1,3}:\d{1,3}(?:[-–]\d{1,3})?)\b/g;

function openVerseReference(refStr) {
  const m = String(refStr || "").trim().match(/^(.+?)\s+(\d{1,3}):\d{1,3}/);
  if (m && typeof BIBLE_BOOKS !== "undefined" && Array.isArray(BIBLE_BOOKS)) {
    const rawBook = m[1].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
    const ch = Number(m[2]) || 1;
    const match = BIBLE_BOOKS.find((b) =>
      [b.en, b.ro, b.de, b.name, b.id].filter(Boolean).some((n) => {
        const norm = String(n).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        return norm === rawBook || norm.startsWith(rawBook) || rawBook.startsWith(norm);
      })
    );
    if (match) {
      bibleBook = match.id;
      bibleChapter = Math.max(1, Math.min(ch, match.chapters || ch));
      store.set("bibleBook", bibleBook);
      store.set("bibleChapter", bibleChapter);
      switchView("bible");
      return;
    }
  }
  exploreTab = "verses";
  verseQuery = refStr;
  switchView("explore");
  if ($("vSearch")) $("vSearch").value = refStr;
}

function appendVerseRefs(parent, text) {
  VERSE_RE.lastIndex = 0;
  let lastIdx = 0;
  let m;
  while ((m = VERSE_RE.exec(text)) !== null) {
    if (m.index > lastIdx) parent.append(document.createTextNode(text.slice(lastIdx, m.index)));
    const refText = m[1];
    const btn = Object.assign(document.createElement("button"), {
      type: "button",
      className: "verse-ref",
      textContent: refText,
      title: refText,
    });
    btn.onclick = () => openVerseReference(refText);
    parent.append(btn);
    lastIdx = VERSE_RE.lastIndex;
  }
  if (lastIdx < text.length) parent.append(document.createTextNode(text.slice(lastIdx)));
}

function appendInline(parent, text, allowTel = false) {
  const tokenRe = allowTel
    ? /(\*\*[^*]+\*\*|\*[^*\n]+\*|https:\/\/findahelpline\.com\S*|\b(?:0800\s*801\s*200|0800\s*111\s*0\s*111|0800\s*111\s*0\s*222|116\s*123|988|112|911|999)\b)/g
    : /(\*\*[^*]+\*\*|\*[^*\n]+\*|https:\/\/findahelpline\.com\S*)/g;
  let lastIdx = 0;
  let match;
  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIdx) appendVerseRefs(parent, text.slice(lastIdx, match.index));
    const tok = match[0];
    if (tok.startsWith("**") && tok.endsWith("**")) {
      const strong = document.createElement("strong");
      appendVerseRefs(strong, tok.slice(2, -2));
      parent.append(strong);
    } else if (tok.startsWith("*") && tok.endsWith("*")) {
      const em = document.createElement("em");
      appendVerseRefs(em, tok.slice(1, -1));
      parent.append(em);
    } else if (tok.startsWith("https://")) {
      const cleanUrl = tok.replace(/[.,)]+$/, "");
      const trail = tok.slice(cleanUrl.length);
      const a = Object.assign(document.createElement("a"), {
        href: cleanUrl, target: "_blank", rel: "noopener noreferrer", textContent: cleanUrl.replace(/^https:\/\//, ""),
      });
      parent.append(a);
      if (trail) parent.append(document.createTextNode(trail));
    } else if (allowTel && /^\d/.test(tok)) {
      const tel = tok.replace(/\s+/g, "");
      parent.append(Object.assign(document.createElement("a"), { href: `tel:${tel}`, textContent: tok }));
    }
    lastIdx = tokenRe.lastIndex;
  }
  if (lastIdx < text.length) appendVerseRefs(parent, text.slice(lastIdx));
}

function renderRichText(container, text, isCrisisCard = false) {
  container.replaceChildren();
  if (isCrisisCard) {
    container.append(Object.assign(document.createElement("div"), { className: "crisis-banner", textContent: "♥ " + t().crisisTag }));
  }
  const blocks = String(text || "").replace(/\r\n/g, "\n").split(/\n{2,}/);
  for (const rawBlock of blocks) {
    const block = rawBlock.trim();
    if (!block) continue;
    const lines = block.split("\n");
    if (lines.every((l) => /^\s*(?:•|-|\*)\s+/.test(l))) {
      const ul = document.createElement("ul");
      for (const l of lines) {
        const li = document.createElement("li");
        appendInline(li, l.replace(/^\s*(?:•|-|\*)\s+/, ""), isCrisisCard);
        ul.append(li);
      }
      container.append(ul);
    } else if (lines.every((l) => /^\s*>\s?/.test(l))) {
      const bq = document.createElement("blockquote");
      appendInline(bq, lines.map((l) => l.replace(/^\s*>\s?/, "")).join(" "), isCrisisCard);
      container.append(bq);
    } else {
      const p = document.createElement("p");
      lines.forEach((l, i) => { if (i > 0) p.append(document.createElement("br")); appendInline(p, l, isCrisisCard); });
      container.append(p);
    }
  }
}

/* ---------- 1. RENDER HOME ---------- */
function renderHome() {
  const x = t();
  const hr = new Date().getHours();
  const greet = hr < 12 ? x.morning : hr < 18 ? x.afternoon : x.evening;
  const locale = lang === "ro" ? "ro-RO" : lang === "de" ? "de-DE" : "en-US";
  $("hDate").textContent = new Date().toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" });
  $("hGreet").textContent = greet;
  $("hSub").textContent = x.homeSub;
  $("hMoodLabel").textContent = x.howFeel;
  $("hQuickLabel").textContent = x.quick;
  $("hReflLabel").textContent = x.reflection;

  // Streak card
  const now = new Date();
  const dow = (now.getDay() + 6) % 7;
  const mon = new Date(now);
  mon.setDate(now.getDate() - dow);
  const top = document.createElement("div");
  top.className = "streak-top";
  top.append(
    Object.assign(document.createElement("span"), { className: "streak-num", textContent: `🔥 ${x.streakDays(streakCount())}` }),
    Object.assign(document.createElement("span"), { className: "streak-lbl", textContent: x.streak })
  );
  const dots = document.createElement("div");
  dots.className = "week-dots";
  for (let i = 0; i < 7; i++) {
    const d = new Date(mon);
    d.setDate(mon.getDate() + i);
    const k = ymd(d);
    const done = visits.includes(k);
    dots.append(Object.assign(document.createElement("span"), {
      className: `wdot ${done ? "done" : ""} ${k === ymd() ? "today" : ""}`.trim(),
      textContent: done ? "✓" : x.wd[i],
    }));
  }
  $("hStreak").replaceChildren(top, dots);

  // Verse of the day — widget-style
  const v = VERSES[verseIdx % VERSES.length];
  const vHead = document.createElement("div");
  vHead.className = "votd-head";
  const vTools = document.createElement("div");
  vTools.className = "votd-tools";
  const listenBtn = Object.assign(document.createElement("button"), { type: "button", className: "votd-icon", textContent: `🔊 ${x.listen}` });
  listenBtn.onclick = () => speakText(`${v[lang]}. ${v.ref[lang]}. ${v.note?.[lang] || ""}`);
  const copyBtn = Object.assign(document.createElement("button"), { type: "button", className: "votd-icon", textContent: x.copy });
  copyBtn.onclick = async () => {
    const share = `“${v[lang]}” — ${v.ref[lang]}${v.note?.[lang] ? `\n\n${v.note[lang]}` : ""}\n\nNot Your Bible Chat`;
    try { await navigator.clipboard.writeText(share); toast(x.copied, "ok", 1800); } catch {}
  };
  const nextBtn = Object.assign(document.createElement("button"), { type: "button", className: "votd-icon", textContent: `↻ ${x.nextVerse}` });
  nextBtn.onclick = () => { verseIdx = (verseIdx + 1) % VERSES.length; renderHome(); };
  vTools.append(listenBtn, copyBtn, nextBtn);
  const label = Object.assign(document.createElement("small"), { textContent: x.votd });
  if (v.cat?.[lang]) label.title = v.cat[lang];
  vHead.append(label, vTools);

  const q = Object.assign(document.createElement("q"), { textContent: v[lang] });
  const kids = [vHead, q];
  if (v.note?.[lang]) {
    kids.push(Object.assign(document.createElement("p"), { className: "votd-note", textContent: v.note[lang] }));
  }
  const vFoot = document.createElement("div");
  vFoot.className = "votd-foot";
  const cite = Object.assign(document.createElement("cite"), {
    textContent: v.cat?.[lang] ? `${v.ref[lang]} · ${v.cat[lang]}` : v.ref[lang],
  });
  const explainBtn = Object.assign(document.createElement("button"), { type: "button", className: "btn sm", textContent: x.explain });
  explainBtn.onclick = () => askInChat(`${v.ref[lang]}: "${v[lang]}"\n\n${lang === "ro" ? "Explică-mi acest verset în context, cu blândețe și fără vinovăție." : lang === "de" ? "Erkläre mir diesen Vers im Kontext — warm und ohne Schuldgefühle." : "Explain this verse in context — warm, no guilt."}`);
  vFoot.append(cite, explainBtn);
  kids.push(vFoot);
  $("votd").replaceChildren(...kids);

  // Today's Journey — 0–100% visual progress across 3 real daily steps (zero new editorial text)
  const jCard = $("todayJourney");
  if (jCard) {
    const todayKey = ymd();
    const stepRead = !!readDays[todayKey];
    const stepJournal = journal.some((e) => {
      const ts = e.updatedAt || e.createdAt || e.ts || (e.date ? Date.parse(e.date) : 0);
      return ts ? ymd(new Date(ts)) === todayKey : String(e.date || "").slice(0, 10) === todayKey;
    });
    const stepChat = history.some((m) => m.role === "user" && m.ts && ymd(new Date(m.ts)) === todayKey);
    const steps = [
      { done: stepRead, label: x.reflection, fn: () => $("dailyCard")?.scrollIntoView({ behavior: "smooth", block: "center" }) },
      { done: stepJournal, label: x.nav.journal, fn: () => switchView("journal") },
      { done: stepChat, label: x.nav.chat, fn: () => switchView("chat") },
    ];
    const doneCount = steps.filter((s) => s.done).length;
    const pct = Math.round((doneCount / steps.length) * 100);
    const jHead = document.createElement("div");
    jHead.className = "journey-head";
    jHead.append(
      Object.assign(document.createElement("span"), { className: "journey-meta", textContent: `🔥 ${streakCount()} · ${doneCount}/${steps.length}` }),
      Object.assign(document.createElement("strong"), { className: "journey-pct", textContent: `${pct}%` })
    );
    const jTrack = document.createElement("div");
    jTrack.className = "journey-track";
    jTrack.setAttribute("role", "progressbar");
    jTrack.setAttribute("aria-valuenow", String(pct));
    jTrack.setAttribute("aria-valuemin", "0");
    jTrack.setAttribute("aria-valuemax", "100");
    const jFill = document.createElement("span");
    jFill.className = "journey-fill";
    jFill.style.width = `${pct}%`;
    jTrack.appendChild(jFill);

    const jSteps = document.createElement("div");
    jSteps.className = "journey-steps";
    steps.forEach((s, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "journey-step" + (s.done ? " done" : "");
      btn.append(
        Object.assign(document.createElement("span"), { className: "journey-check", textContent: s.done ? "✓" : String(idx + 1) }),
        Object.assign(document.createElement("span"), { className: "journey-lbl", textContent: s.label }),
        Object.assign(document.createElement("span"), { className: "journey-arr", textContent: s.done ? "" : "→" })
      );
      btn.onclick = s.fn;
      jSteps.appendChild(btn);
    });
    jCard.classList.toggle("complete", pct === 100);
    jCard.replaceChildren(jHead, jTrack, jSteps);
  }

  // Mood rail
  $("moodRail").replaceChildren(...MOODS.map((m) => {
    const b = Object.assign(document.createElement("button"), {
      type: "button",
      className: "mood-pill" + (selectedMood === m.id ? " active" : ""),
      textContent: `${m.emoji} ${m.label[lang]}`,
    });
    b.onclick = () => { selectedMood = selectedMood === m.id ? null : m.id; renderMoodDetail(); renderHome(); };
    return b;
  }));
  renderMoodDetail();

  // Quick actions 2x2
  const quickItems = [
    { ico: "💬", t: x.qAsk, s: x.qAskS, fn: () => switchView("chat") },
    { ico: "✨", t: x.qPray, s: x.qPrayS, fn: () => askInChat(x.prayPrompt) },
    { ico: "🔎", t: x.qVerse, s: x.qVerseS, fn: () => { exploreTab = "verses"; switchView("explore"); } },
    { ico: "🧠", t: x.qQuiz, s: x.qQuizS, fn: () => { exploreTab = "quiz"; switchView("explore"); } },
  ];
  $("quickGrid").replaceChildren(...quickItems.map((it) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "quick-tile";
    b.append(
      Object.assign(document.createElement("span"), { className: "quick-ico", textContent: it.ico }),
      Object.assign(document.createElement("strong"), { textContent: it.t }),
      Object.assign(document.createElement("small"), { textContent: it.s })
    );
    b.onclick = it.fn;
    return b;
  }));

  // Daily reflection
  const doy = Math.floor(Date.now() / 86400e3);
  const refl = DAILY_REFLECTIONS[doy % DAILY_REFLECTIONS.length];
  const isRead = !!readDays[ymd()];
  const acts = document.createElement("div");
  acts.className = "daily-acts";
  const askR = Object.assign(document.createElement("button"), { type: "button", className: "btn sm", textContent: x.explain });
  askR.onclick = () => askInChat(refl.prompt[lang]);
  const markR = Object.assign(document.createElement("button"), {
    type: "button", className: "btn ghost sm", textContent: isRead ? x.readDone : x.markRead, disabled: isRead,
  });
  markR.onclick = () => { readDays[ymd()] = true; store.set("readDays", readDays); scheduleCloudSync(); renderHome(); toast(x.readDone, "ok", 1800); };
  acts.append(askR, markR);

  $("dailyCard").replaceChildren(
    Object.assign(document.createElement("div"), { className: "daily-ref", textContent: refl.ref[lang] }),
    Object.assign(document.createElement("h3"), { className: "daily-title", textContent: refl.title[lang] }),
    Object.assign(document.createElement("p"), { className: "daily-body", textContent: refl.body[lang] }),
    Object.assign(document.createElement("div"), { className: "daily-prompt", textContent: refl.prompt[lang] }),
    acts
  );

  // 100% Eco Virtual Candle
  const litToday = candles.lastDay === ymd();
  const cCard = $("candleCard");
  if (cCard) {
    cCard.classList.toggle("lit", litToday);
    const left = document.createElement("div");
    left.className = "candle-left";
    const flame = Object.assign(document.createElement("div"), { className: "candle-flame", textContent: litToday ? "🕯️" : "✨" });
    flame.setAttribute("aria-hidden", "true");
    const info = document.createElement("div");
    info.append(
      Object.assign(document.createElement("h3"), { className: "card-h", textContent: x.candleTitle }),
      Object.assign(document.createElement("p"), { className: "candle-meta", textContent: candles.count > 0 ? `${x.candleSub} (${x.candleCount(candles.count)})` : x.candleSub })
    );
    left.append(flame, info);
    const cActs = document.createElement("div");
    cActs.className = "candle-acts";
    const cBtn = Object.assign(document.createElement("button"), {
      type: "button",
      className: litToday ? "btn ghost sm" : "btn sm",
      textContent: litToday ? x.candleLitBtn : `🕯️ ${x.candleBtn}`,
    });
    cBtn.onclick = () => {
      candles = { count: (candles.count || 0) + 1, lastDay: ymd() };
      store.set("candles", candles);
      renderHome();
      toast(x.candleToast, "ok", 2400);
    };
    cActs.append(cBtn);
    cCard.replaceChildren(left, cActs);
  }

  // Starters
  renderStarterButtons($("starters"));
}

function renderMoodDetail() {
  const box = $("moodDetail");
  const m = MOODS.find((item) => item.id === selectedMood);
  if (!m) { box.hidden = true; return; }
  const v = VERSES.find((item) => item.id === m.verseId) || VERSES[0];
  box.hidden = false;
  const cta = Object.assign(document.createElement("button"), { type: "button", className: "btn sm", textContent: t().explain });
  cta.onclick = () => askInChat(m.prompt[lang]);
  box.replaceChildren(
    Object.assign(document.createElement("q"), { textContent: v[lang] }),
    Object.assign(document.createElement("strong"), { textContent: v.ref[lang] }),
    Object.assign(document.createElement("p"), { className: "mood-note", textContent: v.note[lang] }),
    cta
  );
}

function renderStarterButtons(container) {
  container.replaceChildren(...t().starters.map((s) => {
    const b = Object.assign(document.createElement("button"), { type: "button", textContent: s });
    b.onclick = () => askInChat(s);
    return b;
  }));
}

/* ---------- 2. CHAT ---------- */
function renderChatBar() {
  const x = t();
  const curTone = store.get("tone", "playful");
  $("cBarTitle").textContent = "Not Your Bible Chat";
  $("cBarSub").textContent = x.chatSub;
  $("cToneChip").textContent = curTone === "gentle" ? `🤍 ${x.toneOpts[1]}` : `☕ ${x.toneOpts[0]}`;
  $("cExport").textContent = x.exportChat;
  $("cExport").disabled = history.length === 0;
  $("cNew").textContent = x.newChat;
  $("tTitle").textContent = x.title;
  $("tSub").textContent = x.sub;
  $("input").placeholder = x.placeholder;
  $("disc").textContent = x.disc;
  renderStarterButtons($("chatStarters"));
}

function renderQuota() {
  const x = t();
  const resetTxt = formatLocalReset(st.resetAt);
  const fill = (el) => {
    el.replaceChildren();
    if (st.plan === "premium") {
      el.textContent = x.leftP(st.remaining ?? 0) + ((st.remaining ?? 0) <= 5 && resetTxt ? ` · ${resetTxt}` : "");
      return;
    }
    if ((st.remaining ?? 0) > 0) {
      el.textContent = x.left(st.remaining);
      return;
    }
    el.append(x.noneLeft + (resetTxt ? ` ${resetTxt} · ` : " "));
    const b = Object.assign(document.createElement("b"), { textContent: x.unlock });
    b.onclick = openPaywall;
    el.append(b);
  };
  fill($("quota"));
  fill($("sideQuota"));
}

const reduceMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
function buzz(ms = 12) { try { if (!reduceMotion()) navigator.vibrate?.(ms); } catch {} }
function sparkBurst(el) {
  if (reduceMotion() || !el) return;
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (let i = 0; i < 10; i++) {
    const s = document.createElement("i");
    const a = (Math.PI * 2 * i) / 10 + Math.random() * 0.5, d = 22 + Math.random() * 22;
    s.className = "nybc-spark";
    s.style.left = cx + "px"; s.style.top = cy + "px";
    s.style.setProperty("--dx", Math.cos(a) * d + "px");
    s.style.setProperty("--dy", Math.sin(a) * d + "px");
    s.style.background = i % 2 ? "var(--accent)" : "var(--sage)";
    document.body.append(s);
    setTimeout(() => s.remove(), 750);
  }
}
function rippleAt(btn, e) {
  if (reduceMotion()) return;
  const r = btn.getBoundingClientRect();
  const size = Math.max(r.width, r.height);
  const d = document.createElement("span");
  d.className = "nybc-ripple";
  d.style.width = d.style.height = size + "px";
  d.style.left = ((e?.clientX ?? r.left + r.width / 2) - r.left - size / 2) + "px";
  d.style.top = ((e?.clientY ?? r.top + r.height / 2) - r.top - size / 2) + "px";
  btn.append(d);
  setTimeout(() => d.remove(), 600);
}
const msgTime = () => new Date().toLocaleTimeString(lang === "ro" ? "ro-RO" : lang === "de" ? "de-DE" : "en-GB", { hour: "2-digit", minute: "2-digit" });

function createMsgActions(getText, withTime = true) {
  const bar = document.createElement("div");
  bar.className = "msg-actions";
  const copyBtn = Object.assign(document.createElement("button"), { type: "button", className: "msg-act", textContent: t().copy });
  copyBtn.onclick = async () => {
    try { await navigator.clipboard.writeText(getText()); copyBtn.textContent = t().copied; setTimeout(() => { copyBtn.textContent = t().copy; }, 1600); } catch {}
  };
  const shareLabel = lang === "ro" ? "Distribuie" : lang === "de" ? "Teilen" : "Share";
  const shareBtn = Object.assign(document.createElement("button"), { type: "button", className: "msg-act", textContent: shareLabel });
  shareBtn.onclick = async () => {
    const txt = getText();
    try {
      if (navigator.share) { await navigator.share({ title: "Not Your Bible Chat", text: txt }); return; }
      await navigator.clipboard.writeText(txt);
      toast(t().copied, "ok", 1800);
    } catch {}
  };
  const saveBtn = Object.assign(document.createElement("button"), { type: "button", className: "msg-act", textContent: t().saveToJournal });
  saveBtn.onclick = () => {
    journal.unshift({ id: Date.now(), ts: Date.now(), cat: "chat", text: getText() });
    store.set("journal", journal);
    scheduleCloudSync();
    toast(t().savedToJournal, "ok", 2200);
    sparkBurst(saveBtn); buzz();
  };
  const reactBtn = Object.assign(document.createElement("button"), { type: "button", className: "msg-act react", textContent: "♡" });
  reactBtn.setAttribute("aria-pressed", "false");
  reactBtn.onclick = () => {
    const on = reactBtn.getAttribute("aria-pressed") !== "true";
    reactBtn.setAttribute("aria-pressed", String(on));
    reactBtn.classList.toggle("on", on);
    reactBtn.textContent = on ? "♥" : "♡";
    if (on) { sparkBurst(reactBtn); buzz(); }
  };
  bar.append(copyBtn, shareBtn, saveBtn, reactBtn);
  if (withTime) bar.append(Object.assign(document.createElement("span"), { className: "msg-time", textContent: msgTime() }));
  return bar;
}

function addMsg(role, text, cls = "", crisis = false, animate = true) {
  $("welcome").hidden = true;
  const wrap = document.createElement("div");
  wrap.className = `msg ${role} ${cls} ${crisis ? "crisis" : ""} ${animate ? "enter" : ""}`.trim();
  const b = document.createElement("div");
  b.className = "bubble";
  if (role === "bot" && cls !== "typing" && cls !== "err") {
    renderRichText(b, text, crisis);
    wrap.append(b, createMsgActions(() => text, animate));
  } else {
    b.textContent = text;
    wrap.append(b);
    if (role === "user" && animate) wrap.append(Object.assign(document.createElement("span"), { className: "msg-time-solo", textContent: msgTime() }));
  }
  $("chat").append(wrap);
  $("chat").scrollTop = $("chat").scrollHeight;
  updateScrollUI();
  return b;
}

function renderTypingBubble(bubble, text) {
  const dots = document.createElement("span");
  dots.className = "typing-dots";
  dots.setAttribute("aria-hidden", "true");
  dots.append(document.createElement("i"), document.createElement("i"), document.createElement("i"));
  bubble.replaceChildren(document.createTextNode(text), dots);
}

function syncSendReady() {
  const btn = $("send");
  const inp = $("input");
  if (!btn || !inp) return;
  btn.classList.toggle("is-ready", !busy && inp.value.trim().length > 0);
}

function setBusy(on) {
  busy = on;
  const btn = $("send");
  btn.classList.toggle("stop", on);
  btn.textContent = on ? "■" : "➤";
  document.querySelector(".composer")?.classList.toggle("busy", on);
  btn.disabled = false;
  syncSendReady();
}

function normSearch(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function findOfflineAnswer(query) {
  const words = normSearch(query)
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  let best = null;
  const consider = (score, text) => {
    if (score > 0 && (!best || score > best.score)) best = { score, text };
  };

  for (const qa of TABOO_QAS) {
    const hay = normSearch(`${qa.q[lang] || ""} ${qa.a[lang] || ""}`);
    const hits = words.reduce((acc, w) => acc + (hay.includes(w) ? 2 : 0), 0);
    consider(hits, `**${qa.q[lang]}**\n\n${qa.a[lang]}`);
  }

  for (const v of VERSES) {
    const hay = normSearch(`${v.ref[lang] || ""} ${v[lang] || ""} ${v.cat[lang] || ""} ${v.note[lang] || ""}`);
    const hits = words.reduce((acc, w) => acc + (hay.includes(w) ? 1.5 : 0), 0);
    consider(hits, `**${v.ref[lang]}**\n“${v[lang]}”\n\n${v.note[lang]}`);
  }

  for (const v of customVerses) {
    const hay = normSearch(`${v.ref} ${v.text} ${v.note || ""}`);
    const hits = words.reduce((acc, w) => acc + (hay.includes(w) ? 1.5 : 0), 0);
    consider(hits, `**${v.ref}**\n“${v.text}”${v.note ? `\n\n${v.note}` : ""}`);
  }

  for (const plan of PLANS) {
    for (const d of plan.days) {
      const hay = normSearch(`${plan.title[lang] || ""} ${d.title[lang] || ""} ${d.body[lang] || ""} ${d.ref || ""}`);
      const hits = words.reduce((acc, w) => acc + (hay.includes(w) ? 1 : 0), 0);
      consider(hits, `**${d.title[lang]}** (${d.ref})\n\n${d.body[lang]}`);
    }
  }

  if (!best && VERSES.length) {
    const v = VERSES[verseIdx % VERSES.length];
    best = { score: 0, text: `**${v.ref[lang]}**\n“${v[lang]}”\n\n${v.note[lang]}` };
  }
  return best ? `${best.text}\n\n_${t().offlineNote}_` : null;
}

async function send(text) {
  text = (text || "").trim();
  if (!text || busy) return;
  if (navigator.onLine && st.plan !== "premium" && (st.remaining ?? 1) <= 0) return openPaywall();
  setBusy(true);
  $("input").value = ""; autoGrow(); updateCharCount(); syncSendReady();
  history.push({ id: makeMsgId(), role: "user", content: text, ts: Date.now() });
  addMsg("user", text);
  const bubble = addMsg("bot", "", "typing");
  const wrap = bubble.parentElement;
  let acc = "";
  let isCrisisResp = false;
  const ac = new AbortController();
  activeAbort = ac;
  const quips = t().thinking;
  let qi = Math.floor(Math.random() * quips.length);
  renderTypingBubble(bubble, quips[qi]);
  const qTimer = setInterval(() => { if (!acc) { qi = (qi + 1) % quips.length; renderTypingBubble(bubble, quips[qi]); } }, 1700);

  const deliverOffline = () => {
    const localReply = findOfflineAnswer(text);
    if (!localReply) return false;
    wrap.classList.add("offline");
    renderRichText(bubble, localReply, false);
    wrap.append(createMsgActions(() => localReply));
    history.push({ id: makeMsgId(), role: "assistant", content: localReply, ts: Date.now(), offline: true });
    store.set("history", history.slice(-40));
    return true;
  };

  try {
    if (!navigator.onLine) {
      if (deliverOffline()) return;
      throw new Error("offline");
    }
    const res = await api("/api/chat", {
      messages: history.slice(-14).map(({ role, content }) => ({ role, content })),
      lang,
      denomination: store.get("denom", ""),
      translation: store.get("trans", ""),
      tone: store.get("tone", "playful"),
    }, ac.signal);

    if (res.status === 429) { wrap.remove(); history.pop(); await refreshStatus(); openPaywall(); return; }
    if (res.status === 401) { token = null; store.set("token", null); await refreshStatus(); throw new Error("auth"); }
    if (!res.ok || !res.body) throw new Error("http " + res.status);

    isCrisisResp = res.headers.get("x-nybc-crisis") === "1";
    if (isCrisisResp) wrap.classList.add("crisis");
    wrap.classList.add("streaming");
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      acc += dec.decode(value, { stream: true });
      const near = $("chat").scrollHeight - $("chat").scrollTop - $("chat").clientHeight < 90;
      renderRichText(bubble, acc, isCrisisResp);
      if (near) $("chat").scrollTop = $("chat").scrollHeight;
      else $("jumpBtn").classList.add("pulse");
    }
    if (!acc.trim()) throw new Error("empty");
    wrap.append(createMsgActions(() => acc));
    history.push({ id: makeMsgId(), role: "assistant", content: acc, ts: Date.now(), crisis: isCrisisResp });
    store.set("history", history.slice(-40));
    scheduleCloudSync();
    const remHdr = res.headers.get("x-nybc-remaining");
    if (!isCrisisResp) {
      if (remHdr !== null && !Number.isNaN(Number(remHdr))) { st.remaining = Number(remHdr); renderQuota(); }
      else await refreshStatus();
    }
  } catch (e) {
    if (e?.name === "AbortError") {
      if (acc.trim()) {
        wrap.append(createMsgActions(() => acc));
        history.push({ id: makeMsgId(), role: "assistant", content: acc, ts: Date.now(), crisis: isCrisisResp });
        store.set("history", history.slice(-40));
      } else { wrap.remove(); history.pop(); }
    } else if (!acc.trim() && (!navigator.onLine || e?.name === "TypeError")) {
      if (!deliverOffline()) {
        history.pop();
        bubble.textContent = t().errOffline;
        wrap.classList.add("err");
      }
    } else {
      history.pop();
      bubble.textContent = navigator.onLine ? t().errGeneric : t().errOffline;
      wrap.classList.add("err");
    }
  } finally {
    clearInterval(qTimer);
    activeAbort = null;
    wrap?.classList.remove("typing", "streaming");
    $("jumpBtn").classList.remove("pulse");
    setBusy(false);
    renderQuota();
    renderChatBar();
    updateScrollUI();
  }
}

function restoreHistory() {
  for (const m of history) addMsg(m.role === "user" ? "user" : "bot", m.content, m.offline ? "offline" : "", !!m.crisis, false);
}
function autoGrow() { const i = $("input"); i.style.height = "auto"; i.style.height = Math.min(i.scrollHeight, 140) + "px"; }
function updateCharCount() {
  const el = $("charCount");
  const n = $("input").value.length;
  el.hidden = n < 1400;
  if (!el.hidden) { el.textContent = `${n}/2000`; el.classList.toggle("warn", n >= 1850); }
}
function updateScrollUI() {
  const c = $("chat");
  const max = c.scrollHeight - c.clientHeight;
  const pct = max > 0 ? (c.scrollTop / max) * 100 : 0;
  $("chatProgress").style.width = `${Math.max(0, Math.min(100, pct))}%`;
  $("jumpBtn").classList.toggle("visible", max > 80 && max - c.scrollTop > 160);
}

/* ---------- 3. EXPLORE VIEW ---------- */
function renderExplore() {
  const x = t();
  $("eEyebrow").textContent = x.exEyebrow;
  $("eTitle").textContent = x.exTitle;
  $("exploreTabs").replaceChildren(...["verses", "qa", "quiz", "characters", "share"].map((tab) => {
    const b = Object.assign(document.createElement("button"), {
      type: "button", className: exploreTab === tab ? "active" : "", textContent: x.exTabs[tab],
    });
    b.onclick = () => { exploreTab = tab; renderExplore(); };
    return b;
  }));

  const body = $("exploreBody");
  body.replaceChildren();

  if (exploreTab === "verses") {
    const topBar = document.createElement("div");
    topBar.className = "explore-toolbar";
    const searchWrap = document.createElement("div");
    searchWrap.className = "search-wrap";
    const inp = Object.assign(document.createElement("input"), {
      type: "search", placeholder: x.exSearch, value: verseQuery,
    });
    inp.oninput = () => { verseQuery = inp.value; renderVerseGrid(grid); };
    searchWrap.append(inp);

    const addBtn = Object.assign(document.createElement("button"), {
      type: "button",
      className: "btn sm" + (verseFormOpen ? " ghost" : ""),
      textContent: verseFormOpen ? x.jCancel : x.addVerseBtn,
    });
    addBtn.onclick = () => {
      verseFormOpen = !verseFormOpen;
      if (!verseFormOpen) editingVerseId = null;
      renderExplore();
    };
    topBar.append(searchWrap, addBtn);

    const tags = ["all", ...(customVerses.length ? ["mine"] : []), ...new Set(VERSES.map((v) => v.tag))];
    const rail = document.createElement("div");
    rail.className = "filter-rail";
    for (const tag of tags) {
      const sample = VERSES.find((v) => v.tag === tag);
      const label = tag === "all" ? x.all : tag === "mine" ? `${x.vMine} (${customVerses.length})` : (sample?.cat[lang] || tag);
      const p = Object.assign(document.createElement("button"), {
        type: "button", className: "filter-pill" + (verseFilter === tag ? " active" : ""), textContent: label,
      });
      p.onclick = () => { verseFilter = tag; renderExplore(); };
      rail.append(p);
    }

    const grid = document.createElement("div");
    grid.className = "cards-grid";
    renderVerseGrid(grid);

    if (verseFormOpen) {
      const editing = editingVerseId ? customVerses.find((v) => v.id === editingVerseId) : null;
      const form = document.createElement("form");
      form.className = "editorial-card inline-crud-form";
      const refInp = Object.assign(document.createElement("input"), {
        type: "text", maxlength: 80, required: true, placeholder: x.vRefPh, value: editing?.ref || "",
      });
      const txtInp = Object.assign(document.createElement("textarea"), {
        rows: 2, maxlength: 1000, required: true, placeholder: x.vTextPh, value: editing?.text || "",
      });
      const noteInp = Object.assign(document.createElement("input"), {
        type: "text", maxlength: 500, placeholder: x.vNotePh, value: editing?.note || "",
      });
      const acts = document.createElement("div");
      acts.className = "row";
      const saveBtn = Object.assign(document.createElement("button"), {
        type: "submit", className: "btn sm", textContent: editing ? x.jUpdate : x.vSave,
      });
      const cancelBtn = Object.assign(document.createElement("button"), {
        type: "button", className: "btn ghost sm", textContent: x.jCancel,
      });
      cancelBtn.onclick = () => { verseFormOpen = false; editingVerseId = null; renderExplore(); };
      acts.append(saveBtn, cancelBtn);
      form.append(refInp, txtInp, noteInp, acts);
      form.onsubmit = (e) => {
        e.preventDefault();
        const ref = refInp.value.trim();
        const text = txtInp.value.trim();
        const note = noteInp.value.trim();
        if (!ref || !text) return;
        if (editing) {
          editing.ref = ref;
          editing.text = text;
          editing.note = note;
        } else {
          customVerses.unshift({ id: Date.now(), ts: Date.now(), ref, text, note });
        }
        store.set("customVerses", customVerses);
        scheduleCloudSync();
        verseFormOpen = false;
        editingVerseId = null;
        toast(x.vSaved, "ok", 1800);
        renderExplore();
      };
      body.append(topBar, form, rail, grid);
      refInp.focus();
      return;
    }

    body.append(topBar, rail, grid);
    return;
  }

  if (exploreTab === "characters") {
    renderCharactersTab(body);
    return;
  }

  if (exploreTab === "qa") {
    const stack = document.createElement("div");
    stack.className = "qa-stack";
    for (const item of TABOO_QAS) {
      const det = document.createElement("details");
      det.className = "editorial-card qa-card";
      const sum = Object.assign(document.createElement("summary"), { textContent: item.q[lang] });
      const p = Object.assign(document.createElement("p"), { textContent: item.a[lang] });
      const btn = Object.assign(document.createElement("button"), { type: "button", className: "btn sm", textContent: x.explain });
      btn.onclick = () => askInChat(item.q[lang]);
      det.append(sum, p, btn);
      stack.append(det);
    }
    body.append(stack);
    return;
  }

  if (exploreTab === "share") {
    const stack = document.createElement("div");
    stack.className = "share-stack";

    // 1. Optimistic Oracle
    const oracleCard = document.createElement("article");
    oracleCard.className = "editorial-card oracle-card";
    const thought = ORACLE_THOUGHTS[oracleIdx % ORACLE_THOUGHTS.length][lang];
    const oActs = document.createElement("div");
    oActs.className = "row";
    const nextO = Object.assign(document.createElement("button"), { type: "button", className: "btn sm", textContent: `↻ ${x.oracleNext}` });
    nextO.onclick = () => { oracleIdx = (oracleIdx + 1) % ORACLE_THOUGHTS.length; renderExplore(); };
    const copyO = Object.assign(document.createElement("button"), { type: "button", className: "btn ghost sm", textContent: x.copy });
    copyO.onclick = async () => { try { await navigator.clipboard.writeText(`“${thought}”\n— Not Your Bible Chat`); toast(x.copied, "ok", 1800); } catch {} };
    const askO = Object.assign(document.createElement("button"), { type: "button", className: "btn ghost sm", textContent: x.explain });
    askO.onclick = () => askInChat(thought);
    oActs.append(nextO, copyO, askO);
    oracleCard.append(
      Object.assign(document.createElement("p"), { className: "eyebrow", textContent: x.oracleEyebrow }),
      Object.assign(document.createElement("blockquote"), { className: "oracle-quote", textContent: `“${thought}”` }),
      oActs
    );

    // 2. Honorary Certificate PNG Generator
    const certCard = document.createElement("article");
    certCard.className = "editorial-card";
    const activeCert = CERTIFICATE_TITLES.find((c) => c.id === certTitleId) || CERTIFICATE_TITLES[0];
    const displayName = certName.trim() || x.certNamePh;
    const serial = `NYBC-${new Date().getFullYear()}-${String((displayName.length * 37 + CERTIFICATE_TITLES.indexOf(activeCert) * 19) % 900 + 100)}`;

    const grid = document.createElement("div");
    grid.className = "cert-grid";

    const controls = document.createElement("div");
    controls.className = "cert-controls";
    const nameLbl = document.createElement("label");
    nameLbl.textContent = x.certNameLbl;
    const nameInp = Object.assign(document.createElement("input"), { type: "text", maxlength: 48, placeholder: x.certNamePh, value: certName });
    nameInp.oninput = () => {
      certName = nameInp.value;
      const nm = certName.trim() || x.certNamePh;
      previewName.textContent = nm;
    };
    nameLbl.append(nameInp);

    const rankLbl = document.createElement("label");
    rankLbl.textContent = x.certRankLbl;
    const rankSel = document.createElement("select");
    for (const c of CERTIFICATE_TITLES) {
      rankSel.append(Object.assign(document.createElement("option"), { value: c.id, textContent: c.title[lang], selected: c.id === activeCert.id }));
    }
    rankSel.onchange = () => { certTitleId = rankSel.value; renderExplore(); };
    rankLbl.append(rankSel);

    const cBtns = document.createElement("div");
    cBtns.className = "row";
    const pngBtn = Object.assign(document.createElement("button"), { type: "button", className: "btn sm", textContent: `⬇ ${x.certPng}` });
    pngBtn.onclick = () => downloadCertificatePng(activeCert, certName.trim() || x.certNamePh, serial, x);
    const shareBtn = Object.assign(document.createElement("button"), { type: "button", className: "btn ghost sm", textContent: x.certShare });
    shareBtn.onclick = async () => {
      const txt = `✦ ${activeCert.title[lang]}\n${certName.trim() || x.certNamePh}\n\n${activeCert.desc[lang]}\n— ${x.certIssuedBy} (${serial})`;
      try { await navigator.clipboard.writeText(txt); toast(x.copied, "ok", 1800); } catch {}
    };
    cBtns.append(pngBtn, shareBtn);
    controls.append(nameLbl, rankLbl, cBtns);

    const preview = document.createElement("div");
    preview.className = "cert-preview";
    const previewName = Object.assign(document.createElement("div"), { className: "cert-name", textContent: displayName });
    preview.append(
      Object.assign(document.createElement("span"), { className: "cert-seal", textContent: `✦ ${serial}` }),
      Object.assign(document.createElement("h3"), { className: "cert-title", textContent: activeCert.title[lang] }),
      previewName,
      Object.assign(document.createElement("p"), { className: "cert-desc", textContent: activeCert.desc[lang] }),
      Object.assign(document.createElement("div"), { className: "cert-foot", textContent: x.certIssuedBy })
    );

    grid.append(controls, preview);
    certCard.append(
      Object.assign(document.createElement("p"), { className: "eyebrow", textContent: x.certEyebrow }),
      Object.assign(document.createElement("h2"), { className: "card-h", textContent: x.certTitle }),
      grid
    );

    stack.append(oracleCard, certCard);
    body.append(stack);
    return;
  }

  // Quiz
  const box = document.createElement("div");
  box.className = "editorial-card quiz-box";
  const hasDiff = TRIVIA.some((item) => item.difficulty);
  const poolIndices = TRIVIA.map((item, i) => ({ item, i }))
    .filter(({ item }) => !hasDiff || quizDiff === "all" || item.difficulty === quizDiff)
    .map(({ i }) => i);

  if (!quiz) {
    const modeSeg = document.createElement("div");
    modeSeg.className = "segmented quiz-mode-seg";
    [
      { id: "five", label: x.quizFive },
      { id: "all", label: x.quizAll(poolIndices.length) },
    ].forEach((m) => {
      const b = Object.assign(document.createElement("button"), {
        type: "button", className: quizMode === m.id ? "active" : "", textContent: m.label,
      });
      b.onclick = () => { quizMode = m.id; renderExplore(); };
      modeSeg.append(b);
    });

    const startBtn = Object.assign(document.createElement("button"), {
      type: "button", className: "btn", textContent: x.quizStart, disabled: poolIndices.length === 0,
    });
    startBtn.onclick = () => {
      const idx = [...poolIndices];
      for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
      const take = quizMode === "all" ? idx : idx.slice(0, Math.min(5, idx.length));
      quiz = { order: take, i: 0, score: 0, ans: null, res: [], done: false };
      renderExplore();
    };
    box.append(
      Object.assign(document.createElement("h2"), { className: "card-h", textContent: x.exTabs.quiz }),
      Object.assign(document.createElement("p"), { className: "sub", textContent: x.quizSub })
    );
    if (hasDiff) {
      const diffRail = document.createElement("div");
      diffRail.className = "filter-rail";
      for (const d of ["all", "easy", "medium", "hard"]) {
        const b = Object.assign(document.createElement("button"), {
          type: "button", className: "filter-pill" + (quizDiff === d ? " active" : ""), textContent: x.quizDiffs[d],
        });
        b.onclick = () => { quizDiff = d; renderExplore(); };
        diffRail.append(b);
      }
      box.append(diffRail);
    }
    const startRow = document.createElement("div");
    startRow.className = "row quiz-start-row";
    startRow.append(modeSeg, startBtn);
    box.append(startRow);
  } else if (quiz.done) {
    const again = Object.assign(document.createElement("button"), { type: "button", className: "btn", textContent: x.quizAgain });
    again.onclick = () => { quiz = null; renderExplore(); };
    box.append(
      Object.assign(document.createElement("h2"), { className: "page-title", textContent: `${quiz.score} / ${quiz.order.length}` }),
      Object.assign(document.createElement("p"), { className: "sub", textContent: x.quizScore(quiz.score, quiz.order.length) }),
      again
    );
  } else {
    const item = TRIVIA[quiz.order[quiz.i]];
    const statusRow = document.createElement("div");
    statusRow.className = "quiz-status-row";
    statusRow.append(
      Object.assign(document.createElement("span"), { className: "quiz-counter", textContent: x.quizProgress(quiz.i + 1, quiz.order.length) }),
      Object.assign(document.createElement("span"), { className: "pill-tag", textContent: x.quizLiveScore(quiz.score) })
    );
    const prog = document.createElement("div");
    prog.className = "quiz-prog";
    quiz.order.forEach((_, k) => {
      const dot = document.createElement("i");
      if (k < quiz.i) dot.className = quiz.res[k] ? "ok" : "bad";
      else if (k === quiz.i) dot.className = "cur";
      prog.append(dot);
    });
    const opts = document.createElement("div");
    opts.className = "quiz-opts";
    item.opts[lang].forEach((optText, k) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "quiz-opt";
      b.textContent = `${String.fromCharCode(65 + k)}. ${optText}`;
      if (quiz.ans !== null) {
        b.disabled = true;
        if (k === item.correct) b.classList.add("ok");
        else if (k === quiz.ans) b.classList.add("bad");
      }
      b.onclick = () => {
        if (quiz.ans !== null) return;
        quiz.ans = k;
        const ok = k === item.correct;
        quiz.res[quiz.i] = ok;
        if (ok) quiz.score++;
        renderExplore();
      };
      opts.append(b);
    });
    box.append(statusRow, prog, Object.assign(document.createElement("h3"), { className: "quiz-q", textContent: item.q[lang] }), opts);
    if (quiz.ans !== null) {
      box.append(Object.assign(document.createElement("div"), { className: "quiz-exp", textContent: item.explain[lang] }));
      const next = Object.assign(document.createElement("button"), {
        type: "button", className: "btn", textContent: quiz.i + 1 >= quiz.order.length ? x.quizFinish : x.quizNext,
      });
      next.onclick = () => { quiz.ans = null; quiz.i++; if (quiz.i >= quiz.order.length) quiz.done = true; renderExplore(); };
      box.append(next);
    }
  }
  body.append(box);
}

function renderCharactersTab(body) {
  const x = t();
  const topBar = document.createElement("div");
  topBar.className = "explore-toolbar";
  const searchWrap = document.createElement("div");
  searchWrap.className = "search-wrap";
  const inp = Object.assign(document.createElement("input"), {
    type: "search", placeholder: x.charSearch, value: charQuery,
  });
  const grid = document.createElement("div");
  grid.className = "cards-grid";
  inp.oninput = () => { charQuery = inp.value; fillChars(); };
  searchWrap.append(inp);

  const addBtn = Object.assign(document.createElement("button"), {
    type: "button",
    className: "btn sm" + (charFormOpen ? " ghost" : ""),
    textContent: charFormOpen ? x.jCancel : x.addCharBtn,
  });
  addBtn.onclick = () => {
    charFormOpen = !charFormOpen;
    if (!charFormOpen) editingCharId = null;
    renderExplore();
  };
  topBar.append(searchWrap, addBtn);

  const fillChars = () => {
    const q = normSearch(charQuery.trim());
    const editorial = CHARACTERS.map((c) => ({
      custom: false,
      name: c.name?.[lang] || c.name?.en || "",
      role: c.role?.[lang] || c.role?.en || "",
      summary: c.summary?.[lang] || c.summary?.en || "",
      ref: Array.isArray(c.refs) ? c.refs.join(" · ") : "",
      prompt: c.prompt?.[lang] || c.prompt?.en || "",
    }));
    const personal = customCharacters.map((c) => ({
      custom: true,
      id: c.id,
      name: c.name,
      role: c.role || "",
      summary: c.summary || "",
      ref: c.ref || "",
      prompt: "",
    }));
    const combined = [...personal, ...editorial].filter((c) =>
      !q || normSearch(`${c.name} ${c.role} ${c.summary} ${c.ref}`).includes(q)
    );
    if (!combined.length) {
      grid.replaceChildren(Object.assign(document.createElement("div"), { className: "empty-state", textContent: q ? x.noResults : x.charEmpty }));
      return;
    }
    grid.replaceChildren(...combined.map((c) => {
      const card = document.createElement("article");
      card.className = "editorial-card verse-card";
      const top = document.createElement("div");
      top.className = "v-card-top";
      top.append(Object.assign(document.createElement("span"), { className: "pill-tag", textContent: c.role || (c.custom ? x.myCharTag : x.exTabs.characters) }));
      if (c.custom) {
        const acts = document.createElement("div");
        acts.className = "note-acts";
        const editBtn = Object.assign(document.createElement("button"), { type: "button", className: "chip sm", textContent: x.jEdit });
        editBtn.onclick = () => { editingCharId = c.id; charFormOpen = true; renderExplore(); };
        const delBtn = Object.assign(document.createElement("button"), { type: "button", className: "chip sm", textContent: x.jDel });
        delBtn.onclick = () => openConfirm(x.cDelTitle, x.cDelBody, x.jDel, () => {
          customCharacters = customCharacters.filter((item) => item.id !== c.id);
          store.set("customCharacters", customCharacters);
          scheduleCloudSync(true);
          renderExplore();
        });
        acts.append(editBtn, delBtn);
        top.append(acts);
      }
      const foot = document.createElement("div");
      foot.className = "v-foot";
      const chatBtn = Object.assign(document.createElement("button"), { type: "button", className: "btn sm", textContent: x.explain });
      chatBtn.onclick = () => askInChat(c.prompt || `${c.name}${c.ref ? ` (${c.ref})` : ""}`);
      foot.append(Object.assign(document.createElement("strong"), { textContent: c.ref || "" }), chatBtn);
      card.append(top, Object.assign(document.createElement("h3"), { className: "card-h", textContent: c.name }));
      if (c.summary) card.append(Object.assign(document.createElement("p"), { className: "v-note", textContent: c.summary }));
      card.append(foot);
      return card;
    }));
  };

  fillChars();
  if (charFormOpen) {
    const editing = editingCharId ? customCharacters.find((c) => c.id === editingCharId) : null;
    const form = document.createElement("form");
    form.className = "editorial-card inline-crud-form";
    const nameInp = Object.assign(document.createElement("input"), { type: "text", maxlength: 80, required: true, placeholder: x.cNamePh, value: editing?.name || "" });
    const roleInp = Object.assign(document.createElement("input"), { type: "text", maxlength: 120, placeholder: x.cRolePh, value: editing?.role || "" });
    const sumInp = Object.assign(document.createElement("textarea"), { rows: 2, maxlength: 800, placeholder: x.cSummaryPh, value: editing?.summary || "" });
    const refInp = Object.assign(document.createElement("input"), { type: "text", maxlength: 120, placeholder: x.cRefPh, value: editing?.ref || "" });
    const acts = document.createElement("div");
    acts.className = "row";
    const saveBtn = Object.assign(document.createElement("button"), { type: "submit", className: "btn sm", textContent: editing ? x.jUpdate : x.cSave });
    const cancelBtn = Object.assign(document.createElement("button"), { type: "button", className: "btn ghost sm", textContent: x.jCancel });
    cancelBtn.onclick = () => { charFormOpen = false; editingCharId = null; renderExplore(); };
    acts.append(saveBtn, cancelBtn);
    form.append(nameInp, roleInp, sumInp, refInp, acts);
    form.onsubmit = (e) => {
      e.preventDefault();
      const name = nameInp.value.trim();
      if (!name) return;
      if (editing) {
        editing.name = name;
        editing.role = roleInp.value.trim();
        editing.summary = sumInp.value.trim();
        editing.ref = refInp.value.trim();
      } else {
        customCharacters.unshift({ id: Date.now(), ts: Date.now(), name, role: roleInp.value.trim(), summary: sumInp.value.trim(), ref: refInp.value.trim() });
      }
      store.set("customCharacters", customCharacters);
      scheduleCloudSync();
      charFormOpen = false;
      editingCharId = null;
      toast(x.cSaved, "ok", 1800);
      renderExplore();
    };
    body.append(topBar, form, grid);
    nameInp.focus();
    return;
  }
  body.append(topBar, grid);
}

function downloadCertificatePng(cert, recipientName, serial, x) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Warm parchment background + editorial frame
  ctx.fillStyle = "#f7f3ea";
  ctx.fillRect(0, 0, 1080, 1080);
  ctx.strokeStyle = "#b84a2d";
  ctx.lineWidth = 10;
  ctx.strokeRect(48, 48, 984, 984);
  ctx.strokeStyle = "#dfd5c3";
  ctx.lineWidth = 2;
  ctx.strokeRect(72, 72, 936, 936);

  const wrapLines = (text, maxW, font) => {
    ctx.font = font;
    const words = String(text || "").split(/\s+/);
    const lines = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; }
      else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  };

  ctx.textAlign = "center";
  ctx.fillStyle = "#b84a2d";
  ctx.font = "700 26px system-ui, sans-serif";
  ctx.fillText(`✦  ${serial}  ✦`, 540, 170);

  ctx.fillStyle = "#14221d";
  const titleLines = wrapLines(cert.title[lang], 820, "600 54px Georgia, serif");
  let y = 270;
  for (const line of titleLines) { ctx.fillText(line, 540, y); y += 68; }

  // Divider + recipient name
  y += 30;
  ctx.strokeStyle = "#dfd5c3";
  ctx.beginPath(); ctx.moveTo(220, y); ctx.lineTo(860, y); ctx.stroke();
  y += 86;
  ctx.fillStyle = "#b84a2d";
  ctx.font = "italic 60px Georgia, serif";
  ctx.fillText(recipientName.slice(0, 38), 540, y);
  y += 42;
  ctx.beginPath(); ctx.moveTo(220, y); ctx.lineTo(860, y); ctx.stroke();

  // Description
  y += 84;
  ctx.fillStyle = "#55645e";
  const descLines = wrapLines(cert.desc[lang], 780, "400 32px system-ui, sans-serif");
  for (const line of descLines) { ctx.fillText(line, 540, y); y += 46; }

  // Footer
  ctx.fillStyle = "#14221d";
  ctx.font = "600 24px system-ui, sans-serif";
  ctx.fillText(x.certIssuedBy, 540, 940);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), { href: url, download: `not-your-bible-chat-certificate-${serial.toLowerCase()}.png` });
    document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    toast(x.certPngSaved, "ok", 2200);
  }, "image/png");
}

function renderVerseGrid(grid) {
  const x = t();
  const q = normSearch(verseQuery.trim());
  const personal = customVerses.map((v) => ({
    custom: true,
    id: v.id,
    tag: "mine",
    catLabel: x.myVerseTag,
    text: v.text,
    ref: v.ref,
    note: v.note || "",
  }));
  const editorial = VERSES.map((v) => ({
    custom: false,
    tag: v.tag,
    catLabel: v.cat[lang],
    text: v[lang],
    ref: v.ref[lang],
    note: v.note[lang],
  }));
  const allVerses = [...personal, ...editorial];
  const filtered = allVerses.filter((v) =>
    (verseFilter === "all" || v.tag === verseFilter) &&
    (!q || normSearch([v.text, v.ref, v.catLabel, v.note].join(" ")).includes(q))
  );
  if (!filtered.length) {
    grid.replaceChildren(Object.assign(document.createElement("div"), { className: "empty-state", textContent: x.noResults }));
    return;
  }
  grid.replaceChildren(...filtered.map((v) => {
    const card = document.createElement("article");
    card.className = "editorial-card verse-card" + (v.custom ? " custom-verse-card" : "");
    const top = document.createElement("div");
    top.className = "v-card-top";
    top.append(Object.assign(document.createElement("span"), { className: "pill-tag", textContent: v.catLabel }));
    if (v.custom) {
      const acts = document.createElement("div");
      acts.className = "note-acts";
      const editBtn = Object.assign(document.createElement("button"), { type: "button", className: "chip sm", textContent: x.jEdit });
      editBtn.onclick = () => { editingVerseId = v.id; verseFormOpen = true; renderExplore(); };
      const delBtn = Object.assign(document.createElement("button"), { type: "button", className: "chip sm", textContent: x.jDel });
      delBtn.onclick = () => openConfirm(x.vDelTitle, x.vDelBody, x.jDel, () => {
        customVerses = customVerses.filter((item) => item.id !== v.id);
        store.set("customVerses", customVerses);
        if (verseFilter === "mine" && !customVerses.length) verseFilter = "all";
        scheduleCloudSync(true);
        renderExplore();
      });
      acts.append(editBtn, delBtn);
      top.append(acts);
    }
    const foot = document.createElement("div");
    foot.className = "v-foot";
    const btn = Object.assign(document.createElement("button"), { type: "button", className: "btn sm", textContent: x.explain });
    btn.onclick = () => askInChat(`${v.ref}: "${v.text}"\n\n${lang === "ro" ? "Explică-mi acest verset în context." : lang === "de" ? "Erkläre mir diesen Vers im Kontext." : "Explain this verse in context."}`);
    foot.append(Object.assign(document.createElement("strong"), { textContent: v.ref }), btn);
    card.append(top, Object.assign(document.createElement("q"), { textContent: v.text }));
    if (v.note) card.append(Object.assign(document.createElement("p"), { className: "v-note", textContent: v.note }));
    card.append(foot);
    return card;
  }));
}

/* ---------- 4. SPIRITUAL PLANS VIEW ---------- */
function renderPlansView() {
  const x = t();
  $("pEyebrow").textContent = x.pEyebrow;
  $("pTitle").textContent = x.pTitle;
  $("pSub").textContent = x.pSub;

  $("plansBody").replaceChildren(...PLANS.map((plan) => {
    const completed = planDone[plan.id] || [];
    const pct = Math.round((completed.length / plan.days.length) * 100);
    const card = document.createElement("article");
    card.className = "editorial-card";

    const head = document.createElement("div");
    head.className = "plan-card-head";
    const left = document.createElement("div");
    left.append(
      Object.assign(document.createElement("span"), { className: "pill-tag", textContent: plan.badge[lang] }),
      Object.assign(document.createElement("h2"), { className: "card-h", textContent: plan.title[lang], style: "margin-top:8px" }),
      Object.assign(document.createElement("p"), { className: "sub", textContent: plan.subtitle[lang], style: "margin-bottom:0" })
    );
    const counter = Object.assign(document.createElement("strong"), { textContent: `${completed.length}/${plan.days.length}` });
    head.append(left, counter);

    const bar = document.createElement("div");
    bar.className = "plan-bar";
    bar.append(Object.assign(document.createElement("span"), { style: `width:${pct}%` }));

    const daysEl = document.createElement("div");
    daysEl.className = "plan-days";
    plan.days.forEach((d, idx) => {
      const isDone = completed.includes(idx);
      const dCard = document.createElement("div");
      dCard.className = "plan-day-card" + (isDone ? " done" : "");
      const dTop = document.createElement("div");
      dTop.className = "plan-day-top";
      dTop.append(
        Object.assign(document.createElement("span"), { className: "plan-day-title", textContent: `${x.dayLbl(d.day)}: ${d.title[lang]}` }),
        Object.assign(document.createElement("span"), { className: "verse-ref", textContent: d.ref })
      );
      const dActs = document.createElement("div");
      dActs.className = "plan-day-acts";
      const toggleBtn = Object.assign(document.createElement("button"), {
        type: "button", className: "btn ghost sm", textContent: isDone ? x.doneLbl : x.markDone,
      });
      toggleBtn.onclick = () => {
        const list = planDone[plan.id] || [];
        planDone[plan.id] = isDone ? list.filter((v) => v !== idx) : [...list, idx];
        store.set("planDone", planDone);
        scheduleCloudSync();
        renderPlansView();
      };
      const chatBtn = Object.assign(document.createElement("button"), {
        type: "button", className: "btn sm", textContent: x.reflectChat,
      });
      chatBtn.onclick = () => askInChat(d.prompt[lang]);
      dActs.append(toggleBtn, chatBtn);
      dCard.append(dTop, Object.assign(document.createElement("p"), { className: "plan-day-body", textContent: d.body[lang] }), dActs);
      daysEl.append(dCard);
    });

    card.append(head, bar, daysEl);
    return card;
  }));
}

/* ---------- 5. JOURNAL VIEW ---------- */
function renderJournal() {
  const x = t();
  const cloudActive = st.plan === "premium" && !cloudSyncPaused;
  $("jEyebrow").textContent = cloudActive ? x.jEyebrowPro : x.jEyebrow;
  $("jTitle").textContent = x.jTitle;
  $("jSub").textContent = cloudActive ? x.jSubPro : (cloudSyncPaused && st.plan === "premium" ? x.syncPausedNote : x.jSub);
  $("jExport").textContent = x.exportJournal;
  $("jExport").disabled = journal.length === 0;
  if ($("jTitleInput")) $("jTitleInput").placeholder = x.jTitlePh;
  $("jInput").placeholder = x.jPh;
  $("jPromptBtn").textContent = `✨ ${x.jPrompt}`;
  $("jSave").textContent = editingNoteId ? x.jUpdate : x.jSave;
  $("jCancelEdit").textContent = x.jCancel;
  $("jCancelEdit").hidden = !editingNoteId;
  $("jSearch").placeholder = x.jSearch;

  if ($("jCatSeg")) {
    $("jCatSeg").replaceChildren(...["journal", "prayer", "chat"].map((cat) => {
      const b = Object.assign(document.createElement("button"), {
        type: "button",
        className: journalCat === cat ? "active" : "",
        textContent: x.jCats[cat],
      });
      b.onclick = () => { journalCat = cat; renderJournal(); };
      return b;
    }));
  }

  if ($("jFilterRail")) {
    $("jFilterRail").replaceChildren(...["all", "journal", "prayer", "chat"].map((cat) => {
      const count = cat === "all" ? journal.length : journal.filter((n) => (n.cat || "journal") === cat).length;
      const b = Object.assign(document.createElement("button"), {
        type: "button",
        className: "filter-pill" + (journalFilter === cat ? " active" : ""),
        textContent: count ? `${x.jCats[cat]} (${count})` : x.jCats[cat],
      });
      b.onclick = () => { journalFilter = cat; renderJournal(); };
      return b;
    }));
  }

  const q = normSearch(journalQuery.trim());
  const list = journal.filter((n) => {
    const cat = n.cat || "journal";
    if (journalFilter !== "all" && cat !== journalFilter) return false;
    return !q || normSearch(`${n.title || ""} ${n.text}`).includes(q);
  });
  const locale = lang === "ro" ? "ro-RO" : lang === "de" ? "de-DE" : "en-US";
  if (!list.length) {
    $("jList").replaceChildren(Object.assign(document.createElement("div"), { className: "empty-state", textContent: (q || journalFilter !== "all") ? x.noResults : x.jEmpty }));
    return;
  }
  $("jList").replaceChildren(...list.map((note) => {
    const card = document.createElement("article");
    card.className = "note-card";
    const head = document.createElement("div");
    head.className = "note-head";
    const meta = document.createElement("div");
    meta.className = "note-meta";
    const catKey = note.cat || "journal";
    const dateStr = new Date(note.ts).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
    meta.append(
      Object.assign(document.createElement("span"), { className: "pill-tag", textContent: x.jCats[catKey] || x.jCats.journal }),
      Object.assign(document.createElement("span"), { className: "note-date", textContent: dateStr })
    );
    const acts = document.createElement("div");
    acts.className = "note-acts";
    const editBtn = Object.assign(document.createElement("button"), { type: "button", className: "chip sm", textContent: x.jEdit });
    editBtn.onclick = () => {
      editingNoteId = note.id;
      journalCat = note.cat || "journal";
      if ($("jTitleInput")) $("jTitleInput").value = note.title || "";
      $("jInput").value = note.text;
      $("jInput").focus();
      renderJournal();
    };
    const delBtn = Object.assign(document.createElement("button"), { type: "button", className: "chip sm", textContent: x.jDel });
    delBtn.onclick = () => openConfirm(x.jDelTitle, x.jDelBody, x.jDel, () => {
      journal = journal.filter((n) => n.id !== note.id);
      store.set("journal", journal);
      scheduleCloudSync(true);
      if (editingNoteId === note.id) { editingNoteId = null; if ($("jTitleInput")) $("jTitleInput").value = ""; $("jInput").value = ""; }
      renderJournal();
    });
    acts.append(editBtn, delBtn);
    head.append(meta, acts);
    card.append(head);
    if (note.title) card.append(Object.assign(document.createElement("h3"), { className: "note-title", textContent: note.title }));
    card.append(Object.assign(document.createElement("p"), { className: "note-body", textContent: note.text }));
    return card;
  }));
}

function downloadMarkdown(filename, content) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  toast(t().exported, "ok", 2200);
}
function exportChat() {
  if (!history.length) return;
  const md = ["# Not Your Bible Chat", "", ...history.map((m) => `### ${m.role === "user" ? "You" : "Not Your Bible Chat"}\n\n${m.content}\n`)].join("\n");
  downloadMarkdown(`not-your-bible-chat-${ymd()}.md`, md);
}
function exportJournal() {
  if (!journal.length) return;
  const x = t();
  const md = [
    "# Not Your Bible Chat — Journal",
    "",
    ...journal.map((n) => {
      const cat = x.jCats[n.cat || "journal"] || x.jCats.journal;
      const head = `## ${new Date(n.ts).toISOString().slice(0, 10)} · ${cat}${n.title ? ` — ${n.title}` : ""}`;
      return `${head}\n\n${n.text}\n`;
    }),
  ].join("\n");
  downloadMarkdown(`not-your-bible-chat-journal-${ymd()}.md`, md);
}

function exportBackupJson() {
  const payload = {
    version: 2,
    exportedAt: new Date().toISOString(),
    history,
    journal,
    customVerses,
    customCharacters,
    visits,
    readDays,
    planDone,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: `not-your-bible-chat-backup-${ymd()}.json` });
  document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  toast(t().exported, "ok", 2200);
}

async function importBackupJson(file) {
  try {
    const parsed = JSON.parse(await file.text());
    if (!parsed || typeof parsed !== "object" || (!Array.isArray(parsed.history) && !Array.isArray(parsed.journal) && !Array.isArray(parsed.customVerses))) {
      throw new Error("bad_backup");
    }
    applySyncedData(parsed);
    scheduleCloudSync();
    toast(t().backupRestored, "ok", 2600);
  } catch {
    toast(t().backupInvalid, "err", 3200);
  }
}

/* ---------- 6. PROFILE VIEW ---------- */
function renderThemeSeg() {
  const seg = $("themeSeg");
  if (!seg) return;
  const labels = t().themes;
  seg.replaceChildren(...["auto", "light", "dark"].map((m) => {
    const b = Object.assign(document.createElement("button"), {
      type: "button", className: themePref === m ? "active" : "", textContent: labels[m],
    });
    b.onclick = () => { themePref = m; store.set("nybc-theme-pref", m); applyTheme(); };
    return b;
  }));
}

function renderProfile() {
  const x = t();
  const prem = st.plan === "premium";
  $("prEyebrow").textContent = x.prEyebrow;
  $("prTitle").textContent = x.prTitle;
  $("prPrefsTitle").textContent = x.prPrefs;
  $("prDataTitle").textContent = x.prData;
  $("prDataNote").textContent = x.prDataNote;
  $("prDataNote").hidden = prem;
  $("installApp").textContent = x.installApp;
  if ($("pwaInstallBtn")) $("pwaInstallBtn").textContent = `📲 ${x.installApp}`;
  $("prHelpTitle").textContent = x.prHelp;
  $("prHelpBody").textContent = x.prHelpBody;
  $("lTone").textContent = x.toneLabel;
  $("lDenom").textContent = x.denomLabel;
  $("lTrans").textContent = x.transLabel;
  $("lLang").textContent = x.langLabel;
  $("lTheme").textContent = x.themeLabel;
  $("mUpgrade").textContent = x.upgrade;
  $("mManage").textContent = x.manage;
  $("mRestore").textContent = x.restoreBtn;
  $("mUpgrade").hidden = prem;
  $("mManage").hidden = !prem;
  $("prExportChat").textContent = x.exportChat;
  $("prExportChat").disabled = history.length === 0;
  $("prExportJournal").textContent = x.exportJournal;
  $("prExportJournal").disabled = journal.length === 0;
  $("prBackupExport").textContent = x.backupExport;
  $("prBackupImport").textContent = x.backupImport;
  $("prSyncNow").textContent = syncStatusState.status === "syncing"
    ? syncStatusMessage("syncing")
    : (cloudSyncPaused ? x.resumeSyncBtn : x.syncNow);
  $("prSyncNow").disabled = syncStatusState.status === "syncing";
  $("prSyncNow").hidden = !prem;
  const syncTime = formatSyncDateTime(syncStatusState.lastAt || lastSyncAt);
  let syncLine = prem ? x.syncPremiumOn(syncTime) : x.syncFreeNote;
  if (prem) {
    if (cloudSyncPaused || syncStatusState.status === "paused") syncLine = x.syncPausedNote;
    else if (syncStatusState.status === "syncing") syncLine = syncStatusMessage("syncing");
    else if (syncStatusState.status === "offline") syncLine = syncStatusMessage("offline");
    else if (syncStatusState.status === "auth") syncLine = syncStatusMessage("auth");
    else if (syncStatusState.status === "error") syncLine = syncStatusMessage("error");
    else if (syncTime) syncLine = x.syncPremiumOn(syncTime);
  }
  $("prSyncStatus").textContent = syncLine;
  $("prSyncStatus").dataset.state = prem ? (cloudSyncPaused ? "paused" : syncStatusState.status) : "free";
  $("prSyncStatus").hidden = !prem;
  $("prReset").textContent = x.resetBtn;
  if ($("prDeleteCloud")) {
    $("prDeleteCloud").textContent = x.deleteCloudBtn;
    $("prDeleteCloud").hidden = !(prem || st.hasCloudData);
  }
  $("lPrivacy").textContent = x.privacy;
  $("lTerms").textContent = x.terms;

  // Account summary
  const titleEl = document.createElement("div");
  titleEl.className = "account-title";
  titleEl.textContent = prem ? x.premium : x.free;
  if (prem) titleEl.append(Object.assign(document.createElement("span"), { className: "pro-badge", textContent: "PRO" }));
  let subTxt = prem ? x.leftP(st.remaining ?? 0) : x.left(st.remaining ?? 0);
  const resetStr = formatLocalReset(st.resetAt);
  if (resetStr) subTxt += ` · ${resetStr}`;
  if (prem && st.periodEnd) {
    const d = new Intl.DateTimeFormat(lang, { year: "numeric", month: "short", day: "numeric" }).format(new Date(st.periodEnd));
    subTxt += " · " + (st.cancelAtPeriodEnd ? x.endsOn(d) : x.renewsOn(d));
  }
  $("mAccount").replaceChildren(titleEl, Object.assign(document.createElement("div"), { className: "account-sub", textContent: subTxt }));

  // Selects
  const curTone = store.get("tone", "playful");
  $("tone").replaceChildren(...["playful", "gentle"].map((v, i) => Object.assign(document.createElement("option"), { value: v, textContent: x.toneOpts[i], selected: v === curTone })));
  const curD = store.get("denom", "");
  $("denom").replaceChildren(...x.denoms.map((d, i) => Object.assign(document.createElement("option"), { value: d, textContent: i ? d : "—", selected: d === curD })));
  const curT = store.get("trans", "");
  $("trans").replaceChildren(...["", "KJV", "NIV", "ESV", "NRSV", "Cornilescu", "Luther 1912", "Elberfelder"].map((d) => Object.assign(document.createElement("option"), { value: d, textContent: d || "—", selected: d === curT })));

  // Lang seg
  $("langSeg").replaceChildren(...["ro", "en", "de"].map((code) => {
    const b = Object.assign(document.createElement("button"), {
      type: "button", className: lang === code ? "active" : "", textContent: code.toUpperCase(),
    });
    b.onclick = () => { lang = code; store.set("lang", lang); applyLang(); };
    return b;
  }));
  renderThemeSeg();

  // Crisis help links
  const helpItems = [
    { label: "112", sub: "EU / România (Urgențe)", href: "tel:112" },
    { label: "0800 801 200", sub: "România · TelVerde Antisuicid", href: "tel:0800801200" },
    { label: "988", sub: "US & Canada (24/7)", href: "tel:988" },
    { label: "0800 111 0 111", sub: "DE · TelefonSeelsorge", href: "tel:08001110111" },
    { label: "findahelpline.com", sub: "Worldwide free lines", href: "https://findahelpline.com", ext: true },
    { label: "“What Remains Sacred” ↗", sub: x.communitySub, href: "https://not-your-church-org.github.io/not-your-church-en/", ext: true },
  ];
  $("prHelpLinks").replaceChildren(...helpItems.map((h) => {
    const a = Object.assign(document.createElement("a"), { className: "help-link", href: h.href });
    if (h.ext) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    a.append(document.createTextNode(h.label), Object.assign(document.createElement("span"), { textContent: h.sub }));
    return a;
  }));
}

/* ---------- BIBLE VIEW (full text + 2 commentary sub-sections) ---------- */
const BIBLE_UI = {
  en: { eyebrow: "Scripture", title: "The Bible", sub: "Read the text, then switch between two commentaries on each verse.", book: "Book", chapter: "Chapter", soon: "Commentary coming soon.", ask: "Ask in chat", loading: "Loading…", loadErr: "Could not load this book. Check your connection and try again.", verse: (n) => `Verse ${n}`, askPrompt: (ref, txt) => `Help me understand ${ref}: "${txt}"`, ver: "Translation", prev: "← Previous", next: "Next →" },
  ro: { eyebrow: "Scriptura", title: "Biblia", sub: "Citește textul, apoi comută între cele două comentarii pentru fiecare verset.", book: "Cartea", chapter: "Capitolul", soon: "Comentariul va fi adăugat în curând.", ask: "Întreabă în chat", loading: "Se încarcă…", loadErr: "Cartea nu a putut fi încărcată. Verifică conexiunea și încearcă din nou.", verse: (n) => `Versetul ${n}`, askPrompt: (ref, txt) => `Ajută-mă să înțeleg ${ref}: „${txt}”`, ver: "Traducere", prev: "← Anterior", next: "Următorul →" },
  de: { eyebrow: "Schrift", title: "Die Bibel", sub: "Lies den Text und wechsle bei jedem Vers zwischen zwei Kommentaren.", book: "Buch", chapter: "Kapitel", soon: "Kommentar folgt in Kürze.", ask: "Im Chat fragen", loading: "Lädt…", loadErr: "Dieses Buch konnte nicht geladen werden. Prüfe die Verbindung und versuche es erneut.", verse: (n) => `Vers ${n}`, askPrompt: (ref, txt) => `Hilf mir, ${ref} zu verstehen: „${txt}“`, ver: "Übersetzung", prev: "← Zurück", next: "Weiter →" },
};
const bibleCache = new Map();
let bibleReq = 0;

async function loadBibleBook(code, lg) {
  const key = `${lg}/${code}`;
  if (bibleCache.has(key)) return bibleCache.get(key);
  const url = new URL(`./bible/${lg}/${code}.json`, document.baseURI).href;
  const r = await fetch(url);
  if (!r.ok) throw new Error(String(r.status));
  const data = await r.json();
  bibleCache.set(key, data);
  return data;
}

function renderBibleComment(text) {
  const out = [];
  for (const raw of String(text).split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const isBot = line.startsWith("🤖");
    const isGod = line.startsWith("✨");
    if (isBot || isGod) {
      out.push(Object.assign(document.createElement("div"), {
        className: `bible-bubble ${isBot ? "bot" : "god"}`,
        textContent: line,
      }));
    } else {
      out.push(Object.assign(document.createElement("p"), {
        className: "bible-comment-body",
        textContent: line,
      }));
    }
  }
  return out;
}

function ensureBibleView() {
  if (document.querySelector('.view[data-view="bible"]')) return;
  const host = document.querySelector(".views") || document.querySelector(".main-col");
  if (!host) return;
  const sec = document.createElement("section");
  sec.id = "view-bible";
  sec.className = "view view-bible";
  sec.dataset.view = "bible";
  const inner = document.createElement("div");
  inner.className = "view-inner";
  const head = document.createElement("div");
  head.className = "section-head";
  const headText = document.createElement("div");
  headText.append(
    Object.assign(document.createElement("p"), { id: "bbEyebrow", className: "eyebrow" }),
    Object.assign(document.createElement("h1"), { id: "bbTitle", className: "page-title" }),
    Object.assign(document.createElement("p"), { id: "bbSub", className: "sub" })
  );
  head.append(headText);
  const tools = document.createElement("div");
  tools.className = "bible-tools";
  const mkField = (id, lblId) => {
    const lab = document.createElement("label");
    lab.className = "field";
    lab.append(Object.assign(document.createElement("span"), { id: lblId }), Object.assign(document.createElement("select"), { id }));
    return lab;
  };
  tools.append(mkField("bbBook", "bbBookLbl"), mkField("bbChapter", "bbChapterLbl"));
  const seg = Object.assign(document.createElement("div"), { id: "bbTabs", className: "segmented bible-tabs" });
  seg.setAttribute("role", "tablist");
  const ver = Object.assign(document.createElement("p"), { id: "bbVer", className: "fine bible-ver" });
  const list = Object.assign(document.createElement("div"), { id: "bbList", className: "bible-list" });
  list.setAttribute("aria-live", "polite");
  const pager = Object.assign(document.createElement("div"), { id: "bbPager", className: "row bible-pager" });
  inner.append(head, tools, seg, ver, list, pager);
  sec.append(inner);
  host.append(sec);
  $("bbBook").addEventListener("change", (e) => {
    bibleBook = e.target.value;
    bibleChapter = 1;
    store.set("bibleBook", bibleBook);
    store.set("bibleChapter", 1);
    renderBible();
    sec.scrollTop = 0;
  });
  $("bbChapter").addEventListener("change", (e) => {
    bibleChapter = Number(e.target.value);
    store.set("bibleChapter", bibleChapter);
    renderBible();
    sec.scrollTop = 0;
  });
}
ensureBibleView();

function bibleGo(delta) {
  const i = BIBLE_BOOKS.findIndex((b) => b.id === bibleBook);
  let ch = bibleChapter + delta;
  let bi = i;
  if (ch < 1) { bi = i - 1; if (bi < 0) return; ch = BIBLE_BOOKS[bi].chapters; }
  else if (ch > BIBLE_BOOKS[i].chapters) { bi = i + 1; if (bi >= BIBLE_BOOKS.length) return; ch = 1; }
  bibleBook = BIBLE_BOOKS[bi].id;
  bibleChapter = ch;
  store.set("bibleBook", bibleBook);
  store.set("bibleChapter", ch);
  renderBible();
  const sec = document.querySelector('.view[data-view="bible"]');
  if (sec) sec.scrollTop = 0;
}

async function renderBible() {
  if (!$("bbList")) return;
  const x = BIBLE_UI[lang] || BIBLE_UI.en;
  $("bbEyebrow").textContent = x.eyebrow;
  $("bbTitle").textContent = x.title;
  $("bbSub").textContent = x.sub;
  $("bbBookLbl").textContent = x.book;
  $("bbChapterLbl").textContent = x.chapter;
  $("bbVer").textContent = `${x.ver}: ${BIBLE_VERSIONS[lang] || ""}`;

  const book = BIBLE_BOOKS.find((b) => b.id === bibleBook) || BIBLE_BOOKS[0];
  bibleBook = book.id;
  if (!Number.isInteger(bibleChapter) || bibleChapter < 1 || bibleChapter > book.chapters) bibleChapter = 1;

  $("bbBook").replaceChildren(...BIBLE_BOOKS.map((b) => Object.assign(document.createElement("option"), { value: b.id, textContent: b.name[lang] || b.name.en, selected: b.id === bibleBook })));
  $("bbChapter").replaceChildren(...Array.from({ length: book.chapters }, (_, i) => Object.assign(document.createElement("option"), { value: String(i + 1), textContent: String(i + 1), selected: i + 1 === bibleChapter })));

  if (!BIBLE_TABS.some((tb) => tb.id === bibleTab)) bibleTab = BIBLE_TABS[0].id;
  $("bbTabs").replaceChildren(...BIBLE_TABS.map((tb) => {
    const b = Object.assign(document.createElement("button"), { type: "button", className: tb.id === bibleTab ? "active" : "", textContent: tb.label[lang] || tb.label.en });
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", String(tb.id === bibleTab));
    b.onclick = () => { bibleTab = tb.id; store.set("bibleTab", bibleTab); renderBible(); };
    return b;
  }));

  const bi = BIBLE_BOOKS.findIndex((b) => b.id === bibleBook);
  const prev = Object.assign(document.createElement("button"), { type: "button", className: "btn ghost", textContent: x.prev, disabled: bi === 0 && bibleChapter === 1 });
  const next = Object.assign(document.createElement("button"), { type: "button", className: "btn ghost", textContent: x.next, disabled: bi === BIBLE_BOOKS.length - 1 && bibleChapter === book.chapters });
  prev.onclick = () => bibleGo(-1);
  next.onclick = () => bibleGo(1);
  $("bbPager").replaceChildren(prev, next);

  const req = ++bibleReq;
  $("bbList").replaceChildren(Object.assign(document.createElement("div"), { className: "empty-state", textContent: x.loading }));
  let bookData;
  try {
    bookData = await loadBibleBook(book.id, lang);
  } catch {
    if (req === bibleReq) $("bbList").replaceChildren(Object.assign(document.createElement("div"), { className: "empty-state", textContent: x.loadErr }));
    return;
  }
  if (req !== bibleReq) return;

  const verses = bookData[bibleChapter - 1] || [];
  const bookName = book.name[lang] || book.name.en;
  const cards = [];
  verses.forEach((text, idx) => {
    if (!text) return;
    const n = idx + 1;
    const ref = `${bookName} ${bibleChapter}:${n}`;
    const card = document.createElement("article");
    card.className = "editorial-card bible-verse";
    const top = document.createElement("div");
    top.className = "v-card-top";
    top.append(Object.assign(document.createElement("span"), { className: "verse-ref", textContent: ref }));
    const q = Object.assign(document.createElement("q"), { className: "bible-text", textContent: text });
    const com = COMMENTS[`${book.id}.${bibleChapter}.${n}`]?.[bibleTab]?.[lang] || "";
    const box = document.createElement("div");
    box.className = "bible-comment" + (com ? "" : " soon");
    const tabLabel = BIBLE_TABS.find((tb) => tb.id === bibleTab)?.label;
    box.append(Object.assign(document.createElement("p"), { className: "block-label", textContent: tabLabel?.[lang] || tabLabel?.en || "" }));
    if (com) box.append(...renderBibleComment(com));
    else box.append(Object.assign(document.createElement("p"), { className: "bible-comment-body", textContent: x.soon }));
    const acts = document.createElement("div");
    acts.className = "daily-acts";
    const ask = Object.assign(document.createElement("button"), { type: "button", className: "btn ghost sm", textContent: `💬 ${x.ask}` });
    ask.onclick = () => askInChat(x.askPrompt(ref, text));
    acts.append(ask);
    card.append(top, q, box, acts);
    cards.push(card);
  });
  $("bbList").replaceChildren(...cards);
}

/* ---------- Language & Modals ---------- */
function applyLang() {
  document.documentElement.lang = lang;
  const x = t();
  $("topSectionPill").textContent = `• ${x.nav[activeView]}`;
  $("langBtn").textContent = lang.toUpperCase();
  $("langBtnSide").textContent = lang.toUpperCase();
  $("pwTitle").textContent = x.pwTitle;
  $("pwSub").textContent = x.pwSub;
  $("pwRestore").textContent = x.restore;
  $("pwFine").textContent = x.fine;
  $("pwList").replaceChildren(...x.perks.map((p) => Object.assign(document.createElement("li"), { textContent: p })));
  $("lgTitle").textContent = x.lgTitle;
  $("tabEmail").textContent = x.tabEmail;
  $("tabCode").textContent = x.tabCode;
  $("lgBody").textContent = x.lgBody;
  $("lgEmail").placeholder = x.lgPh;
  $("lgSend").textContent = x.lgSend;
  $("rcBody").textContent = x.rcBody;
  $("rcSubmit").textContent = x.rcSubmit;

  renderNav();
  renderPaywallPlans();
  renderQuota();
  renderHome();
  renderChatBar();
  if (activeView === "bible") renderBible();
  if (activeView === "explore") renderExplore();
  if (activeView === "plans") renderPlansView();
  if (activeView === "journal") renderJournal();
  if (activeView === "profile") renderProfile();
}

function renderPaywallPlans() {
  const x = t();
  const mk = (key, best) => {
    const p = PRICES[key];
    const b = Object.assign(document.createElement("button"), { type: "button", className: "plan" + (best ? " best" : "") });
    const left = document.createElement("div");
    left.append(Object.assign(document.createElement("strong"), { textContent: x[key] }));
    if (best) left.append(Object.assign(document.createElement("small"), { textContent: x.save }));
    const price = Object.assign(document.createElement("div"), { className: "price", textContent: `${p.amount[lang] || p.amount.en} ${p.per[lang]}` });
    b.append(left, price);
    if (best) b.append(Object.assign(document.createElement("span"), { className: "tag", textContent: x.best }));
    b.onclick = () => checkout(key);
    return b;
  };
  $("plans").replaceChildren(mk("yearly", true), mk("monthly", false), mk("weekly", false));
}

function trackMetric(event) {
  try {
    fetch("/api/metrics", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ event, client: "public" }),
      keepalive: true,
    }).catch(() => {});
  } catch {}
}

function openPaywall() { trackMetric("paywall_view"); $("paywall").showModal(); }
function history_replace() { window.history.replaceState({}, "", location.pathname); }

async function checkout(plan) {
  trackMetric("checkout_start");
  try {
    const res = await api("/api/checkout", { plan, lang });
    const j = await res.json();
    if (res.ok && j.url) location.href = j.url; else throw new Error(j.error);
  } catch { toast(t().errGeneric, "err"); }
}

async function handleReturn() {
  const p = new URLSearchParams(location.search);
  if (p.get("canceled") === "1") { history_replace(); toast(t().canceledCheckout, "info", 4000); return; }
  const sid = p.get("session_id");
  if (!sid) return;
  history_replace();
  for (let i = 0; i < 4; i++) {
    try {
      const res = await api("/api/claim", { session_id: sid });
      const j = await res.json();
      if (res.ok && j.restoreCode) { trackMetric("premium_activated"); showCode(j.restoreCode); await refreshStatus(); return; }
    } catch {}
    await new Promise((r) => setTimeout(r, 1500));
  }
  toast(t().errGeneric, "err", 4500);
}

function showCode(code) {
  $("cdTitle").textContent = t().cdTitle;
  $("cdBody").textContent = t().cdBody;
  $("cdCode").textContent = code;
  $("cdCopy").textContent = t().copyCode;
  $("cdCopy").onclick = async () => { try { await navigator.clipboard.writeText(code); $("cdCopy").textContent = t().copied; toast(t().copied, "ok", 2000); } catch {} };
  $("codeDlg").showModal();
}

function setRestoreTab(mode) {
  const isEmail = mode === "email";
  $("tabEmail").classList.toggle("active", isEmail);
  $("tabCode").classList.toggle("active", !isEmail);
  $("tabEmail").setAttribute("aria-selected", String(isEmail));
  $("tabCode").setAttribute("aria-selected", String(!isEmail));
  $("panelEmail").hidden = !isEmail;
  $("panelCode").hidden = isEmail;
  $("lgMsg").textContent = "";
  $("rcMsg").textContent = "";
}
function openRestore(mode = "email") { $("paywall").close(); setRestoreTab(mode); $("loginDlg").showModal(); }

async function sendLink(e) {
  e.preventDefault();
  const email = $("lgEmail").value.trim();
  const msg = $("lgMsg");
  $("lgSend").disabled = true; msg.className = "fine status-msg"; msg.textContent = "…";
  try {
    const res = await api("/api/login/request", { email, lang });
    if (res.ok) msg.textContent = t().lgSent;
    else { msg.classList.add("err"); msg.textContent = res.status === 429 ? t().lgMany : t().errGeneric; }
  } catch { msg.classList.add("err"); msg.textContent = t().errOffline; }
  $("lgSend").disabled = false;
}

async function submitRestoreCode(e) {
  e.preventDefault();
  const code = $("rcInput").value.trim().toUpperCase();
  const msg = $("rcMsg");
  $("rcSubmit").disabled = true; msg.className = "fine status-msg"; msg.textContent = "…";
  try {
    const res = await api("/api/restore", { code });
    if (res.ok) { trackMetric("restore_ok"); await refreshStatus(); $("loginDlg").close(); $("rcInput").value = ""; toast(t().restored, "ok"); }
    else { msg.classList.add("err"); msg.textContent = res.status === 429 ? t().lgMany : t().badCode; }
  } catch { msg.classList.add("err"); msg.textContent = t().errOffline; }
  $("rcSubmit").disabled = false;
}

async function handleLogin() {
  const p = new URLSearchParams(location.search);
  const tk = p.get("login");
  if (!tk) return;
  history_replace();
  try {
    const res = await api("/api/login/verify", { token: tk });
    const j = await res.json();
    if (!res.ok) return toast(t().lgBad, "err", 4500);
    await refreshStatus();
    toast(j.premium ? t().restored : t().lgNone, j.premium ? "ok" : "err", 4500);
  } catch { toast(t().errGeneric, "err"); }
}

async function manage() {
  try {
    const res = await api("/api/portal", {});
    const j = await res.json();
    if (res.ok && j.url) location.href = j.url; else toast(t().errGeneric, "err");
  } catch { toast(t().errGeneric, "err"); }
}

const TOPIC_INDEX = {
  doubt: 0,
  silence: 0,
  hurt: 1,
  church_hurt: 1,
  hell: 2,
  hell_fear: 2,
  fear: 2,
  anxious: 2,
  psalm: 3,
  verse: 3,
  purpose: 3,
  confusing_verse: 3,
  pray: 4,
  prayer: 4,
  grief: 4,
  forgiveness: 1,
  prayer_mute: 4,
};
async function handleTopic() {
  const p = new URLSearchParams(location.search);
  const rawTopic = (p.get("topic") || "").toLowerCase().trim();
  const customQ = (p.get("q") || "").trim().slice(0, 500);
  const startChat = p.get("start") === "1";
  if (p.get("lang")) store.set("lang", lang);
  if (!rawTopic && !customQ && !startChat && !p.get("lang")) return;
  history_replace();

  const promptText = customQ || (rawTopic in TOPIC_INDEX ? t().starters[TOPIC_INDEX[rawTopic]] : "");
  if (promptText) {
    if (history.length === 0) {
      askInChat(promptText);
    } else {
      switchView("chat");
      $("input").value = promptText;
      autoGrow();
      updateCharCount();
      $("input").focus();
    }
  } else if (startChat) {
    switchView("chat");
    $("input").focus();
  }
}

/* ---------- Events ---------- */
const cycleLang = () => { lang = lang === "ro" ? "en" : lang === "en" ? "de" : "ro"; store.set("lang", lang); applyLang(); };
const toggleTheme = () => {
  const currentlyDark = document.documentElement.dataset.theme === "dark";
  themePref = currentlyDark ? "light" : "dark";
  store.set("nybc-theme-pref", themePref);
  applyTheme();
};

$("brandSide").onclick = () => switchView("home");
$("brandTop").onclick = () => switchView("home");
$("langBtn").onclick = cycleLang;
$("langBtnSide").onclick = cycleLang;
$("themeBtn").onclick = toggleTheme;
$("themeBtnSide").onclick = toggleTheme;

$("cToneChip").onclick = () => {
  const next = store.get("tone", "playful") === "gentle" ? "playful" : "gentle";
  store.set("tone", next);
  renderChatBar();
  if (activeView === "profile") renderProfile();
};
$("cExport").onclick = exportChat;
$("cNew").onclick = () => {
  if (busy) activeAbort?.abort();
  history = []; store.set("history", []);
  chatClearedAt = Date.now(); store.set("chatClearedAt", chatClearedAt);
  scheduleCloudSync(true);
  const w = $("welcome"); w.hidden = false; $("chat").replaceChildren(w);
  renderChatBar(); updateScrollUI();
};

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  if (busy) { activeAbort?.abort(); return; }
  send($("input").value);
});
$("input").addEventListener("input", () => { autoGrow(); updateCharCount(); syncSendReady(); });
$("input").addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (!busy) send($("input").value); } });
$("chat").addEventListener("scroll", updateScrollUI, { passive: true });
document.querySelectorAll(".view").forEach((el) => {
  if (el.dataset.view !== "chat") el.addEventListener("scroll", updateViewProgress, { passive: true });
});
$("send").addEventListener("pointerdown", (e) => { rippleAt($("send"), e); buzz(8); });
$("chatStarters").addEventListener("pointermove", (e) => {
  const b = e.target.closest?.("button");
  if (!b) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty("--mx", e.clientX - r.left + "px");
  b.style.setProperty("--my", e.clientY - r.top + "px");
});
$("jumpBtn").onclick = () => $("chat").scrollTo({ top: $("chat").scrollHeight, behavior: "smooth" });

// Journal events
$("jForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const txt = $("jInput").value.trim();
  const title = ($("jTitleInput")?.value || "").trim();
  if (!txt) return;
  if (editingNoteId) {
    const n = journal.find((item) => item.id === editingNoteId);
    if (n) { n.text = txt; n.title = title; n.cat = journalCat; n.updatedAt = Date.now(); }
    editingNoteId = null;
  } else {
    const nowTs = Date.now();
    journal.unshift({ id: `n_${nowTs.toString(36)}_${Math.random().toString(36).slice(2, 6)}`, ts: nowTs, updatedAt: nowTs, title, cat: journalCat, text: txt });
  }
  store.set("journal", journal);
  scheduleCloudSync();
  if ($("jTitleInput")) $("jTitleInput").value = "";
  $("jInput").value = "";
  renderJournal();
  toast(t().savedToJournal, "ok", 1800);
});
$("jCancelEdit").onclick = () => { editingNoteId = null; if ($("jTitleInput")) $("jTitleInput").value = ""; $("jInput").value = ""; renderJournal(); };
$("jPromptBtn").onclick = () => {
  const prompts = JOURNAL_PROMPTS[lang] || JOURNAL_PROMPTS.en;
  const pick = prompts[Math.floor(Math.random() * prompts.length)];
  $("jInput").value = ($("jInput").value ? $("jInput").value + "\n\n" : "") + pick + "\n";
  $("jInput").focus();
};
$("jSearch").addEventListener("input", (e) => { journalQuery = e.target.value; renderJournal(); });
$("jExport").onclick = exportJournal;

// Profile events
$("installApp").onclick = async () => {
  if (!deferredInstallPrompt) return;
  const promptEvent = deferredInstallPrompt;
  deferredInstallPrompt = null;
  try {
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice?.outcome === "accepted") toast(t().installed, "ok", 2200);
  } catch {}
  $("installApp").hidden = true;
};
$("tone").onchange = (e) => { store.set("tone", e.target.value); renderChatBar(); };
$("denom").onchange = (e) => store.set("denom", e.target.value);
$("trans").onchange = (e) => store.set("trans", e.target.value);
$("mUpgrade").onclick = openPaywall;
$("mManage").onclick = manage;
$("mRestore").onclick = () => openRestore("email");
$("prExportChat").onclick = exportChat;
$("prExportJournal").onclick = exportJournal;
$("prSyncNow").onclick = () => pushCloudSync(false, true, true);
$("prBackupExport").onclick = exportBackupJson;
$("prBackupImport").onclick = () => $("prBackupFile").click();
$("prBackupFile").addEventListener("change", (e) => {
  const f = e.target.files?.[0];
  if (f) importBackupJson(f);
  e.target.value = "";
});
$("prReset").onclick = () => openConfirm(t().resetTitle, t().resetBody, t().jDel, () => {
  ["history", "chatClearedAt", "visits", "readDays", "planDone", "journal", "customVerses", "customCharacters", "denom", "trans", "tone"].forEach((k) => { try { localStorage.removeItem(k); } catch {} });
  location.reload();
});
if ($("prDeleteCloud")) {
  $("prDeleteCloud").onclick = () => openConfirm(t().deleteCloudTitle, t().deleteCloudBody, t().jDel, () => { deleteCloudData(); });
}

// Modal events
$("pwRestore").onclick = () => openRestore("email");
$("tabEmail").onclick = () => setRestoreTab("email");
$("tabCode").onclick = () => setRestoreTab("code");
$("lgForm").addEventListener("submit", sendLink);
$("rcForm").addEventListener("submit", submitRestoreCode);
$("rcInput").addEventListener("input", (e) => {
  const clean = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 16);
  e.target.value = (clean.match(/.{1,4}/g) || []).join("-");
});
$("cfOk").onclick = () => { $("confirmDlg").close(); const fn = confirmCb; confirmCb = null; if (fn) fn(); };
document.querySelectorAll("[data-close]").forEach((b) => (b.onclick = () => b.closest("dialog").close()));
document.querySelectorAll("dialog.sheet").forEach((dlg) => {
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
});

/* ---------- PWA installation ---------- */
let pwaBarDismissed = false;
try { pwaBarDismissed = sessionStorage.getItem("nybc_pwa_bar_dismissed") === "1"; } catch {}
let userInteracted = false;

function maybeShowPwaBar() {
  const bar = $("pwaInstallBar");
  const btn = $("pwaInstallBtn");
  if (!bar || !btn) return;
  if (deferredInstallPrompt && userInteracted && !pwaBarDismissed) {
    btn.textContent = `📲 ${t().installApp}`;
    bar.hidden = false;
  } else {
    bar.hidden = true;
  }
}

function markUserInteraction() {
  if (userInteracted) return;
  userInteracted = true;
  maybeShowPwaBar();
}
document.addEventListener("pointerdown", markUserInteraction, { once: true, passive: true });
document.addEventListener("keydown", markUserInteraction, { once: true, passive: true });

if ($("pwaInstallBtn")) $("pwaInstallBtn").onclick = () => $("installApp").click();
if ($("pwaInstallClose")) $("pwaInstallClose").onclick = () => {
  pwaBarDismissed = true;
  try { sessionStorage.setItem("nybc_pwa_bar_dismissed", "1"); } catch {}
  maybeShowPwaBar();
};

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  $("installApp").hidden = false;
  maybeShowPwaBar();
});
window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  $("installApp").hidden = true;
  maybeShowPwaBar();
  toast(t().installed, "ok", 2200);
});

/* ---------- Boot ---------- */
touchVisit();
applyTheme();
applyLang();
restoreHistory();
switchView("home");
await refreshStatus();
await handleReturn();
await handleLogin();
await handleTopic();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
