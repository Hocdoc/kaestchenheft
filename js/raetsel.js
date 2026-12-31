// Weitere Rätsel: Sudoku, Futoshiki, Kreuz-Kreis-Rätsel, Kreuzworträtsel, Geheimschrift,
// Buchstabensalat und Nonogramm. Reine Funktionen wie in generatoren.js.
import { zufall, mischen, saeubern, zeilen, alsRasterwort } from "./generatoren.js";

const reihe = (n) => Array.from({ length: n }, (_, i) => i);
const mehrmals = (anzahl, seed, f) => { const r = zufall(seed); return reihe(anzahl).map(() => f(r)); };

// Nimmt in zufälliger Reihenfolge Vorgaben weg, solange das Rätsel eindeutig bleibt.
function ausduennen(voll, leer, ziel, eindeutig, r) {
  const g = [...voll];
  let uebrig = g.length;
  for (const i of mischen(reihe(g.length), r)) {
    if (uebrig <= ziel) break;
    g[i] = leer;
    if (eindeutig(g)) uebrig--; else g[i] = voll[i];
  }
  return g;
}

// ---------- Zahlenrätsel (Sudoku und Futoshiki) ----------
// nachbarn[i]: Felder, die sich von i unterscheiden müssen. kleiner: Paare [a, b] mit a < b.
// Liefert bis zu max Lösungen, mit r in zufälliger Reihenfolge.
export function zahlenLoesen({ n, nachbarn, kleiner = [] }, werte, max = 2, r = null) {
  const alle = (1 << n) - 1, gefunden = [];
  const suchen = (m, neu) => {
    const fest = [...neu];
    for (;;) {
      while (fest.length) {
        const i = fest.pop();
        for (const j of nachbarn[i]) if (m[j] & m[i]) {
          m[j] &= ~m[i];
          if (!m[j]) return;
          if (!(m[j] & (m[j] - 1))) fest.push(j);
        }
      }
      for (const [a, b] of kleiner) {
        const na = m[a] & ((1 << (31 - Math.clz32(m[b]))) - 1); // unter dem größten Wert von b
        if (!na) return;
        const nb = m[b] & ~(((na & -na) << 1) - 1); // über dem kleinsten Wert von a
        if (!nb) return;
        if (na !== m[a]) { m[a] = na; if (!(na & (na - 1))) fest.push(a); }
        if (nb !== m[b]) { m[b] = nb; if (!(nb & (nb - 1))) fest.push(b); }
      }
      if (!fest.length) break;
    }
    let wahl = -1, wenig = 99;
    for (let i = 0; i < m.length; i++) if (m[i] & (m[i] - 1)) {
      let c = 0;
      for (let x = m[i]; x; x &= x - 1) c++;
      if (c < wenig) { wenig = c; wahl = i; }
    }
    if (wahl < 0) {
      // Die Größenvergleiche laufen in einem Durchgang, daher am Ende noch einmal prüfen.
      if (kleiner.every(([a, b]) => m[a] < m[b])) gefunden.push(m.map((x) => 32 - Math.clz32(x)));
      return;
    }
    const bits = reihe(n).filter((k) => m[wahl] & (1 << k));
    for (const k of r ? mischen(bits, r) : bits) {
      const kopie = [...m];
      kopie[wahl] = 1 << k;
      suchen(kopie, [wahl]);
      if (gefunden.length >= max) return;
    }
  };
  suchen(werte.map((w) => (w ? 1 << (w - 1) : alle)), reihe(werte.length).filter((i) => werte[i]));
  return gefunden;
}
const nachbarn = (n, gleich) => reihe(n * n).map((i) => reihe(n * n).filter((j) => j !== i
  && gleich(i % n, Math.floor(i / n), j % n, Math.floor(j / n))));

export const SUDOKU = { 4: { b: 2, h: 2, leicht: 8, mittel: 6, schwer: 4 }, 6: { b: 3, h: 2, leicht: 20, mittel: 15, schwer: 10 }, 9: { b: 3, h: 3, leicht: 40, mittel: 33, schwer: 27 } };
export const sudokuRegeln = (n) => {
  const { b, h } = SUDOKU[n], block = (x, y) => Math.floor(y / h) * n + Math.floor(x / b);
  return { n, nachbarn: nachbarn(n, (x, y, u, v) => x === u || y === v || block(x, y) === block(u, v)) };
};
export function sudoku({ groesse: n, stufe, anzahl, seed }) {
  const regeln = sudokuRegeln(n), leer = Array(n * n).fill(0);
  return mehrmals(anzahl, seed, (r) => {
    const [loesung] = zahlenLoesen(regeln, leer, 1, r);
    return { werte: ausduennen(loesung, 0, SUDOKU[n][stufe], (g) => zahlenLoesen(regeln, g).length === 1, r), loesung };
  });
}

export function futoshiki({ groesse: n, stufe, anzahl, seed }) {
  const lateinisch = nachbarn(n, (x, y, u, v) => x === u || y === v), leer = Array(n * n).fill(0);
  const paare = reihe(n * n).flatMap((i) => [...(i % n < n - 1 ? [[i, i + 1]] : []), ...(i + n < n * n ? [[i, i + n]] : [])]);
  const vorgaben = { leicht: 0.35, mittel: 0.18, schwer: 0 }[stufe];
  return mehrmals(anzahl, seed, (r) => {
    const [loesung] = zahlenLoesen({ n, nachbarn: lateinisch }, leer, 1, r);
    const kleiner = mischen(paare, r).slice(0, Math.round(paare.length * 0.45)).map(([a, b]) => (loesung[a] < loesung[b] ? [a, b] : [b, a]));
    const regeln = { n, nachbarn: lateinisch, kleiner };
    const werte = ausduennen(loesung, 0, Math.round(n * n * vorgaben), (g) => zahlenLoesen(regeln, g).length === 1, r);
    return { werte, loesung, kleiner };
  });
}

// ---------- Kreuz-Kreis-Rätsel ----------
// Felder: 1 Kreuz, 0 Kreis, -1 leer.
export function kreuzkreisLoesen(n, start, max = 2, r = null) {
  const linien = [...reihe(n).map((y) => reihe(n).map((x) => y * n + x)), ...reihe(n).map((x) => reihe(n).map((y) => y * n + x))];
  const gefunden = [];
  const folgern = (g) => {
    for (let neu = true; neu;) {
      neu = false;
      for (const l of linien) {
        for (let i = 0; i + 2 < n; i++) {
          const [a, b, c] = [l[i], l[i + 1], l[i + 2]];
          if (g[a] >= 0 && g[a] === g[b] && g[b] === g[c]) return false;
          for (const [p, q, z] of [[a, b, c], [b, c, a], [a, c, b]]) if (g[z] < 0 && g[p] >= 0 && g[p] === g[q]) { g[z] = 1 - g[p]; neu = true; }
        }
        for (const v of [0, 1]) {
          const zahl = l.filter((i) => g[i] === v).length;
          if (zahl > n / 2) return false;
          if (zahl === n / 2) for (const i of l) if (g[i] < 0) { g[i] = 1 - v; neu = true; }
        }
      }
    }
    for (const teil of [linien.slice(0, n), linien.slice(n)]) {
      const voll = teil.map((l) => l.map((i) => g[i])).filter((l) => !l.includes(-1)).map(String);
      if (new Set(voll).size < voll.length) return false;
    }
    return true;
  };
  const suchen = (g) => {
    if (!folgern(g)) return;
    const frei = reihe(n * n).filter((i) => g[i] < 0);
    if (!frei.length) { gefunden.push(g); return; }
    // Dort verzweigen, wo Zeile und Spalte am vollsten sind: dann folgt am meisten.
    const luecken = linien.map((l) => l.filter((i) => g[i] < 0).length);
    const enge = (i) => Math.min(luecken[Math.floor(i / n)], luecken[n + (i % n)]);
    const i = (r ? mischen(frei, r) : frei).reduce((a, b) => (enge(b) < enge(a) ? b : a));
    for (const v of r ? mischen([0, 1], r) : [0, 1]) {
      const kopie = [...g];
      kopie[i] = v;
      suchen(kopie);
      if (gefunden.length >= max) return;
    }
  };
  suchen([...start]);
  return gefunden;
}
export function kreuzkreis({ groesse: n, stufe, anzahl, seed }) {
  const ziel = Math.round(n * n * { leicht: 0.45, mittel: 0.35, schwer: n === 10 ? 0.29 : 0.2 }[stufe]); // 10 × 10 mit weniger Vorgaben rechnet zu lange
  return mehrmals(anzahl, seed, (r) => {
    const [loesung] = kreuzkreisLoesen(n, Array(n * n).fill(-1), 1, r);
    return { werte: ausduennen(loesung, -1, ziel, (g) => kreuzkreisLoesen(n, g).length === 1, r), loesung };
  });
}

// ---------- Kreuzworträtsel ----------
export const KREUZWORT_MASSE = { b: 16, h: 14, woerter: 20 };

function kreuzwortLegen(woerter, r) {
  const feld = new Map(), lagen = [];
  let x0 = 0, y0 = 0, x1 = 0, y1 = 0; // belegter Bereich, Ende ausschließlich
  const bei = (x, y) => feld.get(`${x},${y}`);
  const setzen = (w, x, y, dx) => {
    [...w.wort].forEach((c, i) => {
      const k = dx ? `${x + i},${y}` : `${x},${y + i}`, f = feld.get(k) ?? { c };
      f[dx ? "waag" : "senk"] = true;
      feld.set(k, f);
    });
    const l = w.wort.length;
    x0 = Math.min(x0, x); y0 = Math.min(y0, y);
    x1 = Math.max(x1, x + (dx ? l : 1)); y1 = Math.max(y1, y + (dx ? 1 : l));
    lagen.push({ ...w, x, y, waag: !!dx });
  };
  // Zahl der Kreuzungen oder 0, wenn das Wort hier nicht liegen darf.
  const pruefen = (wort, x, y, dx) => {
    const dy = 1 - dx, l = wort.length;
    if (Math.max(x1, x + (dx ? l : 1)) - Math.min(x0, x) > KREUZWORT_MASSE.b || Math.max(y1, y + (dx ? 1 : l)) - Math.min(y0, y) > KREUZWORT_MASSE.h) return 0;
    if (bei(x - dx, y - dy) || bei(x + dx * l, y + dy * l)) return 0;
    let kreuzungen = 0;
    for (let i = 0; i < l; i++) {
      const u = x + dx * i, v = y + dy * i, f = bei(u, v);
      if (f) {
        if (f.c !== wort[i] || f[dx ? "waag" : "senk"]) return 0;
        kreuzungen++;
      } else if (bei(u + dy, v + dx) || bei(u - dy, v - dx)) return 0;
    }
    return kreuzungen;
  };
  let offen = [...woerter];
  const erstes = offen.shift();
  setzen(erstes, 0, 0, erstes.wort.length <= KREUZWORT_MASSE.h && r() < 0.3 ? 0 : 1);
  for (let weiter = true; weiter && offen.length;) {
    weiter = false;
    const rest = [];
    for (const w of offen) {
      let best = null, wertung = -Infinity;
      for (const [k, f] of feld) for (let i = 0; i < w.wort.length; i++) if (f.c === w.wort[i]) {
        const [fx, fy] = k.split(",").map(Number);
        for (const dx of [0, 1]) {
          const x = fx - dx * i, y = fy - (1 - dx) * i, kreuzungen = pruefen(w.wort, x, y, dx);
          if (!kreuzungen) continue;
          const b = Math.max(x1, x + (dx ? w.wort.length : 1)) - Math.min(x0, x), h = Math.max(y1, y + (dx ? 1 : w.wort.length)) - Math.min(y0, y);
          const p = kreuzungen * 6 - (b + h) + r();
          if (p > wertung) { wertung = p; best = [x, y, dx]; }
        }
      }
      if (best) { setzen(w, ...best); weiter = true; } else rest.push(w);
    }
    offen = rest;
  }
  return { lagen, offen, x0, y0, b: x1 - x0, h: y1 - y0 };
}

export function kreuzwort({ eintraege, seed }) {
  const gesehen = new Set(), woerter = [], ohneFrage = [], zuLang = [];
  for (const z of zeilen(eintraege)) {
    const [, antwort, frage] = z.match(/^([^:=]+)[:=]\s*(.+)$/) ?? [];
    const wort = antwort && alsRasterwort(antwort);
    if (!wort || wort.length < 2) { ohneFrage.push(z.length > 25 ? z.slice(0, 24) + "…" : z); continue; }
    if (wort.length > KREUZWORT_MASSE.h) { zuLang.push(wort); continue; }
    if (gesehen.has(wort)) continue;
    gesehen.add(wort);
    woerter.push({ wort, frage: frage.slice(0, 100) });
  }
  if (woerter.length < 2) return { fehler: "Gib mindestens zwei Zeilen ein, jede mit Antwort, Doppelpunkt und Frage. Zum Beispiel „Igel: Hat Stacheln“." };
  const hinweise = [];
  if (ohneFrage.length) hinweise.push(`Hier fehlt Antwort oder Frage: ${ohneFrage.join(", ")}.`);
  if (zuLang.length) hinweise.push(`Länger als ${KREUZWORT_MASSE.h} Buchstaben: ${zuLang.join(", ")}.`);
  if (woerter.length > KREUZWORT_MASSE.woerter) hinweise.push(`Es werden höchstens ${KREUZWORT_MASSE.woerter} Fragen verwendet.`);
  const liste = woerter.slice(0, KREUZWORT_MASSE.woerter), r = zufall(seed);
  let best = null;
  for (let v = 0; v < 24; v++) {
    const folge = mischen(liste, r).sort((a, b) => Math.floor(b.wort.length / 3) - Math.floor(a.wort.length / 3));
    const e = kreuzwortLegen(folge, r);
    const besser = !best || e.offen.length < best.offen.length || (e.offen.length === best.offen.length && e.b * e.h < best.b * best.h);
    if (besser) best = e;
  }
  if (best.lagen.length < 2) return { fehler: "Diese Wörter haben keine gemeinsamen Buchstaben und lassen sich nicht kreuzen. Ergänze weitere Wörter." };
  if (best.offen.length) hinweise.push(`Kein Platz im Gitter für: ${best.offen.map((w) => w.wort).join(", ")}. „Neu mischen“ oder andere Wörter helfen.`);
  const lagen = best.lagen.map((l) => ({ ...l, x: l.x - best.x0, y: l.y - best.y0 })).sort((a, b) => a.y - b.y || a.x - b.x);
  const zellen = new Map(), nummern = new Map();
  for (const l of lagen) {
    const start = `${l.x},${l.y}`;
    if (!nummern.has(start)) nummern.set(start, nummern.size + 1);
    l.nr = nummern.get(start);
    [...l.wort].forEach((c, i) => zellen.set(l.waag ? `${l.x + i},${l.y}` : `${l.x},${l.y + i}`, c));
  }
  return {
    b: best.b, h: best.h, hinweis: hinweise.join(" "), lagen,
    zellen: [...zellen].map(([k, c]) => ({ x: +k.split(",")[0], y: +k.split(",")[1], c, nr: nummern.get(k) ?? 0 })),
  };
}

// ---------- Geheimschrift ----------
const ALPHABET = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
const ERSATZ = { Ä: "AE", Ö: "OE", Ü: "UE", ẞ: "SS" };
export function geheimschrift({ text, seed }) {
  const klartext = saeubern(text).toUpperCase().replace(/[ÄÖÜẞ]/g, (c) => ERSATZ[c]).normalize("NFD").replace(/\p{M}/gu, "");
  if (!/[A-Z]/.test(klartext)) return { fehler: "Schreib eine Botschaft mit mindestens einem Buchstaben." };
  const folge = mischen(reihe(26), zufall(seed));
  // Zeichen ohne Schlüssel (Ziffern, Satzzeichen) bleiben lesbar stehen.
  const woerter = klartext.split(" ").flatMap((w) => w.match(/.{1,14}/gu)).map((w) => [...w].map((c) => {
    const i = ALPHABET.indexOf(c);
    return i < 0 ? c : folge[i];
  }));
  return { klartext, woerter, schluessel: ALPHABET.map((c, i) => [c, folge[i]]) };
}

// ---------- Buchstabensalat ----------
export function salat({ woerter, seed }) {
  const alle = [...new Set(zeilen(woerter).map(alsRasterwort))];
  const brauchbar = alle.filter((w) => w.length >= 3 && w.length <= 16 && new Set(w).size > 1);
  if (!brauchbar.length) return { fehler: "Gib mindestens ein Wort mit 3 bis 16 Buchstaben ein, jedes in eine eigene Zeile." };
  const hinweise = [], weg = alle.filter((w) => !brauchbar.includes(w));
  if (weg.length) hinweise.push(`Nicht geeignet (3 bis 16 Buchstaben): ${weg.join(", ")}.`);
  if (brauchbar.length > 24) hinweise.push("Es werden höchstens 24 Wörter verwendet.");
  const r = zufall(seed);
  const paare = mischen(brauchbar.slice(0, 24), r).map((wort) => {
    let durcheinander = wort;
    for (let v = 0; v < 50 && alle.includes(durcheinander); v++) durcheinander = mischen([...wort], r).join("");
    return { wort, durcheinander };
  });
  return { paare, hinweis: hinweise.join(" ") };
}

// ---------- Nonogramm ----------
export const MOTIVE = {
  Herz: ["..##..##..", ".########.", "##########", "##########", "##########", ".########.", "..######..", "...####...", "....##....", ".........."],
  Haus: ["....##....", "...####...", "..######..", ".########.", "##########", ".########.", ".##..####.", ".##..#..#.", ".##..#..#.", ".##..####."],
  Segelboot: ["....#.....", "....##....", "....###...", "....####..", "....#####.", "....#.....", "##########", ".########.", "..######..", ".........."],
  Tanne: ["....##....", "...####...", "..######..", "...####...", "..######..", ".########.", "..######..", ".########.", "##########", "....##...."],
  Pilz: ["...####...", ".########.", "##########", "##..##..##", "##########", "...####...", "...####...", "...####...", "..######..", ".........."],
  Tasse: ["..#..#....", "..#..#....", "..........", "########..", "##########", "########.#", "########.#", "##########", ".######...", "########.."],
  Fisch: ["..........", "...####...", ".#######.#", "##.#######", "#########.", "#########.", "##########", ".#######.#", "...####...", ".........."],
  Schlüssel: ["..####....", ".######...", ".##..##...", ".##..##...", ".######...", "..####....", "...##.....", "...####...", "...##.....", "...####..."],
  Regenschirm: ["....##....", "..######..", ".########.", "##########", "##########", "....##....", "....##....", "....##....", ".#..##....", ".#####...."],
  Rakete: ["....##....", "...####...", "...####...", "...#..#...", "...#..#...", "...####...", "..######..", ".########.", ".##.##.##.", "....##...."],
  Katze: ["#........#", "##......##", "##########", "##########", "##.####.##", "##########", "####..####", ".########.", "..######..", ".........."],
  Pokal: ["##########", "#.######.#", "#.######.#", "##########", "..######..", "...####...", "....##....", "....##....", "..######..", ".########."],
};
const bloecke = (z) => { const l = z.split(".").filter(Boolean).map((s) => s.length); return l.length ? l : [0]; };
export function nonogrammZahlen(bild) {
  return { zeilen: bild.map(bloecke), spalten: reihe(bild[0].length).map((x) => bloecke(bild.map((z) => z[x]).join(""))) };
}
export const nonogramm = ({ anzahl, seed }) => mischen(Object.keys(MOTIVE), zufall(seed)).slice(0, anzahl)
  .map((name) => ({ name, bild: MOTIVE[name], ...nonogrammZahlen(MOTIVE[name]) }));
