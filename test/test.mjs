// Aufruf: node --test test/test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { bingo, wortsuche, labyrinth, fundstellen, LABYRINTH_MASSE } from "../js/generatoren.js";
import { SPIELE, HEFTE, WORT_VORLAGEN, heftBauen, neuesSpiel, alsLink, ausLink } from "../js/spiele.js";
import { starten } from "./node-satz.mjs";

test("Bingo: 60 verschiedene Karten ohne doppelte Felder", () => {
  const o = { eintraege: Array.from({ length: 24 }, (_, i) => "E" + i).join("\n"), groesse: 5, karten: 60, mitte: "Frei", seed: 1 };
  const e = bingo(o);
  assert.equal(new Set(e.karten.map(String)).size, 60);
  for (const k of e.karten) { assert.equal(new Set(k).size, 25); assert.equal(k[12], "Frei"); }
  assert.match(bingo({ ...o, mitte: "" }).fehler, /noch 1 /);
});

test("Wortsuche: jedes Wort steht genau einmal an der angegebenen Stelle", () => {
  for (const liste of Object.values(WORT_VORLAGEN)) for (const stufe of ["leicht", "mittel", "schwer"]) for (let seed = 0; seed < 15; seed++) {
    const e = wortsuche({ woerter: liste.join("\n"), groesse: 12, stufe, anzahl: 1, seed });
    assert.equal(e.hinweis, "", e.hinweis);
    const [{ gitter, lagen }] = e.raetsel;
    assert.equal(lagen.length, liste.length);
    for (const { wort, von: [x, y], bis: [ex, ey] } of lagen) {
      const dx = Math.sign(ex - x), dy = Math.sign(ey - y);
      assert.equal([...wort].map((_, i) => gitter[y + dy * i][x + dx * i]).join(""), wort);
      assert.equal(fundstellen(gitter, wort), 1, wort);
      if (stufe === "leicht") assert.ok((dx === 1 && dy === 0) || (dx === 0 && dy === 1));
    }
  }
});

test("Labyrinth: alle Zellen erreichbar, genau ein Weg, Lösung kreuzt keine Wand", () => {
  for (const stufe of Object.keys(LABYRINTH_MASSE)) for (let seed = 0; seed < 20; seed++) {
    const { b, h, labyrinthe: [l] } = labyrinth({ stufe, anzahl: 1, seed });
    const zu = new Set();
    for (const [x1, y1, x2, y2] of l.waende) {
      if (y1 === y2) for (let x = x1; x < x2; x++) zu.add(`h${x},${y1}`);
      else for (let y = y1; y < y2; y++) zu.add(`v${x1},${y}`);
    }
    const offen = (x, y, nx, ny) => nx >= 0 && ny >= 0 && nx < b && ny < h
      && !zu.has(x === nx ? `h${x},${Math.max(y, ny)}` : `v${Math.max(x, nx)},${y}`);
    const gesehen = new Set(["0,0"]), stapel = [[0, 0]];
    let gaenge = 0;
    while (stapel.length) {
      const [x, y] = stapel.pop();
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (offen(x, y, nx, ny)) {
        gaenge++;
        if (!gesehen.has(`${nx},${ny}`)) { gesehen.add(`${nx},${ny}`); stapel.push([nx, ny]); }
      }
    }
    assert.equal(gesehen.size, b * h);
    assert.equal(gaenge / 2, b * h - 1); // Baum: genau ein Weg
    assert.deepEqual([l.loesung[0], l.loesung.at(-1)], [[0, 0], [b - 1, h - 1]]);
    for (let i = 1; i < l.loesung.length; i++) assert.ok(offen(...l.loesung[i - 1], ...l.loesung[i]));
    assert.ok(!zu.has("h0,0") && !zu.has(`h${b - 1},${h}`), "Ein- und Ausgang offen");
  }
});

test("Link: Hin und zurück identisch, Unsinn wird begrenzt oder abgelehnt", () => {
  for (const f of Object.values(HEFTE)) assert.deepEqual(ausLink(alsLink(f())), f());
  assert.equal(ausLink("kaputt"), null);
  const b = ausLink(alsLink({ titel: "x".repeat(999), spiele: [{ art: "bingo", karten: 1e9, groesse: 99, titel: 5 }, { art: "constructor" }, null] }));
  assert.equal(b.titel.length, 40);
  assert.equal(b.spiele.length, 1);
  assert.equal(b.spiele[0].karten, 60);
  assert.equal(b.spiele[0].groesse, 4);
});

test("Satz: Seitenzahl stimmt für jede Einstellung, kein Spiel läuft auf eine zweite Seite", async () => {
  const satz = await starten();
  const pruefen = (spiele, extra = {}) => {
    const b = heftBauen({ titel: "#Test *fett* $x$", deckblatt: true, loesungen: true, farbe: true, ...extra, spiele });
    assert.deepEqual(b.meldungen.map((m) => m.fehler).filter(Boolean), []);
    assert.equal(satz.svg(b.daten).seiten, b.seitenzahl, JSON.stringify(spiele).slice(0, 200));
    return b.daten;
  };
  const woerter = Array.from({ length: 30 }, (_, i) => "WORT" + String.fromCharCode(65 + (i % 26)) + "ÄÖ"[i % 2] + "X".repeat(i % 5)).join("\n");
  pruefen(Object.keys(SPIELE).map((a) => neuesSpiel(a)));
  for (const [art, def] of Object.entries(SPIELE)) for (const f of def.felder.filter((f) => f.typ === "auswahl")) for (const [wert] of f.optionen) {
    const werte = { [f.name]: wert };
    if (art === "bingo") Object.assign(werte, { karten: 3, liste: true });
    if (art === "wortsuche") werte.woerter = woerter;
    if (art === "schiffe") Object.assign(werte, { s5: 1, s4: 1, s3: 1, s2: 1 });
    if (art === "kaestchen" || art === "vier") Object.assign(werte, { a: "M".repeat(16), b: "W".repeat(16) });
    if (art === "stadtland") werte.kategorien = woerter;
    if (art === "punkte") Object.assign(werte, { spalten: 8, namen: Array.from({ length: 8 }, (_, i) => i + "W".repeat(19)).join("\n") });
    if (["sudoku", "futoshiki"].includes(art)) werte.anzahl = 7;
    pruefen([neuesSpiel(art, werte)]);
  }
  for (const f of Object.values(HEFTE)) assert.equal(satz.pdf(pruefen(f().spiele)).subarray(0, 5).toString(), "37,80,68,70,45");
  pruefen([], { deckblatt: true });
});
