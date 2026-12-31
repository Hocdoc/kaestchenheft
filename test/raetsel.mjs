// Aufruf: node --test test/raetsel.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { sudoku, sudokuRegeln, futoshiki, zahlenLoesen, kreuzkreis, kreuzkreisLoesen, kreuzwort, KREUZWORT_MASSE, geheimschrift, salat, nonogrammZahlen, MOTIVE } from "../js/raetsel.js";
import { FRAGEN_VORLAGEN, WORT_VORLAGEN, heftBauen, neuesSpiel } from "../js/spiele.js";
import { starten } from "./node-satz.mjs";

const STUFEN = ["leicht", "mittel", "schwer"];
const passt = (werte, loesung, leer) => werte.every((w, i) => w === leer || w === loesung[i]);

test("Sudoku: gültig und eindeutig", () => {
  for (const n of [4, 6, 9]) for (const stufe of STUFEN) for (const { werte, loesung } of sudoku({ groesse: n, stufe, anzahl: 8, seed: n })) {
    const { nachbarn } = sudokuRegeln(n);
    loesung.forEach((w, i) => { assert.ok(w >= 1 && w <= n); for (const j of nachbarn[i]) assert.notEqual(w, loesung[j]); });
    assert.deepEqual(zahlenLoesen(sudokuRegeln(n), werte), [loesung]);
    assert.ok(passt(werte, loesung, 0));
  }
});

test("Futoshiki: gültig und unabhängig nachgezählt eindeutig", () => {
  // Einfaches Durchprobieren ohne die Schlüsse des Generators
  const zaehlen = (n, werte, kleiner) => {
    const g = [...werte];
    const ok = (i) => {
      for (let j = 0; j < n * n; j++) if (j !== i && g[j] === g[i] && (j % n === i % n || Math.floor(j / n) === Math.floor(i / n))) return false;
      return kleiner.every(([a, b]) => !g[a] || !g[b] || g[a] < g[b]);
    };
    const weiter = (i) => {
      if (i === n * n) return 1;
      if (werte[i]) return weiter(i + 1);
      let s = 0;
      for (let v = 1; v <= n && s < 2; v++) { g[i] = v; if (ok(i)) s += weiter(i + 1); }
      g[i] = 0;
      return s;
    };
    return weiter(0);
  };
  for (const n of [4, 5, 6]) for (const stufe of STUFEN) for (const { werte, loesung, kleiner } of futoshiki({ groesse: n, stufe, anzahl: 4, seed: n })) {
    assert.ok(passt(werte, loesung, 0));
    for (const [a, b] of kleiner) assert.ok(loesung[a] < loesung[b]);
    assert.equal(zaehlen(n, werte, kleiner), 1);
  }
});

test("Kreuz-Kreis: Regeln eingehalten und eindeutig", () => {
  for (const n of [6, 8, 10]) for (const stufe of STUFEN) for (const { werte, loesung } of kreuzkreis({ groesse: n, stufe, anzahl: 3, seed: n })) {
    const zeilen = Array.from({ length: n }, (_, y) => loesung.slice(y * n, y * n + n).join(""));
    const spalten = Array.from({ length: n }, (_, x) => zeilen.map((z) => z[x]).join(""));
    for (const l of [zeilen, spalten]) {
      assert.equal(new Set(l).size, n);
      for (const z of l) { assert.doesNotMatch(z, /000|111/); assert.equal(z.replaceAll("0", "").length, n / 2); }
    }
    assert.ok(passt(werte, loesung, -1));
    assert.deepEqual(kreuzkreisLoesen(n, werte), [loesung]);
  }
});

test("Kreuzworträtsel: nur gewollte Wörter, alles hängt zusammen", () => {
  for (const liste of Object.values(FRAGEN_VORLAGEN)) for (let seed = 0; seed < 10; seed++) {
    const { b, h, lagen, zellen, hinweis } = kreuzwort({ eintraege: liste.join("\n"), seed });
    assert.equal(hinweis, "");
    assert.equal(lagen.length, liste.length);
    assert.ok(b <= KREUZWORT_MASSE.b && h <= KREUZWORT_MASSE.h);
    const g = Array.from({ length: h }, () => Array(b).fill(" "));
    for (const { x, y, c } of zellen) g[y][x] = c;
    const laeufe = (l) => l.flatMap((z) => z.join("").split(" ")).filter((w) => w.length > 1).sort();
    assert.deepEqual(laeufe(g), lagen.filter((l) => l.waag).map((l) => l.wort).sort());
    assert.deepEqual(laeufe(g[0].map((_, x) => g.map((z) => z[x]))), lagen.filter((l) => !l.waag).map((l) => l.wort).sort());
    const offen = [zellen[0]], da = new Set([zellen[0]]);
    while (offen.length) { const p = offen.pop(); for (const q of zellen) if (!da.has(q) && Math.abs(p.x - q.x) + Math.abs(p.y - q.y) === 1) { da.add(q); offen.push(q); } }
    assert.equal(da.size, zellen.length);
  }
  assert.match(kreuzwort({ eintraege: "nur Text", seed: 1 }).fehler, /Doppelpunkt/);
  assert.match(kreuzwort({ eintraege: "abc: x\ndef: y", seed: 1 }).fehler, /gemeinsamen/);
});

test("Geheimschrift und Buchstabensalat lassen sich zurückübersetzen", () => {
  const e = geheimschrift({ text: "Süße Grüße, 3 Äpfel!", seed: 4 }), rueck = new Map(e.schluessel.map(([c, i]) => [i, c]));
  assert.equal(rueck.size, 26);
  assert.equal(e.klartext, "SUESSE GRUESSE, 3 AEPFEL!");
  assert.equal(e.woerter.map((w) => w.map((c) => rueck.get(c) ?? c).join("")).join(" "), e.klartext);
  assert.ok(geheimschrift({ text: "123", seed: 1 }).fehler);
  for (const liste of Object.values(WORT_VORLAGEN)) for (const { wort, durcheinander } of salat({ woerter: liste.join("\n"), seed: 2 }).paare) {
    assert.notEqual(wort, durcheinander);
    assert.equal([...wort].sort().join(""), [...durcheinander].sort().join(""));
  }
});

test("Nonogramm: jedes Motiv hat genau eine Lösung", () => {
  const muster = (b, n) => {
    if (b[0] === 0) return [".".repeat(n)];
    const aus = [];
    const weiter = (i, s) => {
      if (i === b.length) { aus.push(s.slice(0, n).padEnd(n, ".")); return; }
      const rest = b.slice(i).reduce((a, x) => a + x + 1, -1);
      for (let p = s.length; p + rest <= n; p++) weiter(i + 1, s.padEnd(p, ".") + "#".repeat(b[i]) + ".");
    };
    weiter(0, "");
    return aus;
  };
  for (const [name, bild] of Object.entries(MOTIVE)) {
    assert.ok(bild.length === 10 && bild.every((z) => /^[.#]{10}$/.test(z)), name);
    const { zeilen, spalten } = nonogrammZahlen(bild), gefunden = [];
    const weiter = (y, moeglich, bisher) => {
      if (y === 10) { gefunden.push(bisher); return; }
      for (const z of muster(zeilen[y], 10)) {
        const m = moeglich.map((l, x) => l.filter((s) => s[y] === z[x]));
        if (m.every((l) => l.length)) weiter(y + 1, m, [...bisher, z]);
      }
    };
    weiter(0, spalten.map((b) => muster(b, 10)), []);
    assert.deepEqual(gefunden, [bild], name);
  }
});

test("Satz: auch lange Eingaben bleiben auf einer Seite", async () => {
  const satz = await starten();
  const buchstabe = (i) => String.fromCharCode(65 + (i % 26));
  const fragen = Array.from({ length: 20 }, (_, i) => `${"ERNSTL".slice(0, 2 + (i % 5))}${buchstabe(i)}E${"ANTON".slice(0, i % 6)}: ${"Lange Frage mit vielen Wörtern darin ".repeat(4).slice(0, 99)}`).join("\n");
  const lang = [
    ["kreuzwort", { titel: "M".repeat(40), eintraege: fragen }],
    ["geheim", { text: "W".repeat(240) }], ["geheim", { text: "abcdefgh ".repeat(26), zeichen: "zahlen" }],
    ["geheim", { text: "a ".repeat(120), schluessel: false }], ["geheim", { text: "§".repeat(100) + "a" + "9".repeat(130) }],
    ["salat", { woerter: Array.from({ length: 24 }, (_, i) => "WMWMWMWMWMWMWM" + buchstabe(i) + "X").join("\n") }],
    ["nonogramm", { anzahl: 12 }], ["stadtland", { kategorien: "Donaudampfschifffahrtsgesellschaftsmarke\nB" }],
  ];
  for (const [art, werte] of lang) {
    const b = heftBauen({ titel: "T", deckblatt: true, loesungen: true, farbe: false, spiele: [neuesSpiel(art, { seed: 3, ...werte })] });
    assert.equal(b.meldungen[0].fehler, "");
    assert.equal(satz.svg(b.daten).seiten, b.seitenzahl, art + JSON.stringify(werte).slice(0, 80));
  }
});
