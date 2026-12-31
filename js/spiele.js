// Beschreibt jedes Spiel: Felder für das Formular, Startwerte und Daten für die Druckvorlage.
import { bingo, wortsuche, labyrinth, saeubern, zeilen } from "./generatoren.js";
import { sudoku, futoshiki, kreuzkreis, kreuzwort, geheimschrift, salat, nonogramm, MOTIVE } from "./raetsel.js";

export const BINGO_VORLAGEN = {
  Autofahrt: ["Rotes Auto", "Tunnel", "Kuh auf der Weide", "Wohnwagen", "Tankstelle", "Kirchturm", "Windrad", "Motorrad", "Baustelle", "Traktor", "Brücke", "Hund im Auto", "Burg oder Schloss", "Gelber Lkw", "Radarkasten", "Schafe", "Kreisverkehr", "Rettung", "Fluss", "Ortstafel mit K", "Strohballen", "Flugzeug", "Seilbahn", "Regenbogen", "Wer fragt: Sind wir bald da?", "Kennzeichen aus Italien", "Radfahrer mit Helm", "Heißluftballon", "Pferdeanhänger", "Zug"],
  Hochzeit: ["Freudentränen", "Jemand verliert einen Schuh", "Rede länger als 10 Minuten", "Kind schläft ein", "Glas zerbricht", "Tante auf der Tanzfläche", "Selfie mit dem Brautpaar", "Krawatte wird gelockert", "Zweites Stück Torte", "Kuss auf Zuruf", "Peinliche Kindheitsgeschichte", "Alle singen mit", "Rotweinfleck", "Barfuß tanzen", "Taschentücher werden verteilt", "Polonaise", "Gruppenfoto mit Augen zu", "Blumenstrauß wird gefangen", "Opa tanzt", "Kerze erlischt", "„Wie die Zeit vergeht“", "Handy klingelt", "Drei Küsse in einer Minute", "Jemand sucht das WC", "Mitternachtssnack", "Hut auf der Tanzfläche"],
  Besprechung: ["„Du bist auf stumm“", "Jemand kommt zu spät", "„Kurze Frage“", "Haustier im Bild", "„Nächste Folie“", "Bildschirm wird nicht geteilt", "„Hört ihr mich?“", "Verspätete Kaffeetasse", "„Das nehmen wir mit“", "Türklingel im Hintergrund", "Abkürzung, die niemand kennt", "„Synergien“", "Termin wird verlängert", "Zwei reden gleichzeitig", "„Da hake ich kurz ein“", "Kamera zeigt die Decke", "„Bis Ende der Woche“", "Tippgeräusche", "„Guter Punkt“", "Jemand isst", "Verbindung bricht ab", "„Machen wir separat“", "Peinliche Stille", "Folie mit zu viel Text", "„Ich fasse zusammen“", "Alle winken zum Abschied"],
  Kindergeburtstag: ["Kerzen ausblasen", "Luftballon platzt", "Jemand trägt Gelb", "Kuchen am Pulli", "Lied singen", "Geschenkpapier zerreißen", "Lachanfall", "Verstecken spielen", "Saft umgestoßen", "Papierhut", "Etwas mit Dinos", "Konfetti", "Schleife", "Tanzen", "Umarmung", "Süßigkeit teilen", "Gummibärli", "Foto machen", "Purzelbaum", "Schatzkarte", "Seifenblasen", "Schminke", "Girlande", "Jemand hüpft", "Witz erzählen", "Socken verloren"],
};
export const WORT_VORLAGEN = {
  Reise: ["Koffer", "Zug", "Tunnel", "Landkarte", "Rucksack", "Berge", "Meer", "Zelt", "Brücke", "Fahrkarte", "Kompass", "Flugzeug", "Jause", "Hafen"],
  Tiere: ["Murmeltier", "Fuchs", "Igel", "Eule", "Gämse", "Steinbock", "Dachs", "Biber", "Hase", "Adler", "Luchs", "Forelle", "Specht"],
  Winter: ["Schnee", "Rodel", "Haube", "Handschuh", "Eiszapfen", "Skilift", "Kachelofen", "Tee", "Schal", "Lawine", "Schlitten", "Kekse"],
  Hochzeit: ["Ring", "Torte", "Brautstrauß", "Walzer", "Trauzeugen", "Schleier", "Kuss", "Einladung", "Gäste", "Liebe", "Sekt", "Musik"],
  Geburtstag: ["Kuchen", "Kerze", "Ballon", "Geschenk", "Einladung", "Girlande", "Konfetti", "Torte", "Freunde", "Schatzsuche", "Limonade", "Party"],
};
export const KATEGORIEN_VORLAGEN = {
  Klassisch: ["Stadt", "Land", "Fluss", "Tier", "Beruf", "Name"],
  Kinder: ["Tier", "Essen", "Name", "Spielzeug", "Etwas Buntes"],
  Reise: ["Reiseziel", "Im Koffer", "Fahrzeug", "Essen unterwegs", "Sehenswürdigkeit"],
  Hochzeit: ["Hochzeitsgeschenk", "Kosename", "Flitterwochen", "Tanzlied", "Streitgrund"],
  Verrückt: ["Ausrede", "Superkraft", "Eissorte, die niemand will", "Bandname", "Fundstück im Sofa"],
};
export const FRAGEN_VORLAGEN = {
  Tiere: ["Igel: Hat Stacheln und hält Winterschlaf", "Biene: Macht Honig", "Giraffe: Hat einen sehr langen Hals", "Pinguin: Vogel, der schwimmt statt fliegt", "Spinne: Hat acht Beine", "Eule: Jagt nachts und kann den Kopf weit drehen", "Biber: Baut Dämme", "Schnecke: Trägt ihr Haus mit sich", "Fledermaus: Hängt zum Schlafen kopfüber", "Elefant: Hat einen Rüssel", "Ameise: Lebt im Hügel und trägt schwere Lasten", "Hase: Hat lange Ohren"],
  Reise: ["Koffer: Darin steckt dein Gepäck", "Kompass: Zeigt nach Norden", "Tunnel: Führt durch den Berg", "Zelt: Haus aus Stoff", "Fähre: Schiff für Autos", "Pass: Ausweis für die Grenze", "Strand: Sand am Meer", "Hotel: Hier schläfst du im Urlaub", "Bahnhof: Hier halten Züge", "Landkarte: Papier, das den Weg zeigt", "Anker: Hält das Schiff fest", "Rucksack: Tasche zum Wandern"],
  Österreich: ["Wien: Bundeshauptstadt", "Donau: Längster Fluss des Landes", "Mozart: Komponist aus Salzburg", "Schnitzel: Paniert und in der Pfanne gebacken", "Graz: Landeshauptstadt der Steiermark", "Glockner: Der höchste Berg heißt Groß…", "Linz: Landeshauptstadt von Oberösterreich", "Walzer: Tanz im Dreivierteltakt", "Tirol: Bundesland mit Innsbruck", "Kärnten: Bundesland mit dem Wörthersee", "Adler: Vogel im Wappen", "Rodel: Schlitten"],
};

const auswahl = (name, beschriftung, optionen) => ({ typ: "auswahl", name, beschriftung, optionen });
const zahl = (name, beschriftung, min, max) => ({ typ: "zahl", name, beschriftung, min, max });
const text = (name, beschriftung, max = 40, hilfe) => ({ typ: "text", name, beschriftung, max, hilfe });
const STUFEN = [["leicht", "Leicht"], ["mittel", "Mittel"], ["schwer", "Schwer"]];
const seitenteile = (liste, n) => Array.from({ length: Math.ceil(liste.length / n) }, (_, i) => liste.slice(i * n, i * n + n));

const blaetter = (n, blatt) => ({ seiten: Array.from({ length: n }, () => blatt) });
const namen = [text("a", "Name, erste Person", 16), text("b", "Name, zweite Person", 16)];
// Rätsel auf Blätter verteilen und die Lösungen dazulegen.
const raetselblaetter = (art, titel, liste, proSeite, extra) => ({
  seiten: seitenteile(liste, proSeite).map((raetsel) => ({ art, titel, raetsel, ...extra })),
  loesungen: liste.map((x) => ({ art, titel, ...x, ...extra })),
});

// gruppe: "spiel" (leere Vorlage zum gemeinsamen Spielen) oder "raetsel"
export const SPIELE = {
  schiffe: {
    name: "Schiffe versenken",
    gruppe: "spiel",
    kurz: "Zwei Blätter pro Partie, die Flotte bestimmst du",
    start: { groesse: 10, partien: 1, s5: 1, s4: 2, s3: 3, s2: 4 },
    felder: [
      auswahl("groesse", "Spielfeld", [[8, "8 × 8"], [10, "10 × 10"], [12, "12 × 12"]]),
      { typ: "gruppe", beschriftung: "Flotte", felder: [zahl("s5", "5er", 0, 4), zahl("s4", "4er", 0, 4), zahl("s3", "3er", 0, 4), zahl("s2", "2er", 0, 4)] },
      zahl("partien", "Partien", 1, 10),
    ],
    erzeugen(o) {
      const flotte = [[5, o.s5], [4, o.s4], [3, o.s3], [2, o.s2]].filter(([, n]) => n > 0);
      if (!flotte.length) return { fehler: "Die Flotte ist leer. Gib mindestens einem Schiff eine Anzahl." };
      // Jedes Schiff belegt samt Abstand rund (Länge + 1) × 2 Felder.
      const platz = flotte.reduce((s, [l, n]) => s + (l + 1) * 2 * n, 0);
      if (platz > (o.groesse + 1) ** 2) return { fehler: "So viele Schiffe passen nicht mit Abstand auf das Feld. Nimm weniger Schiffe oder ein größeres Spielfeld." };
      return { seiten: Array.from({ length: o.partien * 2 }, () => ({ art: "schiffe", n: o.groesse, flotte })) };
    },
  },
  kaestchen: {
    name: "Käsekästchen",
    gruppe: "spiel",
    kurz: "Linien ziehen, Kästchen sichern",
    start: { groesse: "mittel", blaetter: 1, a: "", b: "" },
    felder: [
      auswahl("groesse", "Felder pro Blatt", [["klein", "6 kleine"], ["mittel", "2 mittlere"], ["gross", "1 großes"]]),
      ...namen,
      zahl("blaetter", "Blätter", 1, 10),
    ],
    erzeugen: (o) => ({ seiten: Array.from({ length: o.blaetter }, () => ({ art: "kaestchen", groesse: o.groesse, a: saeubern(o.a), b: saeubern(o.b) })) }),
  },
  vier: {
    name: "Vier in einer Reihe",
    gruppe: "spiel",
    kurz: "Leere Raster für Kreuz gegen Kreis",
    start: { groesse: "mittel", blaetter: 1, a: "", b: "" },
    felder: [
      auswahl("groesse", "Raster pro Blatt", [["klein", "6 kleine"], ["mittel", "2 mittlere"], ["gross", "1 großes"]]),
      ...namen,
      zahl("blaetter", "Blätter", 1, 10),
    ],
    erzeugen: (o) => ({ seiten: Array.from({ length: o.blaetter }, () => ({ art: "vier", groesse: o.groesse, a: saeubern(o.a), b: saeubern(o.b) })) }),
  },
  fuenf: {
    name: "Fünf in einer Reihe",
    gruppe: "spiel",
    kurz: "Kreuz gegen Kreis auf einem großen Karofeld",
    start: { karo: "mittel", blaetter: 1, a: "", b: "" },
    felder: [auswahl("karo", "Karos", [["klein", "kleine (6 mm)"], ["mittel", "mittlere (7,5 mm)"], ["gross", "große (10 mm)"]]), ...namen, zahl("blaetter", "Blätter", 1, 10)],
    erzeugen: (o) => blaetter(o.blaetter, { art: "fuenf", karo: o.karo, groesse: "mittel", a: saeubern(o.a), b: saeubern(o.b) }),
  },
  tictactoe: {
    name: "Tic-Tac-Toe",
    gruppe: "spiel",
    kurz: "Klassisch oder als Ultimate mit neun Feldern in einem",
    start: { groesse: "klein", blaetter: 1 },
    felder: [auswahl("groesse", "Felder pro Blatt", [["klein", "20 kleine"], ["gross", "6 große"], ["ultimate", "2 Ultimate"]]), zahl("blaetter", "Blätter", 1, 10)],
    erzeugen: (o) => blaetter(o.blaetter, { art: "tictactoe", groesse: o.groesse }),
  },
  stadtland: {
    name: "Stadt, Land, Fluss",
    gruppe: "spiel",
    kurz: "Mit Kategorien, die du selbst bestimmst",
    vorlagen: { feld: "kategorien", liste: KATEGORIEN_VORLAGEN },
    start: { kategorien: KATEGORIEN_VORLAGEN.Klassisch.join("\n"), blaetter: 2 },
    felder: [
      { typ: "mehrzeilig", name: "kategorien", beschriftung: "Kategorien, eine pro Zeile (höchstens 8)", max: 400 },
      { ...zahl("blaetter", "Blätter", 1, 20), hilfe: "Jede Person braucht ein eigenes Blatt." },
    ],
    erzeugen(o) {
      const alle = zeilen(o.kategorien).map((k) => k.slice(0, 40));
      if (!alle.length) return { fehler: "Gib mindestens eine Kategorie ein." };
      return { ...blaetter(o.blaetter, { art: "stadtland", kategorien: alle.slice(0, 8) }), hinweis: alle.length > 8 ? "Es werden höchstens 8 Kategorien verwendet." : "" };
    },
  },
  galgen: {
    name: "Galgenmännchen",
    gruppe: "spiel",
    kurz: "Wörter raten, auf Wunsch mit Schneemann statt Galgen",
    start: { figur: "galgen", blaetter: 1 },
    felder: [auswahl("figur", "Figur zum Nachziehen", [["galgen", "Galgenmännchen"], ["schneemann", "Schneemann"]]), zahl("blaetter", "Blätter", 1, 10)],
    erzeugen(o) {
      const name = o.figur === "schneemann" ? "Schneemann" : "Galgenmännchen";
      return { name, ...blaetter(o.blaetter, { art: "galgen", titel: name, figur: o.figur }) };
    },
  },
  punkte: {
    name: "Punkteblatt",
    gruppe: "spiel",
    kurz: "Für Kartenspiele oder fünf Würfel",
    start: { sorte: "runden", spalten: 4, namen: "", blaetter: 1 },
    felder: [
      auswahl("sorte", "Wofür?", [["runden", "Punkte pro Runde"], ["wuerfel", "Würfelspiel"]]),
      zahl("spalten", "Personen", 1, 8),
      { typ: "mehrzeilig", name: "namen", beschriftung: "Namen, einer pro Zeile", max: 200, hilfe: "Leer lassen, um sie später von Hand einzutragen." },
      zahl("blaetter", "Blätter", 1, 10),
    ],
    erzeugen(o) {
      const n = zeilen(o.namen).map((x) => x.slice(0, 20)), spalten = Math.max(o.spalten, Math.min(8, n.length));
      return {
        ...blaetter(o.blaetter, { art: "punkte", sorte: o.sorte, namen: Array.from({ length: spalten }, (_, i) => n[i] ?? "") }),
        hinweis: n.length > 8 ? "Es passen höchstens 8 Personen auf ein Blatt." : "",
      };
    },
  },
  bingo: {
    name: "Bingo",
    gruppe: "spiel",
    kurz: "Bis zu 60 Karten, jede anders gemischt",
    zufaellig: true,
    vorlagen: { feld: "eintraege", liste: BINGO_VORLAGEN, titel: (k) => `${k}-Bingo` },
    start: { titel: "Autofahrt-Bingo", eintraege: BINGO_VORLAGEN.Autofahrt.join("\n"), groesse: 4, karten: 4, proSeite: 2, mitte: "Gratis", liste: false },
    felder: [
      text("titel", "Überschrift auf den Karten"),
      { typ: "mehrzeilig", name: "eintraege", beschriftung: "Einträge, einer pro Zeile", max: 4000, zeichen: 60 },
      auswahl("groesse", "Raster", [[3, "3 × 3"], [4, "4 × 4"], [5, "5 × 5"]]),
      text("mitte", "Freifeld in der Mitte", 20, "Nur bei 3 × 3 und 5 × 5. Leer lassen für kein Freifeld."),
      zahl("karten", "Karten", 1, 60),
      auswahl("proSeite", "Karten pro Blatt", [[1, "1"], [2, "2"]]),
      { typ: "haken", name: "liste", beschriftung: "Liste zum Ausrufen beilegen" },
    ],
    erzeugen(o) {
      const e = bingo(o);
      if (e.fehler) return e;
      const titel = saeubern(o.titel) || "Bingo";
      const seiten = seitenteile(e.karten, o.proSeite).map((karten) => ({ art: "bingo", titel, n: o.groesse, karten, proSeite: o.proSeite, hatMitte: e.hatMitte }));
      if (o.liste) for (const eintraege of seitenteile(e.liste, 60)) seiten.push({ art: "bingoliste", titel, eintraege });
      return { seiten };
    },
  },
  wortsuche: {
    name: "Wortsuche",
    gruppe: "raetsel",
    kurz: "Mit deinen eigenen Wörtern, Lösung inklusive",
    zufaellig: true,
    vorlagen: { feld: "woerter", liste: WORT_VORLAGEN, titel: (k) => `Wortsuche: ${k}` },
    start: { titel: "Wortsuche", woerter: WORT_VORLAGEN.Reise.join("\n"), groesse: 12, stufe: "mittel", anzahl: 1 },
    felder: [
      text("titel", "Überschrift"),
      { typ: "mehrzeilig", name: "woerter", beschriftung: "Wörter, eines pro Zeile (höchstens 30)", max: 1500, zeichen: 40 },
      auswahl("groesse", "Raster", [[10, "10"], [12, "12"], [15, "15"], [18, "18"]]),
      { ...auswahl("stufe", "Schwierigkeit", STUFEN), hilfe: "Leicht: waagrecht und senkrecht. Mittel: auch schräg. Schwer: auch rückwärts." },
      zahl("anzahl", "Rätsel", 1, 10),
    ],
    erzeugen(o) {
      const e = wortsuche(o);
      if (e.fehler) return e;
      const titel = saeubern(o.titel) || "Wortsuche";
      return {
        hinweis: e.hinweis,
        seiten: e.raetsel.map((x) => ({ art: "wortsuche", titel, n: o.groesse, gitter: x.gitter, woerter: x.woerter })),
        loesungen: e.raetsel.map((x) => ({ art: "wortsuche", titel, n: o.groesse, gitter: x.gitter, lagen: x.lagen })),
      };
    },
  },
  labyrinth: {
    name: "Labyrinth",
    gruppe: "raetsel",
    kurz: "Genau ein Weg führt ans Ziel",
    zufaellig: true,
    start: { stufe: "mittel", von: "Start", nach: "Ziel", anzahl: 1 },
    felder: [
      auswahl("stufe", "Schwierigkeit", STUFEN),
      text("von", "Wer sucht den Weg?", 24), text("nach", "Wohin?", 24),
      zahl("anzahl", "Labyrinthe", 1, 10),
    ],
    erzeugen(o) {
      const e = labyrinth(o);
      const von = saeubern(o.von) || "Start", nach = saeubern(o.nach) || "Ziel";
      return {
        seiten: e.labyrinthe.map((l) => ({ art: "labyrinth", b: e.b, h: e.h, waende: l.waende, von, nach })),
        loesungen: e.labyrinthe.map((l) => ({ art: "labyrinth", titel: "Labyrinth", b: e.b, h: e.h, waende: l.waende, loesung: l.loesung })),
      };
    },
  },
  kreuzwort: {
    name: "Kreuzworträtsel",
    gruppe: "raetsel",
    kurz: "Aus deinen eigenen Fragen und Antworten",
    zufaellig: true,
    vorlagen: { feld: "eintraege", liste: FRAGEN_VORLAGEN, titel: (k) => `Kreuzworträtsel: ${k}` },
    start: { titel: "Kreuzworträtsel", eintraege: FRAGEN_VORLAGEN.Tiere.join("\n") },
    felder: [
      text("titel", "Überschrift"),
      { typ: "mehrzeilig", name: "eintraege", beschriftung: "Antwort: Frage, eine pro Zeile (höchstens 20)", max: 3000, hilfe: "Zum Beispiel „Igel: Hat Stacheln“. Aus ß wird im Gitter SS." },
    ],
    erzeugen(o) {
      const e = kreuzwort(o);
      if (e.fehler) return e;
      const { hinweis, ...raetsel } = e, blatt = { art: "kreuzwort", titel: saeubern(o.titel) || "Kreuzworträtsel", ...raetsel };
      return { hinweis, seiten: [blatt], loesungen: [blatt] };
    },
  },
  sudoku: {
    name: "Sudoku",
    gruppe: "raetsel",
    kurz: "Auch klein mit 4 × 4 oder 6 × 6 für Kinder",
    zufaellig: true,
    start: { groesse: 9, stufe: "mittel", anzahl: 2 },
    felder: [auswahl("groesse", "Raster", [[4, "4 × 4"], [6, "6 × 6"], [9, "9 × 9"]]), auswahl("stufe", "Schwierigkeit", STUFEN), zahl("anzahl", "Rätsel", 1, 12)],
    erzeugen: (o) => raetselblaetter("sudoku", `Sudoku ${o.groesse} × ${o.groesse}`, sudoku(o), { 4: 6, 6: 4, 9: 2 }[o.groesse], { n: o.groesse }),
  },
  nonogramm: {
    name: "Nonogramm",
    gruppe: "raetsel",
    kurz: "Zahlen am Rand ergeben ein verstecktes Bild",
    zufaellig: true,
    start: { anzahl: 2 },
    felder: [zahl("anzahl", "Bilder", 1, Object.keys(MOTIVE).length)],
    erzeugen: (o) => raetselblaetter("nonogramm", "Nonogramm", nonogramm(o), 2),
  },
  futoshiki: {
    name: "Futoshiki",
    gruppe: "raetsel",
    kurz: "Zahlenrätsel mit Größer- und Kleinerzeichen",
    zufaellig: true,
    start: { groesse: 5, stufe: "mittel", anzahl: 2 },
    felder: [auswahl("groesse", "Raster", [[4, "4 × 4"], [5, "5 × 5"], [6, "6 × 6"]]), auswahl("stufe", "Schwierigkeit", STUFEN), zahl("anzahl", "Rätsel", 1, 12)],
    erzeugen: (o) => raetselblaetter("futoshiki", `Futoshiki ${o.groesse} × ${o.groesse}`, futoshiki(o), 2, { n: o.groesse }),
  },
  kreuzkreis: {
    name: "Kreuz-Kreis-Rätsel",
    gruppe: "raetsel",
    kurz: "Logik mit nur zwei Zeichen",
    zufaellig: true,
    start: { groesse: 8, stufe: "mittel", anzahl: 2 },
    felder: [auswahl("groesse", "Raster", [[6, "6 × 6"], [8, "8 × 8"], [10, "10 × 10"]]), auswahl("stufe", "Schwierigkeit", STUFEN), zahl("anzahl", "Rätsel", 1, 6)],
    erzeugen: (o) => raetselblaetter("kreuzkreis", `Kreuz-Kreis ${o.groesse} × ${o.groesse}`, kreuzkreis(o), 2, { n: o.groesse }),
  },
  geheim: {
    name: "Geheimschrift",
    gruppe: "raetsel",
    kurz: "Deine Botschaft in Symbolen oder Zahlen",
    zufaellig: true,
    start: { titel: "Geheimschrift", text: "Der Schatz liegt unter dem alten Apfelbaum!", zeichen: "symbole", schluessel: true },
    felder: [
      text("titel", "Überschrift"),
      { typ: "mehrzeilig", name: "text", beschriftung: "Geheime Botschaft", max: 240, hilfe: "Umlaute werden zu AE, OE und UE, ß zu SS." },
      auswahl("zeichen", "Verschlüsseln mit", [["symbole", "Symbolen"], ["zahlen", "Zahlen"]]),
      { typ: "haken", name: "schluessel", beschriftung: "Schlüssel mit aufs Blatt drucken" },
    ],
    erzeugen(o) {
      const e = geheimschrift(o);
      if (e.fehler) return e;
      const titel = saeubern(o.titel) || "Geheimschrift";
      return {
        seiten: [{ art: "geheim", titel, zeichen: o.zeichen, woerter: e.woerter, schluessel: e.schluessel, zeigen: o.schluessel }],
        loesungen: [{ art: "geheim", titel, klartext: e.klartext }],
      };
    },
  },
  salat: {
    name: "Buchstabensalat",
    gruppe: "raetsel",
    kurz: "Durcheinandergeratene Wörter ordnen",
    zufaellig: true,
    vorlagen: { feld: "woerter", liste: WORT_VORLAGEN, titel: (k) => `Buchstabensalat: ${k}` },
    start: { titel: "Buchstabensalat", woerter: WORT_VORLAGEN.Tiere.join("\n"), hilfe: true },
    felder: [
      text("titel", "Überschrift"),
      { typ: "mehrzeilig", name: "woerter", beschriftung: "Wörter, eines pro Zeile (höchstens 24)", max: 1000 },
      { typ: "haken", name: "hilfe", beschriftung: "Ersten Buchstaben verraten" },
    ],
    erzeugen(o) {
      const e = salat(o);
      if (e.fehler) return e;
      const titel = saeubern(o.titel) || "Buchstabensalat";
      return { hinweis: e.hinweis, seiten: [{ art: "salat", titel, paare: e.paare, hilfe: o.hilfe }], loesungen: [{ art: "salat", titel, paare: e.paare }] };
    },
  },
};

export const neuerSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
export const neuesSpiel = (art, werte = {}) => ({ art, seed: neuerSeed(), ...SPIELE[art].start, ...werte });

const mitSeed = (art, seed, werte) => ({ art, ...SPIELE[art].start, ...werte, seed });
export const HEFTE = {
  Reiseheft: () => ({
    titel: "Emmas Reiseheft", deckblatt: true, loesungen: true, farbe: false,
    spiele: [
      mitSeed("labyrinth", 7, { von: "Auto", nach: "Meer" }),
      mitSeed("wortsuche", 11, { titel: "Wortsuche: Reise" }),
      mitSeed("bingo", 3, { karten: 2 }),
      mitSeed("schiffe", 1, {}),
      mitSeed("kaestchen", 1, {}),
    ],
  }),
  Hochzeitstisch: () => ({
    titel: "Lena und Jakob", deckblatt: true, loesungen: true, farbe: false,
    spiele: [
      mitSeed("bingo", 5, { titel: "Hochzeits-Bingo", eintraege: BINGO_VORLAGEN.Hochzeit.join("\n"), groesse: 5, mitte: "Ja, ich will!", karten: 30, liste: false }),
      mitSeed("wortsuche", 8, { titel: "Wortsuche: Hochzeit", woerter: WORT_VORLAGEN.Hochzeit.join("\n") }),
      mitSeed("kaestchen", 1, { groesse: "klein" }),
    ],
  }),
  Kindergeburtstag: () => ({
    titel: "Pauls Geburtstag", deckblatt: true, loesungen: true, farbe: true,
    spiele: [
      mitSeed("bingo", 9, { titel: "Geburtstags-Bingo", eintraege: BINGO_VORLAGEN.Kindergeburtstag.join("\n"), groesse: 3, mitte: "Torte", karten: 10, liste: true }),
      mitSeed("labyrinth", 4, { stufe: "leicht", von: "Maus", nach: "Käse" }),
      mitSeed("wortsuche", 6, { titel: "Wortsuche: Geburtstag", woerter: WORT_VORLAGEN.Geburtstag.join("\n"), stufe: "leicht" }),
    ],
  }),
};

// Rätsel nur neu berechnen, wenn sich ihre Einstellungen geändert haben.
const fertige = new Map();
function erzeugen(spiel) {
  const id = JSON.stringify(spiel);
  const e = fertige.get(id) ?? SPIELE[spiel.art].erzeugen(spiel);
  fertige.delete(id);
  fertige.set(id, e);
  if (fertige.size > 40) fertige.delete(fertige.keys().next().value);
  return e;
}

// Baut die komplette Eingabe für typst/heft.typ. Spiele mit Fehlern bleiben draußen.
export function heftBauen(heft) {
  const seiten = [], loesungen = [], inhalt = [], meldungen = [];
  for (const s of heft.spiele) {
    const e = erzeugen(s);
    meldungen.push({ fehler: e.fehler ?? "", hinweis: e.hinweis ?? "", seite: seiten.length + (heft.deckblatt ? 1 : 0) });
    if (e.fehler) continue;
    inhalt.push(e.name ?? SPIELE[s.art].name);
    seiten.push(...e.seiten);
    if (heft.loesungen) loesungen.push(...(e.loesungen ?? []));
  }
  const daten = {
    titel: saeubern(heft.titel) || "Mein Spieleheft", deckblatt: heft.deckblatt, farbe: heft.farbe,
    inhalt: [...new Set(inhalt)], seiten, loesungen: seitenteile(loesungen, 4),
  };
  return { daten, meldungen, seitenzahl: seiten.length + daten.loesungen.length + (heft.deckblatt ? 1 : 0) };
}

// ---------- Heft im Link ----------
export function alsLink(heft) {
  const bytes = new TextEncoder().encode(JSON.stringify(heft));
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

// Links können von überall kommen: nur Bekanntes übernehmen, alles begrenzen.
export function ausLink(code) {
  try {
    const roh = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0))));
    if (!Array.isArray(roh.spiele)) return null;
    const spiele = roh.spiele.filter((s) => s && Object.hasOwn(SPIELE, s.art)).slice(0, 20).map((s) => {
      const def = SPIELE[s.art], o = { art: s.art, ...def.start, seed: Number(s.seed) >>> 0 };
      for (const f of def.felder.flatMap((f) => f.felder ?? [f])) {
        const v = s[f.name];
        if (f.typ === "zahl" && Number.isInteger(v)) o[f.name] = Math.min(f.max, Math.max(f.min, v));
        if (f.typ === "auswahl" && f.optionen.some(([w]) => w === v)) o[f.name] = v;
        if (f.typ === "haken") o[f.name] = v === true;
        if (f.typ === "text" && typeof v === "string") o[f.name] = v.slice(0, f.max);
        if (f.typ === "mehrzeilig" && typeof v === "string") o[f.name] = v.slice(0, f.max);
      }
      return o;
    });
    return { titel: String(roh.titel ?? "").slice(0, 40), deckblatt: roh.deckblatt === true, loesungen: roh.loesungen === true, farbe: roh.farbe === true, spiele };
  } catch { return null; }
}
