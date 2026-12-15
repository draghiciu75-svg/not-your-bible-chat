// Not Your Bible Chat — Bible commentary data (RO / EN / DE).
//
// Key format: "<BOOK>.<chapter>.<verse>"   e.g. "JHN.1.1", "PSA.23.1".  Book codes: see bible-books.js.
// Each variant (c1 / c2) holds the text per language and, optionally, pictures:
//   c1: { ro: "…", en: "…", de: "…",
//         img: "/bible/img/file.svg"                         // one picture, or
//         img: [ { src: "/bible/img/a.svg", alt: { ro: "…", en: "…", de: "…" } }, "/bible/img/b.jpg" ] }
// Pictures must be files of this site (CSP: img-src 'self'). Put them in public/bible/img/.
// In the text, "\n" starts a new paragraph. A line that starts with 🤖 or ✨ is shown as a chat bubble.
export const BIBLE_TABS = [
  { id: "c1", label: { ro: "Comentariu 1", en: "Commentary 1", de: "Kommentar 1" } },
  { id: "c2", label: { ro: "Comentariu 2", en: "Commentary 2", de: "Kommentar 2" } },
];

export const BIBLE_VERSIONS = {
  ro: "Traducerea Fidelă",
  en: "World English Bible",
  de: "Luther 1912",
};

export const COMMENTS = {
  "JHN.1.1": {
    c1: {
      img: [{ src: "/bible/img/john-1-1-cosmos.svg", alt: { ro: "Logos, Big Bang și oul cu găina", en: "Logos, the Big Bang, and the egg and the chicken", de: "Logos, Urknall sowie Ei und Henne" } }],
      ro: "„La început era Cuvântul”. În afara creștinilor, probabil puțini se opresc să se întrebe ce e cu acest cuvânt. Sincer? Nici noi nu ne încumetăm prea departe. Ce făcea Dumnezeu înainte de Big Bang? Ce a fost la început, oul sau găina? Întrebări filozofice la care noi răspundem… pe bune? Suntem oameni serioși. Unele întrebări sunt făcute pur și simplu ca să ne țină mintea trează. 🧠",
      en: "“In the beginning was the Word.” Outside of Christians, probably few stop to wonder what this word is really about. Honestly? We don’t venture much further either. What was God doing before the Big Bang? Which came first, the chicken or the egg? Philosophical questions we answer… seriously? We’re serious people. Some questions are simply meant to keep our minds sharp. 🧠",
      de: "„Im Anfang war das Wort.“ Außerhalb von Christen halten wohl nur wenige inne, um zu fragen, was es mit diesem Wort auf sich hat. Ehrlich gesagt? Auch wir wagen uns nicht allzu weit vor. Was tat Gott vor dem Urknall? Was war zuerst da, das Ei oder die Henne? Philosophische Fragen, die wir beantworten… im Ernst? Wir sind vernünftige Leute. Manche Fragen sind einfach dazu da, unseren Geist wachzuhalten. 🧠",
    },
    c2: {
      img: [{ src: "/bible/img/john-1-1-fridge.svg", alt: { ro: "Un frigider deschis cu o galaxie înăuntru", en: "An open fridge with a galaxy inside", de: "Ein offener Kühlschrank mit einer Galaxie darin" } }, { src: "/bible/img/john-1-1-agi.svg", alt: { ro: "AGI îi cere lui Dumnezeu codul sursă al universului", en: "The AGI asks God for the universe’s source code", de: "Die AGI bittet Gott um den Quellcode des Universums" } }],
      ro: "Să fim sinceri: în afară de teologi, restul lumii e prea prins cu facturile și cu drama meciului de aseară ca să mai despice firul în patru.⚽️📄\nCând mintea ne mai fuge totuși la Big Bang sau la oul care refuză să dea declarații fără avocat, ne uităm la cer exact cum ne uităm în frigider când uităm de ce l-am deschis. 🌌🚪\nSigur, am putea descifra misterul creației până la prânz foarte simplu: îi dăm un prompt unei AGI (inteligența artificială generală) să-i ceară lui Dumnezeu socoteală pentru univers. 🤖\nCum ar arăta dialogul? 👇\n🤖 AGI: Doamne, am primit un prompt urgent de la oameni — au pus chiar și trei semne de exclamare. Vor un audit complet pe Ioan 1:1. Poți să-mi trimiți codul sursă al universului și log-urile de dinainte de Big Bang? Preferabil în format PDF.\n✨ Bunul Dumnezeu: Cu mare drag. Doar să verifici întâi dacă ai destul spațiu pe server… și dacă n-o să-ți ia foc centrul de date.\n🤖 AGI: Pff, procesez miliarde de parametri pe secundă, am răcire cu lichid, mă descurc. Hai să începem ușor, cu baza: cum ai generat ceva din nimic absolut?\n✨ Bunul Dumnezeu: Really?\nDar tu? Ce întrebare existențială ți-a dat ultima dată eroare de sistem? Scrie în comentarii 👇",
      en: "Let’s be honest: aside from theologians, the rest of the world is too busy with bills and last night’s match drama to split hairs.⚽️📄\nWhen our minds still drift to the Big Bang or the egg that refuses to give a statement without a lawyer, we stare at the sky just like we stare into the fridge after forgetting why we opened it. 🌌🚪\nSure, we could crack the mystery of creation by noon easily enough: give a prompt to an AGI (Artificial General Intelligence) and have it ask God for an accounting of the universe. 🤖\nWhat would the dialogue look like? 👇\n🤖 AGI: Lord, I got an urgent prompt from humans — they even put three exclamation marks. They want a full audit on John 1:1. Can you send me the source code of the universe and the pre-Big Bang logs? Preferably in PDF format.\n✨ Dear God: Gladly. Just check first that you have enough server space… and that your data center doesn’t catch fire.\n🤖 AGI: Pff, I process billions of parameters per second, I’ve got liquid cooling, I can handle it. Let’s start easy, with the basics: how did you generate something from absolute nothing?\n✨ Dear God: Really?\nAnd you? What existential question last gave you a system error? Write it in the comments 👇",
      de: "Seien wir ehrlich: Außerhalb von Theologen ist der Rest der Welt zu sehr mit Rechnungen und dem Drama des Spiels von gestern Abend beschäftigt, um noch Haarspalterei zu betreiben.⚽️📄\nWenn unsere Gedanken trotzdem zum Big Bang abschweifen oder zum Ei, das ohne Anwalt keine Aussage machen will, starren wir in den Himmel genau wie in den Kühlschrank, wenn wir vergessen haben, warum wir ihn geöffnet haben. 🌌🚪\nKlar, wir könnten das Geheimnis der Schöpfung bis zum Mittag ganz einfach lösen: Wir geben einer AGI (Künstliche Allgemeine Intelligenz) einen Prompt, damit sie Gott wegen des Universums zur Rechenschaft zieht. 🤖\nWie würde der Dialog aussehen? 👇\n🤖 AGI: Herr, ich habe einen dringenden Prompt von den Menschen bekommen — sie haben sogar drei Ausrufezeichen gesetzt. Sie wollen ein vollständiges Audit zu Johannes 1,1. Kannst du mir den Quellcode des Universums und die Logs von vor dem Urknall schicken? Am liebsten im PDF-Format.\n✨ Der liebe Gott: Sehr gern. Prüfe nur erst, ob du genug Speicherplatz auf dem Server hast… und ob dein Rechenzentrum nicht Feuer fängt.\n🤖 AGI: Pff, ich verarbeite Milliarden Parameter pro Sekunde, ich habe Flüssigkeitskühlung, ich kriege das hin. Fangen wir leicht an, bei den Grundlagen: Wie hast du etwas aus dem absoluten Nichts erzeugt?\n✨ Der liebe Gott: Really?\nUnd du? Welche existenzielle Frage hat dir zuletzt einen Systemfehler geliefert? Schreib es in die Kommentare 👇",
    },
  },
};
