(function () {
  "use strict";

  const FORMSPREE_ENDPOINT = "https://formspree.io/f/mrpkerqd";
  const WEB3FORMS_KEY = "4a7d9765-b8ad-450d-9c22-73559e0d88c4";
  const escHtml = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const TIERS = {
    RON: {
      weekly: { price: "5 lei", period: "/ săpt.", note: "Până la 100 mesaje/zi · Anulezi oricând" },
      monthly: { price: "20 lei", period: "/ lună", note: "Până la 100 mesaje/zi · Cel mai flexibil" },
      annual: { price: "200 lei", period: "/ an", note: "2 luni gratuit · Până la 100 mesaje/zi · Anulezi oricând" }
    },
    EUR: {
      weekly: { price: "5 €", period: "/ Wo.", note: "Bis zu 100 Nachrichten/Tag · Jederzeit kündbar" },
      monthly: { price: "20 €", period: "/ Mo.", note: "Bis zu 100 Nachrichten/Tag · Flexibel" },
      annual: { price: "200 €", period: "/ Jahr", note: "2 Monate gratis · Bis zu 100 Nachrichten/Tag · Jederzeit kündbar" }
    },
    USD: {
      weekly: { price: "$5", period: "/ wk", note: "Up to 100 AI messages/day · Cancel anytime" },
      monthly: { price: "$20", period: "/ mo", note: "Up to 100 AI messages/day · Most flexible" },
      annual: { price: "$200", period: "/ yr", note: "2 months free · Up to 100 AI messages/day · Cancel anytime" }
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



  const COMMUNITY_QUESTIONS = {
    ro:{nav:"Întrebări",eyebrow:"Întrebările comunității",title:"Întrebări sincere. Răspunsuri care lasă loc pentru gândire.",sub:"Unele întrebări nu au un răspuns simplu. Începem cu onestitate, context și perspective diferite — nu cu certitudini impuse.",search:"Caută după cuvinte-cheie…",all:"Toate întrebările",count:"întrebări",empty:"Nu am găsit întrebări. Încearcă alte cuvinte.",cats:[["faith","Credință"],["bible","Biblie"],["doubt","Îndoială"],["life","Viață & sens"],["relationships","Relații"]],cta:["Ai o întrebare?","Nu trebuie să o formulezi perfect.","Deschide conversația și exploreaz-o în ritmul tău.","Pune întrebarea ta →"],items:[
["faith","Dacă Dumnezeu este iubire, de ce există suferință?","Tradițiile creștine au propus răspunsuri diferite: libertatea umană, limitele înțelegerii și solidaritatea lui Dumnezeu cu cei care suferă. Niciuna nu ar trebui folosită pentru a minimaliza durerea. Uneori, primul răspuns responsabil este prezența și compasiunea."],
["faith","Pot să am credință și totuși să mă îndoiesc?","Da. Psalmii includ protest și neliniște, iar în Evanghelii întâlnim oameni care cer ajutor tocmai pentru necredința lor. Îndoiala poate deveni o invitație la cercetare, nu neapărat opusul credinței."],
["bible","Cine a scris Biblia și cât de literal trebuie citită?","Biblia este o colecție de texte alcătuite în perioade diferite și în genuri precum poezie, lege, istorie, profeție și scrisoare. O lectură atentă întreabă cine vorbește, cui, în ce context și cu ce tip de limbaj. Nu toate pasajele funcționează ca relatări literale."],
["bible","Se contrazice Biblia?","Există pasaje care par să intre în tensiune, inclusiv diferențe între relatări paralele. Unii cititori caută armonizări, alții recunosc perspectivele distincte ale autorilor. O lectură serioasă compară textele și contextul înainte de concluzii."],
["doubt","Este greșit să pun la îndoială ceea ce m-a învățat biserica?","A examina o idee nu înseamnă automat a respinge credința. Poți separa textul biblic de interpretările unei comunități, tradiția de opinia unui lider și convingerea personală de presiunea socială. Întrebările merită răspunsuri argumentate, nu rușinare."],
["life","Are viața un sens dacă nu sunt sigur că există Dumnezeu?","Oamenii găsesc sens în relații, grijă, creație, responsabilitate, frumusețe și contribuția la binele altora. Perspectiva religioasă poate adăuga un cadru transcendent, dar sensul poate fi explorat sincer și fără a pretinde că incertitudinea a dispărut."],
["relationships","Trebuie să iert pe cineva care continuă să mă rănească?","Iertarea nu cere să negi răul, să renunți la limite sau să te expui din nou abuzului. Siguranța, distanța și sprijinul pot fi prioritare. Împăcarea și reconstruirea încrederii presupun responsabilitate și schimbare."],
["faith","De ce există atât de multe confesiuni creștine?","Istoria creștinismului include diferențe de interpretare, limbaj teologic, autoritate, cultură și practică. Unele diviziuni au fost legate și de conflicte politice și istorice. Înțelegerea lor cere să privim fiecare tradiție în context."],
["bible","Ce înseamnă să iubești aproapele ca pe tine însuți?","Porunca poate fi citită ca o chemare la demnitate reciprocă: să iei în serios nevoile și drepturile celuilalt. Nu înseamnă să accepți orice comportament sau să-ți anulezi limitele. Grija autentică include și respectul de sine."],
["life","Cum găsesc liniște când mintea nu se oprește?","Poate ajuta să numești ce te apasă, să vorbești cu cineva de încredere și să cauți sprijin potrivit. Rugăciunea sau reflecția pot fi resurse, dar nu înlocuiesc ajutorul medical sau psihologic atunci când este necesar."],
["doubt","Dacă nu mai merg la biserică, înseamnă că mi-am pierdut credința?","Nu neapărat. Relația cu instituția, comunitatea și credința personală nu sunt identice. O pauză poate avea multe motive: dezamăgire, epuizare, întrebări sau nevoia de siguranță. Explorează ce s-a schimbat fără să te grăbești să-ți pui o etichetă."],
["relationships","Cum vorbesc cu familia despre faptul că nu mai cred la fel?","Alege un moment calm și vorbește despre propria experiență. Poți stabili limite privind subiectele și tonul conversației. Nu este obligatoriu să rezolvați toate diferențele într-o singură discuție."]
]},
    en:{nav:"Questions",eyebrow:"Community questions",title:"Honest questions. Answers that leave room to think.",sub:"Some questions do not have simple answers. We begin with honesty, context, and different perspectives—not imposed certainty.",search:"Search by keyword…",all:"All questions",count:"questions",empty:"No questions match your search. Try different keywords.",cats:[["faith","Faith"],["bible","Bible"],["doubt","Doubt"],["life","Life & meaning"],["relationships","Relationships"]],cta:["Have a question?","You do not need to phrase it perfectly.","Open a conversation and explore it at your own pace.","Ask your question →"],items:[
["faith","If God is love, why is there suffering?","Christian traditions offer different responses: human freedom, the limits of our understanding, and God’s solidarity with those who suffer. None should minimize pain. Sometimes the most responsible first response is presence and compassion."],
["faith","Can I have faith and still have doubts?","Yes. The Psalms include protest and distress, and the Gospels portray people asking for help with their unbelief. Doubt can become an invitation to investigate, not necessarily the opposite of faith."],
["bible","Who wrote the Bible, and should it all be read literally?","The Bible is a collection of texts from different periods and genres, including poetry, law, history, prophecy, and letters. Careful reading asks who is speaking, to whom, in what context, and with what kind of language. Not every passage is a literal report."],
["bible","Does the Bible contradict itself?","Some passages appear to be in tension, including differences between parallel accounts. Some readers seek harmonizations; others recognize distinct authorial perspectives. A serious reading compares texts and context before reaching conclusions."],
["doubt","Is it wrong to question what my church taught me?","Examining an idea does not automatically mean rejecting faith. You can distinguish biblical text from a community’s interpretation, tradition from a leader’s opinion, and conviction from social pressure. Questions deserve reasoned answers, not shame."],
["life","Can life have meaning if I am unsure God exists?","People find meaning in relationships, care, creativity, responsibility, beauty, and contributing to others’ wellbeing. Religious perspectives may add a transcendent framework, but meaning can be explored honestly without pretending uncertainty has disappeared."],
["relationships","Do I have to forgive someone who keeps hurting me?","Forgiveness does not require denying harm, abandoning boundaries, or exposing yourself to abuse again. Safety, distance, and support may come first. Reconciliation and trust require responsibility and change."],
["faith","Why are there so many Christian denominations?","Christian history includes differences in interpretation, theology, authority, culture, and practice. Political and historical conflicts also shaped divisions. Understanding them means looking at each tradition in context."],
["bible","What does it mean to love your neighbor as yourself?","The command can be read as a call to mutual dignity: taking another person’s needs and rights seriously. It does not mean accepting every behavior or erasing your boundaries. Genuine care includes self-respect."],
["life","How can I find calm when my mind will not slow down?","It may help to name what is weighing on you, talk with someone you trust, and seek appropriate support. Prayer or reflection can help some people, but do not replace medical or psychological care when needed."],
["doubt","If I no longer attend church, have I lost my faith?","Not necessarily. A relationship with an institution, a community, and personal faith are not identical. A pause can reflect disappointment, exhaustion, questions, or a need for safety. Explore what changed without rushing to label yourself."],
["relationships","How do I talk to my family about changing beliefs?","Choose a calm moment and speak about your own experience. You can set boundaries around topics and tone. You do not have to resolve every difference in one conversation."]
]},
    de:{nav:"Fragen",eyebrow:"Fragen aus der Community",title:"Ehrliche Fragen. Antworten, die Raum zum Denken lassen.",sub:"Manche Fragen haben keine einfachen Antworten. Wir beginnen mit Ehrlichkeit, Kontext und unterschiedlichen Perspektiven – nicht mit aufgezwungener Gewissheit.",search:"Nach Stichworten suchen…",all:"Alle Fragen",count:"Fragen",empty:"Keine passenden Fragen gefunden. Versuche andere Suchbegriffe.",cats:[["faith","Glaube"],["bible","Bibel"],["doubt","Zweifel"],["life","Leben & Sinn"],["relationships","Beziehungen"]],cta:["Du hast eine Frage?","Du musst sie nicht perfekt formulieren.","Starte ein Gespräch und erkunde sie in deinem eigenen Tempo.","Stelle deine Frage →"],items:[
["faith","Wenn Gott Liebe ist, warum gibt es Leid?","Christliche Traditionen bieten unterschiedliche Antworten: menschliche Freiheit, die Grenzen unseres Verstehens und Gottes Solidarität mit Leidenden. Keine davon sollte Schmerz kleinreden. Manchmal ist Mitgefühl wichtiger als eine schnelle Erklärung."],
["faith","Kann ich glauben und trotzdem zweifeln?","Ja. Die Psalmen enthalten Protest und Unruhe; in den Evangelien bitten Menschen um Hilfe wegen ihres Unglaubens. Zweifel kann eine Einladung sein, genauer hinzusehen."],
["bible","Wer hat die Bibel geschrieben, und muss man alles wörtlich lesen?","Die Bibel ist eine Sammlung von Texten aus verschiedenen Zeiten und Gattungen: Poesie, Gesetz, Geschichte, Prophetie und Briefe. Sorgfältiges Lesen fragt, wer zu wem spricht, in welchem Kontext und mit welcher Sprache. Nicht jede Passage ist ein wörtlicher Bericht."],
["bible","Widerspricht sich die Bibel?","Manche Passagen scheinen in Spannung zu stehen, auch parallele Erzählungen unterscheiden sich. Einige suchen Harmonisierung, andere erkennen verschiedene Perspektiven. Eine sorgfältige Lektüre vergleicht Text und Kontext."],
["doubt","Ist es falsch, zu hinterfragen, was meine Kirche mich gelehrt hat?","Eine Idee zu prüfen bedeutet nicht automatisch, den Glauben abzulehnen. Du kannst Bibeltext von kirchlicher Auslegung, Tradition von der Meinung einer Leitungsperson und Überzeugung von sozialem Druck unterscheiden. Fragen verdienen begründete Antworten, keine Beschämung."],
["life","Kann das Leben Sinn haben, wenn ich nicht sicher bin, ob Gott existiert?","Menschen finden Sinn in Beziehungen, Fürsorge, Kreativität, Verantwortung, Schönheit und darin, zum Wohl anderer beizutragen. Religiöse Sichtweisen können einen transzendenten Rahmen hinzufügen; die Sinnfrage lässt sich auch bei Unsicherheit ehrlich erkunden."],
["relationships","Muss ich jemandem vergeben, der mich immer wieder verletzt?","Vergebung verlangt nicht, Unrecht zu leugnen, Grenzen aufzugeben oder sich erneut Missbrauch auszusetzen. Sicherheit, Abstand und Unterstützung können Vorrang haben. Versöhnung braucht Verantwortung und Veränderung."],
["faith","Warum gibt es so viele christliche Konfessionen?","Die Geschichte des Christentums ist von Unterschieden in Auslegung, Theologie, Autorität, Kultur und Praxis geprägt. Auch politische und historische Konflikte spielten eine Rolle. Jede Tradition sollte im eigenen Kontext betrachtet werden."],
["bible","Was bedeutet es, den Nächsten zu lieben wie sich selbst?","Das Gebot kann als Aufruf zu gegenseitiger Würde verstanden werden: die Bedürfnisse und Rechte anderer ernst zu nehmen. Es bedeutet nicht, jedes Verhalten hinzunehmen oder eigene Grenzen aufzugeben. Echte Fürsorge schließt Selbstachtung ein."],
["life","Wie finde ich Ruhe, wenn meine Gedanken nicht aufhören?","Es kann helfen, Belastendes zu benennen, mit einer vertrauten Person zu sprechen und passende Unterstützung zu suchen. Gebet oder Reflexion können hilfreich sein, ersetzen aber keine medizinische oder psychologische Hilfe, wenn sie nötig ist."],
["doubt","Habe ich meinen Glauben verloren, wenn ich nicht mehr in die Kirche gehe?","Nicht unbedingt. Die Beziehung zu einer Institution, einer Gemeinschaft und der persönliche Glaube sind nicht dasselbe. Eine Pause kann Enttäuschung, Erschöpfung, Fragen oder das Bedürfnis nach Sicherheit widerspiegeln. Erkunde die Veränderung ohne vorschnelle Einordnung."],
["relationships","Wie spreche ich mit meiner Familie darüber, dass ich anders glaube?","Wähle einen ruhigen Moment und erzähle von deiner eigenen Erfahrung. Du kannst Grenzen für Themen und Gesprächston setzen. Nicht jede Differenz muss in einem Gespräch gelöst werden."]
]}
  };
  let activeQuestionCategory="all";
  function renderCommunityQuestions(){
    const d=COMMUNITY_QUESTIONS[ldLang]||COMMUNITY_QUESTIONS.ro,filters=$("tbcQuestionsFilters"),list=$("tbcQuestionsList"),search=$("tbcQuestionsSearch");if(!filters||!list)return;
    const set=(id,v)=>{if($(id))$(id).textContent=v;};
    set("tbc_questionsEyebrow",d.eyebrow);set("tbc_questionsTitle",d.title);set("tbc_questionsSub",d.sub);
    set("tbc_questionsSearchLabel",d.search);set("tbc_questionsCtaEyebrow",d.cta[0]);set("tbc_questionsCtaTitle",d.cta[1]);set("tbc_questionsCtaSub",d.cta[2]);set("tbc_questionsCtaLink",d.cta[3]);
    document.querySelectorAll("[data-questions-nav]").forEach(x=>x.textContent=d.nav);
    if(search){search.placeholder=d.search;search.setAttribute("aria-label",d.search);}
    filters.innerHTML="";
    [{id:"all",label:d.all},...d.cats.map(([id,label])=>({id,label}))].forEach(cat=>{const b=document.createElement("button");b.type="button";b.className="tbc-question-filter"+(activeQuestionCategory===cat.id?" active":"");b.textContent=cat.label;b.setAttribute("aria-pressed",String(activeQuestionCategory===cat.id));b.addEventListener("click",()=>{activeQuestionCategory=cat.id;renderCommunityQuestions();});filters.appendChild(b);});
    const term=(search?.value||"").trim().toLocaleLowerCase(),items=d.items.filter(([cat,q,a])=>(activeQuestionCategory==="all"||cat===activeQuestionCategory)&&(!term||(q+" "+a).toLocaleLowerCase().includes(term)));
    set("tbcQuestionsCount",items.length+" "+d.count);list.innerHTML="";
    if(!items.length){const e=document.createElement("div");e.className="tbc-questions-empty";e.textContent=d.empty;list.appendChild(e);return;}
    items.forEach((item)=>{const [cat,q,a]=item;const questionIndex=d.items.indexOf(item)+1;const det=document.createElement("details");det.className="tbc-question-item";const sum=document.createElement("summary"),wrap=document.createElement("span");wrap.className="tbc-question-title";const tag=document.createElement("span");tag.className="tbc-question-tag";tag.textContent=(d.cats.find(x=>x[0]===cat)||[])[1]||cat;const title=document.createElement("span");title.textContent=q;wrap.append(tag,title);sum.appendChild(wrap);const answer=document.createElement("div");answer.className="tbc-question-answer";const p=document.createElement("p");p.textContent=a;answer.appendChild(p);const full=document.createElement("a");full.className="tbc-question-full-link";full.href="./questions/"+ldLang+"/q"+String(questionIndex).padStart(2,"0")+".html";full.textContent=ldLang==="ro"?"Citește răspunsul complet →":ldLang==="de"?"Vollständige Antwort lesen →":"Read the full answer →";answer.appendChild(full);det.append(sum,answer);list.appendChild(det);});
  }
  const BLOG_HUB = {
    ro: {
      nav:"Blog", eyebrow:"Blogul „Not your bible chat”",
      title:"Noutăți, ghiduri și idei pentru o credință trăită cu onestitate",
      sub:"Din culisele proiectului, explicații despre aplicație și reflecții despre întrebările care ne însoțesc în viața de zi cu zi. Fără predici prefabricate. Cu loc pentru curiozitate.",
      all:"Toate", categories:[{id:"updates",label:"Noutăți"},{id:"guides",label:"Ghiduri de utilizare"},{id:"ideas",label:"Idei & reflecții"},{id:"community",label:"Comunitate"}],
      author:"Constantin Ziegler", read:"Citește mai mult →",
      ctaEyebrow:"Rămânem în conversație",ctaTitle:"Idei bune, fără zgomot în inbox.",ctaSub:"Primește reflecții scurte și noutăți despre proiect. Te poți dezabona oricând.",ctaLink:"Abonează-te la newsletter →",
      posts:[
        {cat:"updates",tag:"Din culisele proiectului",date:"14 decembrie 2026",title:"Când biserica rănește: cum îți păstrezi sufletul întreg",desc:"Credința, comunitatea și autoritatea nu sunt același lucru. Cum recunoști rănile spirituale, stabilești limite și păstrezi libertatea de a căuta.",href:"#tbcHero",bg:"linear-gradient(135deg,#183d34,#5b927b)"},
        {cat:"guides",tag:"Ghid de utilizare",date:"14 decembrie 2026",title:"Anxietatea și liniștea: credință fără clișee",desc:"Ce poate oferi credința când mintea nu se oprește — și de ce sprijinul spiritual nu înlocuiește îngrijirea medicală sau psihologică.",href:"#tbcFeatures",bg:"linear-gradient(135deg,#1d3557,#4d86c6)"},
        {cat:"guides",tag:"Ghid de utilizare",date:"14 decembrie 2026",title:"Când Dumnezeu pare tăcut: între absență și speranță",desc:"Psalmii păstrează întrebări incomode. O reflecție despre tăcerea spirituală, protest și tentația de a explica prea repede suferința.",href:"#tbcLenses",bg:"linear-gradient(135deg,#312e81,#7772cf)"},
        {cat:"ideas",tag:"Idei & reflecții",date:"14 decembrie 2026",title:"Îndoiala nu este dușmanul credinței",desc:"A pune întrebări poate fi o formă de onestitate intelectuală și spirituală. Credința nu cere să mimezi certitudinea.",href:"#tbcLessons",bg:"linear-gradient(135deg,#45251d,#b76543)"},
        {cat:"community",tag:"Comunitate",date:"14 decembrie 2026",title:"Doliu și pierdere: când cuvintele nu mai ajung",desc:"Nu orice durere are nevoie de o explicație. Uneori, prezența, răbdarea și libertatea de a plânge sunt mai folositoare decât frazele bine intenționate.",href:"#tbcFaq",bg:"linear-gradient(135deg,#28313d,#788493)"},
        {cat:"updates",tag:"Noutăți",date:"14 decembrie 2026",title:"Iertarea nu anulează limitele",desc:"A ierta, a te împăca și a reconstrui încrederea sunt lucruri diferite. O reflecție despre responsabilitate, siguranță și libertatea de a spune nu.",href:"#tbcPricing",bg:"linear-gradient(135deg,#075344,#36a58a)"}
      ]
    },
    en: {
      nav:"Blog", eyebrow:"The “Not your bible chat” Blog",
      title:"Updates, practical guides, and ideas for an honest spiritual life",
      sub:"Notes from behind the project, app walkthroughs, and reflections on the questions that follow us through everyday life. No ready-made sermons. Room for curiosity.",
      all:"All posts", categories:[{id:"updates",label:"Updates"},{id:"guides",label:"App guides"},{id:"ideas",label:"Ideas & reflections"},{id:"community",label:"Community"}],
      author:"Constantin Ziegler", read:"Read more →",
      ctaEyebrow:"Stay in the conversation",ctaTitle:"Good ideas, without inbox noise.",ctaSub:"Get short reflections and project updates. Unsubscribe whenever you like.",ctaLink:"Join the newsletter →",
      posts:[
        {cat:"updates",tag:"Behind the project",date:"December 14, 2026",title:"When church hurts: keeping your soul intact",desc:"Faith, community, and institutional authority are not the same. Explore spiritual harm, healthy boundaries, and the freedom to keep searching.",href:"#tbcHero",bg:"linear-gradient(135deg,#183d34,#5b927b)"},
        {cat:"guides",tag:"App guide",date:"December 14, 2026",title:"Anxiety and peace: faith without clichés",desc:"What can faith offer when the mind will not slow down—and why spiritual support does not replace medical or psychological care.",href:"#tbcFeatures",bg:"linear-gradient(135deg,#1d3557,#4d86c6)"},
        {cat:"guides",tag:"App guide",date:"December 14, 2026",title:"When God seems silent: absence, waiting, and hope",desc:"The Psalms preserve uncomfortable questions. A reflection on spiritual silence, protest, and the temptation to explain suffering too quickly.",href:"#tbcLenses",bg:"linear-gradient(135deg,#312e81,#7772cf)"},
        {cat:"ideas",tag:"Ideas & reflections",date:"December 14, 2026",title:"Doubt is not the enemy of faith",desc:"Asking questions can be an act of intellectual and spiritual honesty. Faith does not require pretending to be certain.",href:"#tbcLessons",bg:"linear-gradient(135deg,#45251d,#b76543)"},
        {cat:"community",tag:"Community",date:"December 14, 2026",title:"Grief and loss: when words are not enough",desc:"Not every pain needs an explanation. Sometimes presence, patience, and permission to grieve help more than well-meant phrases.",href:"#tbcFaq",bg:"linear-gradient(135deg,#28313d,#788493)"},
        {cat:"updates",tag:"Project updates",date:"December 14, 2026",title:"Forgiveness does not cancel boundaries",desc:"Forgiving, reconciling, and rebuilding trust are different things. A reflection on accountability, safety, and the freedom to say no.",href:"#tbcPricing",bg:"linear-gradient(135deg,#075344,#36a58a)"}
      ]
    },
    de: {
      nav:"Blog", eyebrow:"Der Blog von „Not your bible chat”",
      title:"Neuigkeiten, praktische Leitfäden und Gedanken für einen ehrlichen Glauben",
      sub:"Einblicke in das Projekt, Erklärungen zur App und Gedanken zu Fragen, die uns im Alltag begleiten. Keine fertigen Predigten. Raum für Neugier.",
      all:"Alle Beiträge", categories:[{id:"updates",label:"Neuigkeiten"},{id:"guides",label:"App-Leitfäden"},{id:"ideas",label:"Gedanken & Reflexionen"},{id:"community",label:"Community"}],
      author:"Constantin Ziegler", read:"Weiterlesen →",
      ctaEyebrow:"Wir bleiben im Gespräch",ctaTitle:"Gute Gedanken, ohne Postfach-Lärm.",ctaSub:"Erhalte kurze Impulse und Neuigkeiten zum Projekt. Du kannst dich jederzeit abmelden.",ctaLink:"Zum Newsletter →",
      posts:[
        {cat:"updates",tag:"Hinter dem Projekt",date:"14. Dezember 2026",title:"Wenn Kirche verletzt: Wie die Seele heil bleiben kann",desc:"Glaube, Gemeinschaft und Autorität sind nicht dasselbe. Ein Beitrag über spirituelle Verletzungen, gesunde Grenzen und die Freiheit, weiterzusuchen.",href:"#tbcHero",bg:"linear-gradient(135deg,#183d34,#5b927b)"},
        {cat:"guides",tag:"App-Leitfaden",date:"14. Dezember 2026",title:"Angst und innere Ruhe ohne Floskeln",desc:"Was kann der Glaube geben, wenn die Gedanken nicht zur Ruhe kommen – und warum spirituelle Begleitung keine medizinische oder psychologische Hilfe ersetzt.",href:"#tbcFeatures",bg:"linear-gradient(135deg,#1d3557,#4d86c6)"},
        {cat:"guides",tag:"App-Leitfaden",date:"14. Dezember 2026",title:"Wenn Gott zu schweigen scheint: Warten und Hoffnung",desc:"Die Psalmen bewahren unbequeme Fragen. Eine Reflexion über spirituelles Schweigen, Protest und vorschnelle Erklärungen des Leidens.",href:"#tbcLenses",bg:"linear-gradient(135deg,#312e81,#7772cf)"},
        {cat:"ideas",tag:"Gedanken & Reflexionen",date:"14. Dezember 2026",title:"Zweifel ist nicht der Feind des Glaubens",desc:"Fragen zu stellen kann intellektuelle und spirituelle Ehrlichkeit sein. Glaube verlangt nicht, Gewissheit vorzutäuschen.",href:"#tbcLessons",bg:"linear-gradient(135deg,#45251d,#b76543)"},
        {cat:"community",tag:"Community",date:"14. Dezember 2026",title:"Trauer und Verlust: Wenn Worte nicht mehr reichen",desc:"Nicht jeder Schmerz braucht eine Erklärung. Manchmal helfen Nähe, Geduld und die Erlaubnis zu trauern mehr als gut gemeinte Sätze.",href:"#tbcFaq",bg:"linear-gradient(135deg,#28313d,#788493)"},
        {cat:"updates",tag:"Projektneuigkeiten",date:"14. Dezember 2026",title:"Vergebung hebt Grenzen nicht auf",desc:"Vergeben, sich versöhnen und Vertrauen wiederaufbauen sind verschiedene Dinge. Eine Reflexion über Verantwortung, Sicherheit und das Recht, Nein zu sagen.",href:"#tbcPricing",bg:"linear-gradient(135deg,#075344,#36a58a)"}
      ]
    }
  };
  let activeBlogCategory = "all";

  function renderBlogHub() {
    const filters = $("tbcBlogFilters"), grid = $("tbcBlogGrid");
    if (!filters || !grid) return;
    const c = BLOG_HUB[ldLang] || BLOG_HUB.ro;
    const set = (id, value) => { if ($(id)) $(id).textContent = value; };
    set("tbc_blogEyebrow", c.eyebrow); set("tbc_blogTitle", c.title); set("tbc_blogSub", c.sub);
    set("tbc_blogCtaEyebrow", c.ctaEyebrow); set("tbc_blogCtaTitle", c.ctaTitle); set("tbc_blogCtaSub", c.ctaSub); set("tbc_blogCtaLink", c.ctaLink);
    document.querySelectorAll("[data-blog-nav]").forEach((el) => { el.textContent = c.nav; });
    filters.innerHTML = "";
    [{id:"all",label:c.all}, ...c.categories].forEach((cat) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "tbc-blog-filter" + (activeBlogCategory === cat.id ? " active" : "");
      button.textContent = cat.label;
      button.setAttribute("aria-pressed", String(activeBlogCategory === cat.id));
      button.addEventListener("click", () => { activeBlogCategory = cat.id; renderBlogHub(); });
      filters.appendChild(button);
    });
    grid.innerHTML = "";
    const editorialSlugs = ["church-hurt","anxiety-and-peace","when-god-seems-silent","doubt-and-faith","grief-and-loss","forgiveness-and-boundaries"];
    c.posts.filter((post) => activeBlogCategory === "all" || post.cat === activeBlogCategory).forEach((post) => {
      const card = document.createElement("article"); card.className = "tbc-blog-card";
      const art = document.createElement("div"); art.className = "tbc-blog-art"; art.style.background = post.bg;
      const tag = document.createElement("span"); tag.textContent = post.tag;
      const date = document.createElement("time"); date.textContent = post.date;
      art.append(tag, date);
      const body = document.createElement("div"); body.className = "tbc-blog-body";
      const title = document.createElement("h3"); title.textContent = post.title;
      const desc = document.createElement("p"); desc.textContent = post.desc;
      const meta = document.createElement("div"); meta.className = "tbc-blog-meta";
      const author = document.createElement("span"); author.textContent = c.author;
      const link = document.createElement("a"); link.href = "./blog/article.html?slug=" + (editorialSlugs[c.posts.indexOf(post)] || "church-hurt") + "&lang=" + ldLang; link.textContent = c.read;
      meta.append(author, link); body.append(title, desc, meta); card.append(art, body); grid.appendChild(card);
    });
  }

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
  let obTone = "classic";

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

  let activeLibCat = "all";
  let activeDemoIdx = 0;
  let activeDemoTone = "playful";

  const FLAGSHIP_COPY = {
    ro: {
      heroSecondary: "Deschide direct Chat-ul ↗",
      heroTrust: [
        "3 tonuri: Autoironie · Blând · Consiliere",
        "5 conversații AI gratuite zilnic · 0 reclame",
        "Privat, fără vinovăție · Web, iOS & Android"
      ],
      deviceStatus: "Online 24/7 · Live Demo",
      tonePlayful: "😏 Ironie",
      toneGentle: "🤍 Blând",
      devicePromptsLbl: "Testează o întrebare reală chiar aici:",
      deviceOpenBtn: "Continuă această conversație în App →",
      stagePill1: "🔥 Ritm zilnic 3 min",
      stagePill2: "🛡️ Sigur în crize · 112 / 988",
      aiTagPlayful: "MOD AUTOIRONIE CALDĂ",
      aiTagGentle: "MOD CONSILIERE BLÂNDĂ",
      featEyebrow: "Experiența completă",
      f1Num: "01 · CHAT BIBLIC 24/7 FĂRĂ TABUURI",
      f2Num: "02 · QUIZ INTERACTIV & CURIOZITATE",
      f3Num: "03 · VERSETE & RITM ZILNIC DE 3 MINUTE",
      f4Num: "04 · JURNAL PRIVAT & OM REAL ÎN SPATE",
      f1Cta: "Deschide Chat-ul 24/7 →",
      f2Cta: "Joacă Quiz-ul complet în App →",
      f3Cta: "Vezi Reflecția Zilei →",
      f4Cta: "Deschide Jurnalul Privat →",
      f1Bullets: [
        "Alegi tonul potrivit: Autoironie caldă, Consiliere blândă sau Stand-up teologic",
        "Disponibil instant în Română, Engleză și Germană",
        "Protecție automată în situații de criză cu numere reale de ajutor"
      ],
      f2Bullets: [
        "Întrebări scurte, jucăușe, cu explicație imediată după fiecare răspuns",
        "Fără rușine dacă nu știi — aici învățăm relaxat",
        "Încearcă mini-quiz-ul live chiar aici în dreapta"
      ],
      f3Bullets: [
        "Alegi starea ta și primești imediat un cuvânt fără clișee",
        "Audio integrat + exercițiu de respirație 4s inspir · 6s expir",
        "Carduri vizuale curate gata de salvat pe telefon"
      ],
      f4Bullets: [
        "Jurnal privat salvat local pe telefon — nimeni altcineva nu îl citește",
        "Întrebări blânde de reflecție zilnică pentru claritate emoțională",
        "Opțiune reală de conversație umană 1-la-1 prin \"Not your church\""
      ],
      breathLabel: "🌬️ Exercițiu calm 60s inclus · + Audio",
      breathBtn: "Deschide →",
      journalLock: "🔒 Stocat doar local pe dispozitivul tău",
      journalGo: "Continuă în Jurnal →",
      journalPh: "Scrie un gând rapid de test — rămâne 100% privat pe dispozitivul tău...",
      journalPrompts: [
        "Ce port pe suflet azi?",
        "Un motiv mic de recunoștință",
        "Întrebarea pe care n-am pus-o nimănui"
      ],
      lensEyebrow: "Experiențe pe teme reale",
      lensSub: "Alege o lentilă tematică, descoperă versetul ancoră și intră cu 1 clic în conversație direct pe întrebarea ta.",
      lensBadge: "\"Not your bible chat\" · Lentilă activă",
      libEyebrow: "Biblioteca editorială",
      libReadTime: "4 min citire",
      libReadLink: "Citește →",
      libCats: [
        { id: "all", label: "Toate (6)" },
        { id: "healing", label: "Răni & Vindecare" },
        { id: "doubt", label: "Îndoială & Sens" },
        { id: "peace", label: "Pace zilnică" }
      ],
      videoTag: "De ce există această aplicație",
      freeStripTitle: "🎁 Planul Gratuit — 0 lei mereu",
      freeStripDesc: "Include 5 conversații AI zilnic, Reflecția Zilei, Versete pe stări, Quiz Biblic și Jurnalul privat offline. Fără reclame.",
      freeStripBtn: "Începe gratuit →",
      pricingSafety: "🛡️ AI-ul poate greși și nu înlocuiește psihoterapia. În crize acute apelează 112 (RO/UE), 988 (SUA/CA) sau 0800 111 0 111 (DE).",
      demos: [
        {
          chip: "Când Dumnezeu tace",
          prompt: "De ce pare uneori că Dumnezeu tace?",
          playful: "Sincer, dacă Cerul ar ține conferințe de presă non-stop din nori, credința ar semăna cu un apel obligatoriu cu HR-ul, nu cu iubirea. Până și Psalmii strigă «Alo?! Mai ești acolo?» (Ps. 44) — ești în companie biblică bună.",
          gentle: "Tăcerea lui Dumnezeu doare real și nu trebuie s-o maschezi cu zâmbete forțate. Psalmii păstrează exact aceste strigăte oneste — aici ai voie să spui sincer ce simți."
        },
        {
          chip: "Anxietate la 2 noaptea",
          prompt: "Simt anxietate și nu pot dormi. Ai un gând sincer și un verset?",
          playful: "La 2 noaptea creierul are obiceiul să deschidă 17 dosare pe care nu le poate rezolva până dimineață. Respiră 4s inspir · 6s expir. Matei 6:34 spune simplu: «ajunge zilei necazul ei» — lasă ziua de mâine pe mâine.",
          gentle: "Respiră încet: 4 secunde inspir, 6 secunde expir. «Veniți la Mine, toți cei trudiți și împovărați, și Eu vă voi da odihnă» (Matei 11:28). Nu trebuie să rezolvi totul în noaptea asta."
        },
        {
          chip: "Răni lăsate de biserică",
          prompt: "Am fost rănit de oameni din biserică. Cum merg mai departe?",
          playful: "Veste bună: să iei o pauză de la ședințe scorțoase și vinovăție de protocol nu te face «oaie rătăcită». Ai voie să iubești adevărul și oamenii fără să aplauzi spectacolul religios.",
          gentle: "Rănile lăsate de o comunitate religioasă sunt reale și cer timp. A pune limite sănătoase față de control sau ipocrizie nu înseamnă că ai pierdut credința sau nevoia de sens."
        }
      ]
    },
    en: {
      heroSecondary: "Open Chat Directly ↗",
      heroTrust: [
        "3 tones: Self-Irony · Gentle · Counseling",
        "5 free AI chats daily · 0 ads",
        "Private, guilt-free · Web, iOS & Android"
      ],
      deviceStatus: "Online 24/7 · Live Demo",
      tonePlayful: "😏 Witty",
      toneGentle: "🤍 Gentle",
      devicePromptsLbl: "Tap a real question to test right here:",
      deviceOpenBtn: "Continue this conversation in App →",
      stagePill1: "🔥 3-min daily rhythm",
      stagePill2: "🛡️ Crisis-safe · 988 / 112",
      aiTagPlayful: "WITTY & SELF-IRONIC MODE",
      aiTagGentle: "GENTLE COUNSELING MODE",
      featEyebrow: "Complete product experience",
      f1Num: "01 · 24/7 TABOO-FREE BIBLE CHAT",
      f2Num: "02 · INTERACTIVE BIBLE QUIZ",
      f3Num: "03 · MOOD VERSES & 3-MIN DAILY RHYTHM",
      f4Num: "04 · PRIVATE JOURNAL & REAL THEOLOGIAN",
      f1Cta: "Open 24/7 Chat →",
      f2Cta: "Play Full Quiz in App →",
      f3Cta: "Open Today's Reflection →",
      f4Cta: "Open Private Journal →",
      f1Bullets: [
        "Pick your tone: Warm Self-Irony, Gentle Counseling, or Theological Stand-up",
        "Available instantly in English, Romanian, and German",
        "Automatic crisis safety detection with real emergency helplines"
      ],
      f2Bullets: [
        "Short, curious questions with instant insight after every answer",
        "Zero shame if you miss one — learning stays relaxed",
        "Try the live mini-quiz right here on the right"
      ],
      f3Bullets: [
        "Tap how your heart feels and get an honest verse with zero clichés",
        "Built-in audio + 60-second calming breath exercise",
        "Clean visual Story cards ready to save or share"
      ],
      f4Bullets: [
        "100% private offline journal stored locally on your device",
        "Gentle reflection prompts for emotional clarity",
        "Optional real human 1-on-1 talks via \"Not your church\""
      ],
      breathLabel: "🌬️ 60s calming breath included · + Audio",
      breathBtn: "Open →",
      journalLock: "🔒 Stored privately on your device only",
      journalGo: "Continue in Journal →",
      journalPh: "Try typing a quick private thought — stays 100% local on your device...",
      journalPrompts: [
        "What's heavy on my heart today?",
        "One small thing I'm grateful for",
        "The question I haven't asked aloud"
      ],
      lensEyebrow: "Interactive topic lenses",
      lensSub: "Choose a lens, read the anchor verse, and jump straight into an honest chat on your exact question.",
      lensBadge: "\"Not your bible chat\" · Active Lens",
      libEyebrow: "Editorial Library",
      libReadTime: "4 min read",
      libReadLink: "Read →",
      libCats: [
        { id: "all", label: "All Guides (6)" },
        { id: "healing", label: "Church-Hurt & Healing" },
        { id: "doubt", label: "Doubt & Meaning" },
        { id: "peace", label: "Daily Peace" }
      ],
      videoTag: "Why this app exists",
      freeStripTitle: "🎁 Free Plan — $0 Forever",
      freeStripDesc: "Includes 5 AI chats every day, Daily Reflection, Mood Verses, Bible Quiz, and Private Offline Journal. Zero ads.",
      freeStripBtn: "Start Free →",
      pricingSafety: "🛡️ AI can make mistakes and is not psychotherapy. In acute crisis call 988 (US/CA), 112 (EU/RO), or 0800 111 0 111 (DE).",
      demos: [
        {
          chip: "When God feels silent",
          prompt: "Why does Heaven sometimes feel on Do Not Disturb?",
          playful: "Honestly, if Heaven ran a loud 24/7 press conference from the clouds, faith would feel like a mandatory Zoom call with HR rather than love. Even Psalm 44 yells 'Hello?! Are you awake?' — so your honesty is deeply biblical.",
          gentle: "Spiritual silence can ache deeply, and you don't have to cover it with forced smiles. The Psalms keep those exact raw questions intact — you are welcome to be fully honest here."
        },
        {
          chip: "2 a.m. anxiety",
          prompt: "I'm feeling anxious and can't sleep. Any honest thought and verse?",
          playful: "At 2 a.m. your brain loves opening 17 urgent tabs it cannot solve until morning. Slow breath: 4s in, 6s out. Matthew 6:34 puts it bluntly: today has enough trouble of its own — let tomorrow wait for tomorrow.",
          gentle: "Take a slow breath: 4 seconds in, 6 seconds out. 'Come to me, all you who are weary and burdened, and I will give you rest' (Matthew 11:28). You do not have to solve everything tonight."
        },
        {
          chip: "Church hurt",
          prompt: "I was hurt by church people. How do I move forward?",
          playful: "Good news: stepping out of stiff religious theater does not cancel God's grace or your humanity. You're allowed to love people, keep your sense of humor, and skip the guilt-trip committees.",
          gentle: "Church wounds are real and take time to heal. Setting healthy boundaries against control or performance does not mean you failed spiritually — it means you're protecting your heart."
        }
      ]
    },
    de: {
      heroSecondary: "Direkt in den Chat ↗",
      heroTrust: [
        "3 Töne: Selbstironie · Sanft · Seelsorge",
        "5 kostenlose KI-Chats täglich · 0 Werbung",
        "Privat & schuldfrei · Web, iOS & Android"
      ],
      deviceStatus: "Online 24/7 · Live-Demo",
      tonePlayful: "😏 Ironie",
      toneGentle: "🤍 Sanft",
      devicePromptsLbl: "Tippe hier auf eine echte Frage:",
      deviceOpenBtn: "Dieses Gespräch in der App fortsetzen →",
      stagePill1: "🔥 3-Minuten-Tagesrhythmus",
      stagePill2: "🛡️ Krisensicher · 0800 111 0 111",
      aiTagPlayful: "WITZIG & SELBSTIRONISCH",
      aiTagGentle: "SANFTE SEELSORGE",
      featEyebrow: "Das komplette Produkt",
      f1Num: "01 · 24/7 TABUFREIER BIBEL-CHAT",
      f2Num: "02 · INTERAKTIVES BIBEL-QUIZ",
      f3Num: "03 · VERSE & 3-MINUTEN-RHYTHMUS",
      f4Num: "04 · PRIVATES JOURNAL & ECHTER THEOLOGE",
      f1Cta: "24/7 Chat öffnen →",
      f2Cta: "Komplettes Quiz in der App →",
      f3Cta: "Tagesimpuls öffnen →",
      f4Cta: "Privates Journal öffnen →",
      f1Bullets: [
        "Wähle deinen Ton: Selbstironie, Sanfte Seelsorge oder Theologischer Humor",
        "Sofort verfügbar auf Deutsch, Englisch und Rumänisch",
        "Automatischer Krisenschutz mit echten Notrufnummern"
      ],
      f2Bullets: [
        "Kurze, überraschende Fragen mit sofortiger Erklärung",
        "Null Scham bei Fehlern — entspannt entdecken",
        "Probier das Live-Mini-Quiz direkt rechts aus"
      ],
      f3Bullets: [
        "Wähl deine Stimmung und erhalte sofort einen klaren Vers ohne Floskeln",
        "Integriertes Audio + 60-Sekunden-Atemübung",
        "Saubere Story-Karten zum Speichern und Teilen"
      ],
      f4Bullets: [
        "100 % privates Offline-Journal — bleibt nur auf deinem Gerät",
        "Sanfte Reflexionsfragen für innere Klarheit",
        "Optional echte 1:1-Gespräche über \"Not your church\""
      ],
      breathLabel: "🌬️ 60s Atemübung inklusive · + Audio",
      breathBtn: "Öffnen →",
      journalLock: "🔒 Nur lokal auf deinem Gerät gespeichert",
      journalGo: "Im Journal weiterschreiben →",
      journalPh: "Schreib kurz einen privaten Gedanken — bleibt 100 % lokal auf deinem Gerät...",
      journalPrompts: [
        "Was liegt mir heute auf dem Herzen?",
        "Eine kleine Sache, für die ich dankbar bin",
        "Die Frage, die ich noch niemandem gestellt habe"
      ],
      lensEyebrow: "Interaktive Themen-Linsen",
      lensSub: "Wähle eine Linse, lies den Ankervers und starte mit 1 Klick direkt in den ehrlichen Chat.",
      lensBadge: "\"Not your bible chat\" · Aktive Linse",
      libEyebrow: "Redaktionelle Bibliothek",
      libReadTime: "4 Min. Lesezeit",
      libReadLink: "Lesen →",
      libCats: [
        { id: "all", label: "Alle Guides (6)" },
        { id: "healing", label: "Verletzung & Heilung" },
        { id: "doubt", label: "Zweifel & Sinn" },
        { id: "peace", label: "Täglicher Frieden" }
      ],
      videoTag: "Warum es diese App gibt",
      freeStripTitle: "🎁 Kostenlos-Plan — 0 € dauerhaft",
      freeStripDesc: "Enthält 5 KI-Chats täglich, Tagesimpuls, Stimmungsverse, Bibel-Quiz und privates Offline-Journal. Ohne Werbung.",
      freeStripBtn: "Kostenlos starten →",
      pricingSafety: "🛡️ KI kann Fehler machen und ersetzt keine Psychotherapie. Bei akuten Krisen: 0800 111 0 111 (DE), 112 (EU) oder 988 (US).",
      demos: [
        {
          chip: "Wenn Gott schweigt",
          prompt: "Warum steht der Himmel manchmal auf «Nicht stören»?",
          playful: "Ehrlich gesagt: Wenn der Himmel rund um die Uhr Pressekonferenzen aus den Wolken gäbe, wäre Glaube wie ein Pflicht-Zoom mit der Personalabteilung. Selbst Psalm 44 ruft ‚Hallo?! Wach auf!‘ — du bist in bester biblischer Gesellschaft.",
          gentle: "Geistliche Stille kann tief schmerzen, und du musst sie nicht hinter einem Lächeln verstecken. Die Psalmen bewahren genau diese ehrlichen Fragen — hier darfst du ganz offen sein."
        },
        {
          chip: "Unruhe um 2 Uhr nachts",
          prompt: "Ich bin unruhig und kann nicht schlafen. Hast du einen ehrlichen Gedanken und Vers?",
          playful: "Um 2 Uhr nachts öffnet der Kopf gern 17 dringende Tabs, die erst morgen lösbar sind. Atme ruhig: 4s ein, 6s aus. Matthäus 6,34 sagt schlicht: Jeder Tag hat genug eigene Sorgen — lass morgen warten.",
          gentle: "Atme langsam: 4 Sekunden ein, 6 Sekunden aus. ‚Kommt her zu mir, alle, die ihr mühselig und beladen seid‘ (Matthäus 11,28). Du musst heute Nacht nicht alles lösen."
        },
        {
          chip: "Kirchenverletzung",
          prompt: "Die Kirche hat mich verletzt. Wie gehe ich weiter?",
          playful: "Gute Nachricht: Abstand von steifem Kirchentheater kündigt weder Gottes Gnade noch deine Menschlichkeit. Du darfst Menschen lieben, Humor behalten und Schuldgefühle abbestellen.",
          gentle: "Kirchenverletzungen sind real und brauchen Zeit. Gesunde Grenzen gegen Druck oder Kontrolle zu setzen bedeutet nicht, dass dein Glaube gescheitert ist."
        }
      ]
    }
  };

  const GUIDE_CAT_MAP = {
    "church-hurt": "healing",
    "doliu-si-pierdere": "healing",
    "iertare-fara-vinovatie": "healing",
    "indoiala-si-credinta": "doubt",
    "cand-dumnezeu-tace": "doubt",
    "anxietate-si-pace": "peace"
  };

  function getGuideCat(href) {
    const k = Object.keys(GUIDE_CAT_MAP).find((slug) => String(href || "").includes(slug));
    return k ? GUIDE_CAT_MAP[k] : "peace";
  }

  function renderCarousel() {
    const grid = $("tbcCarouselGrid");
    const filtersEl = $("tbcLibFilters");
    if (!grid) return;
    const fc = FLAGSHIP_COPY[ldLang] || FLAGSHIP_COPY.ro;

    if (filtersEl) {
      filtersEl.innerHTML = "";
      fc.libCats.forEach((cat) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `tbc-lib-filter${activeLibCat === cat.id ? " active" : ""}`;
        b.textContent = cat.label;
        b.addEventListener("click", () => {
          activeLibCat = cat.id;
          renderCarousel();
        });
        filtersEl.appendChild(b);
      });
    }

    grid.innerHTML = "";
    const full = getFullDict();
    const list = (full && Array.isArray(full.carousel) && full.carousel.length) ? full.carousel : LESSONS_CAROUSEL;
    const filtered = activeLibCat === "all" ? list : list.filter((it) => getGuideCat(it.href) === activeLibCat);

    filtered.forEach((item) => {
      const a = document.createElement("a");
      a.href = item.href;
      a.className = "tbc-lesson-card";
      a.innerHTML = `
        <div class="tbc-lesson-thumb" style="background:${escHtml(item.bg)};">
          <span>${escHtml(item.tag)}</span>
          <span class="tbc-lesson-readtime">${escHtml(fc.libReadTime)}</span>
        </div>
        <div class="tbc-lesson-body">
          <h3>${escHtml(item.title)}</h3>
          <p>${escHtml(item.desc)}</p>
          <div class="tbc-lesson-foot"><span>${escHtml(item.author)}</span><strong>${escHtml(fc.libReadLink)}</strong></div>
        </div>`;
      grid.appendChild(a);
    });
  }

  function renderHeroDeviceDemo() {
    const fc = FLAGSHIP_COPY[ldLang] || FLAGSHIP_COPY.ro;
    const demo = fc.demos[activeDemoIdx] || fc.demos[0];
    const chatBox = $("tbcDeviceChat");
    const chipsBox = $("tbcDeviceChips");
    const openBtn = $("tbcDeviceOpenBtn");

    if ($("tbcDeviceStatus")) $("tbcDeviceStatus").textContent = fc.deviceStatus;
    if ($("tbcTonePlayful")) $("tbcTonePlayful").textContent = fc.tonePlayful;
    if ($("tbcToneGentle")) $("tbcToneGentle").textContent = fc.toneGentle;
    if ($("tbcDevicePromptsLbl")) $("tbcDevicePromptsLbl").textContent = fc.devicePromptsLbl;
    if ($("tbcStagePill1")) $("tbcStagePill1").textContent = fc.stagePill1;
    if ($("tbcStagePill2")) $("tbcStagePill2").textContent = fc.stagePill2;
    if (openBtn) {
      openBtn.textContent = fc.deviceOpenBtn;
      openBtn.onclick = () => enterAppWithPrompt(demo.prompt, "");
    }

    document.querySelectorAll("[data-demo-tone]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.demoTone === activeDemoTone);
    });

    if (chipsBox) {
      chipsBox.innerHTML = "";
      fc.demos.forEach((d, idx) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `tbc-device-chip${idx === activeDemoIdx ? " active" : ""}`;
        b.textContent = d.chip;
        b.addEventListener("click", () => {
          activeDemoIdx = idx;
          renderHeroDeviceDemo();
        });
        chipsBox.appendChild(b);
      });
    }

    if (chatBox) {
      const tag = activeDemoTone === "playful" ? fc.aiTagPlayful : fc.aiTagGentle;
      const reply = activeDemoTone === "playful" ? demo.playful : demo.gentle;
      const renderKey = `${ldLang}|${activeDemoIdx}|${activeDemoTone}`;
      const isSwitch = chatBox.dataset.renderKey && chatBox.dataset.renderKey !== renderKey;
      chatBox.dataset.renderKey = renderKey;
      clearTimeout(chatBox._demoTimer);
      if (isSwitch) {
        chatBox.innerHTML = `
          <div class="tbc-bubble tbc-bubble-user tbc-bubble-enter">${escHtml(demo.prompt)}</div>
          <div class="tbc-bubble tbc-bubble-ai tbc-demo-typing" aria-label="Typing"><i></i><i></i><i></i></div>
        `;
        chatBox._demoTimer = setTimeout(() => {
          chatBox.innerHTML = `
            <div class="tbc-bubble tbc-bubble-user">${escHtml(demo.prompt)}</div>
            <div class="tbc-bubble tbc-bubble-ai tbc-bubble-enter"><span class="tbc-bubble-tag">${escHtml(tag)}</span>${escHtml(reply)}</div>
          `;
        }, 210);
      } else {
        chatBox.innerHTML = `
          <div class="tbc-bubble tbc-bubble-user">${escHtml(demo.prompt)}</div>
          <div class="tbc-bubble tbc-bubble-ai"><span class="tbc-bubble-tag">${escHtml(tag)}</span>${escHtml(reply)}</div>
        `;
      }
    }
  }

  function renderJournalDemo() {
    const fc = FLAGSHIP_COPY[ldLang] || FLAGSHIP_COPY.ro;
    const promptsEl = $("tbcJournalPrompts");
    const inputEl = $("tbcJournalDemo");
    const goBtn = $("tbcJournalGoBtn");

    if ($("tbcJournalLock")) $("tbcJournalLock").textContent = fc.journalLock;
    if (inputEl) inputEl.placeholder = fc.journalPh;
    if (goBtn) {
      goBtn.textContent = fc.journalGo;
      goBtn.onclick = () => {
        const txt = (inputEl && inputEl.value || "").trim();
        if (txt) {
          try {
            const cur = JSON.parse(localStorage.getItem("nybc_journal") || "[]");
            if (Array.isArray(cur)) {
              cur.unshift({ id: Date.now(), date: new Date().toLocaleDateString(), text: txt });
              localStorage.setItem("nybc_journal", JSON.stringify(cur.slice(0, 60)));
            }
          } catch (_) {}
        }
        enterAppWithPrompt("", "journal");
      };
    }

    if (promptsEl) {
      promptsEl.innerHTML = "";
      fc.journalPrompts.forEach((pr) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "tbc-journal-prompt-btn";
        b.textContent = pr;
        b.addEventListener("click", () => {
          if (inputEl) {
            inputEl.value = pr + " ";
            inputEl.focus();
          }
        });
        promptsEl.appendChild(b);
      });
    }
  }

  function applyFlagshipCopy() {
    const fc = FLAGSHIP_COPY[ldLang] || FLAGSHIP_COPY.ro;
    const t = UI_TBC[ldLang] || UI_TBC.ro;
    const setTxt = (id, v) => { if ($(id) && v) $(id).textContent = v; };
    setTxt("tbc_heroSecondary", fc.heroSecondary);
    setTxt("tbc_mobOpenApp", t.navOpenApp);
    setTxt("tbc_mobCta", t.navCta);
    setTxt("tbc_featEyebrow", fc.featEyebrow);
    setTxt("tbc_f1Num", fc.f1Num);
    setTxt("tbc_f2Num", fc.f2Num);
    setTxt("tbc_f3Num", fc.f3Num);
    setTxt("tbc_f4Num", fc.f4Num);
    setTxt("tbc_f1Cta", fc.f1Cta);
    setTxt("tbc_f2Cta", fc.f2Cta);
    setTxt("tbc_f3Cta", fc.f3Cta);
    setTxt("tbc_f4Cta", fc.f4Cta);
    setTxt("tbcBreathLabel", fc.breathLabel);
    setTxt("tbcBreathBtn", fc.breathBtn);
    setTxt("tbc_lensEyebrow", fc.lensEyebrow);
    setTxt("tbc_lensSub", fc.lensSub);
    setTxt("tbcLensBadge", fc.lensBadge);
    setTxt("tbc_libEyebrow", fc.libEyebrow);
    setTxt("tbc_videoTag", fc.videoTag);
    setTxt("tbc_freeStripTitle", fc.freeStripTitle);
    setTxt("tbc_freeStripDesc", fc.freeStripDesc);
    setTxt("tbc_freeStripBtn", fc.freeStripBtn);
    setTxt("tbc_pricingSafety", fc.pricingSafety);

    if ($("tbcHeroTrust")) {
      $("tbcHeroTrust").innerHTML = fc.heroTrust.map((li) => `<li>${escHtml(li)}</li>`).join("");
    }
    [["tbc_f1Bullets", fc.f1Bullets], ["tbc_f2Bullets", fc.f2Bullets], ["tbc_f3Bullets", fc.f3Bullets], ["tbc_f4Bullets", fc.f4Bullets]].forEach(([id, arr]) => {
      if ($(id) && Array.isArray(arr)) $(id).innerHTML = arr.map((li) => `<li>${escHtml(li)}</li>`).join("");
    });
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
      pill.innerHTML = `<span>${escHtml(pText)}</span><span>→</span>`;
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
    if ($("ldWeeklyPrice")) $("ldWeeklyPrice").innerHTML = `${escHtml(wk.price)} <span style="font-size:0.9rem;font-weight:600;color:#6b7280;">${escHtml(wk.period)}</span>`;
    if ($("ldWeeklyNote")) $("ldWeeklyNote").textContent = wk.note;
    if ($("ldAnnualPrice")) $("ldAnnualPrice").innerHTML = `${escHtml(an.price)} <span style="font-size:0.9rem;font-weight:600;color:#6b7280;">${escHtml(an.period)}</span>`;
    if ($("ldAnnualNote")) $("ldAnnualNote").textContent = an.note;
    if ($("ldMonthlyPrice")) $("ldMonthlyPrice").innerHTML = `${escHtml(mo.price)} <span style="font-size:0.9rem;font-weight:600;color:#6b7280;">${escHtml(mo.period)}</span>`;
    if ($("ldMonthlyNote")) $("ldMonthlyNote").textContent = mo.note;

    document.querySelectorAll(".tbc-curr-btn").forEach((b) => {
      const on = b.dataset.ldCurr === ldCurr;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
    });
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

    if ($("tbcQuizFeedback")) {
      $("tbcQuizFeedback").textContent = "";
      $("tbcQuizFeedback").dataset.state = "";
    }
    if ($("tbcQuizBarFill")) {
      $("tbcQuizBarFill").style.width = "0%";
      $("tbcQuizBarFill").dataset.state = "";
    }
    document.querySelectorAll("[data-quiz-opt]").forEach((x) => {
      x.classList.remove("correct", "wrong");
      const mark = x.querySelector("span:last-child");
      if (mark) mark.textContent = "○";
    });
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
    renderBlogHub();
    renderCommunityQuestions();
    renderLenses();    renderCarousel();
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
    track.innerHTML = doubled.map((txt) => `<span class="tbc-marquee-item">${escHtml(txt)}</span>`).join("");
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
    applyFlagshipCopy();
    renderHeroDeviceDemo();
    renderJournalDemo();
  }

  function initDynamicMotion() {
    // Demo tone switch inside Hero iPhone
    document.querySelectorAll("[data-demo-tone]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeDemoTone = btn.dataset.demoTone || "playful";
        renderHeroDeviceDemo();
      });
    });

    // Mobile drawer toggle
    const mobToggle = $("tbcMobToggle");
    const mobDrawer = $("tbcMobDrawer");
    if (mobToggle && mobDrawer) {
      mobToggle.addEventListener("click", () => {
        const open = mobDrawer.classList.toggle("open");
        mobToggle.setAttribute("aria-expanded", String(open));
      });
      mobDrawer.querySelectorAll("a, button").forEach((el) => {
        el.addEventListener("click", () => {
          mobDrawer.classList.remove("open");
          mobToggle.setAttribute("aria-expanded", "false");
        });
      });
    }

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
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.01, rootMargin: "120px 0px 80px 0px" });
      revealTargets.forEach((el) => io.observe(el));
    }
  }

  function initLivingMotion() {
    const notes = document.querySelector("[data-floating-notes]");
    if (notes && !notes.dataset.ready) {
      const copy = {
        ro: ["Curiozitate fără teamă", "3 minute pentru tine", "Întrebări fără tabuuri"],
        en: ["Curiosity without fear", "3 minutes for yourself", "Questions without taboos"],
        de: ["Neugier ohne Angst", "3 Minuten für dich", "Fragen ohne Tabus"]
      };
      (copy[ldLang] || copy.ro).forEach((label) => {
        const card = document.createElement("span");
        card.className = "tbc-float-card";
        card.textContent = label;
        notes.appendChild(card);
      });
      notes.dataset.ready = "1";
    }

    const hero = document.querySelector("#landingShell .tbc-hero");
    const device = document.querySelector("#landingShell .tbc-device-frame");
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
    if (!reduced && finePointer && hero && device && !device.dataset.tiltReady) {
      hero.addEventListener("pointermove", (event) => {
        const rect = hero.getBoundingClientRect();
        const x = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        const y = (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
        device.style.transform = "perspective(1100px) rotateY(" + (x * 5).toFixed(2) + "deg) rotateX(" + (-y * 4).toFixed(2) + "deg) translateY(-3px)";
        hero.style.setProperty("--tbc-pointer-x", (event.clientX - rect.left) + "px");
        hero.style.setProperty("--tbc-pointer-y", (event.clientY - rect.top) + "px");
      }, { passive: true });
      hero.addEventListener("pointerleave", () => { device.style.transform = ""; }, { passive: true });
      device.dataset.tiltReady = "1";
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

  function bootLanding() {
    if (bootLanding._done) return;
    bootLanding._done = true;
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
    else if (params.get("start") === "1") { const questionPrompt = params.get("question") || ""; showMode("landing"); setTimeout(() => { if (questionPrompt) enterAppWithPrompt(questionPrompt, ""); else openOnboarding(""); }, 120); }
    else if (params.get("app") === "1" || params.get("admin") === "1" || params.get("subscribed") === "1" || onboarded) showMode("app");
    else showMode("landing");

    renderCarousel();
    applyCopy();
    const questionSearch = $("tbcQuestionsSearch");
    if (questionSearch) questionSearch.addEventListener("input", renderCommunityQuestions);
    setupAdminVisibility();
    initDynamicMotion();
    initLivingMotion();

    if ($("tbcCarouselPrev")) $("tbcCarouselPrev").addEventListener("click", () => { carouselIdx = (carouselIdx - 1 + LESSONS_CAROUSEL.length) % LESSONS_CAROUSEL.length; renderCarousel(); });
    if ($("tbcCarouselNext")) $("tbcCarouselNext").addEventListener("click", () => { carouselIdx = (carouselIdx + 1) % LESSONS_CAROUSEL.length; renderCarousel(); });

    // Interactive Bible Quiz preview
    document.querySelectorAll("[data-quiz-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const correct = btn.dataset.quizOpt === "correct";
        const fb = $("tbcQuizFeedback");
        const bar = $("tbcQuizBarFill");
        const full = getFullDict();
        document.querySelectorAll("[data-quiz-opt]").forEach((x) => {
          x.classList.remove("correct", "wrong");
          const mark = x.querySelector("span:last-child");
          if (mark) mark.textContent = "○";
        });
        const ownMark = btn.querySelector("span:last-child");
        if (correct) {
          btn.classList.add("correct");
          if (ownMark) ownMark.textContent = "✓";
          if (bar) { bar.style.width = "100%"; bar.dataset.state = "correct"; }
          if (fb) {
            fb.dataset.state = "correct";
            fb.textContent = (full && full.features && full.features.quizCorrect) || "✓ Corect! Ioan 11:35 — «Isus plângea.»";
          }
        } else {
          btn.classList.add("wrong");
          if (ownMark) ownMark.textContent = "✕";
          if (bar) { bar.style.width = "45%"; bar.dataset.state = "wrong"; }
          if (fb) {
            fb.dataset.state = "wrong";
            fb.textContent = (full && full.features && full.features.quizWrong) || "Aproape! Indiciu: e din Evanghelia după Ioan, capitolul 11.";
          }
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

    // Sync aria-pressed on tone toggle buttons
    document.querySelectorAll(".tbc-tone-opt").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.classList.contains("active")));
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tbc-tone-opt").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      });
    });

    // Smart Sticky Conversion Bar (appears after Hero, dismissible per session)
    const stickyBar = $("tbcStickyBar");
    const stickyClose = $("tbcStickyClose");
    if (stickyBar) {
      let dismissed = false;
      try { dismissed = sessionStorage.getItem("nybc_sticky_off") === "1"; } catch (_) {}
      const syncSticky = () => {
        const y = window.scrollY || document.documentElement.scrollTop || 0;
        const onLanding = document.body.classList.contains("mode-landing");
        stickyBar.classList.toggle("show", onLanding && !dismissed && y > 560);
      };
      window.addEventListener("scroll", syncSticky, { passive: true });
      syncSticky();
      if (stickyClose) {
        stickyClose.addEventListener("click", () => {
          dismissed = true;
          try { sessionStorage.setItem("nybc_sticky_off", "1"); } catch (_) {}
          stickyBar.classList.remove("show");
        });
      }
    }

    // Search & Command Discovery Palette (⌘K / Ctrl+K)
    const cmdOverlay = $("tbcCmdOverlay");
    const cmdInput = $("tbcCmdInput");
    const cmdList = $("tbcCmdList");
    const cmdBtn = $("tbcCmdBtn");
    const cmdClose = $("tbcCmdClose");
    const CMD_COPY = {
      ro: { btn: "Caută", ph: "Caută secțiuni, ghiduri sau teme…", empty: "Niciun rezultat.", sec: "Secțiuni", guides: "Ghiduri", open: "Deschide →" },
      en: { btn: "Search", ph: "Search sections, guides, or topics…", empty: "No results found.", sec: "Sections", guides: "Guides", open: "Open →" },
      de: { btn: "Suche", ph: "Abschnitte, Guides oder Themen suchen…", empty: "Keine Ergebnisse.", sec: "Bereiche", guides: "Guides", open: "Öffnen →" }
    };

    function getCmdItems() {
      const c = CMD_COPY[ldLang] || CMD_COPY.ro;
      const items = [];
      document.querySelectorAll(".tbc-nav-links a").forEach((a) => {
        items.push({ group: c.sec, title: a.textContent.trim(), href: a.getAttribute("href") });
      });
      document.querySelectorAll("#tbcCarouselGrid .tbc-lesson-card").forEach((a) => {
        const h = a.querySelector("h3")?.textContent?.trim();
        const p = a.querySelector("p")?.textContent?.trim() || "";
        if (h) items.push({ group: c.guides, title: h, sub: p.slice(0, 90), href: a.getAttribute("href") });
      });
      return items;
    }

    function renderCmd(q) {
      if (!cmdList) return;
      const c = CMD_COPY[ldLang] || CMD_COPY.ro;
      if ($("tbcCmdBtnLbl")) $("tbcCmdBtnLbl").textContent = c.btn;
      if (cmdInput) cmdInput.placeholder = c.ph;
      const needle = String(q || "").trim().toLowerCase();
      const rows = getCmdItems().filter((it) => !needle || `${it.title} ${it.sub || ""}`.toLowerCase().includes(needle));
      cmdList.innerHTML = "";
      if (!rows.length) {
        const empty = document.createElement("div");
        empty.className = "tbc-cmd-empty";
        empty.textContent = c.empty;
        cmdList.appendChild(empty);
        return;
      }
      rows.slice(0, 12).forEach((it) => {
        const a = document.createElement("a");
        a.className = "tbc-cmd-item";
        a.href = it.href || "#tbcHero";
        const main = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = it.title;
        main.appendChild(title);
        if (it.sub) {
          const sub = document.createElement("span");
          sub.textContent = it.sub;
          main.appendChild(sub);
        }
        const tag = document.createElement("small");
        tag.textContent = it.group;
        a.append(main, tag);
        a.addEventListener("click", () => closeCmd());
        cmdList.appendChild(a);
      });
    }

    function openCmd() {
      if (!cmdOverlay) return;
      cmdOverlay.classList.add("open");
      if (cmdInput) { cmdInput.value = ""; renderCmd(""); setTimeout(() => cmdInput.focus(), 20); }
    }
    function closeCmd() {
      if (cmdOverlay) cmdOverlay.classList.remove("open");
    }

    if (cmdBtn) cmdBtn.addEventListener("click", openCmd);
    if (cmdClose) cmdClose.addEventListener("click", closeCmd);
    if (cmdOverlay) cmdOverlay.addEventListener("click", (e) => { if (e.target === cmdOverlay) closeCmd(); });
    if (cmdInput) cmdInput.addEventListener("input", () => renderCmd(cmdInput.value));
    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && document.body.classList.contains("mode-landing")) {
        e.preventDefault();
        if (cmdOverlay?.classList.contains("open")) closeCmd();
        else openCmd();
      } else if (e.key === "Escape" && cmdOverlay?.classList.contains("open")) {
        closeCmd();
      }
    });
    renderCmd("");
    const resDrop = $("tbcResourcesDrop");
    const resLbl = $("tbcResourcesLbl");
    const RES_LABELS = { ro: "Resurse", en: "Resources", de: "Ressourcen" };
    function syncResourcesLabel() {
      if (resLbl) resLbl.textContent = RES_LABELS[ldLang] || RES_LABELS.en;
    }
    syncResourcesLabel();
    if (resDrop) {
      resDrop.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => { resDrop.open = false; }));
      document.addEventListener("click", (e) => {
        if (resDrop.open && !resDrop.contains(e.target)) resDrop.open = false;
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && resDrop.open) resDrop.open = false;
      });
    }
    document.querySelectorAll("[data-ld-lang]").forEach((b) => b.addEventListener("click", () => setTimeout(() => {
      renderCmd(cmdInput?.value || "");
      syncResourcesLabel();
    }, 30)));
  }
  if (document.getElementById("tbcHero")) bootLanding();
  else document.addEventListener("DOMContentLoaded", bootLanding);
})();
