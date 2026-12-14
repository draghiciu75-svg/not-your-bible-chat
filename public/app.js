// Not Your Bible Chat — client. Fără framework; tot textul AI e inserat doar cu textContent.

/* ---------- Config afișată (trebuie să corespundă prețurilor din Stripe) ---------- */
const PRICES = {
  weekly: { amount: { en: "$5", ro: "5 lei", de: "5 €" }, per: { en: "/ week", ro: "/ săptămână", de: "/ Woche" } },
  monthly: { amount: { en: "$20", ro: "20 lei", de: "20 €" }, per: { en: "/ month", ro: "/ lună", de: "/ Monat" } },
  yearly: { amount: { en: "$200", ro: "200 lei", de: "200 €" }, per: { en: "/ year", ro: "/ an", de: "/ Jahr" } },
};

const T = {
  en: {
    title: "Ask the questions church never answered.",
    sub: "A Bible companion that laughs with you, never at you. Doubters, seekers and the church-hurt welcome — halo optional.",
    votd: "Verse of the day", explain: "Explain this verse →",
    placeholder: "Ask anything. Heaven has seen weirder…",
    left: (n) => `${n} free ${n === 1 ? "question" : "questions"} left today`,
    leftP: (n) => `Premium · ${n} messages left today`,
    noneLeft: "Out of free questions. Even oracles take breaks.", unlock: "Go Premium",
    disc: "I’m an AI: confident, tireless and occasionally wrong. Double-check the big stuff with real humans.",
    pwTitle: "Plot twist: you ran out of free messages",
    pwSub: "Premium removes the daily limit. Unlimited questions, still zero sermons.",
    perks: ["Up to 100 messages a day", "Deeper, longer answers", "Support an independent, ad-free project", "Cancel anytime in two taps"],
    best: "BEST VALUE", weekly: "Weekly", monthly: "Monthly", yearly: "Yearly", save: "2 months free",
    restore: "Already subscribed? Restore with a code",
    fine: "Payments by Stripe. Subscriptions renew automatically until cancelled. Not a substitute for pastoral or professional care.",
    menu: "Settings", denomLabel: "Your tradition (optional)", transLabel: "Preferred translation",
    newChat: "New chat", exportChat: "Export (.md)", upgrade: "Go Premium", manage: "Manage subscription", restoreBtn: "Restore access",
    free: "Free plan", premium: "Premium active", renewsOn: (d) => `Renews ${d}`, endsOn: (d) => `Active until ${d}`, privacy: "Privacy", terms: "Terms",
    cdTitle: "You're Premium 🎉", cdBody: "Save this code. If you switch phones or clear your browser, enter it under “Restore access”.", copy: "Copy", copyCode: "Copy code", copied: "Copied ✓",
    tabEmail: "Email link", tabCode: "Restore code", rcBody: "Enter your personal restore code (NYBC-XXXX-XXXX-XXXX).", rcSubmit: "Restore with code",
    crisisTag: "Real human support is available right now", canceledCheckout: "Checkout canceled — no charge was made.", exported: "Conversation exported ✓",
    enterCode: "Enter your restore code (NYBC-XXXX-XXXX-XXXX):", restored: "Premium restored ✓", badCode: "Code not found.",
    lgTitle: "Sign in to restore Premium", lgBody: "Enter the email you paid with. We’ll send a one-time link, no password.", lgPh: "you@email.com", lgSend: "Send me the link", lgSent: "Check your inbox (and spam) — the link works for 15 minutes.", lgNone: "No Premium subscription found for this email. Use the email you paid with.", lgCode: "Use a restore code instead", lgBad: "This link is invalid or expired. Request a new one.", lgMany: "Too many attempts. Try again later.",
    thinking: ["Consulting the heavenly WiFi…", "Dusting off the concordance…", "Asking Moses to hold the tablets…", "Counting angels on the head of a pin…", "Reading the footnotes so you don’t have to…", "Praying the server doesn’t crash…"],
    toneLabel: "Chat tone", toneOpts: ["Playful & witty", "Gentle & serious"],
    errGeneric: "Even angels have bad WiFi days. Try again?", errOffline: "You seem offline. Even prayers need signal.",
    denoms: ["", "Catholic", "Orthodox", "Protestant", "Baptist", "Pentecostal", "Evangelical", "Not sure / none"],
    starters: ["Is it okay to doubt God?", "I was hurt by church. Where do I start?", "What does the Bible really say about hell?", "Help me understand Psalm 23", "How do I pray when I feel nothing?"],
  },
  ro: {
    title: "Întreabă ce nu ți-a răspuns biserica.",
    sub: "Un însoțitor biblic care râde cu tine, nu de tine. Cei care se îndoiesc, caută sau au fost răniți de biserică sunt bineveniți — aureola e opțională.",
    votd: "Versetul zilei", explain: "Explică-mi versetul →",
    placeholder: "Întreabă orice. Cerul a auzit și mai rele…",
    left: (n) => `${n} ${n === 1 ? "întrebare gratuită rămasă" : "întrebări gratuite rămase"} azi`,
    leftP: (n) => `Premium · ${n} mesaje rămase azi`,
    noneLeft: "Ai terminat întrebările gratuite. Până și oracolele fac pauză.", unlock: "Treci pe Premium",
    disc: "Sunt un AI: sigur pe mine, neobosit și uneori greșit. Verifică lucrurile mari cu oameni reali.",
    pwTitle: "Răsturnare de situație: ți-ai epuizat mesajele gratuite",
    pwSub: "Premium scoate limita zilnică. Întrebări fără număr, predici tot zero.",
    perks: ["Până la 100 de mesaje pe zi", "Răspunsuri mai profunde și mai lungi", "Susții un proiect independent, fără reclame", "Anulezi oricând, în două atingeri"],
    best: "CEL MAI AVANTAJOS", weekly: "Săptămânal", monthly: "Lunar", yearly: "Anual", save: "2 luni gratuit",
    restore: "Ai deja abonament? Restaurează cu un cod",
    fine: "Plăți prin Stripe. Abonamentele se reînnoiesc automat până la anulare. Nu înlocuiește consilierea pastorală sau profesională.",
    menu: "Setări", denomLabel: "Tradiția ta (opțional)", transLabel: "Traducere preferată",
    newChat: "Conversație nouă", exportChat: "Exportă (.md)", upgrade: "Treci pe Premium", manage: "Gestionează abonamentul", restoreBtn: "Restaurează accesul",
    free: "Plan gratuit", premium: "Premium activ", renewsOn: (d) => `Se reînnoiește pe ${d}`, endsOn: (d) => `Activ până pe ${d}`, privacy: "Confidențialitate", terms: "Termeni",
    cdTitle: "Ești Premium 🎉", cdBody: "Salvează acest cod. Dacă schimbi telefonul sau ștergi datele browserului, îl introduci la „Restaurează accesul”.", copy: "Copiază", copyCode: "Copiază codul", copied: "Copiat ✓",
    tabEmail: "Link pe email", tabCode: "Cod de rezervă", rcBody: "Introdu codul personal de restaurare (NYBC-XXXX-XXXX-XXXX).", rcSubmit: "Restaurează cu cod",
    crisisTag: "Sprijin uman real disponibil chiar acum", canceledCheckout: "Plata a fost anulată — nu s-a retras nicio sumă.", exported: "Conversație exportată ✓",
    enterCode: "Introdu codul de restaurare (NYBC-XXXX-XXXX-XXXX):", restored: "Premium restaurat ✓", badCode: "Cod negăsit.",
    lgTitle: "Autentifică-te ca să recuperezi Premium", lgBody: "Introdu emailul cu care ai plătit. Îți trimitem un link de unică folosință, fără parolă.", lgPh: "tu@email.com", lgSend: "Trimite-mi linkul", lgSent: "Verifică inbox-ul (și spam) — linkul e valabil 15 minute.", lgNone: "Nu există abonament Premium pentru acest email. Folosește emailul cu care ai plătit.", lgCode: "Folosește un cod de restaurare", lgBad: "Linkul e invalid sau a expirat. Cere altul.", lgMany: "Prea multe încercări. Încearcă mai târziu.",
    thinking: ["Consult WiFi-ul ceresc…", "Șterg praful de pe concordanță…", "Îi cer lui Moise să țină tablele o clipă…", "Număr îngerii de pe vârful acului…", "Citesc notele de subsol în locul tău…", "Mă rog să nu pice serverul…"],
    toneLabel: "Tonul chatului", toneOpts: ["Jucăuș și spiritual", "Blând și serios"],
    errGeneric: "Până și îngerii au zile cu WiFi prost. Mai încerci?", errOffline: "Pari offline. Până și rugăciunile au nevoie de semnal.",
    denoms: ["", "Catolic", "Ortodox", "Protestant", "Baptist", "Penticostal", "Evanghelic", "Nu știu / niciuna"],
    starters: ["E în regulă să mă îndoiesc de Dumnezeu?", "Am fost rănit de biserică. De unde încep?", "Ce spune de fapt Biblia despre iad?", "Ajută-mă să înțeleg Psalmul 23", "Cum mă rog când nu simt nimic?"],
  },
  de: {
    title: "Stell die Fragen, die die Kirche offen ließ.",
    sub: "Ein Bibel-Begleiter, der mit dir lacht, nie über dich. Zweifler, Suchende und Kirchen-Verletzte willkommen — Heiligenschein optional.",
    votd: "Vers des Tages", explain: "Vers erklären →",
    placeholder: "Frag alles. Der Himmel hat Schlimmeres gehört…",
    left: (n) => `${n} ${n === 1 ? "kostenlose Frage" : "kostenlose Fragen"} heute übrig`,
    leftP: (n) => `Premium · ${n} Nachrichten heute übrig`,
    noneLeft: "Gratis-Fragen aufgebraucht. Auch Orakel machen Pause.", unlock: "Premium holen",
    disc: "Ich bin eine KI: selbstsicher, unermüdlich und gelegentlich falsch. Große Fragen bitte mit echten Menschen prüfen.",
    pwTitle: "Plot-Twist: Deine Gratis-Nachrichten sind weg",
    pwSub: "Premium hebt das Tageslimit auf. Unbegrenzt fragen, weiterhin null Predigten.",
    perks: ["Bis zu 100 Nachrichten pro Tag", "Tiefere, längere Antworten", "Unterstütze ein unabhängiges, werbefreies Projekt", "Jederzeit mit zwei Taps kündbar"],
    best: "BESTER PREIS", weekly: "Wöchentlich", monthly: "Monatlich", yearly: "Jährlich", save: "2 Monate gratis",
    restore: "Schon abonniert? Mit Code wiederherstellen",
    fine: "Zahlung über Stripe. Abos verlängern sich automatisch bis zur Kündigung. Kein Ersatz für seelsorgerliche oder professionelle Hilfe.",
    menu: "Einstellungen", denomLabel: "Deine Tradition (optional)", transLabel: "Bevorzugte Übersetzung",
    newChat: "Neuer Chat", exportChat: "Export (.md)", upgrade: "Premium holen", manage: "Abo verwalten", restoreBtn: "Zugang wiederherstellen",
    free: "Kostenloser Plan", premium: "Premium aktiv", renewsOn: (d) => `Verlängert am ${d}`, endsOn: (d) => `Aktiv bis ${d}`, privacy: "Datenschutz", terms: "AGB",
    cdTitle: "Du bist Premium 🎉", cdBody: "Speichere diesen Code. Wenn du das Handy wechselst oder Browserdaten löschst, gib ihn unter „Zugang wiederherstellen“ ein.", copy: "Kopieren", copyCode: "Code kopieren", copied: "Kopiert ✓",
    tabEmail: "E-Mail-Link", tabCode: "Backup-Code", rcBody: "Gib deinen Wiederherstellungscode ein (NYBC-XXXX-XXXX-XXXX).", rcSubmit: "Mit Code wiederherstellen",
    crisisTag: "Echte menschliche Hilfe ist jetzt erreichbar", canceledCheckout: "Bezahlung abgebrochen — nichts abgebucht.", exported: "Gespräch exportiert ✓",
    enterCode: "Wiederherstellungscode eingeben (NYBC-XXXX-XXXX-XXXX):", restored: "Premium wiederhergestellt ✓", badCode: "Code nicht gefunden.",
    lgTitle: "Anmelden, um Premium wiederherzustellen", lgBody: "Gib die E-Mail ein, mit der du bezahlt hast. Wir senden einen Einmal-Link, kein Passwort.", lgPh: "du@email.de", lgSend: "Link senden", lgSent: "Prüfe dein Postfach (und Spam) — der Link gilt 15 Minuten.", lgNone: "Für diese E-Mail wurde kein Premium-Abo gefunden. Nutze die E-Mail der Zahlung.", lgCode: "Stattdessen Wiederherstellungscode nutzen", lgBad: "Der Link ist ungültig oder abgelaufen. Fordere einen neuen an.", lgMany: "Zu viele Versuche. Bitte später erneut.",
    thinking: ["Befrage das himmlische WLAN…", "Staube die Konkordanz ab…", "Bitte Mose, kurz die Tafeln zu halten…", "Zähle Engel auf einer Nadelspitze…", "Lese die Fußnoten, damit du es nicht musst…", "Bete, dass der Server nicht abstürzt…"],
    toneLabel: "Ton des Chats", toneOpts: ["Verspielt & witzig", "Sanft & ernst"],
    errGeneric: "Auch Engel haben schlechte WLAN-Tage. Nochmal versuchen?", errOffline: "Du bist offline. Auch Gebete brauchen Empfang.",
    denoms: ["", "Katholisch", "Orthodox", "Evangelisch", "Baptistisch", "Pfingstlich", "Freikirchlich", "Unsicher / keine"],
    starters: ["Darf ich an Gott zweifeln?", "Die Kirche hat mich verletzt. Wo fange ich an?", "Was sagt die Bibel wirklich über die Hölle?", "Hilf mir, Psalm 23 zu verstehen", "Wie bete ich, wenn ich nichts fühle?"],
  },
};

// Versete publice: KJV, Cornilescu, Luther 1912.
const VERSES = [
  { ref: "John 3:16", en: "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.", ro: "Fiindcă atât de mult a iubit Dumnezeu lumea, că a dat pe singurul Lui Fiu, pentru ca oricine crede în El să nu piară, ci să aibă viața veșnică.", de: "Denn also hat Gott die Welt geliebt, daß er seinen eingeborenen Sohn gab, auf daß alle, die an ihn glauben, nicht verloren werden, sondern das ewige Leben haben." },
  { ref: "Psalm 23:1", en: "The LORD is my shepherd; I shall not want.", ro: "Domnul este păstorul meu: nu voi duce lipsă de nimic.", de: "Der HERR ist mein Hirte, mir wird nichts mangeln." },
  { ref: "Matthew 11:28", en: "Come unto me, all ye that labour and are heavy laden, and I will give you rest.", ro: "Veniți la Mine, toți cei trudiți și împovărați, și Eu vă voi da odihnă.", de: "Kommet her zu mir, alle, die ihr mühselig und beladen seid; ich will euch erquicken." },
  { ref: "Isaiah 41:10", en: "Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee.", ro: "Nu te teme de nimic, căci Eu sunt cu tine; nu te uita cu îngrijorare, căci Eu sunt Dumnezeul tău!", de: "Fürchte dich nicht, ich bin mit dir; weiche nicht, denn ich bin dein Gott; ich stärke dich, ich helfe dir auch." },
  { ref: "Proverbs 3:5", en: "Trust in the LORD with all thine heart; and lean not unto thine own understanding.", ro: "Încrede-te în Domnul din toată inima ta, și nu te bizui pe înțelepciunea ta.", de: "Verlaß dich auf den HERRN von ganzem Herzen, und verlaß dich nicht auf deinen Verstand." },
  { ref: "Joshua 1:9", en: "Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.", ro: "Nu ți-am poruncit Eu? Fii tare și curajos! Nu te speria și nu te îngrozi, căci Domnul Dumnezeul tău este cu tine în orice lucru pe care-l vei întreprinde.", de: "Siehe, ich habe dir geboten, daß du getrost und freudig seiest. Laß dir nicht grauen und entsetze dich nicht; denn der HERR, dein Gott, ist mit dir in allem, was du tun wirst." },
];

const $ = (id) => document.getElementById(id);
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

const urlParams = new URLSearchParams(location.search);
const urlLang = urlParams.get("lang");
let lang = (["en", "ro", "de"].includes(urlLang) ? urlLang : null) || store.get("lang", null) || (navigator.language || "en").slice(0, 2);
if (!T[lang]) lang = "en";
let token = store.get("token", null);
let history = store.get("history", []);
let st = { plan: "free", remaining: 0, limit: 0, periodEnd: null, cancelAtPeriodEnd: false };
let busy = false;
let activeAbort = null;
const t = () => T[lang];

/* ---------- Toasts (fără alert/prompt native) ---------- */
function toast(message, kind = "info", duration = 3600) {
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

/* ---------- API ---------- */
async function api(path, body, signal) {
  const res = await fetch(path, {
    method: body === undefined ? "GET" : "POST",
    headers: { "content-type": "application/json", ...(token ? { "x-nybc-token": token } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });
  return res;
}

async function refreshStatus() {
  try {
    const res = await api("/api/status");
    if (!res.ok) return;
    const j = await res.json();
    if (j.token) { token = j.token; store.set("token", token); }
    st = j;
    renderQuota();
    if ($("proBadge")) $("proBadge").hidden = st.plan !== "premium";
  } catch {}
}

/* ---------- Formatare sigură (doar noduri DOM, fără innerHTML) ---------- */
const VERSE_RE = /\b((?:[1-3]\s+)?(?:Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|Samuel|Kings|Chronicles|Ezra|Nehemiah|Esther|Job|Psalms?|Proverbs|Ecclesiastes|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|Corinthians|Galatians|Ephesians|Philippians|Colossians|Thessalonians|Timothy|Titus|Philemon|Hebrews|James|Peter|Jude|Revelation|Geneza|Exodul|Psalmul|Psalmii|Proverbe|Isaia|Matei|Marcu|Luca|Ioan|Faptele|Romani|Corinteni|Galateni|Efeseni|Filipeni|Evrei|Iacov|Apocalipsa|Mose|Psalm|Sprüche|Jesaja|Matthäus|Markus|Lukas|Johannes|Römer|Korinther|Offenbarung)\s+\d{1,3}:\d{1,3}(?:[-–]\d{1,3})?)\b/g;

function appendVerseRefs(parent, text) {
  VERSE_RE.lastIndex = 0;
  let lastIdx = 0;
  let m;
  while ((m = VERSE_RE.exec(text)) !== null) {
    if (m.index > lastIdx) parent.append(document.createTextNode(text.slice(lastIdx, m.index)));
    const span = document.createElement("span");
    span.className = "verse-ref";
    span.textContent = m[1];
    parent.append(span);
    lastIdx = VERSE_RE.lastIndex;
  }
  if (lastIdx < text.length) parent.append(document.createTextNode(text.slice(lastIdx)));
}

function appendInline(parent, text) {
  const tokenRe = /(\*\*[^*]+\*\*|\*[^*\n]+\*|https:\/\/findahelpline\.com\S*)/g;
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
      const a = document.createElement("a");
      a.href = cleanUrl; a.target = "_blank"; a.rel = "noopener noreferrer";
      a.textContent = cleanUrl.replace(/^https:\/\//, "");
      parent.append(a);
      if (trail) parent.append(document.createTextNode(trail));
    }
    lastIdx = tokenRe.lastIndex;
  }
  if (lastIdx < text.length) appendVerseRefs(parent, text.slice(lastIdx));
}

function renderRichText(container, text, isCrisisCard = false) {
  container.replaceChildren();
  if (isCrisisCard) {
    const banner = document.createElement("div");
    banner.className = "crisis-banner";
    banner.textContent = "♥ " + t().crisisTag;
    container.append(banner);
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
        appendInline(li, l.replace(/^\s*(?:•|-|\*)\s+/, ""));
        ul.append(li);
      }
      container.append(ul);
    } else if (lines.every((l) => /^\s*>\s?/.test(l))) {
      const bq = document.createElement("blockquote");
      appendInline(bq, lines.map((l) => l.replace(/^\s*>\s?/, "")).join(" "));
      container.append(bq);
    } else {
      const p = document.createElement("p");
      lines.forEach((l, i) => { if (i > 0) p.append(document.createElement("br")); appendInline(p, l); });
      container.append(p);
    }
  }
}

/* ---------- Randare ---------- */
function applyLang() {
  document.documentElement.lang = lang;
  const x = t();
  $("tTitle").textContent = x.title; $("tSub").textContent = x.sub;
  $("input").placeholder = x.placeholder; $("disc").textContent = x.disc;
  $("langBtn").textContent = lang.toUpperCase();
  $("lTone").textContent = x.toneLabel; $("mTitle").textContent = x.menu; $("lDenom").textContent = x.denomLabel; $("lTrans").textContent = x.transLabel;
  $("mNew").textContent = x.newChat; $("mExport").textContent = x.exportChat; $("mUpgrade").textContent = x.upgrade; $("mManage").textContent = x.manage;
  $("mRestore").textContent = x.restoreBtn; $("lPrivacy").textContent = x.privacy; $("lTerms").textContent = x.terms;
  $("lgTitle").textContent = x.lgTitle; $("tabEmail").textContent = x.tabEmail; $("tabCode").textContent = x.tabCode;
  $("lgBody").textContent = x.lgBody; $("lgEmail").placeholder = x.lgPh; $("lgSend").textContent = x.lgSend;
  $("rcBody").textContent = x.rcBody; $("rcSubmit").textContent = x.rcSubmit;
  $("pwTitle").textContent = x.pwTitle; $("pwSub").textContent = x.pwSub; $("pwRestore").textContent = x.restore; $("pwFine").textContent = x.fine;
  $("pwList").replaceChildren(...x.perks.map((p) => Object.assign(document.createElement("li"), { textContent: p })));
  const sel = $("denom"); const cur = store.get("denom", "");
  sel.replaceChildren(...x.denoms.map((d, i) => Object.assign(document.createElement("option"), { value: d, textContent: i ? d : "—", selected: d === cur })));
  const tn = $("tone"); const curTone = store.get("tone", "playful");
  tn.replaceChildren(...["playful", "gentle"].map((v, i) => Object.assign(document.createElement("option"), { value: v, textContent: x.toneOpts[i], selected: v === curTone })));
  const tr = $("trans"); const curT = store.get("trans", "");
  const translations = ["", "KJV", "NIV", "ESV", "Cornilescu", "Luther 1912", "Elberfelder"];
  tr.replaceChildren(...translations.map((d) => Object.assign(document.createElement("option"), { value: d, textContent: d || "—", selected: d === curT })));
  renderPlans(); renderVotd(); renderStarters(); renderQuota();
}

function renderVotd() {
  const day = Math.floor(Date.now() / 86400e3);
  const v = VERSES[day % VERSES.length];
  const box = $("votd");
  const small = Object.assign(document.createElement("small"), { textContent: t().votd });
  const q = Object.assign(document.createElement("q"), { textContent: v[lang] });
  const cite = Object.assign(document.createElement("cite"), { textContent: v.ref });
  const btn = Object.assign(document.createElement("button"), { type: "button", textContent: t().explain });
  btn.onclick = () => send(`${v.ref}: ${v[lang]}`.slice(0, 300) + (lang === "ro" ? "\n\nExplică-mi acest verset." : lang === "de" ? "\n\nErkläre mir diesen Vers." : "\n\nExplain this verse to me."));
  box.replaceChildren(small, q, cite, btn);
}

function renderStarters() {
  $("starters").replaceChildren(...t().starters.map((s) => {
    const b = Object.assign(document.createElement("button"), { type: "button", textContent: s });
    b.onclick = () => send(s);
    return b;
  }));
}

function renderQuota() {
  const el = $("quota"); const x = t();
  el.replaceChildren();
  if (st.plan === "premium") { el.textContent = x.leftP(st.remaining ?? 0); return; }
  if ((st.remaining ?? 0) > 0) { el.textContent = x.left(st.remaining); return; }
  el.append(x.noneLeft + " ");
  const b = Object.assign(document.createElement("b"), { textContent: x.unlock });
  b.onclick = openPaywall; el.append(b);
}

function renderPlans() {
  const x = t();
  const mk = (key, best) => {
    const p = PRICES[key];
    const b = document.createElement("button"); b.type = "button"; b.className = "plan" + (best ? " best" : "");
    const left = document.createElement("div");
    const s = Object.assign(document.createElement("strong"), { textContent: x[key] });
    left.append(s);
    if (best) left.append(Object.assign(document.createElement("small"), { textContent: x.save }));
    const price = Object.assign(document.createElement("div"), { className: "price", textContent: `${p.amount[lang] || p.amount.en} ${p.per[lang]}` });
    b.append(left, price);
    if (best) b.append(Object.assign(document.createElement("span"), { className: "tag", textContent: x.best }));
    b.onclick = () => checkout(key);
    return b;
  };
  $("plans").replaceChildren(mk("yearly", true), mk("monthly"), mk("weekly"));
}

function createCopyBar(getText) {
  const bar = document.createElement("div");
  bar.className = "msg-actions";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "msg-act";
  btn.textContent = t().copy;
  btn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(getText());
      btn.textContent = t().copied;
      setTimeout(() => { btn.textContent = t().copy; }, 1600);
    } catch {}
  };
  bar.append(btn);
  return bar;
}

function addMsg(role, text, cls = "", crisis = false) {
  $("welcome").hidden = true;
  const wrap = document.createElement("div");
  wrap.className = `msg ${role} ${cls} ${crisis ? "crisis" : ""}`.trim();
  const b = document.createElement("div");
  b.className = "bubble";
  if (role === "bot" && cls !== "typing" && cls !== "err") {
    renderRichText(b, text, crisis);
    wrap.append(b, createCopyBar(() => text));
  } else {
    b.textContent = text;
    wrap.append(b);
  }
  $("chat").append(wrap);
  $("chat").scrollTop = $("chat").scrollHeight;
  return b;
}

function setBusy(on) {
  busy = on;
  const btn = $("send");
  btn.classList.toggle("stop", on);
  btn.textContent = on ? "■" : "➤";
  btn.disabled = false;
}

/* ---------- Chat ---------- */
async function send(text) {
  text = (text || "").trim();
  if (!text || busy) return;
  if (st.plan !== "premium" && (st.remaining ?? 1) <= 0) return openPaywall();
  setBusy(true);
  $("input").value = ""; autoGrow(); updateCharCount();
  history.push({ role: "user", content: text });
  addMsg("user", text);
  const bubble = addMsg("bot", "", "typing");
  const wrap = bubble.parentElement;
  let acc = "";
  let isCrisisResp = false;
  const ac = new AbortController();
  activeAbort = ac;
  const quips = t().thinking; let qi = Math.floor(Math.random() * quips.length);
  bubble.textContent = quips[qi];
  const qTimer = setInterval(() => { if (!acc) { qi = (qi + 1) % quips.length; bubble.textContent = quips[qi]; } }, 1700);
  try {
    const res = await api("/api/chat", {
      messages: history.slice(-14).map(({ role, content }) => ({ role, content })), lang,
      denomination: store.get("denom", ""), translation: store.get("trans", ""), tone: store.get("tone", "playful"),
    }, ac.signal);
    if (res.status === 429) {
      wrap.remove(); history.pop(); await refreshStatus(); openPaywall(); return;
    }
    if (res.status === 401) { token = null; store.set("token", null); await refreshStatus(); throw new Error("auth"); }
    if (!res.ok || !res.body) throw new Error("http " + res.status);
    isCrisisResp = res.headers.get("x-nybc-crisis") === "1";
    if (isCrisisResp) wrap.classList.add("crisis");
    const reader = res.body.getReader(); const dec = new TextDecoder();
    for (;;) {
      const { value, done } = await reader.read(); if (done) break;
      acc += dec.decode(value, { stream: true });
      const near = $("chat").scrollHeight - $("chat").scrollTop - $("chat").clientHeight < 90;
      renderRichText(bubble, acc, isCrisisResp);
      if (near) $("chat").scrollTop = $("chat").scrollHeight;
    }
    if (!acc.trim()) throw new Error("empty");
    wrap.append(createCopyBar(() => acc));
    history.push({ role: "assistant", content: acc, crisis: isCrisisResp }); store.set("history", history.slice(-40));
    const remHdr = res.headers.get("x-nybc-remaining");
    if (!isCrisisResp) {
      if (remHdr !== null && !Number.isNaN(Number(remHdr))) { st.remaining = Number(remHdr); renderQuota(); }
      else await refreshStatus();
    }
  } catch (e) {
    if (e?.name === "AbortError") {
      if (acc.trim()) {
        wrap.append(createCopyBar(() => acc));
        history.push({ role: "assistant", content: acc, crisis: isCrisisResp }); store.set("history", history.slice(-40));
      } else {
        wrap.remove(); history.pop();
      }
    } else {
      history.pop();
      bubble.textContent = navigator.onLine ? t().errGeneric : t().errOffline;
      wrap.classList.add("err");
    }
  } finally {
    clearInterval(qTimer);
    activeAbort = null;
    wrap?.classList.remove("typing"); setBusy(false); renderQuota();
  }
}

function restoreHistory() {
  for (const m of history) addMsg(m.role === "user" ? "user" : "bot", m.content, "", !!m.crisis);
}

function autoGrow() { const i = $("input"); i.style.height = "auto"; i.style.height = Math.min(i.scrollHeight, 140) + "px"; }
function updateCharCount() {
  const el = $("charCount"); if (!el) return;
  const n = $("input").value.length;
  el.hidden = n < 1400;
  if (!el.hidden) { el.textContent = `${n}/2000`; el.classList.toggle("warn", n >= 1850); }
}

function exportChat() {
  if (!history.length) return;
  const md = ["# Not Your Bible Chat", "", ...history.map((m) => `### ${m.role === "user" ? "You" : "Not Your Bible Chat"}\n\n${m.content}\n`)].join("\n");
  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: `not-your-bible-chat-${new Date().toISOString().slice(0, 10)}.md` });
  document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  toast(t().exported, "ok");
}

/* ---------- Premium ---------- */
function openPaywall() { $("menu").close(); $("paywall").showModal(); }

async function checkout(plan) {
  try {
    const res = await api("/api/checkout", { plan, lang });
    const j = await res.json();
    if (res.ok && j.url) location.href = j.url; else throw new Error(j.error);
  } catch { toast(t().errGeneric, "err"); }
}

async function handleReturn() {
  const p = new URLSearchParams(location.search);
  if (p.get("canceled") === "1") {
    history_replace();
    toast(t().canceledCheckout, "info", 4000);
    return;
  }
  const sid = p.get("session_id");
  if (!sid) return;
  history_replace();
  for (let i = 0; i < 4; i++) {
    try {
      const res = await api("/api/claim", { session_id: sid });
      const j = await res.json();
      if (res.ok && j.restoreCode) { showCode(j.restoreCode); await refreshStatus(); return; }
    } catch {}
    await new Promise((r) => setTimeout(r, 1500));
  }
  toast(t().errGeneric, "err", 4500);
}
function history_replace() { window.history.replaceState({}, "", location.pathname); }

function showCode(code) {
  $("cdTitle").textContent = t().cdTitle; $("cdBody").textContent = t().cdBody;
  $("cdCode").textContent = code; $("cdCopy").textContent = t().copyCode;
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

function restore(mode = "email") {
  $("paywall").close(); $("menu").close();
  setRestoreTab(mode);
  $("loginDlg").showModal();
}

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
    if (res.ok) {
      await refreshStatus();
      $("loginDlg").close();
      $("rcInput").value = "";
      toast(t().restored, "ok");
    } else {
      msg.classList.add("err");
      msg.textContent = res.status === 429 ? t().lgMany : t().badCode;
    }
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

/* ---------- Evenimente ---------- */
$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  if (busy) { activeAbort?.abort(); return; }
  send($("input").value);
});
$("input").addEventListener("input", () => { autoGrow(); updateCharCount(); });
$("input").addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (!busy) send($("input").value); } });
$("langBtn").onclick = () => { lang = lang === "en" ? "ro" : lang === "ro" ? "de" : "en"; store.set("lang", lang); applyLang(); };
$("menuBtn").onclick = () => {
  const prem = st.plan === "premium";
  let accTxt = prem ? t().premium : t().free;
  if (prem && st.periodEnd) {
    const d = new Intl.DateTimeFormat(lang, { year: "numeric", month: "short", day: "numeric" }).format(new Date(st.periodEnd));
    accTxt += " · " + (st.cancelAtPeriodEnd ? t().endsOn(d) : t().renewsOn(d));
  }
  $("mAccount").textContent = accTxt;
  $("mUpgrade").hidden = prem; $("mManage").hidden = !prem;
  $("mExport").disabled = history.length === 0;
  $("menu").showModal();
};
$("denom").onchange = (e) => store.set("denom", e.target.value);
$("tone").onchange = (e) => store.set("tone", e.target.value);
$("trans").onchange = (e) => store.set("trans", e.target.value);
$("mNew").onclick = () => {
  if (busy) activeAbort?.abort();
  history = []; store.set("history", []);
  const w = $("welcome"); w.hidden = false; $("chat").replaceChildren(w);
  $("menu").close();
};
$("mExport").onclick = () => { exportChat(); $("menu").close(); };
$("mUpgrade").onclick = openPaywall;
$("mManage").onclick = manage;
$("mRestore").onclick = () => restore("email");
$("tabEmail").onclick = () => setRestoreTab("email");
$("tabCode").onclick = () => setRestoreTab("code");
$("lgForm").addEventListener("submit", sendLink);
$("rcForm").addEventListener("submit", submitRestoreCode);
$("rcInput").addEventListener("input", (e) => {
  const clean = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 16);
  e.target.value = (clean.match(/.{1,4}/g) || []).join("-");
});
$("pwRestore").onclick = () => restore("email");
document.querySelectorAll("[data-close]").forEach((b) => (b.onclick = () => b.closest("dialog").close()));
document.querySelectorAll("dialog.sheet").forEach((dlg) => {
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
});

/* ---------- Intrare de pe site: ?topic=doubt|hurt|hell|psalm|pray (&lang=ro) ---------- */
const TOPIC_INDEX = { doubt: 0, hurt: 1, hell: 2, psalm: 3, pray: 4 };
async function handleTopic() {
  const p = new URLSearchParams(location.search);
  const topic = p.get("topic");
  if (p.get("lang")) store.set("lang", lang);
  if (topic === null && !p.get("lang")) return;
  history_replace();
  if (topic in TOPIC_INDEX && history.length === 0) {
    await send(t().starters[TOPIC_INDEX[topic]]);
  }
}

/* ---------- Progressive UI enhancements; original copy and app flows are preserved ---------- */
function initProgressiveUI() {
  const topActions = document.querySelector(".top-actions");
  if (!topActions || document.getElementById("themeBtn")) return;

  // Explicit theme choice, while retaining the operating-system preference by default.
  const themeKey = "nybc-theme";
  const savedTheme = (() => { try { return localStorage.getItem(themeKey); } catch { return null; } })();
  const systemDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const applyTheme = (theme) => {
    document.documentElement.dataset.theme = theme;
    const button = document.getElementById("themeBtn");
    if (button) {
      button.textContent = theme === "dark" ? "☀" : "☾";
      button.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
      button.title = button.getAttribute("aria-label");
    }
  };

  const themeButton = document.createElement("button");
  themeButton.type = "button";
  themeButton.id = "themeBtn";
  themeButton.className = "chip";
  themeButton.setAttribute("aria-label", "Toggle color theme");
  topActions.insertBefore(themeButton, document.getElementById("menuBtn"));
  applyTheme(savedTheme === "light" || savedTheme === "dark" ? savedTheme : systemDark ? "dark" : "light");
  themeButton.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem(themeKey, next); } catch {}
  });

  // Reading position indicator for the scrollable conversation.
  const app = document.getElementById("app");
  const progress = document.createElement("div");
  progress.className = "nybc-progress";
  progress.setAttribute("aria-hidden", "true");
  progress.innerHTML = "<span></span>";
  app.prepend(progress);
  const progressFill = progress.firstElementChild;

  // Quick return to the newest messages when browsing a long conversation.
  const jump = document.createElement("button");
  jump.type = "button";
  jump.className = "nybc-jump";
  jump.textContent = "↓";
  jump.setAttribute("aria-label", "Jump to latest message");
  jump.title = "Jump to latest message";
  app.append(jump);
  const chat = document.getElementById("chat");
  const updateScrollUI = () => {
    const max = chat.scrollHeight - chat.clientHeight;
    const pct = max > 0 ? (chat.scrollTop / max) * 100 : 0;
    progressFill.style.width = `${Math.max(0, Math.min(100, pct))}%`;
    jump.classList.toggle("visible", max > 80 && max - chat.scrollTop > 180);
  };
  chat.addEventListener("scroll", updateScrollUI, { passive: true });
  jump.addEventListener("click", () => chat.scrollTo({ top: chat.scrollHeight, behavior: "smooth" }));
  new MutationObserver(updateScrollUI).observe(chat, { childList: true, subtree: true });
  window.addEventListener("resize", updateScrollUI, { passive: true });
  updateScrollUI();
}

/* ---------- Pornire ---------- */
initProgressiveUI();
applyLang();
restoreHistory();
await refreshStatus();
await handleReturn();
await handleLogin();
await handleTopic();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
