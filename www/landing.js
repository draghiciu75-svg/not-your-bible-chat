(function () {
  "use strict";

  const FORMSPREE_ENDPOINT = "https://formspree.io/f/mrpkerqd";
  const WEB3FORMS_KEY = "4a7d9765-b8ad-450d-9c22-73559e0d88c4";

  const TIERS = {
    RON: {
      weekly: { price: "15 RON", period: "/ săpt.", note: "Anulezi oricând · Fără obligații" },
      monthly: { price: "29 RON", period: "/ lună", note: "7 zile gratuit · Cel mai flexibil" },
      annual: { price: "149 RON", period: "/ an", note: "12,40 RON/lună · 7 zile gratuit · Economisești 57%" }
    },
    EUR: {
      weekly: { price: "3,99 €", period: "/ Wo.", note: "Jederzeit kündbar · Kein Risiko" },
      monthly: { price: "7,99 €", period: "/ Mo.", note: "7 Tage kostenlos · Flexibel" },
      annual: { price: "39,99 €", period: "/ Jahr", note: "3,33 €/Mo. · 7 Tage kostenlos · 58 % sparen" }
    },
    USD: {
      weekly: { price: "$3.99", period: "/ wk", note: "Cancel anytime · Zero commitment" },
      monthly: { price: "$7.99", period: "/ mo", note: "7-day free trial · Most flexible" },
      annual: { price: "$39.99", period: "/ yr", note: "$3.33/mo · 7-day free trial · Save 58%" }
    }
  };

  const LD_COPY = {
    ro: {
      navHow: "Cum funcționează",
      navGuides: "Ghiduri",
      navPricing: "Abonament",
      navFaq: "Întrebări",
      navOpenApp: "Intră în app",
      navCta: "Începe gratuit →",
      heroPill: "CONSTRUIT DE UN TEOLOG REAL · 20+ ANI DE CĂLĂUZIRE",
      heroTitle: "Liniște sufletească și răspunsuri sincere — oricând ai nevoie, fără predici.",
      heroSub: "Anxietate la 2 noaptea, răni lăsate de biserică, îndoieli sau un verset greu. Reflecții zilnice de 3 minute, ghiduri pe stări și chat biblic 24/7 construite din 20+ ani de experiență reală.",
      heroCta: "Începe gratuit (60 sec) →",
      heroSecondary: "Deschide direct aplicația",
      heroMicro1: "✓ 7 zile gratuit · fără reclame",
      heroMicro2: "✓ Română, Engleză & Germană",
      heroMicro3: "✓ Funcționează instant pe telefon & desktop",
      phoneTag: "REFLECȚIA ZILEI · 2 MIN",
      phoneQuote: "„Când biserica te-a rănit, nu-ți pedepsi propriul suflet. Îndoiala nu e un defect — e dovada că ești onest.”",
      phoneAuthor: "Constantin Ziegler · M.A. Teologie",
      phoneP1: "💬 Simt anxietate și nu pot dormi",
      phoneP2: "💬 De ce pare că Dumnezeu tace?",
      phoneP3: "💬 M-a rănit biserica, cum merg mai departe?",
      proof1Top: "20+ ani",
      proof1Sub: "Experiență reală de consiliere",
      proof2Top: "M.A. Teologie",
      proof2Sub: "Friedensau, Germania",
      proof3Top: "RO · EN · DE",
      proof3Sub: "Web + iOS + Android PWA",
      proof4Top: "0 reclame",
      proof4Sub: "Fără vinovăție · Bursă gratuită",
      howTitle: "Cum te ajută Not Your Bible Chat în fiecare zi",
      howSub: "Simplitatea aplicațiilor moderne de Bible Chat, îmbinată cu onestitatea și căldura unui om real cu 20 de ani de experiență.",
      feat1Title: "1. Întrebări fără tabuuri, 24/7",
      feat1Desc: "Adu-ți îndoielile, versetele complicate, durerea sau dilemele morale și primește răspunsuri clare, în 3 tonuri la alegere (Consiliere, Autoironie, Stand-up teologic).",
      feat2Title: "2. Ritm zilnic de pace în 3 minute",
      feat2Desc: "Reflecția zilei (text + audio + card PNG), check-in emoțional, exercițiu ghidat de respirație 60s, planuri scurte de 3 zile și jurnalul tău privat.",
      feat3Title: "3. Om real în spate, nu doar un algoritm",
      feat3Desc: "Conținut scris de Constantin Ziegler, cu acces la comunitatea Not Your Church și cercuri umane pe Zoom atunci când ai nevoie de oameni reali.",
      founderEyebrow: "OM REAL ÎN SPATELE APLICAȚIEI",
      founderTitle: "Constantin Ziegler — Founder & Spiritual Counselor",
      founderBio: "Am construit Not Your Bible Chat după peste 20 de ani în care am ascultat oameni răniți de rigiditate religioasă, obosiți de vinovăție sau copleșiți de anxietate. Aici nu te judecă nimeni, nu primești predici prefabricate și poți pune orice întrebare cu sinceritate.",
      founderCta: "Începe gratuit planul tău →",
      emailTitle: "Primește zilnic 1 gând sincer de 2 minute pe email",
      emailSub: "Gratuit, fără spam, dezabonare cu 1 clic. Include ghidul nostru de 7 zile pentru liniște fără vinovăție.",
      emailPlaceholder: "adresa.ta@email.ro",
      emailBtn: "Trimite-mi gândul zilnic →",
      emailOk: "✓ Mulțumesc! Ești înscris — verifică inbox-ul și intră liber în aplicație.",
      emailErr: "Te rog introdu o adresă de email validă.",
      pricingTitle: "Un abonament corect — mai accesibil decât aplicațiile de 13 $/lună",
      pricingSub: "Începi gratuit azi. Pentru acces nelimitat 24/7 la toate modurile, planurile ghidate și biblioteca completă, alege ritmul care ți se potrivește (plus bursă gratuită pentru cine nu-și permite).",
      tierWeeklyName: "Săptămânal",
      tierMonthlyName: "Lunar",
      tierAnnualName: "Anual",
      tierBestBadge: "CEL MAI BUN PREȚ · -57%",
      tierCta: "Începe 7 zile gratuit →",
      tierCtaWeekly: "Alege săptămânal →",
      tFeat1: "Chat 24/7 nelimitat în toate cele 3 moduri",
      tFeat2: "Toate planurile ghidate & biblioteca completă",
      tFeat3: "Reflecții audio, Carduri PNG & Jurnal privat",
      tFeat4: "Fără reclame · Anulezi cu 1 click oricând",
      guidesTitle: "Ghiduri pe întrebările reale ale oamenilor",
      guidesSub: "Articole clare, fără limbaj de lemn, pe temele care ne frământă cel mai des.",
      guideRead: "Citește ghidul →",
      faqTitle: "Întrebări frecvente",
      fq1: "Cum diferă Not Your Bible Chat de alte aplicații de Bible Chat?",
      fa1: "Aplicațiile clasice de Bible Chat sunt construite de studiouri mari pe un ton evanghelic standard și costă ~13 $/lună. Not Your Bible Chat este construit direct de Constantin Ziegler (M.A. Teologie, 20+ ani de consiliere), cu loc sincer pentru îndoială, umor sănătos, zero vinovăție și legătură reală cu comunitatea umană.",
      fq2: "Pot folosi aplicația gratuit?",
      fa2: "Da! Ai acces gratuit la reflecția zilnică, biblioteca de versete pe stări, quiz, respirația de 60s, jurnalul privat și 5 conversații AI pe zi. Pentru acces nelimitat poți activa oricând un abonament recurent (sau cere un cod de bursă gratuită).",
      fq3: "Pot anula abonamentul oricând?",
      fa3: "Da, cu 1 singur clic, fără contract și fără întrebări incomode.",
      fq4: "Este psihoterapie sau consiliere medicală?",
      fa4: "Nu. Aplicația oferă reflecție spirituală, context biblic și sprijin zilnic de orientare — nu diagnostic medical sau psihoterapie. În caz de criză acută, apelează imediat 112 (RO/UE) sau 988 (SUA).",
      finalTitle: "Gata să ai un spațiu sincer de liniște în buzunar?",
      finalSub: "Răspunde la 2 întrebări scurte și primești pe loc planul tău personalizat.",
      finalCta: "Începe gratuit acum →",
      obStep1Title: "Ce te apasă cel mai mult azi?",
      obStep1Sub: "Personalizăm prima ta sesiune exact pe starea ta.",
      obOpts1: [
        { key: "anxious", label: "😟 Anxietate, stres sau gânduri care nu se opresc" },
        { key: "church_hurt", label: "💔 Răni lăsate de biserică sau oboseală religioasă" },
        { key: "doubt", label: "🤔 Îndoieli, întrebări tabu sau versete grele" },
        { key: "grief", label: "🕯️ Doliu, pierdere sau o săptămână prea grea" },
        { key: "peace", label: "☀️ Vreau doar un ritm zilnic de 3 minute de liniște" }
      ],
      obStep2Title: "Ce ton ți se potrivește cel mai bine?",
      obStep2Sub: "Îl poți schimba oricând din interiorul aplicației.",
      obOpts2: [
        { key: "counseling", label: "🌿 Cald & profund (20+ ani de consiliere reală)" },
        { key: "classic", label: "☕ Sincer cu autoironie și umor sănătos" },
        { key: "standup", label: "⚡ Direct, viu și fără limbaj de lemn" }
      ],
      obStep3Title: "Planul tău personalizat este gata!",
      obStep3Sub: "Lasă emailul tău ca să primești gratuit gândul zilnic de 2 minute + acces instant în aplicație:",
      obEmailBtn: "Intră în aplicația mea personalizată →",
      obSkip: "Continuă direct fără email →"
    },

    en: {
      navHow: "How it works",
      navGuides: "Guides",
      navPricing: "Pricing",
      navFaq: "FAQ",
      navOpenApp: "Open App",
      navCta: "Get Started Free →",
      heroPill: "BUILT BY A REAL THEOLOGIAN · 20+ YRS COUNSELING",
      heroTitle: "Honest answers and daily peace — anytime you need it, with zero guilt.",
      heroSub: "2 a.m. anxiety, church-hurt, honest doubt, or a hard Bible verse. 3-minute daily reflections, emotion-based Scripture guides, and 24/7 conversation shaped by 20+ years of real human counseling.",
      heroCta: "Get Started Free (60 sec) →",
      heroSecondary: "Enter app directly",
      heroMicro1: "✓ 7-day free trial · zero ads",
      heroMicro2: "✓ English, Romanian & German",
      heroMicro3: "✓ Works instantly on phone & desktop",
      phoneTag: "TODAY'S REFLECTION · 2 MIN",
      phoneQuote: "“When church hurt you, don’t punish your own soul. Doubt isn’t a defect — it’s proof you’re still honest.”",
      phoneAuthor: "Constantin Ziegler · M.A. Theology",
      phoneP1: "💬 I'm feeling anxious and can't sleep",
      phoneP2: "💬 Why does God feel silent?",
      phoneP3: "💬 I was hurt by church — how do I heal?",
      proof1Top: "20+ yrs",
      proof1Sub: "Real human counseling",
      proof2Top: "M.A. Theology",
      proof2Sub: "Friedensau, Germany",
      proof3Top: "EN · RO · DE",
      proof3Sub: "Web + iOS + Android PWA",
      proof4Top: "Zero ads",
      proof4Sub: "No guilt · Free scholarship",
      howTitle: "How Not Your Bible Chat supports you every day",
      howSub: "The effortless daily rhythm of modern Bible Chat apps, combined with the honesty and warmth of a real theologian.",
      feat1Title: "1. Ask the taboo questions, 24/7",
      feat1Desc: "Bring doubts, tough verses, grief, or moral dilemmas and get clear answers in 3 voices (Counseling, Warm Self-Irony, or Theological Stand-up).",
      feat2Title: "2. Daily peace in 3 minutes",
      feat2Desc: "Daily reflection (text + audio + shareable PNG card), emotional heart check-in, 60-second grounding breath, short guided plans, and private journal.",
      feat3Title: "3. A real human behind the app",
      feat3Desc: "Crafted by Constantin Ziegler (M.A. Theology, 20+ years counseling), connected to the open Not Your Church community and real Zoom circles.",
      founderEyebrow: "REAL HUMAN BEHIND THE APP",
      founderTitle: "Constantin Ziegler — Founder & Spiritual Counselor",
      founderBio: "I built Not Your Bible Chat after two decades of sitting with thoughtful people bruised by rigid religious systems, tired of guilt, or carrying midnight anxiety. Here nobody lectures you, and every honest question is welcome.",
      founderCta: "Get Started Free →",
      emailTitle: "Get one honest 2-minute reflection by email each morning",
      emailSub: "Free, zero spam, 1-click unsubscribe. Includes our 7-day calm & guilt-free starter guide.",
      emailPlaceholder: "you@example.com",
      emailBtn: "Send me the daily note →",
      emailOk: "✓ You're in! Check your inbox and feel free to jump right into the app.",
      emailErr: "Please enter a valid email address.",
      pricingTitle: "Fair recurring plans — less than half the price of $12.99/mo apps",
      pricingSub: "Start free today. Unlock unlimited 24/7 conversations, all voice modes, and every guided plan with a 7-day free trial (plus free scholarship codes for anyone in need).",
      tierWeeklyName: "Weekly",
      tierMonthlyName: "Monthly",
      tierAnnualName: "Annual",
      tierBestBadge: "BEST VALUE · SAVE 58%",
      tierCta: "Start 7-day free trial →",
      tierCtaWeekly: "Choose Weekly →",
      tFeat1: "Unlimited 24/7 conversations in all 3 voice modes",
      tFeat2: "All guided reflection plans & full Scripture library",
      tFeat3: "Audio reflections, PNG Story Cards & private journal",
      tFeat4: "Zero ads · Cancel in 1 click anytime",
      guidesTitle: "Honest guides for life’s hardest questions",
      guidesSub: "Clear, non-preachy reading on the exact topics people search at 2 a.m.",
      guideRead: "Read guide →",
      faqTitle: "Frequently asked questions",
      fq1: "How is Not Your Bible Chat different from other Bible Chat apps?",
      fa1: "Mainstream Bible Chat apps are built by big app studios with standard devotional scripts at ~$12.99/mo. Not Your Bible Chat is crafted by Constantin Ziegler (M.A. Theology, 20+ yrs counseling) with honest room for doubt, warm humor, zero guilt, and real community.",
      fq2: "Can I use the app for free?",
      fa2: "Yes! Daily reflections, the emotion-based verse finder, Bible quiz, 60-second calm breath, private journal, and 5 live chats per day are free forever. Upgrade only if you want unlimited 24/7 access.",
      fq3: "Can I cancel anytime?",
      fa3: "Yes — 1 click, zero contracts, zero guilt.",
      fq4: "Is this psychotherapy or medical care?",
      fa4: "No. This app offers spiritual reflection, biblical context, and daily encouragement — not licensed psychotherapy or medical treatment. In an acute crisis, please call 988 (US/Canada) or 112 (EU).",
      finalTitle: "Ready for an honest, guilt-free space of peace in your pocket?",
      finalSub: "Answer 2 quick questions and unlock your personalized daily plan right now.",
      finalCta: "Get Started Free →",
      obStep1Title: "What’s weighing on your heart most today?",
      obStep1Sub: "We’ll personalize your first session around what matters right now.",
      obOpts1: [
        { key: "anxious", label: "😟 Anxiety, stress, or racing 2 a.m. thoughts" },
        { key: "church_hurt", label: "💔 Church-hurt or religious exhaustion" },
        { key: "doubt", label: "🤔 Honest doubts, taboo questions, or tough verses" },
        { key: "grief", label: "🕯️ Grief, loss, or a week that got too heavy" },
        { key: "peace", label: "☀️ I just want a calm 3-minute daily rhythm" }
      ],
      obStep2Title: "Which conversation voice fits you best?",
      obStep2Sub: "You can switch anytime inside the app.",
      obOpts2: [
        { key: "counseling", label: "🌿 Warm & grounded (20+ yrs counseling)" },
        { key: "classic", label: "☕ Honest with warm self-irony" },
        { key: "standup", label: "⚡ Direct, vivid & zero church-speak" }
      ],
      obStep3Title: "Your personalized plan is ready!",
      obStep3Sub: "Enter your email to receive the free 2-minute daily reflection + instant access:",
      obEmailBtn: "Open my personalized app →",
      obSkip: "Skip email & enter app →"
    },

    de: {
      navHow: "So funktioniert's",
      navGuides: "Ratgeber",
      navPricing: "Abo",
      navFaq: "FAQ",
      navOpenApp: "App öffnen",
      navCta: "Kostenlos starten →",
      heroPill: "VON EINEM ECHTEN THEOLOGEN · 20+ JAHRE BERATUNG",
      heroTitle: "Ehrliche Antworten und tägliche Ruhe — jederzeit, ohne Schuldgefühle.",
      heroSub: "Unruhe um 2 Uhr nachts, Kirchenverletzungen, echte Zweifel oder ein schwerer Bibelvers. Tägliche 3-Minuten-Impulse, Bibel-Guides nach Stimmung und 24/7 Gespräch aus über 20 Jahren echter Erfahrung.",
      heroCta: "Kostenlos starten (60 Sek.) →",
      heroSecondary: "Direkt in die App",
      heroMicro1: "✓ 7 Tage kostenlos · keine Werbung",
      heroMicro2: "✓ Deutsch, Englisch & Rumänisch",
      heroMicro3: "✓ Sofort auf Handy & Desktop nutzbar",
      phoneTag: "IMPULS DES TAGES · 2 MIN",
      phoneQuote: "„Wenn die Kirche dich verletzt hat, bestrafe nicht deine eigene Seele. Zweifel ist kein Defekt — er zeigt, dass du ehrlich bist.“",
      phoneAuthor: "Constantin Ziegler · M.A. Theologie",
      phoneP1: "💬 Ich bin unruhig und kann nicht schlafen",
      phoneP2: "💬 Warum fühlt sich Gott still an?",
      phoneP3: "💬 Kirchenverletzung — wie geht es weiter?",
      proof1Top: "20+ Jahre",
      proof1Sub: "Echte Seelsorge-Erfahrung",
      proof2Top: "M.A. Theologie",
      proof2Sub: "Friedensau, Deutschland",
      proof3Top: "DE · EN · RO",
      proof3Sub: "Web + iOS + Android PWA",
      proof4Top: "0 Werbung",
      proof4Sub: "Ohne Schuld · Gratis-Stipendium",
      howTitle: "Wie Not Your Bible Chat dich jeden Tag begleitet",
      howSub: "Die Leichtigkeit moderner Bible-Chat-Apps, verbunden mit der Ehrlichkeit und Wärme eines echten Theologen.",
      feat1Title: "1. Tabufreie Fragen, 24/7",
      feat1Desc: "Bring Zweifel, schwere Verse, Trauer oder Lebensfragen mit — wähle aus 3 Stilen (Beratung 20+ J., Selbstironie oder Theologisches Stand-up).",
      feat2Title: "2. Tägliche Ruhe in 3 Minuten",
      feat2Desc: "Tagesimpuls (Text + Audio + PNG-Card), Herz-Check-in, 60-Sekunden-Atemübung, kurze 3-Tage-Pläne und dein privates Tagebuch.",
      feat3Title: "3. Ein echter Mensch dahinter",
      feat3Desc: "Entwickelt von Constantin Ziegler (M.A. Theologie, 20+ Jahre Beratung), verbunden mit der offenen Not Your Church-Community.",
      founderEyebrow: "ECHTER MENSCH HINTER DER APP",
      founderTitle: "Constantin Ziegler — Founder & Spiritual Counselor",
      founderBio: "Ich habe Not Your Bible Chat nach zwei Jahrzehnten Gesprächen mit Menschen aufgebaut, die von starren Kirchensystemen verletzt oder erschöpft waren. Hier belehrt dich niemand — jede ehrliche Frage ist willkommen.",
      founderCta: "Kostenlos starten →",
      emailTitle: "Erhalte jeden Morgen 1 ehrlichen 2-Minuten-Impuls per E-Mail",
      emailSub: "Kostenlos, kein Spam, mit 1 Klick abbestellbar. Inklusive 7-Tage-Ruhe-Guide.",
      emailPlaceholder: "du@beispiel.de",
      emailBtn: "Täglichen Impuls senden →",
      emailOk: "✓ Danke! Du bist dabei — schau in dein Postfach und starte direkt in der App.",
      emailErr: "Bitte gib eine gültige E-Mail-Adresse ein.",
      pricingTitle: "Faire Abos — deutlich günstiger als 12,99 €/Monat Apps",
      pricingSub: "Heute kostenlos starten. Für unbegrenzten 24/7 Zugang wähle dein passendes Abo mit 7 Tagen kostenloser Testphase (plus kostenlose Stipendien-Codes).",
      tierWeeklyName: "Wöchentlich",
      tierMonthlyName: "Monatlich",
      tierAnnualName: "Jährlich",
      tierBestBadge: "BESTER PREIS · -58 %",
      tierCta: "7 Tage kostenlos testen →",
      tierCtaWeekly: "Wöchentlich wählen →",
      tFeat1: "Unbegrenzter 24/7 Chat in allen 3 Stilen",
      tFeat2: "Alle geführten Pläne & komplette Bibliothek",
      tFeat3: "Audio-Impulse, PNG-Cards & privates Tagebuch",
      tFeat4: "Werbefrei · Jederzeit mit 1 Klick kündbar",
      guidesTitle: "Ratgeber für die echten Fragen des Lebens",
      guidesSub: "Klare Texte ohne Kirchenfloskeln zu den Themen, die Menschen wirklich beschäftigen.",
      guideRead: "Ratgeber lesen →",
      faqTitle: "Häufige Fragen",
      fq1: "Wie unterscheidet sich Not Your Bible Chat von anderen Bible-Chat-Apps?",
      fa1: "Klassische Bible-Chat-Apps kommen von großen App-Studios und kosten ~12,99 €/Monat. Not Your Bible Chat wurde von Constantin Ziegler (M.A. Theologie, 20+ Jahre Beratung) geschaffen — mit Raum für Zweifel, Humor, null Schuld und echter Gemeinschaft.",
      fq2: "Kann ich die App kostenlos nutzen?",
      fa2: "Ja! Tagesimpuls, Vers-Finder nach Stimmung, Bibel-Quiz, 60-Sekunden-Atemübung, privates Tagebuch und 5 Live-Chats täglich sind dauerhaft kostenlos.",
      fq3: "Kann ich jederzeit kündigen?",
      fa3: "Ja — mit 1 Klick, ohne Laufzeitbindung.",
      fq4: "Ist das Psychotherapie oder medizinische Behandlung?",
      fa4: "Nein. Die App bietet spirituelle Reflexion und Orientierung — keine Psychotherapie. In akuten Krisen wende dich bitte sofort an 0800 111 0 111 (DE) oder 112 (EU).",
      finalTitle: "Bereit für einen ehrlichen Ort der Ruhe in deiner Tasche?",
      finalSub: "Beantworte 2 kurze Fragen und starte sofort deinen persönlichen Plan.",
      finalCta: "Jetzt kostenlos starten →",
      obStep1Title: "Was bewegt dich heute am meisten?",
      obStep1Sub: "Wir passen deinen Start direkt an deine aktuelle Situation an.",
      obOpts1: [
        { key: "anxious", label: "😟 Unruhe, Stress oder nächtliches Grübeln" },
        { key: "church_hurt", label: "💔 Kirchenverletzungen oder religiöse Erschöpfung" },
        { key: "doubt", label: "🤔 Zweifel, Tabufragen oder schwere Bibelstellen" },
        { key: "grief", label: "🕯️ Trauer, Verlust oder eine zu schwere Woche" },
        { key: "peace", label: "☀️ Ich wünsche mir einfach 3 ruhige Minuten am Tag" }
      ],
      obStep2Title: "Welcher Gesprächsstil passt zu dir?",
      obStep2Sub: "Du kannst ihn jederzeit in der App wechseln.",
      obOpts2: [
        { key: "counseling", label: "🌿 Warm & tiefgehend (20+ Jahre Beratung)" },
        { key: "classic", label: "☕ Ehrlich mit warmer Selbstironie" },
        { key: "standup", label: "⚡ Direkt, lebendig & ohne Kirchenfloskeln" }
      ],
      obStep3Title: "Dein persönlicher Plan ist bereit!",
      obStep3Sub: "Trag deine E-Mail ein für den kostenlosen 2-Minuten-Tagesimpuls + sofortigen Start:",
      obEmailBtn: "Meine personalisierte App öffnen →",
      obSkip: "Ohne E-Mail direkt in die App →"
    }
  };

  const TOPIC_TO_PROMPT = {
    ro: {
      anxious: "Simt multă anxietate și gânduri care nu se opresc. Ai un gând sincer și un verset care să mă liniștească acum?",
      church_hurt: "Am fost rănit de oameni din biserică și simt oboseală față de instituție. Cum îmi păstrez sufletul întreg?",
      doubt: "Am îndoieli reale despre credință și câteva întrebări grele. E în regulă să nu am certitudini?",
      grief: "Trec prin doliu și o perioadă grea în care cuvintele par goale. Ce ajută cu adevărat?",
      peace: "Vreau să încep un ritm simplu de 3 minute pe zi pentru liniște, fără vinovăție. De unde încep?"
    },
    en: {
      anxious: "I'm feeling anxious and my mind won't slow down. Can you share an honest thought and a grounding verse?",
      church_hurt: "I was hurt by church and feel exhausted by religious institutions. How do I heal without losing myself?",
      doubt: "I have honest doubts and tough questions about faith. Is it okay not to have all the answers?",
      grief: "I'm walking through grief and a really heavy week where clichés don't help. What actually helps?",
      peace: "I'd love a simple 3-minute daily rhythm for peace without religious guilt. Where should I start?"
    },
    de: {
      anxious: "Ich fühle mich unruhig und meine Gedanken drehen sich im Kreis. Hast du einen ehrlichen Gedanken und einen ruhigen Vers?",
      church_hurt: "Ich wurde von der Kirche verletzt und bin erschöpft von religiösen Institutionen. Wie finde ich wieder Frieden?",
      doubt: "Ich habe echte Zweifel und schwere Fragen zum Glauben. Ist es okay, nicht alle Antworten zu haben?",
      grief: "Ich gehe durch Trauer und eine sehr schwere Woche, in der Floskeln nicht helfen. Was trägt wirklich?",
      peace: "Ich wünsche mir einen ruhigen 3-Minuten-Tagesrhythmus ohne Schuldgefühle. Wo fange ich an?"
    }
  };

  const $ = (id) => document.getElementById(id);

  function getLang() {
    try {
      const saved = JSON.parse(localStorage.getItem("nybc_lang") || "null");
      if (saved && LD_COPY[saved]) return saved;
    } catch (_) {}
    const urlL = (new URLSearchParams(location.search).get("lang") || "").toLowerCase();
    if (LD_COPY[urlL]) return urlL;
    const nav = (navigator.language || "ro").toLowerCase();
    return nav.startsWith("de") ? "de" : nav.startsWith("en") ? "en" : "ro";
  }

  function getCurrency() {
    try {
      const saved = JSON.parse(localStorage.getItem("nybc_curr") || "null");
      if (saved && TIERS[saved]) return saved;
    } catch (_) {}
    const l = getLang();
    return l === "ro" ? "RON" : l === "de" ? "EUR" : "USD";
  }

  let ldLang = getLang();
  let ldCurr = getCurrency();
  let obStep = 1;
  let obTopic = "peace";
  let obTone = "counseling";

  async function submitLeadEmail(email, source, extra) {
    const payload = Object.assign({ email, source, language: ldLang }, extra || {});
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) return true;
    } catch (_) {}
    try {
      const res2 = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `Not Your Bible Chat — ${source}`,
          email,
          message: JSON.stringify(payload, null, 2)
        })
      });
      const d = await res2.json();
      return Boolean(res2.ok && d.success);
    } catch (_) {
      return false;
    }
  }

  function showMode(mode) {
    document.body.classList.toggle("mode-landing", mode === "landing");
    document.body.classList.toggle("mode-app", mode === "app");
    if (mode === "app") {
      try { localStorage.setItem("nybc_onboarded", "1"); } catch (_) {}
      window.scrollTo(0, 0);
    }
  }

  function renderPricing() {
    const t = LD_COPY[ldLang] || LD_COPY.ro;
    const spec = TIERS[ldCurr] || TIERS.RON;

    if ($("ldWeeklyPrice")) $("ldWeeklyPrice").innerHTML = `${spec.weekly.price} <span style="font-size:0.95rem;font-weight:500;">${spec.weekly.period}</span>`;
    if ($("ldWeeklyNote")) $("ldWeeklyNote").textContent = spec.weekly.note;

    if ($("ldMonthlyPrice")) $("ldMonthlyPrice").innerHTML = `${spec.monthly.price} <span style="font-size:0.95rem;font-weight:500;">${spec.monthly.period}</span>`;
    if ($("ldMonthlyNote")) $("ldMonthlyNote").textContent = spec.monthly.note;

    if ($("ldAnnualPrice")) $("ldAnnualPrice").innerHTML = `${spec.annual.price} <span style="font-size:0.95rem;font-weight:500;">${spec.annual.period}</span>`;
    if ($("ldAnnualNote")) $("ldAnnualNote").textContent = spec.annual.note;

    document.querySelectorAll(".ld-curr-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.ldCurr === ldCurr);
    });

    // Also sync in-app recurring billing cycle cards if present
    updateInAppBillingDisplay();
  }

  let activeCycle = "annual";
  function updateInAppBillingDisplay() {
    const spec = TIERS[ldCurr] || TIERS.RON;
    const plan = spec[activeCycle] || spec.annual;
    const proBig = $("proPriceBig");
    const proSub = $("proPriceSub");
    const btnSub = $("btnSubscribeNow");
    if (proBig) proBig.textContent = `${plan.price} ${plan.period}`;
    if (proSub) proSub.textContent = plan.note;
    if (btnSub) {
      const ctaPrefix = ldLang === "ro" ? "Începe cu" : ldLang === "de" ? "Starten mit" : "Start with";
      btnSub.textContent = `${ctaPrefix} ${plan.price} ${plan.period} →`;
    }
    const badge = $("sidePriceBadge");
    if (badge) badge.textContent = ldLang === "ro" ? "7 zile gratuit" : ldLang === "de" ? "7 Tage gratis" : "7-day free trial";
    const mobSub = $("mobNavSupporter");
    if (mobSub) mobSub.textContent = "Pro";
    document.querySelectorAll(".cycle-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.cycle === activeCycle);
    });
  }

  function applyLandingCopy() {
    const t = LD_COPY[ldLang] || LD_COPY.ro;
    const map = {
      ldNavHow: t.navHow,
      ldNavGuides: t.navGuides,
      ldNavPricing: t.navPricing,
      ldNavFaq: t.navFaq,
      ldNavOpenApp: t.navOpenApp,
      ldNavCta: t.navCta,
      ldHeroPill: t.heroPill,
      ldHeroTitle: t.heroTitle,
      ldHeroSub: t.heroSub,
      ldHeroCta: t.heroCta,
      ldHeroSecondary: t.heroSecondary,
      ldMicro1: t.heroMicro1,
      ldMicro2: t.heroMicro2,
      ldMicro3: t.heroMicro3,
      ldPhoneTag: t.phoneTag,
      ldPhoneQuote: t.phoneQuote,
      ldPhoneAuthor: t.phoneAuthor,
      ldPhoneP1: t.phoneP1,
      ldPhoneP2: t.phoneP2,
      ldPhoneP3: t.phoneP3,
      ldProof1Top: t.proof1Top, ldProof1Sub: t.proof1Sub,
      ldProof2Top: t.proof2Top, ldProof2Sub: t.proof2Sub,
      ldProof3Top: t.proof3Top, ldProof3Sub: t.proof3Sub,
      ldProof4Top: t.proof4Top, ldProof4Sub: t.proof4Sub,
      ldHowTitle: t.howTitle, ldHowSub: t.howSub,
      ldFeat1Title: t.feat1Title, ldFeat1Desc: t.feat1Desc,
      ldFeat2Title: t.feat2Title, ldFeat2Desc: t.feat2Desc,
      ldFeat3Title: t.feat3Title, ldFeat3Desc: t.feat3Desc,
      ldFounderEyebrow: t.founderEyebrow,
      ldFounderTitle: t.founderTitle,
      ldFounderBio: t.founderBio,
      ldFounderCta: t.founderCta,
      ldEmailTitle: t.emailTitle,
      ldEmailSub: t.emailSub,
      ldEmailBtn: t.emailBtn,
      ldPricingTitle: t.pricingTitle,
      ldPricingSub: t.pricingSub,
      ldTierWeeklyName: t.tierWeeklyName,
      ldTierMonthlyName: t.tierMonthlyName,
      ldTierAnnualName: t.tierAnnualName,
      ldTierBestBadge: t.tierBestBadge,
      ldWeeklyCta: t.tierCtaWeekly,
      ldMonthlyCta: t.tierCta,
      ldAnnualCta: t.tierCta,
      ldGuidesTitle: t.guidesTitle,
      ldGuidesSub: t.guidesSub,
      ldFaqTitle: t.faqTitle,
      ldFq1: t.fq1, ldFa1: t.fa1,
      ldFq2: t.fq2, ldFa2: t.fa2,
      ldFq3: t.fq3, ldFa3: t.fa3,
      ldFq4: t.fq4, ldFa4: t.fa4,
      ldFinalTitle: t.finalTitle,
      ldFinalSub: t.finalSub,
      ldFinalCta: t.finalCta,
      obStep1Title: t.obStep1Title, obStep1Sub: t.obStep1Sub,
      obStep2Title: t.obStep2Title, obStep2Sub: t.obStep2Sub,
      obStep3Title: t.obStep3Title, obStep3Sub: t.obStep3Sub,
      obEmailBtn: t.obEmailBtn, obSkipBtn: t.obSkip
    };

    Object.entries(map).forEach(([id, val]) => {
      const el = $(id);
      if (el) el.textContent = val;
    });

    if ($("ldEmailInput")) $("ldEmailInput").placeholder = t.emailPlaceholder;
    if ($("obEmailInput")) $("obEmailInput").placeholder = t.emailPlaceholder;

    document.querySelectorAll(".ld-tier-f1").forEach((el) => (el.textContent = t.tFeat1));
    document.querySelectorAll(".ld-tier-f2").forEach((el) => (el.textContent = t.tFeat2));
    document.querySelectorAll(".ld-tier-f3").forEach((el) => (el.textContent = t.tFeat3));
    document.querySelectorAll(".ld-tier-f4").forEach((el) => (el.textContent = t.tFeat4));
    document.querySelectorAll(".ld-seo-more").forEach((el) => (el.textContent = t.guideRead));

    // Render onboarding options
    const o1 = $("obStep1Opts");
    if (o1) {
      o1.innerHTML = "";
      t.obOpts1.forEach((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ob-opt";
        btn.textContent = item.label;
        btn.addEventListener("click", () => {
          obTopic = item.key;
          setObStep(2);
        });
        o1.appendChild(btn);
      });
    }

    const o2 = $("obStep2Opts");
    if (o2) {
      o2.innerHTML = "";
      t.obOpts2.forEach((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ob-opt";
        btn.textContent = item.label;
        btn.addEventListener("click", () => {
          obTone = item.key;
          setObStep(3);
        });
        o2.appendChild(btn);
      });
    }

    document.querySelectorAll("[data-ld-lang]").forEach((b) => {
      b.classList.toggle("active", b.dataset.ldLang === ldLang);
    });

    renderPricing();
  }

  function setObStep(step) {
    obStep = step;
    [1, 2, 3].forEach((n) => {
      const el = $(`obStep${n}`);
      if (el) el.classList.toggle("active", n === step);
    });
    const fill = $("obProgressFill");
    if (fill) fill.style.width = `${Math.round((step / 3) * 100)}%`;
  }

  function openOnboarding(preselectedTopic) {
    if (preselectedTopic) {
      obTopic = preselectedTopic;
      setObStep(2);
    } else {
      setObStep(1);
    }
    const modal = $("obBackdrop");
    if (modal) modal.classList.add("open");
  }

  function closeOnboarding() {
    const modal = $("obBackdrop");
    if (modal) modal.classList.remove("open");
  }

  function enterPersonalizedApp(goToChat, jumpTab) {
    closeOnboarding();
    try {
      const curSettings = JSON.parse(localStorage.getItem("nybc_settings") || '{"aiMode":"hybrid","humor":"counseling","geminiKey":""}');
      curSettings.humor = obTone;
      localStorage.setItem("nybc_settings", JSON.stringify(curSettings));
      localStorage.setItem("nybc_lang", JSON.stringify(ldLang));
      localStorage.setItem("nybc_curr", JSON.stringify(ldCurr));
    } catch (_) {}

    showMode("app");

    // Sync language & tone inside running app
    const langBtn = document.querySelector(`.sidebar .lang-btn[data-lang="${ldLang}"]`);
    if (langBtn) langBtn.click();
    const toneBtn = document.querySelector(`.tone-pill[data-tone="${obTone}"]`);
    if (toneBtn) toneBtn.click();

    if (jumpTab) {
      const navBtn = document.querySelector(`.side-nav-btn[data-tab="${jumpTab}"]`);
      if (navBtn) navBtn.click();
      return;
    }

    if (goToChat) {
      const chatNav = document.querySelector('.side-nav-btn[data-tab="chat"]');
      if (chatNav) chatNav.click();
      const prompt = (TOPIC_TO_PROMPT[ldLang] || TOPIC_TO_PROMPT.ro)[obTopic];
      const inp = $("chatInput");
      if (inp && prompt) {
        inp.value = prompt;
        inp.focus();
      }
    }
  }

  function setupAdminVisibility() {
    const params = new URLSearchParams(location.search);
    const hasAdminParam = params.get("admin") === "1";
    let hasSavedPass = false;
    try { hasSavedPass = Boolean(JSON.parse(localStorage.getItem("nybc_admin_pass") || '""')); } catch (_) {}

    const adminBtns = document.querySelectorAll('[data-tab="admin"]');
    if (!hasAdminParam && !hasSavedPass) {
      adminBtns.forEach((b) => b.classList.add("admin-nav-hidden"));
    }

    const revealBtn = $("btnFounderAdminLink");
    if (revealBtn) {
      revealBtn.addEventListener("click", (e) => {
        e.preventDefault();
        adminBtns.forEach((b) => b.classList.remove("admin-nav-hidden"));
        showMode("app");
        const sideAdmin = document.querySelector('.side-nav-btn[data-tab="admin"]');
        if (sideAdmin) sideAdmin.click();
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(location.search);
    const onboarded = (() => {
      try { return localStorage.getItem("nybc_onboarded") === "1"; } catch (_) { return false; }
    })();

    // Decide initial mode:
    // - Always show app if ?app=1, ?admin=1, ?subscribed=1, or returning onboarded user (unless ?landing=1 or ?start=1)
    if (params.get("landing") === "1") {
      showMode("landing");
    } else if (params.get("start") === "1") {
      showMode("landing");
      setTimeout(() => openOnboarding(params.get("topic") || ""), 120);
    } else if (params.get("app") === "1" || params.get("admin") === "1" || params.get("subscribed") === "1" || onboarded) {
      showMode("app");
    } else {
      showMode("landing");
    }

    applyLandingCopy();
    setupAdminVisibility();

    // Language switch on landing
    document.querySelectorAll("[data-ld-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ldLang = btn.dataset.ldLang;
        ldCurr = ldLang === "ro" ? "RON" : ldLang === "de" ? "EUR" : "USD";
        try {
          localStorage.setItem("nybc_lang", JSON.stringify(ldLang));
          localStorage.setItem("nybc_curr", JSON.stringify(ldCurr));
        } catch (_) {}
        applyLandingCopy();
        const appLangBtn = document.querySelector(`.sidebar .lang-btn[data-lang="${ldLang}"]`);
        if (appLangBtn) appLangBtn.click();
      });
    });

    // Keep landing synced when app language changes
    document.querySelectorAll(".sidebar .lang-btn, .mobile-header .lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        setTimeout(() => {
          ldLang = btn.dataset.lang || ldLang;
          applyLandingCopy();
        }, 20);
      });
    });

    // Currency switcher on landing
    document.querySelectorAll(".ld-curr-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        ldCurr = btn.dataset.ldCurr;
        try { localStorage.setItem("nybc_curr", JSON.stringify(ldCurr)); } catch (_) {}
        renderPricing();
        const appCurrBtn = document.querySelector(`.curr-btn[data-curr="${ldCurr}"]`);
        if (appCurrBtn) appCurrBtn.click();
      });
    });

    // In-app currency & cycle switchers
    document.querySelectorAll(".curr-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        setTimeout(() => {
          ldCurr = btn.dataset.curr || ldCurr;
          renderPricing();
        }, 20);
      });
    });

    document.querySelectorAll(".cycle-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCycle = btn.dataset.cycle || "annual";
        try { localStorage.setItem("nybc_cycle", activeCycle); } catch (_) {}
        updateInAppBillingDisplay();
      });
    });

    // All "Get Started" buttons open the 3-step onboarding quiz
    document.querySelectorAll("[data-open-onboarding]").forEach((btn) => {
      btn.addEventListener("click", () => openOnboarding(btn.dataset.topic || ""));
    });

    // Direct "Open App" buttons
    document.querySelectorAll("[data-enter-app]").forEach((btn) => {
      btn.addEventListener("click", () => enterPersonalizedApp(false, btn.dataset.jumpTab || ""));
    });

    // Pricing tier CTA buttons jump into app Supporter tab with exact cycle selected
    document.querySelectorAll("[data-pick-tier]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCycle = btn.dataset.pickTier || "annual";
        try { localStorage.setItem("nybc_cycle", activeCycle); } catch (_) {}
        updateInAppBillingDisplay();
        enterPersonalizedApp(false, "supporter");
      });
    });

    // Interactive phone mockup prompts jump straight into Chat with that prompt
    document.querySelectorAll("[data-phone-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        obTopic = btn.dataset.phoneTopic || "anxious";
        enterPersonalizedApp(true, "");
      });
    });

    // Return-to-landing button inside sidebar
    const backLandingBtn = $("btnViewLanding");
    if (backLandingBtn) {
      backLandingBtn.addEventListener("click", (e) => {
        e.preventDefault();
        showMode("landing");
        window.scrollTo(0, 0);
      });
    }

    // Onboarding modal close & form
    if ($("obCloseBtn")) $("obCloseBtn").addEventListener("click", closeOnboarding);
    if ($("obBackdrop")) {
      $("obBackdrop").addEventListener("click", (e) => {
        if (e.target === $("obBackdrop")) closeOnboarding();
      });
    }
    if ($("obSkipBtn")) {
      $("obSkipBtn").addEventListener("click", () => enterPersonalizedApp(true, ""));
    }
    if ($("obEmailForm")) {
      $("obEmailForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = ($("obEmailInput")?.value || "").trim();
        const statusEl = $("obEmailStatus");
        if (!email || !email.includes("@")) {
          if (statusEl) statusEl.textContent = LD_COPY[ldLang].emailErr;
          return;
        }
        const btn = $("obEmailBtn");
        if (btn) btn.disabled = true;
        await submitLeadEmail(email, "Onboarding 3-Step Funnel", { topic: obTopic, tone: obTone });
        if (btn) btn.disabled = false;
        enterPersonalizedApp(true, "");
      });
    }

    // Mid-page newsletter email capture
    if ($("ldEmailForm")) {
      $("ldEmailForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = ($("ldEmailInput")?.value || "").trim();
        const statusEl = $("ldEmailStatus");
        const t = LD_COPY[ldLang];
        if (!email || !email.includes("@")) {
          if (statusEl) statusEl.textContent = t.emailErr;
          return;
        }
        const btn = $("ldEmailBtn");
        if (btn) btn.disabled = true;
        const ok = await submitLeadEmail(email, "Daily 2-Min Devotional Lead");
        if (btn) btn.disabled = false;
        if (statusEl) statusEl.textContent = ok ? t.emailOk : t.emailErr;
        if (ok && $("ldEmailInput")) $("ldEmailInput").value = "";
      });
    }
  });
})();
