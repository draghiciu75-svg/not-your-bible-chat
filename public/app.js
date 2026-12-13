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
    newChat: "New chat", upgrade: "Go Premium", manage: "Manage subscription", restoreBtn: "Restore access",
    free: "Free plan", premium: "Premium active", privacy: "Privacy", terms: "Terms",
    cdTitle: "You're Premium 🎉", cdBody: "Save this code. If you switch phones or clear your browser, enter it under “Restore access”.", copy: "Copy code", copied: "Copied ✓",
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
    newChat: "Conversație nouă", upgrade: "Treci pe Premium", manage: "Gestionează abonamentul", restoreBtn: "Restaurează accesul",
    free: "Plan gratuit", premium: "Premium activ", privacy: "Confidențialitate", terms: "Termeni",
    cdTitle: "Ești Premium 🎉", cdBody: "Salvează acest cod. Dacă schimbi telefonul sau ștergi datele browserului, îl introduci la „Restaurează accesul”.", copy: "Copiază codul", copied: "Copiat ✓",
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
    newChat: "Neuer Chat", upgrade: "Premium holen", manage: "Abo verwalten", restoreBtn: "Zugang wiederherstellen",
    free: "Kostenloser Plan", premium: "Premium aktiv", privacy: "Datenschutz", terms: "AGB",
    cdTitle: "Du bist Premium 🎉", cdBody: "Speichere diesen Code. Wenn du das Handy wechselst oder Browserdaten löschst, gib ihn unter „Zugang wiederherstellen“ ein.", copy: "Code kopieren", copied: "Kopiert ✓",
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
let st = { plan: "free", remaining: 0, limit: 0 };
let busy = false;
const t = () => T[lang];

/* ---------- API ---------- */
async function api(path, body) {
  const res = await fetch(path, {
    method: body === undefined ? "GET" : "POST",
    headers: { "content-type": "application/json", ...(token ? { "x-nybc-token": token } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return res;
}

async function refreshStatus() {
  try {
    const res = await api("/api/status");
    const j = await res.json();
    if (j.token) { token = j.token; store.set("token", token); }
    st = j;
    renderQuota();
  } catch {}
}

/* ---------- Randare ---------- */
function applyLang() {
  document.documentElement.lang = lang;
  const x = t();
  $("tTitle").textContent = x.title; $("tSub").textContent = x.sub;
  $("input").placeholder = x.placeholder; $("disc").textContent = x.disc;
  $("langBtn").textContent = lang.toUpperCase();
  $("lTone").textContent = x.toneLabel; $("mTitle").textContent = x.menu; $("lDenom").textContent = x.denomLabel; $("lTrans").textContent = x.transLabel;
  $("mNew").textContent = x.newChat; $("mUpgrade").textContent = x.upgrade; $("mManage").textContent = x.manage;
  $("mRestore").textContent = x.restoreBtn; $("lPrivacy").textContent = x.privacy; $("lTerms").textContent = x.terms;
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

function addMsg(role, text, cls = "") {
  $("welcome").hidden = true;
  const wrap = document.createElement("div"); wrap.className = `msg ${role} ${cls}`;
  const b = document.createElement("div"); b.className = "bubble"; b.textContent = text;
  wrap.append(b); $("chat").append(wrap);
  $("chat").scrollTop = $("chat").scrollHeight;
  return b;
}

/* ---------- Chat ---------- */
async function send(text) {
  text = (text || "").trim();
  if (!text || busy) return;
  if (st.plan !== "premium" && (st.remaining ?? 1) <= 0) return openPaywall();
  busy = true; $("send").disabled = true; $("input").value = ""; autoGrow();
  history.push({ role: "user", content: text });
  addMsg("user", text);
  const bubble = addMsg("bot", "", "typing");
  let acc = "";
  const quips = t().thinking; let qi = Math.floor(Math.random() * quips.length);
  bubble.textContent = quips[qi];
  const qTimer = setInterval(() => { if (!acc) { qi = (qi + 1) % quips.length; bubble.textContent = quips[qi]; } }, 1700);
  try {
    const res = await api("/api/chat", {
      messages: history.slice(-14), lang,
      denomination: store.get("denom", ""), translation: store.get("trans", ""), tone: store.get("tone", "playful"),
    });
    if (res.status === 429) {
      bubble.parentElement.remove(); history.pop(); await refreshStatus(); openPaywall(); return;
    }
    if (res.status === 401) { token = null; store.set("token", null); await refreshStatus(); throw new Error("auth"); }
    if (!res.ok || !res.body) throw new Error("http " + res.status);
    const reader = res.body.getReader(); const dec = new TextDecoder();
    for (;;) {
      const { value, done } = await reader.read(); if (done) break;
      acc += dec.decode(value, { stream: true });
      bubble.textContent = acc; $("chat").scrollTop = $("chat").scrollHeight;
    }
    if (!acc.trim()) throw new Error("empty");
    history.push({ role: "assistant", content: acc }); store.set("history", history.slice(-40));
    if (res.headers.get("x-nybc-crisis") !== "1") await refreshStatus();
  } catch (e) {
    history.pop();
    bubble.textContent = navigator.onLine ? t().errGeneric : t().errOffline;
    bubble.parentElement.classList.add("err");
  } finally {
    clearInterval(qTimer);
    bubble.parentElement?.classList.remove("typing"); busy = false; $("send").disabled = false; renderQuota();
  }
}

function restoreHistory() {
  for (const m of history) addMsg(m.role === "user" ? "user" : "bot", m.content);
}

function autoGrow() { const i = $("input"); i.style.height = "auto"; i.style.height = Math.min(i.scrollHeight, 140) + "px"; }

/* ---------- Premium ---------- */
function openPaywall() { $("menu").close(); $("paywall").showModal(); }

async function checkout(plan) {
  try {
    const res = await api("/api/checkout", { plan, lang });
    const j = await res.json();
    if (j.url) location.href = j.url; else throw new Error(j.error);
  } catch { alert(t().errGeneric); }
}

async function handleReturn() {
  const p = new URLSearchParams(location.search);
  const sid = p.get("session_id");
  if (!sid) return;
  history_replace();
  for (let i = 0; i < 3; i++) {
    try {
      const res = await api("/api/claim", { session_id: sid });
      const j = await res.json();
      if (res.ok && j.restoreCode) { showCode(j.restoreCode); await refreshStatus(); return; }
    } catch {}
    await new Promise((r) => setTimeout(r, 1500));
  }
  alert(t().errGeneric);
}
function history_replace() { window.history.replaceState({}, "", location.pathname); }

function showCode(code) {
  $("cdTitle").textContent = t().cdTitle; $("cdBody").textContent = t().cdBody;
  $("cdCode").textContent = code; $("cdCopy").textContent = t().copy;
  $("cdCopy").onclick = async () => { try { await navigator.clipboard.writeText(code); $("cdCopy").textContent = t().copied; } catch {} };
  $("codeDlg").showModal();
}

function restore() {
  const x = t();
  $("lgTitle").textContent = x.lgTitle; $("lgBody").textContent = x.lgBody;
  $("lgEmail").placeholder = x.lgPh; $("lgSend").textContent = x.lgSend; $("lgCode").textContent = x.lgCode;
  $("lgMsg").textContent = ""; $("paywall").close(); $("menu").close(); $("loginDlg").showModal();
}

async function sendLink(e) {
  e.preventDefault();
  const email = $("lgEmail").value.trim();
  $("lgSend").disabled = true; $("lgMsg").textContent = "…";
  try {
    const res = await api("/api/login/request", { email, lang });
    $("lgMsg").textContent = res.ok ? t().lgSent : res.status === 429 ? t().lgMany : t().errGeneric;
  } catch { $("lgMsg").textContent = t().errOffline; }
  $("lgSend").disabled = false;
}

async function handleLogin() {
  const p = new URLSearchParams(location.search);
  const tk = p.get("login");
  if (!tk) return;
  history_replace();
  try {
    const res = await api("/api/login/verify", { token: tk });
    const j = await res.json();
    if (!res.ok) return alert(t().lgBad);
    await refreshStatus();
    alert(j.premium ? t().restored : t().lgNone);
  } catch { alert(t().errGeneric); }
}

async function restoreByCode() {
  const code = prompt(t().enterCode);
  if (!code) return;
  const res = await api("/api/restore", { code });
  if (res.ok) { await refreshStatus(); $("paywall").close(); $("menu").close(); alert(t().restored); }
  else alert(t().badCode);
}

async function manage() {
  const res = await api("/api/portal", {});
  const j = await res.json();
  if (j.url) location.href = j.url; else alert(t().errGeneric);
}

/* ---------- Evenimente ---------- */
$("form").addEventListener("submit", (e) => { e.preventDefault(); send($("input").value); });
$("input").addEventListener("input", autoGrow);
$("input").addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send($("input").value); } });
$("langBtn").onclick = () => { lang = lang === "en" ? "ro" : lang === "ro" ? "de" : "en"; store.set("lang", lang); applyLang(); };
$("menuBtn").onclick = () => {
  const prem = st.plan === "premium";
  $("mAccount").textContent = prem ? t().premium : t().free;
  $("mUpgrade").hidden = prem; $("mManage").hidden = !prem;
  $("menu").showModal();
};
$("denom").onchange = (e) => store.set("denom", e.target.value);
$("tone").onchange = (e) => store.set("tone", e.target.value);
$("trans").onchange = (e) => store.set("trans", e.target.value);
$("mNew").onclick = () => { history = []; store.set("history", []); location.reload(); };
$("mUpgrade").onclick = openPaywall;
$("mManage").onclick = manage;
$("mRestore").onclick = restore;
$("lgForm").addEventListener("submit", sendLink);
$("lgCode").onclick = () => { $("loginDlg").close(); restoreByCode(); };
$("pwRestore").onclick = restore;
document.querySelectorAll("[data-close]").forEach((b) => (b.onclick = () => b.closest("dialog").close()));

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
