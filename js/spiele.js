// Beschreibt jedes Spiel: Felder für das Formular, Startwerte und Daten für die Druckvorlage.
import { bingo, wortsuche, labyrinth, saeubern } from "./generatoren.js";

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

const auswahl = (name, beschriftung, optionen) => ({ typ: "auswahl", name, beschriftung, optionen });
const zahl = (name, beschriftung, min, max) => ({ typ: "zahl", name, beschriftung, min, max });
const text = (name, beschriftung, max = 40, hilfe) => ({ typ: "text", name, beschriftung, max, hilfe });
const STUFEN = [["leicht", "Leicht"], ["mittel", "Mittel"], ["schwer", "Schwer"]];
const seitenteile = (liste, n) => Array.from({ length: Math.ceil(liste.length / n) }, (_, i) => liste.slice(i * n, i * n + n));

export const SPIELE = {
  schiffe: {
    name: "Schiffe versenken",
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
    kurz: "Linien ziehen, Kästchen sichern",
    start: { groesse: "mittel", blaetter: 1, a: "", b: "" },
    felder: [
      auswahl("groesse", "Felder pro Blatt", [["klein", "6 kleine"], ["mittel", "2 mittlere"], ["gross", "1 großes"]]),
      text("a", "Name, erste Person", 16), text("b", "Name, zweite Person", 16),
      zahl("blaetter", "Blätter", 1, 10),
    ],
    erzeugen: (o) => ({ seiten: Array.from({ length: o.blaetter }, () => ({ art: "kaestchen", groesse: o.groesse, a: saeubern(o.a), b: saeubern(o.b) })) }),
  },
  vier: {
    name: "Vier in einer Reihe",
    kurz: "Leere Raster für Kreuz gegen Kreis",
    start: { groesse: "mittel", blaetter: 1, a: "", b: "" },
    felder: [
      auswahl("groesse", "Raster pro Blatt", [["klein", "6 kleine"], ["mittel", "2 mittlere"], ["gross", "1 großes"]]),
      text("a", "Name, erste Person", 16), text("b", "Name, zweite Person", 16),
      zahl("blaetter", "Blätter", 1, 10),
    ],
    erzeugen: (o) => ({ seiten: Array.from({ length: o.blaetter }, () => ({ art: "vier", groesse: o.groesse, a: saeubern(o.a), b: saeubern(o.b) })) }),
  },
  bingo: {
    name: "Bingo",
    kurz: "Bis zu 60 Karten, jede anders gemischt",
    zufaellig: true,
    vorlagen: { feld: "eintraege", liste: BINGO_VORLAGEN },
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
    kurz: "Mit deinen eigenen Wörtern, Lösung inklusive",
    zufaellig: true,
    vorlagen: { feld: "woerter", liste: WORT_VORLAGEN },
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

// Baut die komplette Eingabe für typst/heft.typ. Spiele mit Fehlern bleiben draußen.
export function heftBauen(heft) {
  const seiten = [], loesungen = [], inhalt = [], meldungen = [];
  for (const s of heft.spiele) {
    const e = SPIELE[s.art].erzeugen(s);
    meldungen.push({ fehler: e.fehler ?? "", hinweis: e.hinweis ?? "", seite: seiten.length + (heft.deckblatt ? 1 : 0) });
    if (e.fehler) continue;
    inhalt.push(SPIELE[s.art].name);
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
