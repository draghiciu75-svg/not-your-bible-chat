(function () {
  "use strict";

  const FORMSPREE_ENDPOINT = "https://formspree.io/f/mrpkerqd";
  const WEB3FORMS_KEY = "4a7d9765-b8ad-450d-9c22-73559e0d88c4";

  const TIERS = {
    RON: {
      weekly: { price: "25 lei", period: "/ săpt.", note: "Până la 100 mesaje/zi · Anulezi oricând" },
      monthly: { price: "49 lei", period: "/ lună", note: "Până la 100 mesaje/zi · Cel mai flexibil" },
      annual: { price: "199 lei", period: "/ an", note: "Cel mai avantajos · Până la 100 mesaje/zi · Anulezi oricând" }
    },
    EUR: {
      weekly: { price: "4,99 €", period: "/ Wo.", note: "Bis zu 100 Nachrichten/Tag · Jederzeit kündbar" },
      monthly: { price: "9,99 €", period: "/ Mo.", note: "Bis zu 100 Nachrichten/Tag · Flexibel" },
      annual: { price: "39,99 €", period: "/ Jahr", note: "Bestes Angebot · Bis zu 100 Nachrichten/Tag · Jederzeit kündbar" }
    },
    USD: {
      weekly: { price: "$4.99", period: "/ wk", note: "Up to 100 AI messages/day · Cancel anytime" },
      monthly: { price: "$9.99", period: "/ mo", note: "Up to 100 AI messages/day · Most flexible" },
      annual: { price: "$39.99", period: "/ yr", note: "Best value · Up to 100 AI messages/day · Cancel anytime" }
    }
  };

  const LENS_DATA = {
    anxious: {
      ro: {
        tab: "Anxietate",
        verse: "„Veniți la Mine, toți cei trudiți și împovărați, și Eu vă voi da odihnă.” — Matei 11:28",
        pills: [
          "Ce spune Biblia despre anxietate la 2 noaptea?",
          "Cum mă liniștesc fără clișeul «nu te îngrijora»?",
          "Vreau un exercițiu scurt de 60 secunde și un verset."
        ]
      },
      en: {
        tab: "Anxiety",
        verse: "“Come to me, all you who are weary and burdened, and I will give you rest.” — Matthew 11:28",
        pills: [
          "What does the Bible say about 2 a.m. anxiety?",
          "How do I find peace without cheap religious clichés?",
          "Give me a 60-second grounding breath and one verse."
        ]
      },
      de: {
        tab: "Angst & Ruhe",
        verse: "„Kommt her zu mir, alle, die ihr mühselig und beladen seid.“ — Matthäus 11,28",
        pills: [
          "Was sagt die Bibel bei Unruhe um 2 Uhr nachts?",
          "Wie finde ich Frieden ohne fromme Floskeln?",
          "Gib mir eine 60-Sekunden-Atempause und einen Vers."
        ]
      }
    },
    church_hurt: {
      ro: {
        tab: "Church-Hurt",
        verse: "„Domnul este aproape de cei cu inima zdrobită.” — Psalmul 34:18",
        pills: [
          "M-a rănit biserica — e un păcat dacă iau o pauză?",
          "Cum separ credința sinceră de abuzul de autoritate?",
          "Pot să-L iubesc pe Isus fără să suport spectacolul?"
        ]
      },
      en: {
        tab: "Church-Hurt",
        verse: "“The Lord is close to the brokenhearted.” — Psalm 34:18",
        pills: [
          "I was hurt by church — is it wrong to step away?",
          "How do I separate real faith from religious control?",
          "Can I love Jesus and still be tired of the institution?"
        ]
      },
      de: {
        tab: "Kirchenverletzung",
        verse: "„Der Herr ist nahe denen, die zerbrochenen Herzens sind.“ — Psalm 34,19",
        pills: [
          "Die Kirche hat mich verletzt — darf ich Abstand nehmen?",
          "Wie trenne ich echten Glauben von religiösem Druck?",
          "Kann man Jesus lieben und von der Institution erschöpft sein?"
        ]
      }
    },
    doubt: {
      ro: {
        tab: "Îndoială",
        verse: "„Cred, Doamne! Ajută necredinței mele!” — Marcu 9:24",
        pills: [
          "De ce pare uneori că Dumnezeu tace?",
          "Este îndoiala un păcat sau semn de onestitate?",
          "Cum rămân un om bun dacă nu am toate răspunsurile?"
        ]
      },
      en: {
        tab: "Doubt",
        verse: "“I do believe; help me overcome my unbelief!” — Mark 9:24",
        pills: [
          "Why does Heaven sometimes feel on Do Not Disturb?",
          "Is doubt a sin or proof that my mind is awake?",
          "How do I live honestly without pretending certainty?"
        ]
      },
      de: {
        tab: "Zweifel",
        verse: "„Ich glaube; hilf meinem Unglauben!“ — Markus 9,24",
        pills: [
          "Warum steht der Himmel manchmal auf «Nicht stören»?",
          "Ist Zweifel Sünde oder ein Zeichen von Ehrlichkeit?",
          "Wie lebe ich ehrlich, ohne Gewissheit vorzuspielen?"
        ]
      }
    },
    grief: {
      ro: {
        tab: "Doliu",
        verse: "„Isus plângea.” — Ioan 11:35",
        pills: [
          "Trec prin doliu și frazele de consolare mă dor.",
          "De ce nu pot să mă rog când pierd pe cineva drag?",
          "Ce versete chiar alină fără să minimalizeze durerea?"
        ]
      },
      en: {
        tab: "Grief",
        verse: "“Jesus wept.” — John 11:35",
        pills: [
          "I'm grieving and religious clichés make it worse.",
          "Why can't I find words to pray after a loss?",
          "Which verses comfort without minimizing real pain?"
        ]
      },
      de: {
        tab: "Trauer",
        verse: "„Und Jesus weinte.“ — Johannes 11,35",
        pills: [
          "Ich trauere und fromme Floskeln schmerzen nur noch mehr.",
          "Warum fehlen mir nach einem Verlust die Worte zum Beten?",
          "Welche Verse trösten, ohne den Schmerz kleinzureden?"
        ]
      }
    },
    forgiveness: {
      ro: {
        tab: "Iertare",
        verse: "„Păzește-ți inima mai mult decât orice.” — Proverbe 4:23",
        pills: [
          "Dacă iert pe cineva, trebuie să-l primesc înapoi?",
          "Care e diferența dintre iertare și limite sănătoase?",
          "Cum las jos amărăciunea fără să neg ce s-a întâmplat?"
        ]
      },
      en: {
        tab: "Forgiveness",
        verse: "“Above all else, guard your heart.” — Proverbs 4:23",
        pills: [
          "If I forgive someone, do I have to let them back in?",
          "What's the difference between forgiveness and boundaries?",
          "How do I let go of bitterness without denying the harm?"
        ]
      },
      de: {
        tab: "Vergebung",
        verse: "„Behüte dein Herz mit allem Fleiß.“ — Sprüche 4,23",
        pills: [
          "Muss ich jemanden wieder in mein Leben lassen, wenn ich vergebe?",
          "Was unterscheidet echte Vergebung von gesunden Grenzen?",
          "Wie lasse ich Bitterkeit los, ohne das Unrecht zu leugnen?"
        ]
      }
    },
    purpose: {
      ro: {
        tab: "Sens & Muncă",
        verse: "„Adu-ți aminte de ziua de odihnă.” — Exodul 20:8",
        pills: [
          "Sunt în burnout — ce spune Biblia despre odihnă?",
          "Cum iau o decizie grea fără frică de greșeală?",
          "Cum îmi păstrez umorul într-o lume epuizată?"
        ]
      },
      en: {
        tab: "Purpose & Rest",
        verse: "“Remember the Sabbath day.” — Exodus 20:8",
        pills: [
          "I'm burned out — what does Scripture say about real rest?",
          "How do I make a hard life decision without guilt?",
          "How do I keep humor and meaning in a noisy world?"
        ]
      },
      de: {
        tab: "Sinn & Ruhe",
        verse: "„Gedenke des Sabbattags.“ — 2. Mose 20,8",
        pills: [
          "Ich bin im Burnout — was sagt die Bibel über echte Ruhe?",
          "Wie treffe ich eine schwere Entscheidung ohne Angst?",
          "Wie bewahre ich Humor und Sinn in einer lauten Welt?"
        ]
      }
    }
  };

  const LESSONS_CAROUSEL = [
    { href: "./ghid/church-hurt.html", tag: "Church-Hurt", bg: "linear-gradient(135deg,#152520,#2b6e5d)", title: "Răni lăsate de biserică: cum îți păstrezi sufletul întreg", desc: "De ce oboseala față de instituție nu înseamnă falimentul credinței tale și cum te vindeci fără vinovăție.", date: "Dec 2026", author: "Constantin Ziegler" },
    { href: "./ghid/anxietate-si-pace.html", tag: "Anxietate & Pace", bg: "linear-gradient(135deg,#1e3a5f,#2563eb)", title: "Anxietate la 2 noaptea: versete și 3 pași reali de liniște", desc: "Ce ajută cu adevărat când mintea nu se oprește — fără clișeul «nu te mai îngrijora».", date: "Dec 2026", author: "Constantin Ziegler" },
    { href: "./ghid/cand-dumnezeu-tace.html", tag: "Întrebări grele", bg: "linear-gradient(135deg,#3b2619,#b84a2d)", title: "Când Dumnezeu pare tăcut: de ce tăcerea nu e abandon", desc: "De ce cerul pare uneori pe modul «Nu deranja» și ce spune Scriptura despre credința liberă.", date: "Dec 2026", author: "Constantin Ziegler" },
    { href: "./ghid/indoiala-si-credinta.html", tag: "Îndoială", bg: "linear-gradient(135deg,#312e81,#6366f1)", title: "Îndoiala nu este un păcat: cum trăiești credința fără măști", desc: "De ce îndoiala e dovada că mintea ta încă funcționează și cum au întrebat oamenii din Biblie.", date: "Dec 2026", author: "Constantin Ziegler" },
    { href: "./ghid/doliu-si-pierdere.html", tag: "Doliu & Pierdere", bg: "linear-gradient(135deg,#1f2937,#4b5563)", title: "Doliu și pierdere: ce ajută când cuvintele nu mai ajung", desc: "Cum traversezi durerea fără clișee dureroase și ce versete chiar alină sufletul.", date: "Dec 2026", author: "Constantin Ziegler" },
    { href: "./ghid/iertare-fara-vinovatie.html", tag: "Limite & Iertare", bg: "linear-gradient(135deg,#065f46,#10b981)", title: "Iertare fără vinovăție toxică: iertarea nu anulează limitele", desc: "Diferența esențială dintre a elibera ura din inimă și a accepta abuzul din nou.", date: "Dec 2026", author: "Constantin Ziegler" }
  ];

  const UI_TBC = {
    ro: {
      navHome: "Acasă",
      mobAbout: "Despre",
      navOpenApp: "Intră în App",
      navCta: "Începe gratuit",
      heroH1: "Liniște sufletească și răspunsuri sincere — la o atingere distanță.",
      heroSub: "Reflecții zilnice de 3 minute, versete pe stări și chat biblic 24/7 fără predici și fără vinovăție — construite din peste 20 de ani de consiliere reală.",
      laurelMain: "20+ ani · M.A. Teologie",
      laurelSub: "Constantin Ziegler · RO · EN · DE · Fără reclame",
      heroCta: "Începe gratuit →",
      heroMicro: "Fără reclame. Fără presiune. Fără vinovăție — doar conversații oneste, accesibile 24/7.",
      missionTitle: "Misiunea noastră — fără spectacol",
      missionSub: "Am creat \"Not your bible chat\" pentru oamenii care încă mai caută sens, pace și adevăr, dar s-au săturat de predici rigide și răspunsuri prefabricate.",
      missionBridge: "Vezi \"Not your bible chat\" în acțiune — începe gratuit →",
      hubTitle: "Crești în liniște și onestitate cu fiecare atingere",
      hubSub: "Tot ce ai nevoie pentru un ritm zilnic de 3 minute — într-o singură aplicație curată, fără zgomot.",
      featTitle: "Descoperă funcțiile \"Not your bible chat\"",
      featSub: "Combinăm simplitatea aplicațiilor moderne de Bible Chat cu vocea onestă și căldura unui teolog real.",
      featBridge: "Primește răspunsuri la cele mai grele întrebări →",
      lessonsTitle: "Explorează lecțiile & ghidurile lui Constantin",
      lessonsSub: "Ghiduri scurte, practice și fără limbaj de lemn pe temele care ne frământă cel mai des.",
      lessonsBtn: "Deschide biblioteca completă",
      lessonsBridge: "Dincolo de articole — pune propria ta întrebare →",
      qaTitle: "Întrebări reale din comunitate",
      qaSub: "Răspunsuri directe la întrebările pe care instituțiile religioase le ocolesc politicos.",
      qaBtn: "Vezi toate întrebările tabu",
      qaBridge: "Ai o întrebare grea? Primește un răspuns sincer →",
      lensTitleA: "Explorează orice temă prin ",
      lensTitleB: "lentilele Spiritualității și ale onestității",
      lensBridge: "Explorează orice temă în aplicație →",
      dirTitle: "Explorează versete & ghiduri pe stări",
      dirSub: "Găsește rapid cuvântul potrivit pentru exact ce trăiești în clipa asta.",
      dirBridge: "Găsește versetul potrivit pentru clipa asta →",
      pricingTitle: "Planuri transparente, fără vinovăție sau contracte ascunse",
      pricingSub: "Începi gratuit zilnic, fără cont. Planul Premium oferă până la 100 de mesaje AI pe zi, toate vocile și planurile ghidate — cu bursă gratuită pentru cine nu-și permite.",
      finalTitle: "Gata să ai un spațiu sincer de liniște în buzunar?",
      finalSub: "Răspunde la 2 întrebări scurte și primești pe loc planul tău personalizat.",
      finalCta: "Începe gratuit →",
      faqTitle: "Întrebări frecvente — \"Not your bible chat\"",
      newsTitle: "Primește zilnic 1 gând sincer de 2 minute pe email",
      newsSub: "Gratuit, fără spam. Include ghidul nostru de 7 zile pentru liniște fără vinovăție.",
      newsBtn: "Abonează-te",
      newsNote: "*Te poți dezabona oricând cu 1 clic.",
      newsOk: "✓ Mulțumesc! Ești abonat — verifică inbox-ul și intră liber în aplicație.",
      newsErr: "Te rog introdu o adresă de email validă.",
      obStep1Title: "Ce te apasă cel mai mult azi?",
      obStep1Sub: "Personalizăm prima ta sesiune exact pe starea ta.",
      obStep2Title: "Ce ton ți se potrivește cel mai bine?",
      obStep2Sub: "Îl poți schimba oricând din interiorul aplicației.",
      obStep3Title: "Planul tău personalizat este gata!",
      obStep3Sub: "Lasă emailul pentru gândul zilnic gratuit de 2 minute + acces instant:",
      obEmailBtn: "Intră în aplicația mea personalizată →",
      obSkip: "Continuă direct fără email →"
    },
    en: {
      navHome: "Home",
      mobAbout: "About",
      navOpenApp: "Open App",
      navCta: "Get started",
      heroH1: "Honest answers and daily peace — one tap away.",
      heroSub: "3-minute daily reflections, emotion-based Scripture guides, and 24/7 Bible Chat with zero guilt and zero sermons — shaped by 20+ years of real counseling.",
      laurelMain: "20+ yrs · M.A. Theology",
      laurelSub: "Constantin Ziegler · EN · RO · DE · Zero ads",
      heroCta: "Get started →",
      heroMicro: "No ads. No pressure. No guilt — just honest conversations, available 24/7.",
      missionTitle: "Our Mission — Without the Performance",
      missionSub: "\"Not your bible chat\" was built for thoughtful people who still care about meaning, peace, and truth — yet are done with rigid sermons and canned answers.",
      missionBridge: "See \"Not your bible chat\" in action — start free →",
      hubTitle: "Grow in peace and honesty with every tap",
      hubSub: "Everything you need for a calm 3-minute daily rhythm in one focused, ad-free app.",
      featTitle: "Discover \"Not your bible chat\"’s Top Features",
      featSub: "Combining the effortless UX of modern Bible Chat apps with the warmth and honesty of a real theologian.",
      featBridge: "Get answers to your deepest questions →",
      lessonsTitle: "Explore Constantin’s Guides & Reflections",
      lessonsSub: "Short, grounded reading on church-hurt, anxiety, doubt, grief, and real-life boundaries.",
      lessonsBtn: "Explore Full Library",
      lessonsBridge: "Go beyond the articles — ask your own question →",
      qaTitle: "Top Questions from our Community",
      qaSub: "Straight answers to the questions traditional institutions politely dodge.",
      qaBtn: "Explore Taboo Questions",
      qaBridge: "Have a hard question? Get an honest answer →",
      lensTitleA: "Explore any topic through ",
      lensTitleB: "the Lenses of Spirituality & Honesty",
      lensBridge: "Explore any topic in the app →",
      dirTitle: "Explore Verses & Guides by Emotion",
      dirSub: "Find grounded words for the exact moment you are walking through.",
      dirBridge: "Find the verse for this moment →",
      pricingTitle: "Simple, transparent plans — start free, upgrade anytime",
      pricingSub: "Start free daily with no sign-up. Premium unlocks up to 100 AI messages/day, all 3 voices, and every guided plan — plus free scholarships if needed.",
      finalTitle: "Ready for an honest, guilt-free space of peace in your pocket?",
      finalSub: "Answer 2 quick questions and unlock your personalized daily plan right now.",
      finalCta: "Get started →",
      faqTitle: "\"Not your bible chat\" FAQ",
      newsTitle: "Get one honest 2-minute reflection each morning",
      newsSub: "Free, zero spam. Includes our 7-day guilt-free calm starter guide.",
      newsBtn: "Subscribe",
      newsNote: "*You can unsubscribe at any time.",
      newsOk: "✓ You're subscribed! Check your inbox and jump right into the app.",
      newsErr: "Please enter a valid email address.",
      obStep1Title: "What’s weighing on your heart most today?",
      obStep1Sub: "We’ll personalize your first session around what matters right now.",
      obStep2Title: "Which conversation voice fits you best?",
      obStep2Sub: "You can switch anytime inside the app.",
      obStep3Title: "Your personalized plan is ready!",
      obStep3Sub: "Enter your email for the free 2-minute daily reflection + instant access:",
      obEmailBtn: "Open my personalized app →",
      obSkip: "Skip email & enter app →"
    },
    de: {
      navHome: "Start",
      mobAbout: "Über",
      navOpenApp: "App öffnen",
      navCta: "Kostenlos starten",
      heroH1: "Ehrliche Antworten und tägliche Ruhe — einen Fingertipp entfernt.",
      heroSub: "3-Minuten-Tagesimpulse, Bibelverse nach Stimmung und 24/7 Bibel-Chat ohne Predigt und ohne Schuldgefühle — aus über 20 Jahren echter Beratung.",
      laurelMain: "20+ J. · M.A. Theologie",
      laurelSub: "Constantin Ziegler · DE · EN · RO · Werbefrei",
      heroCta: "Kostenlos starten →",
      heroMicro: "Keine Werbung. Kein Druck. Keine Schuld — nur ehrliche Gespräche rund um die Uhr.",
      missionTitle: "Unsere Mission — ohne Inszenierung",
      missionSub: "\"Not your bible chat\" entstand für nachdenkliche Menschen, die Sinn und Frieden suchen, aber genug von starren Predigten haben.",
      missionBridge: "\"Not your bible chat\" in Aktion sehen — kostenlos starten →",
      hubTitle: "Wachse in Ruhe und Ehrlichkeit mit jedem Klick",
      hubSub: "Alles für deinen ruhigen 3-Minuten-Tagesrhythmus in einer klaren, werbefreien App.",
      featTitle: "Entdecke die Top-Funktionen von \"Not your bible chat\"",
      featSub: "Moderne Bible-Chat-Einfachheit verbunden mit der Wärme eines echten Theologen.",
      featBridge: "Erhalte Antworten auf deine tiefsten Fragen →",
      lessonsTitle: "Entdecke Constantins Ratgeber & Impulse",
      lessonsSub: "Klare Texte zu Kirchenverletzung, Angst, Zweifel, Trauer und gesunden Grenzen.",
      lessonsBtn: "Komplette Bibliothek öffnen",
      lessonsBridge: "Über die Artikel hinaus — stell deine eigene Frage →",
      qaTitle: "Echte Fragen aus unserer Community",
      qaSub: "Direkte Antworten auf Dinge, denen Institutionen höflich ausweichen.",
      qaBtn: "Alle Tabufragen ansehen",
      qaBridge: "Hast du eine schwere Frage? Hol dir eine ehrliche Antwort →",
      lensTitleA: "Entdecke jedes Thema durch ",
      lensTitleB: "die Linse von Spiritualität & Ehrlichkeit",
      lensBridge: "Jedes Thema in der App entdecken →",
      dirTitle: "Verse & Ratgeber nach Stimmung entdecken",
      dirSub: "Finde genau das Wort, das dich in diesem Moment trägt.",
      dirBridge: "Finde den Vers für diesen Moment →",
      pricingTitle: "Klare, faire Pläne — kostenlos starten, jederzeit kündbar",
      pricingSub: "Täglich kostenlos ohne Konto starten. Premium bietet bis zu 100 KI-Nachrichten/Tag, alle Stimmen und Pläne — plus Gratis-Stipendien bei Bedarf.",
      finalTitle: "Bereit für einen ehrlichen Ort der Ruhe in deiner Tasche?",
      finalSub: "Beantworte 2 kurze Fragen und starte sofort deinen persönlichen Plan.",
      finalCta: "Kostenlos starten →",
      faqTitle: "\"Not your bible chat\" FAQ",
      newsTitle: "Erhalte jeden Morgen 1 ehrlichen 2-Minuten-Impuls",
      newsSub: "Kostenlos, kein Spam. Inklusive 7-Tage-Ruhe-Guide.",
      newsBtn: "Abonnieren",
      newsNote: "*Du kannst dich jederzeit mit 1 Klick abmelden.",
      newsOk: "✓ Danke! Du bist dabei — schau in dein Postfach und starte in der App.",
      newsErr: "Bitte gib eine gültige E-Mail-Adresse ein.",
      obStep1Title: "Was bewegt dich heute am meisten?",
      obStep1Sub: "Wir passen deinen Start direkt an deine Situation an.",
      obStep2Title: "Welcher Gesprächsstil passt zu dir?",
      obStep2Sub: "Du kannst ihn jederzeit in der App wechseln.",
      obStep3Title: "Dein persönlicher Plan ist bereit!",
      obStep3Sub: "Trag deine E-Mail für den kostenlosen 2-Minuten-Tagesimpuls ein:",
      obEmailBtn: "Meine personalisierte App öffnen →",
      obSkip: "Ohne E-Mail direkt in die App →"
    }
  };

  const OB_OPTS = {
    ro: {
      s1: [
        { key: "anxious", label: "😟 Anxietate, stres sau gânduri la 2 noaptea" },
        { key: "church_hurt", label: "💔 Răni lăsate de biserică sau oboseală religioasă" },
        { key: "doubt", label: "🤔 Îndoieli, întrebări tabu sau versete grele" },
        { key: "grief", label: "🕯️ Doliu, pierdere sau o săptămână prea grea" },
        { key: "purpose", label: "☀️ Vreau un ritm zilnic de 3 minute de liniște" }
      ],
      s2: [
        { key: "counseling", label: "🌿 Cald & profund (20+ ani de consiliere reală)" },
        { key: "classic", label: "☕ Sincer cu autoironie și umor sănătos" },
        { key: "standup", label: "⚡ Direct, viu și fără limbaj de lemn" }
      ]
    },
    en: {
      s1: [
        { key: "anxious", label: "😟 Anxiety, stress, or racing 2 a.m. thoughts" },
        { key: "church_hurt", label: "💔 Church-hurt or religious exhaustion" },
        { key: "doubt", label: "🤔 Honest doubts, taboo questions, or tough verses" },
        { key: "grief", label: "🕯️ Grief, loss, or a heavy week" },
        { key: "purpose", label: "☀️ I want a calm 3-minute daily rhythm" }
      ],
      s2: [
        { key: "counseling", label: "🌿 Warm & grounded (20+ yrs counseling)" },
        { key: "classic", label: "☕ Honest with warm self-irony" },
        { key: "standup", label: "⚡ Direct, vivid & zero church-speak" }
      ]
    },
    de: {
      s1: [
        { key: "anxious", label: "😟 Unruhe, Stress oder nächtliches Grübeln" },
        { key: "church_hurt", label: "💔 Kirchenverletzungen oder religiöse Erschöpfung" },
        { key: "doubt", label: "🤔 Zweifel, Tabufragen oder schwere Bibelstellen" },
        { key: "grief", label: "🕯️ Trauer, Verlust oder eine zu schwere Woche" },
        { key: "purpose", label: "☀️ Ich wünsche mir 3 ruhige Minuten am Tag" }
      ],
      s2: [
        { key: "counseling", label: "🌿 Warm & tiefgehend (20+ Jahre Beratung)" },
        { key: "classic", label: "☕ Ehrlich mit warmer Selbstironie" },
        { key: "standup", label: "⚡ Direkt, lebendig & ohne Kirchenfloskeln" }
      ]
    }
  };

  const $ = (id) => document.getElementById(id);
  let ldLang = (() => {
    const u = (new URLSearchParams(location.search).get("lang") || "").toLowerCase();
    if (UI_TBC[u]) {
      try { localStorage.setItem("nybc_lang", JSON.stringify(u)); } catch (_) {}
      return u;
    }
    try {
      const s = JSON.parse(localStorage.getItem("nybc_lang") || "null");
      if (s && UI_TBC[s]) return s;
    } catch (_) {}
    const nav = (navigator.language || "ro").toLowerCase();
    return nav.startsWith("de") ? "de" : nav.startsWith("en") ? "en" : "ro";
  })();

  let ldCurr = (() => {
    try {
      const s = JSON.parse(localStorage.getItem("nybc_curr") || "null");
      if (s && TIERS[s]) return s;
    } catch (_) {}
    return ldLang === "ro" ? "RON" : ldLang === "de" ? "EUR" : "USD";
  })();

  let activeLens = "anxious";
  let carouselIdx = 0;
  let activeCycle = "annual";
  let obTopic = "anxious";
  let obTone = "counseling";

  async function submitLeadEmail(email, source, extra) {
    const payload = Object.assign({ email, source, language: ldLang }, extra || {});
    try {
      const r = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      });
      if (r.ok) return true;
    } catch (_) {}
    try {
      const r2 = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: WEB3FORMS_KEY, subject: `"Not your bible chat" — ${source}`, email, message: JSON.stringify(payload) })
      });
      const d = await r2.json();
      return Boolean(r2.ok && d.success);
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

  function enterAppWithPrompt(promptText, jumpTab) {
    closeOnboarding();
    try {
      const cur = JSON.parse(localStorage.getItem("nybc_settings") || '{"aiMode":"hybrid","humor":"counseling","geminiKey":""}');
      cur.humor = obTone;
      localStorage.setItem("nybc_settings", JSON.stringify(cur));
      localStorage.setItem("nybc_lang", JSON.stringify(ldLang));
      localStorage.setItem("nybc_curr", JSON.stringify(ldCurr));
    } catch (_) {}

    showMode("app");
    const langBtn = document.querySelector(`.sidebar .lang-btn[data-lang="${ldLang}"]`);
    if (langBtn) langBtn.click();
    const toneBtn = document.querySelector(`.tone-pill[data-tone="${obTone}"]`);
    if (toneBtn) toneBtn.click();

    if (jumpTab) {
      const nb = document.querySelector(`.side-nav-btn[data-tab="${jumpTab}"]`);
      if (nb) nb.click();
      return;
    }
    if (promptText) {
      const chatNav = document.querySelector('.side-nav-btn[data-tab="chat"]');
      if (chatNav) chatNav.click();
      const inp = $("chatInput");
      if (inp) {
        inp.value = promptText;
        inp.focus();
      }
    }
  }

  function getFullDict() {
    const all = window.NYBC_FULL_I18N || {};
    return all[ldLang] || all.ro || null;
  }

  function resolveKey(obj, path) {
    if (!obj || !path) return undefined;
    return path.split(".").reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
  }

  function renderCarousel() {
    const grid = $("tbcCarouselGrid");
    if (!grid) return;
    grid.innerHTML = "";
    const full = getFullDict();
    const list = (full && Array.isArray(full.carousel) && full.carousel.length) ? full.carousel : LESSONS_CAROUSEL;
    const total = list.length;
    for (let i = 0; i < 4; i++) {
      const item = list[(carouselIdx + i) % total];
      const a = document.createElement("a");
      a.href = item.href;
      a.className = "tbc-lesson-card";
      a.innerHTML = `
        <div class="tbc-lesson-thumb" style="background:${item.bg};">${item.tag}</div>
        <div class="tbc-lesson-body">
          <h3>${item.title}</h3>
          <p>${item.desc}</p>
          <div class="tbc-lesson-foot"><span>📅 ${item.date}</span><span>${item.author}</span></div>
        </div>`;
      grid.appendChild(a);
    }
  }

  function renderLenses() {
    const tabsEl = $("tbcLensTabs");
    const verseEl = $("tbcLensVerse");
    const bubblesEl = $("tbcLensBubbles");
    if (!tabsEl || !bubblesEl) return;

    tabsEl.innerHTML = "";
    Object.keys(LENS_DATA).forEach((key) => {
      const d = LENS_DATA[key][ldLang] || LENS_DATA[key].ro;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tbc-lens-tab${key === activeLens ? " active" : ""}`;
      btn.textContent = d.tab;
      btn.addEventListener("click", () => {
        activeLens = key;
        renderLenses();
      });
      tabsEl.appendChild(btn);
    });

    const cur = (LENS_DATA[activeLens] && LENS_DATA[activeLens][ldLang]) || LENS_DATA.anxious.ro;
    if (verseEl) verseEl.textContent = cur.verse;
    bubblesEl.innerHTML = "";
    cur.pills.forEach((pText) => {
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = "tbc-neo-pill";
      pill.innerHTML = `<span>${pText}</span><span>→</span>`;
      pill.addEventListener("click", () => enterAppWithPrompt(pText, ""));
      bubblesEl.appendChild(pill);
    });
  }

  function getLocalizedTier(cycle) {
    const spec = TIERS[ldCurr] || TIERS.RON;
    const base = spec[cycle] || spec.annual;
    const full = getFullDict();
    const pr = full && full.pricing;
    if (!pr) return base;
    if (cycle === "weekly") return { price: base.price, period: pr.periodWeek, note: pr.noteWeek };
    if (cycle === "monthly") return { price: base.price, period: pr.periodMonth, note: pr.noteMonth };
    return { price: base.price, period: pr.periodYear, note: pr.noteYear };
  }

  function renderPricing() {
    const wk = getLocalizedTier("weekly");
    const an = getLocalizedTier("annual");
    const mo = getLocalizedTier("monthly");
    if ($("ldWeeklyPrice")) $("ldWeeklyPrice").innerHTML = `${wk.price} <span style="font-size:0.9rem;font-weight:600;color:#6b7280;">${wk.period}</span>`;
    if ($("ldWeeklyNote")) $("ldWeeklyNote").textContent = wk.note;
    if ($("ldAnnualPrice")) $("ldAnnualPrice").innerHTML = `${an.price} <span style="font-size:0.9rem;font-weight:600;color:#6b7280;">${an.period}</span>`;
    if ($("ldAnnualNote")) $("ldAnnualNote").textContent = an.note;
    if ($("ldMonthlyPrice")) $("ldMonthlyPrice").innerHTML = `${mo.price} <span style="font-size:0.9rem;font-weight:600;color:#6b7280;">${mo.period}</span>`;
    if ($("ldMonthlyNote")) $("ldMonthlyNote").textContent = mo.note;

    document.querySelectorAll(".tbc-curr-btn").forEach((b) => b.classList.toggle("active", b.dataset.ldCurr === ldCurr));
    updateInAppBillingDisplay();
  }

  function updateInAppBillingDisplay() {
    const plan = getLocalizedTier(activeCycle);
    if ($("proPriceBig")) $("proPriceBig").textContent = `${plan.price} ${plan.period}`;
    if ($("proPriceSub")) $("proPriceSub").textContent = plan.note;
    if ($("btnSubscribeNow")) {
      const pfx = ldLang === "ro" ? "Începe cu" : ldLang === "de" ? "Starten mit" : "Start with";
      $("btnSubscribeNow").textContent = `${pfx} ${plan.price} ${plan.period} →`;
    }
    if ($("sidePriceBadge")) $("sidePriceBadge").textContent = ldLang === "ro" ? "7 zile gratuit" : ldLang === "de" ? "7 Tage gratis" : "7-day free trial";
    if ($("mobNavSupporter")) $("mobNavSupporter").textContent = "Pro";
    document.querySelectorAll(".cycle-btn").forEach((b) => b.classList.toggle("active", b.dataset.cycle === activeCycle));
  }

  function applyCopy() {
    const t = UI_TBC[ldLang] || UI_TBC.ro;
    const full = getFullDict();
    document.documentElement.lang = ldLang;
    if (full && full.docTitle) document.title = full.docTitle;

    const ids = [
      "navHome", "navOpenApp", "navCta", "heroH1", "heroSub", "laurelMain", "laurelSub", "heroCta", "heroMicro",
      "missionTitle", "missionSub", "missionBridge", "hubTitle", "hubSub",
      "featTitle", "featSub", "featBridge", "lessonsTitle", "lessonsSub", "lessonsBtn", "lessonsBridge",
      "qaTitle", "qaSub", "qaBtn", "qaBridge", "lensBridge",
      "dirTitle", "dirSub", "dirBridge", "pricingTitle", "pricingSub",
      "finalTitle", "finalSub", "finalCta", "faqTitle",
      "newsTitle", "newsSub", "newsBtn", "newsNote",
      "obStep1Title", "obStep1Sub", "obStep2Title", "obStep2Sub", "obStep3Title", "obStep3Sub", "obEmailBtn", "obSkipBtn"
    ];
    ids.forEach((k) => {
      const el = $(`tbc_${k}`) || $(k);
      if (el && t[k]) el.textContent = t[k];
    });
    if ($("obSkipBtn") && t.obSkip) $("obSkipBtn").textContent = t.obSkip;
    if ($("tbc_lensTitle")) {
      $("tbc_lensTitle").innerHTML = `${t.lensTitleA}<span class="accent">${t.lensTitleB}</span>`;
    }
    if ($("btnMobAbout") && t.mobAbout) {
      $("btnMobAbout").textContent = t.mobAbout;
    }

    if (full) {
      document.querySelectorAll("[data-t]").forEach((el) => {
        const val = resolveKey(full, el.dataset.t);
        if (typeof val === "string") el.textContent = val;
      });
      document.querySelectorAll("[data-t-html]").forEach((el) => {
        const val = resolveKey(full, el.dataset.tHtml);
        if (typeof val === "string") el.innerHTML = val;
      });
      document.querySelectorAll("[data-t-prompt]").forEach((el) => {
        const val = resolveKey(full, el.dataset.tPrompt);
        if (typeof val === "string") el.dataset.askPrompt = val;
      });
      if ($("tbcNewsEmail") && full.newsPh) $("tbcNewsEmail").placeholder = full.newsPh;
      if ($("obEmailInput") && full.newsPh) $("obEmailInput").placeholder = full.newsPh;
      if ($("tbc_newsBtn") && full.newsBtnIcon) $("tbc_newsBtn").textContent = full.newsBtnIcon;
      if ($("tbcBackTop") && full.footer && full.footer.backTopTitle) {
        $("tbcBackTop").title = full.footer.backTopTitle;
        $("tbcBackTop").setAttribute("aria-label", full.footer.backTopTitle);
      }
    }

    if ($("tbcQuizFeedback")) $("tbcQuizFeedback").textContent = "";
    document.querySelectorAll("[data-quiz-opt]").forEach((x) => x.classList.remove("correct"));
    document.querySelectorAll("[data-ld-lang]").forEach((b) => b.classList.toggle("active", b.dataset.ldLang === ldLang));

    // Onboarding options
    const opts = OB_OPTS[ldLang] || OB_OPTS.ro;
    if ($("obStep1Opts")) {
      $("obStep1Opts").innerHTML = "";
      opts.s1.forEach((o) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "ob-opt";
        b.textContent = o.label;
        b.addEventListener("click", () => { obTopic = o.key; setObStep(2); });
        $("obStep1Opts").appendChild(b);
      });
    }
    if ($("obStep2Opts")) {
      $("obStep2Opts").innerHTML = "";
      opts.s2.forEach((o) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "ob-opt";
        b.textContent = o.label;
        b.addEventListener("click", () => { obTone = o.key; setObStep(3); });
        $("obStep2Opts").appendChild(b);
      });
    }

    renderCarousel();
    renderLenses();
    renderPricing();
    renderDynamicExtras();
  }

  let activeHubMood = "anxious";
  let typingTimer = null;
  let typingIdx = 0;
  let typingChar = 0;
  let typingDeleting = false;

  function renderHubMood() {
    const full = getFullDict();
    const moods = full && full.dynamic && full.dynamic.hubMoods;
    const replyEl = $("tbcHubMoodReply");
    if (replyEl && moods && moods[activeHubMood]) {
      replyEl.style.animation = "none";
      void replyEl.offsetWidth;
      replyEl.style.animation = "";
      replyEl.textContent = moods[activeHubMood];
    }
    document.querySelectorAll("[data-hub-mood]").forEach((b) => {
      b.classList.toggle("active", b.dataset.hubMood === activeHubMood);
    });
  }

  function renderMarquee() {
    const track = $("tbcMarqueeTrack");
    if (!track) return;
    const full = getFullDict();
    const items = (full && full.dynamic && full.dynamic.marqueeItems) || [
      "✦ 24/7 fără predici", "✦ Zero vinovăție", "✦ \"Not your bible chat\"", "✦ \"Not your church\""
    ];
    const doubled = items.concat(items, items, items);
    track.innerHTML = doubled.map((txt) => `<span class="tbc-marquee-item">${txt}</span>`).join("");
  }

  function restartLiveTyping() {
    if (typingTimer) clearTimeout(typingTimer);
    const el = $("tbcLiveTypingText");
    if (!el) return;
    const full = getFullDict();
    const prompts = (full && full.dynamic && full.dynamic.typingPrompts) || [
      "De ce pare uneori că Dumnezeu tace?"
    ];
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = prompts[0];
      return;
    }
    typingIdx = 0;
    typingChar = 0;
    typingDeleting = false;

    const tick = () => {
      const current = prompts[typingIdx % prompts.length] || "";
      if (!typingDeleting) {
        typingChar++;
        el.textContent = current.slice(0, typingChar);
        if (typingChar >= current.length) {
          typingDeleting = true;
          typingTimer = setTimeout(tick, 1900);
          return;
        }
        typingTimer = setTimeout(tick, 44);
      } else {
        typingChar--;
        el.textContent = current.slice(0, Math.max(0, typingChar));
        if (typingChar <= 0) {
          typingDeleting = false;
          typingIdx = (typingIdx + 1) % prompts.length;
          typingTimer = setTimeout(tick, 320);
          return;
        }
        typingTimer = setTimeout(tick, 22);
      }
    };
    tick();
  }

  function renderDynamicExtras() {
    renderMarquee();
    renderHubMood();
    restartLiveTyping();
  }

  function initDynamicMotion() {
    // Interactive mood check-in inside Hub phone
    document.querySelectorAll("[data-hub-mood]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeHubMood = btn.dataset.hubMood || "anxious";
        renderHubMood();
      });
    });

    // Scroll progress bar & active section highlight
    const progressEl = $("tbcScrollProgress");
    const navAnchors = Array.from(document.querySelectorAll(".tbc-nav-links a[href^='#']"));
    const trackedSections = navAnchors
      .map((a) => ({ a, sec: document.querySelector(a.getAttribute("href")) }))
      .filter((x) => x.sec);

    const onScrollDynamic = () => {
      if (!document.body.classList.contains("mode-landing")) return;
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progressEl) {
        const pct = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));
        progressEl.style.width = `${pct.toFixed(1)}%`;
      }
      let currentId = "tbcHero";
      for (const item of trackedSections) {
        const top = item.sec.getBoundingClientRect().top;
        if (top <= 170) currentId = item.sec.id;
      }
      navAnchors.forEach((a) => {
        a.classList.toggle("active-sec", a.getAttribute("href") === `#${currentId}`);
      });
    };
    window.addEventListener("scroll", onScrollDynamic, { passive: true });
    onScrollDynamic();

    // Subtle 3D tilt on Hero phone (desktop pointer)
    const heroShowcase = document.querySelector(".tbc-hero-showcase");
    const heroPhone = document.querySelector(".tbc-hero-showcase .tbc-phone");
    if (heroShowcase && heroPhone && window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
      heroShowcase.addEventListener("mousemove", (e) => {
        const r = heroShowcase.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        heroPhone.style.transform = `perspective(900px) rotateY(${(nx * 10).toFixed(2)}deg) rotateX(${(-ny * 8).toFixed(2)}deg) translateY(-4px)`;
      });
      heroShowcase.addEventListener("mouseleave", () => {
        heroPhone.style.transform = "";
      });
    }

    // Scroll-reveal choreography with subtle stagger
    const revealTargets = document.querySelectorAll(
      "#landingShell .tbc-cinema-frame, #landingShell .tbc-hub-item, #landingShell .tbc-mint-item, " +
      "#landingShell .tbc-feat-row, #landingShell .tbc-qa-row, #landingShell .tbc-dir-block, " +
      "#landingShell .tbc-tier-card, #landingShell .tbc-faq-block, #landingShell .tbc-news-card"
    );
    if ("IntersectionObserver" in window && !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      revealTargets.forEach((el, idx) => {
        el.classList.add("tbc-reveal");
        el.style.transitionDelay = `${(idx % 4) * 55}ms`;
      });
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });
      revealTargets.forEach((el) => io.observe(el));
    }
  }

  function setObStep(n) {
    [1, 2, 3].forEach((i) => {
      const el = $(`obStep${i}`);
      if (el) el.classList.toggle("active", i === n);
    });
    if ($("obProgressFill")) $("obProgressFill").style.width = `${Math.round((n / 3) * 100)}%`;
  }

  function openOnboarding(topic) {
    if (topic) { obTopic = topic; setObStep(2); } else { setObStep(1); }
    if ($("obBackdrop")) $("obBackdrop").classList.add("open");
  }

  function closeOnboarding() {
    if ($("obBackdrop")) $("obBackdrop").classList.remove("open");
  }

  function setupAdminVisibility() {
    const params = new URLSearchParams(location.search);
    const hasParam = params.get("admin") === "1";
    let hasPass = false;
    try { hasPass = Boolean(JSON.parse(localStorage.getItem("nybc_admin_pass") || '""')); } catch (_) {}
    const adminBtns = document.querySelectorAll('[data-tab="admin"]');
    if (!hasParam && !hasPass) adminBtns.forEach((b) => b.classList.add("admin-nav-hidden"));
    if ($("btnFounderAdminLink")) {
      $("btnFounderAdminLink").addEventListener("click", (e) => {
        e.preventDefault();
        adminBtns.forEach((b) => b.classList.remove("admin-nav-hidden"));
        showMode("app");
        const sa = document.querySelector('.side-nav-btn[data-tab="admin"]');
        if (sa) sa.click();
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(location.search);
    const onboarded = (() => { try { return localStorage.getItem("nybc_onboarded") === "1"; } catch (_) { return false; } })();

    const urlTopic = (params.get("topic") || "").toLowerCase().trim();
    if (params.get("landing") === "1") showMode("landing");
    else if (urlTopic) {
      showMode("app");
      setTimeout(() => {
        if (typeof window.__NYBC_OPEN_TOPIC === "function") {
          window.__NYBC_OPEN_TOPIC(urlTopic, ldLang);
        } else {
          openOnboarding(urlTopic);
        }
      }, 140);
    }
    else if (params.get("start") === "1") { showMode("landing"); setTimeout(() => openOnboarding(""), 120); }
    else if (params.get("app") === "1" || params.get("admin") === "1" || params.get("subscribed") === "1" || onboarded) showMode("app");
    else showMode("landing");

    renderCarousel();
    applyCopy();
    setupAdminVisibility();
    initDynamicMotion();

    if ($("tbcCarouselPrev")) $("tbcCarouselPrev").addEventListener("click", () => { carouselIdx = (carouselIdx - 1 + LESSONS_CAROUSEL.length) % LESSONS_CAROUSEL.length; renderCarousel(); });
    if ($("tbcCarouselNext")) $("tbcCarouselNext").addEventListener("click", () => { carouselIdx = (carouselIdx + 1) % LESSONS_CAROUSEL.length; renderCarousel(); });

    // Interactive Bible Quiz preview
    document.querySelectorAll("[data-quiz-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const correct = btn.dataset.quizOpt === "correct";
        const fb = $("tbcQuizFeedback");
        const full = getFullDict();
        document.querySelectorAll("[data-quiz-opt]").forEach((x) => x.classList.remove("correct"));
        if (correct) {
          btn.classList.add("correct");
          if (fb) fb.textContent = (full && full.features && full.features.quizCorrect) || "✓ Corect! Ioan 11:35 — «Isus plângea.»";
        } else {
          if (fb) fb.textContent = (full && full.features && full.features.quizWrong) || "Aproape! Indiciu: e din Evanghelia după Ioan, capitolul 11.";
        }
      });
    });

    document.querySelectorAll("[data-ld-lang]").forEach((b) => {
      b.addEventListener("click", () => {
        ldLang = b.dataset.ldLang;
        ldCurr = ldLang === "ro" ? "RON" : ldLang === "de" ? "EUR" : "USD";
        try { localStorage.setItem("nybc_lang", JSON.stringify(ldLang)); localStorage.setItem("nybc_curr", JSON.stringify(ldCurr)); } catch (_) {}
        applyCopy();
        const ab = document.querySelector(`.sidebar .lang-btn[data-lang="${ldLang}"]`);
        if (ab) ab.click();
      });
    });

    document.querySelectorAll(".tbc-curr-btn").forEach((b) => {
      b.addEventListener("click", () => {
        ldCurr = b.dataset.ldCurr;
        try { localStorage.setItem("nybc_curr", JSON.stringify(ldCurr)); } catch (_) {}
        renderPricing();
        const ab = document.querySelector(`.curr-btn[data-curr="${ldCurr}"]`);
        if (ab) ab.click();
      });
    });

    document.querySelectorAll(".lang-btn[data-lang]").forEach((b) => {
      b.addEventListener("click", () => {
        if (b.dataset.lang && b.dataset.lang !== ldLang) {
          ldLang = b.dataset.lang;
          applyCopy();
        }
      });
    });

    document.querySelectorAll(".curr-btn").forEach((b) => {
      b.addEventListener("click", () => setTimeout(() => { ldCurr = b.dataset.curr || ldCurr; renderPricing(); }, 20));
    });

    document.querySelectorAll(".cycle-btn").forEach((b) => {
      b.addEventListener("click", () => {
        activeCycle = b.dataset.cycle || "annual";
        try { localStorage.setItem("nybc_cycle", activeCycle); } catch (_) {}
        updateInAppBillingDisplay();
      });
    });

    document.querySelectorAll("[data-open-onboarding]").forEach((b) => {
      b.addEventListener("click", () => openOnboarding(b.dataset.topic || ""));
    });

    document.querySelectorAll("[data-enter-app]").forEach((b) => {
      b.addEventListener("click", () => enterAppWithPrompt("", b.dataset.jumpTab || ""));
    });

    document.querySelectorAll("[data-ask-prompt]").forEach((b) => {
      b.addEventListener("click", () => enterAppWithPrompt(b.dataset.askPrompt, ""));
    });

    document.querySelectorAll("[data-pick-tier]").forEach((b) => {
      b.addEventListener("click", () => {
        activeCycle = b.dataset.pickTier || "annual";
        try { localStorage.setItem("nybc_cycle", activeCycle); } catch (_) {}
        updateInAppBillingDisplay();
        enterAppWithPrompt("", "supporter");
      });
    });

    if ($("btnViewLanding")) {
      $("btnViewLanding").addEventListener("click", (e) => {
        e.preventDefault();
        showMode("landing");
        window.scrollTo({ top: 0, behavior: "smooth" });
        try { history.replaceState(null, "", location.pathname + "?landing=1"); } catch (_) {}
      });
    }

    document.querySelectorAll("[data-go-top]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        showMode("landing");
        window.scrollTo({ top: 0, behavior: "smooth" });
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
        try {
          history.replaceState(null, "", location.pathname + "?landing=1");
        } catch (_) {}
      });
    });

    const backTopBtn = $("tbcBackTop");
    if (backTopBtn) {
      const syncBackTop = () => {
        const y = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
        backTopBtn.classList.toggle("visible", y > 320);
      };
      window.addEventListener("scroll", syncBackTop, { passive: true });
      syncBackTop();
    }

    if ($("obCloseBtn")) $("obCloseBtn").addEventListener("click", closeOnboarding);
    if ($("obBackdrop")) $("obBackdrop").addEventListener("click", (e) => { if (e.target === $("obBackdrop")) closeOnboarding(); });
    if ($("obSkipBtn")) {
      $("obSkipBtn").addEventListener("click", () => {
        const d = (LENS_DATA[obTopic] && LENS_DATA[obTopic][ldLang]) || LENS_DATA.anxious.ro;
        enterAppWithPrompt(d.pills[0], "");
      });
    }

    if ($("obEmailForm")) {
      $("obEmailForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = ($("obEmailInput")?.value || "").trim();
        if (!email || !email.includes("@")) {
          if ($("obEmailStatus")) $("obEmailStatus").textContent = UI_TBC[ldLang].newsErr;
          return;
        }
        if ($("obEmailBtn")) $("obEmailBtn").disabled = true;
        await submitLeadEmail(email, "Onboarding 3-Step Funnel", { topic: obTopic, tone: obTone });
        if ($("obEmailBtn")) $("obEmailBtn").disabled = false;
        const d = (LENS_DATA[obTopic] && LENS_DATA[obTopic][ldLang]) || LENS_DATA.anxious.ro;
        enterAppWithPrompt(d.pills[0], "");
      });
    }

    if ($("tbcNewsForm")) {
      $("tbcNewsForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = ($("tbcNewsEmail")?.value || "").trim();
        const st = $("tbcNewsStatus");
        const t = UI_TBC[ldLang] || UI_TBC.ro;
        if (!email || !email.includes("@")) {
          if (st) { st.style.color = "#d94426"; st.textContent = t.newsErr; }
          return;
        }
        if ($("tbc_newsBtn")) $("tbc_newsBtn").disabled = true;
        const ok = await submitLeadEmail(email, "Floating Newsletter Card");
        if ($("tbc_newsBtn")) $("tbc_newsBtn").disabled = false;
        if (st) {
          st.style.color = ok ? "#059669" : "#d94426";
          st.textContent = ok ? t.newsOk : t.newsErr;
        }
        if (ok && $("tbcNewsEmail")) $("tbcNewsEmail").value = "";
      });
    }
  });
})();
