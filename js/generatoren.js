// Erzeugt aus den Einstellungen eines Spiels die fertigen Daten für die Druckvorlage.
// Reine Funktionen ohne DOM, daher auch in Node testbar.

export function zufall(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const ganz = (r, n) => Math.floor(r() * n);
export function mischen(liste, r) {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) {
    const j = ganz(r, i + 1);
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}

const EMOJI = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\u200D\uFE0F]/gu;
export const saeubern = (s) => s.normalize("NFC").replace(EMOJI, "").replace(/\s+/g, " ").trim();
const eindeutig = (l) => [...new Set(l)];
export const zeilen = (text) => eindeutig(text.split("\n").map(saeubern).filter(Boolean));

// ---------- Bingo ----------
export function bingo({ eintraege, groesse, karten, mitte, seed }) {
  const felder = groesse * groesse;
  const hatMitte = groesse % 2 === 1 && saeubern(mitte) !== "";
  const noetig = felder - (hatMitte ? 1 : 0);
  const liste = zeilen(eintraege);
  if (liste.length < noetig) {
    const fehlt = noetig - liste.length;
    return { fehler: `Für ${groesse} × ${groesse} Felder braucht es ${noetig} verschiedene Einträge. Ergänze noch ${fehlt} oder wähle ein kleineres Raster.` };
  }
  const r = zufall(seed);
  const gesehen = new Set();
  const ergebnis = [];
  while (ergebnis.length < karten) {
    const k = mischen(liste, r).slice(0, noetig);
    const id = k.join("\n");
    if (gesehen.has(id)) continue;
    gesehen.add(id);
    if (hatMitte) k.splice((felder - 1) / 2, 0, saeubern(mitte));
    ergebnis.push(k);
  }
  return { karten: ergebnis, liste: [...liste].sort((a, b) => a.localeCompare(b, "de")), hatMitte };
}

// ---------- Wortsuche ----------
const RICHTUNGEN = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];
const ANZAHL_RICHTUNGEN = { leicht: 2, mittel: 4, schwer: 8 };
export const alsRasterwort = (w) => w.normalize("NFC").toUpperCase().replace(/[^\p{L}]/gu, "");

// Alle Fundstellen eines Worts, ein Palindrom zählt dabei nur einmal.
export function fundstellen(gitter, wort) {
  const n = gitter.length, treffer = new Set();
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (const [dx, dy] of RICHTUNGEN) {
    let i = 0;
    while (i < wort.length && gitter[y + dy * i]?.[x + dx * i] === wort[i]) i++;
    if (i === wort.length) {
      const ende = [x + dx * (i - 1), y + dy * (i - 1)];
      treffer.add([[x, y], ende].map(String).sort().join("|"));
    }
  }
  return treffer.size;
}

function legen(woerter, n, richtungen, r) {
  const g = Array.from({ length: n }, () => Array(n).fill(null));
  const lagen = [], uebrig = [];
  for (const w of woerter) {
    let platz = null;
    for (let v = 0; v < 250 && !platz; v++) {
      const [dx, dy] = richtungen[ganz(r, richtungen.length)];
      const x = ganz(r, n), y = ganz(r, n), l = w.length - 1;
      const ex = x + dx * l, ey = y + dy * l;
      if (ex < 0 || ey < 0 || ex >= n || ey >= n) continue;
      let passt = true, neu = 0;
      for (let i = 0; i <= l && passt; i++) {
        const c = g[y + dy * i][x + dx * i];
        if (c === null) neu++;
        else if (c !== w[i]) passt = false;
      }
      if (passt && neu > 0) platz = { wort: w, von: [x, y], bis: [ex, ey], dx, dy };
    }
    if (!platz) { uebrig.push(w); continue; }
    for (let i = 0; i < w.length; i++) g[platz.von[1] + platz.dy * i][platz.von[0] + platz.dx * i] = w[i];
    lagen.push({ wort: platz.wort, von: platz.von, bis: platz.bis });
  }
  return { g, lagen, uebrig };
}

export function wortsuche({ woerter, groesse, stufe, anzahl, seed }) {
  const alle = eindeutig(zeilen(woerter).map(alsRasterwort));
  const brauchbar = alle.filter((w) => w.length >= 2 && w.length <= groesse).slice(0, 30);
  if (!brauchbar.length) {
    return { fehler: `Gib mindestens ein Wort mit 2 bis ${groesse} Buchstaben ein, jedes in eine eigene Zeile.` };
  }
  const zuLang = alle.filter((w) => w.length > groesse);
  const hinweise = [];
  if (zuLang.length) hinweise.push(`Zu lang für dieses Raster: ${zuLang.join(", ")}.`);
  if (alle.length - zuLang.length > 30) hinweise.push("Es werden höchstens 30 Wörter verwendet.");

  const r = zufall(seed);
  const sortiert = [...brauchbar].sort((a, b) => b.length - a.length);
  const richtungen = RICHTUNGEN.slice(0, ANZAHL_RICHTUNGEN[stufe]);
  const sonder = [...new Set(brauchbar.join(""))].filter((c) => !/[A-Z]/.test(c));
  const alphabet = [..."AABCDEEEFGHIIJKLMNNOPRRSSTTUVWZ", ...sonder];
  // Steckt ein Wort in einem anderen, kommt es zwangsläufig mehrfach vor.
  const umgekehrt = (w) => [...w].reverse().join("");
  const pruefbar = brauchbar.filter((w) => !brauchbar.some((v) => v !== w && (v.includes(w) || v.includes(umgekehrt(w)))));

  const raetsel = [];
  const fehlend = new Set();
  for (let k = 0; k < anzahl; k++) {
    // Beste Anordnung suchen: zuerst alle Wörter unterbringen, dann zufällige Doppelgänger
    // vermeiden. Die können schon beim Kreuzen der Wörter entstehen, daher auch neu legen.
    let best = null, gitter, doppelt = Infinity;
    for (let v = 0; v < 25 && !(best?.uebrig.length === 0 && doppelt === 0); v++) {
      const e = legen(sortiert, groesse, richtungen, r);
      if (best && e.uebrig.length > best.uebrig.length) continue;
      if (best && e.uebrig.length < best.uebrig.length) doppelt = Infinity;
      for (let w = 0; w < 6 && doppelt > 0; w++) {
        const g = e.g.map((z) => z.map((c) => c ?? alphabet[ganz(r, alphabet.length)]));
        const d = pruefbar.filter((x) => !e.uebrig.includes(x) && fundstellen(g, x) > 1).length;
        if (d < doppelt) { doppelt = d; gitter = g; best = e; }
      }
    }
    best.uebrig.forEach((w) => fehlend.add(w));
    raetsel.push({
      gitter: gitter.map((z) => z.join("")),
      lagen: best.lagen,
      woerter: best.lagen.map((l) => l.wort).sort((a, b) => a.localeCompare(b, "de")),
    });
  }
  if (fehlend.size) hinweise.push(`Kein Platz mehr für: ${[...fehlend].join(", ")}. Ein größeres Raster hilft.`);
  return { raetsel, hinweis: hinweise.join(" ") };
}

// ---------- Labyrinth ----------
export const LABYRINTH_MASSE = { leicht: [11, 13], mittel: [20, 24], schwer: [32, 38] };

export function labyrinth({ stufe, anzahl, seed }) {
  const [b, h] = LABYRINTH_MASSE[stufe];
  const r = zufall(seed);
  return { b, h, labyrinthe: Array.from({ length: anzahl }, () => einLabyrinth(b, h, r)) };
}

function einLabyrinth(b, h, r) {
  // rechts[y][x] / unten[y][x]: Wand rechts bzw. unter der Zelle
  const rechts = Array.from({ length: h }, () => Array(b).fill(true));
  const unten = Array.from({ length: h }, () => Array(b).fill(true));
  const besucht = Array.from({ length: h }, () => Array(b).fill(false));
  const weg = [[0, 0]];
  let loesung = null;
  besucht[0][0] = true;
  while (weg.length) {
    const [x, y] = weg.at(-1);
    if (x === b - 1 && y === h - 1 && !loesung) loesung = weg.map((p) => [...p]);
    const frei = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => besucht[y + dy]?.[x + dx] === false);
    if (!frei.length) { weg.pop(); continue; }
    const [dx, dy] = frei[ganz(r, frei.length)];
    if (dx) rechts[y][Math.min(x, x + dx)] = false;
    else unten[Math.min(y, y + dy)][x] = false;
    besucht[y + dy][x + dx] = true;
    weg.push([x + dx, y + dy]);
  }
  // Wände zu langen Strichen zusammenfassen: [x1, y1, x2, y2]
  const waende = [[1, 0, b, 0], [0, h, b - 1, h], [0, 0, 0, h], [b, 0, b, h]];
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < b; x++) if (unten[y][x]) {
    const s = x;
    while (x + 1 < b && unten[y][x + 1]) x++;
    waende.push([s, y + 1, x + 1, y + 1]);
  }
  for (let x = 0; x < b - 1; x++) for (let y = 0; y < h; y++) if (rechts[y][x]) {
    const s = y;
    while (y + 1 < h && rechts[y + 1][x]) y++;
    waende.push([x + 1, s, x + 1, y + 1]);
  }
  return { waende, loesung };
}
