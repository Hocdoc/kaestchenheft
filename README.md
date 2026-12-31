# Kästchenheft

Spielehefte zum Ausdrucken zusammenstellen und als PDF herunterladen. Zum Spielen: Schiffe versenken,
Käsekästchen, Vier und Fünf in einer Reihe, Tic-Tac-Toe, Stadt-Land-Fluss, Galgenmännchen, Punkteblatt
und Bingo. Rätsel mit Lösung: Wortsuche, Labyrinth, Kreuzworträtsel, Sudoku, Nonogramm, Futoshiki,
Kreuz-Kreis-Rätsel, Geheimschrift und Buchstabensalat. Rein statisch, gesetzt mit Typst im Browser.
„Kästchenheft“ ist ein Arbeitstitel.

## Lokal starten

    python3 -m http.server 8000

Dann <http://localhost:8000> öffnen. Direkt per Doppelklick auf `index.html` geht es nicht.

## Auf GitHub Pages veröffentlichen

    git init -b main && git add . && git commit -m "Kästchenheft"
    gh repo create kaestchenheft --public --source=. --push

Danach im Repository unter *Settings → Pages* als Quelle *Deploy from a branch*, `main`, `/ (root)`
wählen. Es gibt keinen Build-Schritt.

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `js/spiele.js` | Formularfelder, Startwerte, Vorlagen und fertige Hefte |
| `js/generatoren.js` | Bingo, Wortsuche und Labyrinth berechnen |
| `js/raetsel.js` | Kreuzworträtsel, Sudoku, Nonogramm und die übrigen Rätsel berechnen |
| `typst/heft.typ` | Druckvorlage aller Spiele |
| `js/satz.js`, `js/satz-worker.js` | Typst laden und ausführen |
| `js/app.js` | Oberfläche |
| `vendor/` | typst.ts 0.7.0 (Compiler und Renderer), unverändert, WASM mit gzip gepackt |

**Schriften:** `Heftschrift` ist eine gekürzte Andika. Die OFL reserviert den Namen „Andika“ für das
Original, deshalb die Umbenennung.

**Neues Spiel:** Eintrag in `SPIELE` (js/spiele.js), Symbol in `SYMBOLE` (js/app.js), Funktion in
`typst/heft.typ` samt Eintrag in `vorlagen`.

**Umbenennen:** `grep -rn Kästchenheft --include=*.html --include=*.md .`

## Tests

    node --test test/test.mjs test/raetsel.mjs
    node test/startbilder.mjs   # nach Änderungen an heft.typ oder am Reiseheft
