// Druckvorlage für alle Spiele. Eingabe: data.json (siehe heftBauen in js/spiele.js).
// Nutzertexte kommen als Zeichenketten herein und werden nie als Typst-Code ausgewertet.
#let d = json("data.json")

#let tinte = if d.farbe { rgb("#1d2c8f") } else { black }
#let karo = if d.farbe { rgb("#9db8e2") } else { luma(75%) }
#let rot = if d.farbe { rgb("#c4162a") } else { luma(45%) }
#let fein = 0.4pt + tinte
#let hand = "Playwrite AT"

#set document(title: d.titel)
#set text(font: "Heftschrift", size: 10.5pt, lang: "de", fill: tinte)
#set par(leading: 0.55em)
#set page(paper: "a4", margin: (x: 15mm, top: 14mm, bottom: 16mm))

// Größte Schrift aus der Liste, mit der der Text in b × h passt.
#let passend(t, b, h, groessen, ..stil) = {
  for g in groessen {
    let inhalt = text(size: g, ..stil, t)
    let wort = calc.max(..t.split(" ").map(w => measure(text(size: g, ..stil, hyphenate: false, w)).width))
    if wort <= b and measure(block(width: b, inhalt)).height <= h { return g }
  }
  groessen.last()
}

// Erlaubt Umbrüche an jeder Stelle, für Wörter, die sonst aus ihrem Feld laufen.
#let brechbar(t) = t.clusters().join("\u{200b}")
// Fette Überschrift in einer Tabellenzelle, notfalls mitten im Wort umbrochen.
#let zellentitel(t, b, h) = context {
  let g = passend(t, b, h, (11pt, 10pt, 9pt, 8pt, 7pt, 6pt), weight: "bold")
  let zuBreit = t.split(" ").any(w => measure(text(size: g, weight: "bold", w)).width > b)
  set par(leading: 0.35em)
  if zuBreit { text(size: calc.min(g, if t.clusters().len() > 20 { 5pt } else { 6pt }), weight: "bold", hyphenate: false, brechbar(t)) } else { text(size: g, weight: "bold", t) }
}

#let kopf(titel, regel) = {
  block(below: 2.5mm, context text(size: passend(titel, 180mm, 10mm, (20pt, 17pt, 14pt, 11pt), weight: "bold"), weight: "bold", titel))
  block(below: 5mm, width: 172mm, text(size: 10pt, regel))
}
#let linie(b) = box(width: b, height: 0.8em, stroke: (bottom: fein))

// ---------- Schiffe versenken ----------
#let seegitter(n, z) = grid(
  columns: (z,) * (n + 1), rows: z, align: center + horizon,
  stroke: (x, y) => if x > 0 and y > 0 { 0.5pt + tinte },
  ..for y in range(n + 1) {
    for x in range(n + 1) {
      (if x == 0 and y == 0 [] else if y == 0 { str.from-unicode(64 + x) } else if x == 0 { str(y) } else [],)
    }
  }
)
#let flotte(liste) = stack(spacing: 3.2mm, ..for (laenge, anzahl) in liste {
  (stack(dir: ltr, spacing: 2.5mm, ..range(anzahl).map(_ =>
    grid(columns: (3mm,) * laenge, rows: 3mm, stroke: 0.6pt + tinte))),)
})
#let schiffe(s) = {
  kopf("Schiffe versenken", "Zeichne links oben deine Flotte ein, waagrecht oder senkrecht und ohne dass sich Schiffe berühren. Dann abwechselnd raten, zum Beispiel „C4“. Wasser ist ein Punkt, ein Treffer ein Kreuz.")
  let z = 108mm / (s.n + 1)
  let teil(titel, unter, rest) = grid(
    columns: (108mm, 1fr), column-gutter: 7mm,
    { text(weight: "bold", size: 12pt, titel); v(1mm, weak: true); seegitter(s.n, z) },
    { v(z + 5mm); text(size: 10pt, unter); v(2mm); rest },
  )
  teil("Meine Flotte", "Diese Schiffe einzeichnen:", flotte(s.flotte))
  v(4mm)
  teil("Gegnerische Flotte", "Versenkte Schiffe durchstreichen:", flotte(s.flotte))
}

// Namen mit Platz für den Punktestand, unter jedem Spielfeld.
#let spielstand(s) = {
  let name(n) = if n == "" { linie(22mm) } else { box(n) }
  let punkte(n) = box([#name(n) #linie(9mm)])
  if s.groesse == "klein" {
    align(left, text(size: 9pt, stack(spacing: 1.6mm, punkte(s.a), punkte(s.b))))
  } else { text(size: 10pt)[#punkte(s.a) #h(1fr) #punkte(s.b)] }
}

// ---------- Käsekästchen ----------
#let punktfeld(b, h, z) = box(width: b * z, height: h * z, {
  for y in range(h + 1) {
    place(dy: y * z, line(length: b * z, stroke: (paint: karo, thickness: 0.3pt)))
  }
  for x in range(b + 1) {
    place(dx: x * z, line(length: h * z, angle: 90deg, stroke: (paint: karo, thickness: 0.3pt)))
    for y in range(h + 1) { place(dx: x * z - 0.7mm, dy: y * z - 0.7mm, circle(radius: 0.7mm, fill: tinte)) }
  }
})
#let kaestchen(s) = {
  kopf("Käsekästchen", "Zieht abwechselnd eine Linie zwischen zwei Punkten. Wer ein Kästchen schließt, schreibt seinen Buchstaben hinein und ist noch einmal dran. Die meisten Kästchen gewinnen.")
  let (b, h, z, spalten, anzahl) = (
    klein: (5, 5, 11.5mm, 2, 6), mittel: (15, 8, 11mm, 1, 2), gross: (15, 18, 11.5mm, 1, 1),
  ).at(s.groesse)
  align(center, grid(
    columns: spalten, column-gutter: 28mm, row-gutter: 7mm,
    ..range(anzahl).map(_ => block(width: b * z, { punktfeld(b, h, z); v(3mm, weak: true); spielstand(s) }))
  ))
}

// ---------- Vier in einer Reihe ----------
#let vier(s) = {
  kopf("Vier in einer Reihe", "Zeichnet abwechselnd Kreuz und Kreis. Wählt eine Spalte: Euer Zeichen kommt immer ins unterste freie Feld. Wer zuerst vier in einer Reihe hat, gewinnt: waagrecht, senkrecht oder schräg.")
  let (z, spalten, anzahl) = (klein: (10mm, 2, 6), mittel: (15.5mm, 1, 2), gross: (24mm, 1, 1)).at(s.groesse)
  align(center, grid(
    columns: spalten, column-gutter: 28mm, row-gutter: 9mm,
    ..range(anzahl).map(_ => block(width: 7 * z, {
      box(width: 7 * z, height: 6 * z, {
        place(grid(columns: (z,) * 7, rows: (z,) * 6, stroke: 0.6pt + tinte))
        place(dy: 6 * z, line(length: 7 * z, stroke: 2pt + tinte)) // Boden
      })
      v(3.5mm, weak: true)
      spielstand(s)
    }))
  ))
}

// ---------- Fünf in einer Reihe ----------
#let fuenf(s) = {
  kopf("Fünf in einer Reihe", "Zeichnet abwechselnd Kreuz und Kreis in ein beliebiges freies Feld. Wer zuerst fünf in einer Reihe hat, gewinnt: waagrecht, senkrecht oder schräg.")
  let (z, b, h) = (klein: (6mm, 30, 36), mittel: (7.5mm, 24, 29), gross: (10mm, 18, 22)).at(s.karo)
  grid(columns: (z,) * b, rows: (z,) * h, stroke: 0.4pt + karo)
  v(3mm, weak: true)
  spielstand(s)
}

// ---------- Tic-Tac-Toe ----------
#let raute(z, dicke) = box(width: 3 * z, height: 3 * z, for i in (1, 2) {
  place(dx: i * z, line(length: 3 * z, angle: 90deg, stroke: (paint: tinte, thickness: dicke, cap: "round")))
  place(dy: i * z, line(length: 3 * z, stroke: (paint: tinte, thickness: dicke, cap: "round")))
})
#let ultimate(z) = box(width: 9 * z, height: 9 * z, {
  for y in range(3) { for x in range(3) { place(dx: (3 * x + 0.3) * z, dy: (3 * y + 0.3) * z, raute(0.8 * z, 0.6pt)) } }
  place(raute(3 * z, 2pt))
})
#let tictactoe(s) = {
  if s.groesse == "ultimate" {
    kopf("Ultimate Tic-Tac-Toe", "Drei gewonnene kleine Felder in einer Reihe gewinnen das große. Wo du im kleinen Feld setzt, dort muss die andere Person als Nächstes spielen: links oben schickt sie ins Feld links oben. Ist es schon entschieden, darf sie frei wählen.")
  } else {
    kopf("Tic-Tac-Toe", "Zeichnet abwechselnd Kreuz und Kreis. Drei in einer Reihe gewinnen: waagrecht, senkrecht oder schräg.")
  }
  let (feld, spalten, anzahl, quer, hoch) = (
    klein: (raute(10mm, 0.9pt), 4, 20, 18mm, 15mm), gross: (raute(20mm, 1.2pt), 2, 6, 28mm, 14mm), ultimate: (ultimate(11.5mm), 1, 2, 0mm, 12mm),
  ).at(s.groesse)
  align(center, grid(columns: spalten, column-gutter: quer, row-gutter: hoch, ..(feld,) * anzahl))
}

// ---------- Stadt, Land, Fluss ----------
#let stadtland(s) = {
  kopf("Stadt, Land, Fluss", "Sagt leise das Alphabet auf, bis jemand Stopp ruft. Schreibt zu diesem Buchstaben in jede Spalte ein Wort. 10 Punkte für ein eigenes Wort, 5 für ein gleiches, 20, wenn sonst niemand etwas hat.")
  let n = s.kategorien.len()
  let b = (180mm - 27mm) / n
  let zelle(t, breite) = zellentitel(t, breite - 2.4mm, 10mm)
  grid(
    columns: (12mm, ..(b,) * n, 15mm), rows: (12mm, ..(14mm,) * 15), stroke: 0.6pt + tinte, align: center + horizon, inset: 1mm,
    zelle("ABC", 12mm), ..s.kategorien.map(k => zelle(k, b)), zelle("Punkte", 15mm),
  )
}

// ---------- Galgenmännchen ----------
#let strich(..p) = place(curve(stroke: (paint: karo, thickness: 1.6pt, cap: "round", join: "round"), curve.move(p.pos().first()), ..p.pos().slice(1).map(q => curve.line(q))))
#let kreis(x, y, r, ..stil) = place(dx: x - r, dy: y - r, circle(radius: r, stroke: 1.6pt + karo, ..stil))
#let figuren = (
  galgen: {
    strich((3mm, 48mm), (24mm, 48mm)); strich((8mm, 48mm), (8mm, 3mm)); strich((8mm, 3mm), (30mm, 3mm)); strich((30mm, 3mm), (30mm, 9mm))
    kreis(30mm, 13.5mm, 4.5mm); strich((30mm, 18mm), (30mm, 32mm))
    strich((30mm, 21mm), (22mm, 27mm)); strich((30mm, 21mm), (38mm, 27mm)); strich((30mm, 32mm), (24mm, 42mm)); strich((30mm, 32mm), (36mm, 42mm))
  },
  schneemann: {
    kreis(22mm, 39mm, 9.5mm); kreis(22mm, 23mm, 6.5mm); kreis(22mm, 12mm, 4.5mm)
    strich((16mm, 8mm), (28mm, 8mm)); strich((18.5mm, 8mm), (18.5mm, 2mm), (25.5mm, 2mm), (25.5mm, 8mm))
    for x in (20.4mm, 23.6mm) { kreis(x, 11mm, 0.4mm, fill: karo) }
    strich((22mm, 12mm), (25mm, 12.6mm)); strich((20.2mm, 13.8mm), (21.2mm, 14.6mm), (22.8mm, 14.6mm), (23.8mm, 13.8mm))
    for y in (20.5mm, 25mm) { kreis(22mm, y, 0.5mm, fill: karo) }
    strich((15.6mm, 22mm), (6mm, 16mm)); strich((28.4mm, 22mm), (38mm, 16mm))
  },
)
#let galgen(s) = {
  kopf(s.titel, "Eine Person denkt sich ein Wort aus und streicht überzählige Striche weg. Die anderen raten Buchstaben. Für jeden falschen wird ein Teil der Figur nachgezogen. Ist sie nach 10 Fehlern fertig, ist die Runde verloren.")
  let spiel = grid(columns: (46mm, 1fr), column-gutter: 8mm,
    box(width: 44mm, height: 50mm, figuren.at(s.figur)),
    {
      v(10mm)
      grid(columns: (1fr,) * 14, column-gutter: 1.8mm, ..range(14).map(_ => line(length: 100%, stroke: 1pt + tinte)))
      v(13mm)
      grid(columns: (1fr,) * 10, row-gutter: 5mm, align: center, .."ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ".clusters().map(c => text(size: 13pt, c)))
    })
  stack(spacing: 8mm, ..(spiel,) * 4)
}

// ---------- Punkteblatt ----------
#let punkte(s) = {
  let n = s.namen.len()
  let links = if s.sorte == "wuerfel" { 46mm } else { 18mm }
  let b = (180mm - links) / n
  let namenszeile = s.namen.map(t => if t == "" [] else { zellentitel(t, b - 2.4mm, 8mm) })
  let leer = ([],) * n
  let zeile(t, info: none, fett: false) = (grid.cell(align: left + horizon, inset: (x: 2mm), {
    text(weight: if fett { "bold" } else { "regular" }, t)
    if info != none { linebreak(); text(size: 7.5pt, info) }
  }), ..leer)
  if s.sorte == "wuerfel" {
    kopf("Würfelspiel", "Mit fünf Würfeln: bis zu dreimal würfeln, passende Würfel dürfen liegen bleiben. Danach genau ein Feld ausfüllen, zur Not mit 0. Jedes Feld gibt es nur einmal.")
    grid(columns: (links, ..(b,) * n), rows: 12mm, stroke: 0.6pt + tinte, align: center + horizon, inset: 1mm, [], ..namenszeile,
      ..("Einser", "Zweier", "Dreier", "Vierer", "Fünfer", "Sechser").map(t => zeile(t)).flatten(),
      ..zeile("Bonus", info: "35 Punkte ab 63 im oberen Teil", fett: true),
      ..zeile("Dreierpasch", info: "Summe aller Würfel"), ..zeile("Viererpasch", info: "Summe aller Würfel"),
      ..zeile("Drei und zwei Gleiche", info: "25 Punkte"), ..zeile("Vier in Folge", info: "30 Punkte"), ..zeile("Fünf in Folge", info: "40 Punkte"),
      ..zeile("Fünf Gleiche", info: "50 Punkte"), ..zeile("Joker", info: "Summe aller Würfel"), ..zeile("Gesamt", fett: true))
  } else {
    kopf("Punkteblatt", "Pro Runde eine Zeile ausfüllen, am Ende zusammenzählen.")
    grid(columns: (links, ..(b,) * n), rows: 10mm, stroke: 0.6pt + tinte, align: center + horizon, inset: 1mm, text(size: 8pt)[Runde], ..namenszeile,
      ..range(1, 21).map(i => (str(i), ..leer)).flatten(), text(weight: "bold", size: 9pt)[Summe], ..leer)
  }
}

// ---------- Bingo ----------
#let bingokarte(s, karte, hoehe) = context {
  let zb = 180mm / s.n
  let zh = (hoehe - 14mm) / s.n
  let mitte = calc.quo(s.n * s.n, 2)
  let stufen = (18pt, 16pt, 14pt, 12pt, 10.5pt, 9pt, 8pt, 7pt, 6pt, 5pt)
  block(height: hoehe, breakable: false, {
    block(height: 11mm, below: 3mm, align(center + horizon,
      text(size: passend(s.titel, 175mm, 11mm, (22pt, 18pt, 15pt, 12pt), weight: "bold"), weight: "bold", s.titel)))
    grid(
      columns: (zb,) * s.n, rows: zh, stroke: 0.8pt + tinte, align: center + horizon, inset: 1.5mm,
      ..karte.enumerate().map(((i, t)) => {
        let frei = s.hatMitte and i == mitte
        let gewicht = if frei { "bold" } else { "regular" }
        let g = passend(t, zb - 3.2mm, zh - 3.2mm, stufen, weight: gewicht)
        if frei {
          grid.cell(stroke: 2.2pt + tinte, text(size: g, weight: gewicht, t))
        } else { text(size: g, t) }
      })
    )
  })
}
#let bingo(s) = {
  if s.proSeite == 1 { bingokarte(s, s.karten.first(), 200mm) } else {
    bingokarte(s, s.karten.at(0), 124mm)
    if s.karten.len() > 1 {
      block(above: 8mm, below: 8mm, line(length: 100%, stroke: (paint: karo, thickness: 0.6pt, dash: "dashed")))
      bingokarte(s, s.karten.at(1), 124mm)
    }
  }
}
#let bingoliste(s) = {
  kopf(s.titel + ": Liste zum Ausrufen", "Kreuze an, was schon dran war. So lässt sich eine volle Reihe am Ende nachprüfen.")
  let halb = calc.ceil(s.eintraege.len() / 2)
  let spalte(l) = stack(spacing: 0mm, ..l.map(t => block(height: 7.4mm, width: 86mm, align(horizon,
    stack(dir: ltr, spacing: 2.5mm, rect(width: 3.6mm, height: 3.6mm, stroke: 0.6pt + tinte),
      context text(size: passend(t, 78mm, 5.5mm, (10.5pt, 8.5pt, 7pt, 5.5pt)), t))))))
  grid(columns: 2, column-gutter: 8mm, spalte(s.eintraege.slice(0, halb)), spalte(s.eintraege.slice(halb)))
}

// ---------- Wortsuche ----------
#let buchstaben(s, z, lagen: ()) = box(width: s.n * z, height: s.n * z, stroke: 0.8pt + tinte, {
  for l in lagen {
    let p((x, y)) = ((x + 0.5) * z, (y + 0.5) * z)
    place(line(start: p(l.von), end: p(l.bis), stroke: (paint: if d.farbe { rgb("#f3c6cf") } else { luma(82%) }, thickness: z * 0.72, cap: "round")))
  }
  place(grid(columns: (z,) * s.n, rows: z, align: center + horizon,
    ..s.gitter.map(zeile => zeile.clusters().map(c => text(size: z * 0.56, c))).flatten()))
})
#let wortsuche(s) = {
  kopf(s.titel, "Diese Wörter sind im Raster versteckt. Kreise sie ein und streiche sie in der Liste durch.")
  align(center, buchstaben(s, calc.min(12mm, 168mm / s.n)))
  v(6mm)
  let laengstes = calc.max(..s.woerter.map(w => w.clusters().len()))
  let spalten = if laengstes > 13 { 3 } else { 4 }
  grid(columns: (1fr,) * spalten, row-gutter: 2.6mm, ..s.woerter.map(w => text(size: if laengstes > 15 { 9pt } else { 10.5pt }, w)))
}

// ---------- Labyrinth ----------
#let gaenge(s, z, dicke, loesung: ()) = box(width: s.b * z, height: s.h * z, {
  if loesung.len() > 0 {
    let p((x, y)) = ((x + 0.5) * z, (y + 0.5) * z)
    let (x0, y0) = loesung.first()
    let (x1, y1) = loesung.last()
    place(curve(stroke: (paint: rot, thickness: z * 0.3, cap: "round", join: "round"),
      curve.move(((x0 + 0.5) * z, y0 * z)), ..loesung.map(q => curve.line(p(q))), curve.line(((x1 + 0.5) * z, (y1 + 1) * z))))
  }
  place(curve(stroke: (paint: tinte, thickness: dicke, cap: "round"),
    ..for (x1, y1, x2, y2) in s.waende { (curve.move((x1 * z, y1 * z)), curve.line((x2 * z, y2 * z))) }))
})
#let labyrinth(s) = {
  kopf("Labyrinth", "Finde den Weg von oben links nach unten rechts, ohne eine Wand zu berühren.")
  let z = calc.min(174mm / s.b, 206mm / s.h)
  align(center, block(width: s.b * z, {
    align(left, text(size: 13pt, weight: "bold")[#s.von ↓])
    v(1.5mm, weak: true)
    gaenge(s, z, if s.b < 15 { 1.6pt } else { 1.1pt })
    v(2.5mm, weak: true)
    align(right, text(size: 13pt, weight: "bold")[↓ #s.nach])
  }))
}

// ---------- Kreuzworträtsel ----------
#let kreuzgitter(s, z, geloest: false) = box(width: s.b * z, height: s.h * z, for f in s.zellen {
  place(dx: f.x * z, dy: f.y * z, box(width: z, height: z, stroke: 0.7pt + tinte, {
    if geloest { place(center + horizon, text(size: z * 0.6, f.c)) } else if f.nr > 0 { place(dx: 0.5mm, dy: 0.5mm, text(size: z * 0.28, str(f.nr))) }
  }))
})
#let kreuzwort(s) = {
  kopf(s.titel, "Schreib die Antworten ins Gitter. Die Zahl zeigt, wo ein Wort beginnt.")
  let z = calc.min(10mm, 180mm / s.b)
  align(center, kreuzgitter(s, z))
  v(6mm, weak: true)
  let fragen(titel, waag) = {
    text(weight: "bold", titel)
    for l in s.lagen.filter(l => l.waag == waag) { block(above: 0.75em, grid(columns: (1.8em, 1fr), str(l.nr), [#l.frage (#l.wort.clusters().len())])) }
  }
  let beide(g) = text(size: g, grid(columns: (1fr, 1fr), column-gutter: 8mm, fragen("Waagrecht", true), fragen("Senkrecht", false)))
  context {
    let platz = 232mm - s.h * z
    let g = (10.5pt, 9.5pt, 8.5pt, 7.5pt, 6.5pt, 5.5pt).find(g => measure(block(width: 180mm, beide(g))).height <= platz)
    beide(if g == none { 4.5pt } else { g })
  }
}

// ---------- Sudoku ----------
#let ziffer(s, i, z) = {
  let (w, l) = (s.werte.at(i), if "geloest" in s { s.loesung.at(i) } else { 0 })
  if w != 0 { text(size: z * 0.55, weight: "bold", str(w)) } else if l != 0 { text(size: z * 0.55, fill: rot, str(l)) }
}
#let sudokufeld(s, z) = box(width: s.n * z, height: s.n * z, {
  place(grid(columns: (z,) * s.n, rows: (z,) * s.n, stroke: 0.5pt + tinte, align: center + horizon, ..range(s.n * s.n).map(i => ziffer(s, i, z))))
  let (b, h) = ("4": (2, 2), "6": (3, 2), "9": (3, 3)).at(str(s.n))
  for y in range(calc.quo(s.n, h)) { for x in range(calc.quo(s.n, b)) { place(dx: x * b * z, dy: y * h * z, rect(width: b * z, height: h * z, stroke: 1.6pt + tinte)) } }
})
#let sudoku(s) = {
  kopf(s.titel, [Trage die Zahlen 1 bis #s.n so ein, dass jede in jeder Zeile, jeder Spalte und jedem dick umrandeten Block genau einmal vorkommt.])
  let (z, spalten, quer, hoch) = ("4": (15mm, 2, 28mm, 14mm), "6": (13mm, 2, 16mm, 20mm), "9": (12mm, 1, 0mm, 11mm)).at(str(s.n))
  align(center, grid(columns: spalten, column-gutter: quer, row-gutter: hoch, ..s.raetsel.map(x => sudokufeld((n: s.n, ..x), z))))
}

// ---------- Futoshiki ----------
#let futofeld(s, z) = box(width: (s.n - 0.3) * z, height: (s.n - 0.3) * z, {
  for i in range(s.n * s.n) {
    place(dx: calc.rem(i, s.n) * z, dy: calc.quo(i, s.n) * z, box(width: 0.7 * z, height: 0.7 * z, stroke: 0.8pt + tinte, align(center + horizon, ziffer(s, i, 0.8 * z))))
  }
  for (a, b) in s.kleiner {
    // Die Spitze zeigt zur kleineren Zahl.
    let (x, y) = (calc.rem(calc.min(a, b), s.n), calc.quo(calc.min(a, b), s.n))
    let zeichen = text(size: z * 0.36, weight: "bold", if a < b { "<" } else { ">" })
    if calc.abs(a - b) == 1 {
      place(dx: (x + 0.7) * z, dy: y * z, box(width: 0.3 * z, height: 0.7 * z, align(center + horizon, zeichen)))
    } else {
      place(dx: x * z, dy: (y + 0.7) * z, box(width: 0.7 * z, height: 0.3 * z, align(center + horizon, rotate(90deg, zeichen))))
    }
  }
})
#let futoshiki(s) = {
  kopf(s.titel, [Trage die Zahlen 1 bis #s.n so ein, dass jede in jeder Zeile und jeder Spalte genau einmal vorkommt. Die Spitze der Zeichen zeigt immer zur kleineren Zahl.])
  align(center, stack(spacing: 16mm, ..s.raetsel.map(x => futofeld((n: s.n, ..x), 104mm / (s.n - 0.3)))))
}

// ---------- Kreuz-Kreis-Rätsel ----------
#let zeichen(w, z, farbe) = if w == 0 { circle(radius: z * 0.27, stroke: z * 0.08 + farbe) } else if w == 1 {
  box(width: z * 0.5, height: z * 0.5, {
    place(line(start: (0mm, 0mm), end: (z * 0.5, z * 0.5), stroke: z * 0.08 + farbe))
    place(line(start: (z * 0.5, 0mm), end: (0mm, z * 0.5), stroke: z * 0.08 + farbe))
  })
}
#let kkfeld(s, z) = box(width: s.n * z, height: s.n * z, grid(columns: (z,) * s.n, rows: (z,) * s.n, stroke: 0.6pt + tinte, align: center + horizon,
  ..range(s.n * s.n).map(i => if s.werte.at(i) >= 0 { zeichen(s.werte.at(i), z, tinte) } else if "geloest" in s { zeichen(s.loesung.at(i), z, rot) })))
#let kreuzkreis(s) = {
  kopf("Kreuz-Kreis-Rätsel", "Fülle alle Felder mit Kreuz oder Kreis. Nie stehen mehr als zwei gleiche Zeichen direkt neben- oder untereinander. Jede Zeile und jede Spalte hat gleich viele von beiden. Keine zwei Zeilen und keine zwei Spalten sind gleich.")
  align(center, stack(spacing: 14mm, ..s.raetsel.map(x => kkfeld((n: s.n, ..x), 104mm / s.n))))
}

// ---------- Nonogramm ----------
#let nonofeld(s, z, geloest: false) = {
  let (b, h) = (s.spalten.len(), s.zeilen.len())
  let (l, o) = (calc.max(..s.zeilen.map(x => x.len())), calc.max(..s.spalten.map(x => x.len())))
  let zahl(n) = box(width: z * 0.75, height: z * 0.75, align(center + horizon, text(size: z * 0.5, str(n))))
  grid(columns: (l * 0.75 * z + 1mm, b * z), rows: (o * 0.75 * z + 1mm, h * z),
    [], align(bottom, grid(columns: (z,) * b, align: center + bottom, ..s.spalten.map(x => stack(..x.map(zahl))))),
    grid(columns: 100%, rows: (z,) * h, align: right + horizon, ..s.zeilen.map(x => stack(dir: ltr, ..x.map(zahl)))),
    box(width: b * z, height: h * z, {
      place(grid(columns: (z,) * b, rows: (z,) * h, stroke: 0.5pt + tinte, fill: (x, y) => if geloest and s.bild.at(y).at(x) == "#" { tinte }))
      for y in (0, 5) { for x in (0, 5) { place(dx: x * z, dy: y * z, rect(width: 5 * z, height: 5 * z, stroke: 1.4pt + tinte)) } }
    }))
}
#let nonogramm(s) = {
  kopf("Nonogramm", "Male die richtigen Felder aus, dann erscheint ein Bild. Die Zahlen sagen, wie viele Felder in der Zeile oder Spalte direkt aufeinanderfolgen. Zwischen zwei Gruppen bleibt mindestens ein Feld frei.")
  align(center, stack(spacing: 12mm, ..s.raetsel.map(x => nonofeld(x, 8.3mm))))
}

// ---------- Geheimschrift ----------
// Freimaurerschrift: 0–8 Felder einer Raute, 9–17 mit Punkt, 18–21 Winkel, 22–25 mit Punkt.
#let symbol(i, z) = box(width: z, height: z, {
  let zug(a, b) = place(line(start: (a.at(0) * z, a.at(1) * z), end: (b.at(0) * z, b.at(1) * z), stroke: (paint: tinte, thickness: calc.max(0.8pt, z * 0.07), cap: "round")))
  let (u, v) = (0.15, 0.85)
  let mitte = (0.5, 0.5)
  if i < 18 {
    let (x, y) = (calc.rem(i, 3), calc.quo(calc.rem(i, 9), 3))
    if x > 0 { zug((u, u), (u, v)) }
    if x < 2 { zug((v, u), (v, v)) }
    if y > 0 { zug((u, u), (v, u)) }
    if y < 2 { zug((u, v), (v, v)) }
  } else {
    let (a, s, b, p) = (
      ((u, u), (0.5, v), (v, u), (0.5, 0.35)), ((u, u), (v, 0.5), (u, v), (0.35, 0.5)),
      ((v, u), (u, 0.5), (v, v), (0.65, 0.5)), ((u, v), (0.5, u), (v, v), (0.5, 0.65)),
    ).at(calc.rem(i - 18, 4))
    zug(a, s); zug(s, b)
    mitte = p
  }
  if (i >= 9 and i < 18) or i >= 22 { place(dx: (mitte.at(0) - 0.08) * z, dy: (mitte.at(1) - 0.08) * z, circle(radius: 0.08 * z, fill: tinte)) }
})
#let geheim(s) = {
  kopf(s.titel, if s.zeigen { "Jedes Zeichen steht für einen Buchstaben. Schau im Schlüssel nach und schreib die Botschaft auf die Striche." } else { "Jedes Zeichen steht für einen Buchstaben. Den Schlüssel hat jemand anderes. Schreib die Botschaft auf die Striche." })
  let code(c, z) = if type(c) == str { box(width: z, height: z, align(center + horizon, text(size: z * 0.7, c))) } else if s.zeichen == "symbole" { symbol(c, z) } else {
    box(width: z, height: z, align(center + horizon, text(size: z * 0.6, str(c + 1))))
  }
  if s.zeigen {
    grid(columns: (1fr,) * 13, stroke: 0.5pt + karo, inset: 1.6mm, align: center + horizon,
      ..s.schluessel.map(((c, i)) => stack(spacing: 1.4mm, text(weight: "bold", size: 11pt, c), code(i, 7mm))))
    v(9mm, weak: true)
  }
  let botschaft(z) = {
    set par(leading: z * 0.6)
    s.woerter.map(w => box(stack(dir: ltr, spacing: z * 0.12, ..w.map(c => stack(spacing: z * 0.85, code(c, z), if type(c) == int { line(length: z, stroke: 0.7pt + tinte) }))))).join(h(z * 0.75))
  }
  context {
    let platz = if s.zeigen { 195mm } else { 235mm }
    let z = (11mm, 9.5mm, 8mm, 7mm, 6mm, 5mm).find(z => measure(block(width: 180mm, botschaft(z))).height <= platz)
    botschaft(if z == none { 4mm } else { z })
  }
}

// ---------- Buchstabensalat ----------
#let salat(s) = {
  kopf(s.titel, "Hier sind die Buchstaben durcheinandergeraten. Welche Wörter waren das?")
  grid(columns: (88mm, 1fr), rows: calc.min(13mm, 228mm / s.paare.len()), align: bottom,
    ..s.paare.map(p => (
      text(size: 13pt, tracking: 1.5pt, p.durcheinander),
      stack(dir: ltr, spacing: 1.5mm, box(width: 6mm, text(size: 13pt, weight: "bold", if s.hilfe { p.wort.clusters().first() } else { "" })), line(length: 78mm, stroke: fein)),
    )).flatten())
}

// ---------- Lösungen ----------
#let loesungen = (
  wortsuche: s => buchstaben(s, 82mm / s.n, lagen: s.lagen),
  labyrinth: s => gaenge(s, calc.min(82mm / s.b, 98mm / s.h), 0.6pt, loesung: s.loesung),
  kreuzwort: s => kreuzgitter(s, calc.min(82mm / s.b, 7mm), geloest: true),
  sudoku: s => sudokufeld((..s, geloest: true), calc.min(12mm, 82mm / s.n)),
  futoshiki: s => futofeld((..s, geloest: true), 78mm / (s.n - 0.3)),
  kreuzkreis: s => kkfeld((..s, geloest: true), 80mm / s.n),
  nonogramm: s => { text(size: 9pt, s.name); v(1.5mm, weak: true); nonofeld(s, 5.8mm, geloest: true) },
  geheim: s => text(size: 10pt, hyphenate: true, s.klartext.split(" ").map(w => if w.clusters().len() > 25 { brechbar(w) } else { w }).join(" ")),
  salat: s => text(size: if s.paare.any(p => p.wort.clusters().len() > 11) { 7pt } else { 8.5pt }, grid(columns: 2, column-gutter: 4mm, row-gutter: 1.5mm, ..s.paare.map(p => (p.durcheinander, strong(p.wort))).flatten())),
)
#let loesungsseite(liste) = {
  kopf("Lösungen", "Erst selbst probieren, dann nachschauen.")
  grid(columns: (1fr, 1fr), column-gutter: 10mm, row-gutter: 9mm, ..liste.map(s => {
    context text(size: passend(s.titel, 82mm, 6mm, (10.5pt, 8.5pt, 7pt, 6pt), weight: "bold"), weight: "bold", s.titel)
    v(2mm, weak: true)
    (loesungen.at(s.art))(s)
  }))
}

// ---------- Deckblatt: ein Schulheft mit Etikett ----------
#let deckblatt() = page(margin: 0mm, footer: none, {
  place(dx: 15mm, dy: 16mm, box(width: 180mm, height: 265mm, stroke: 0.4pt + karo, fill: tiling(size: (5mm, 5mm), {
    place(line(length: 5mm, stroke: 0.4pt + karo))
    place(line(length: 5mm, angle: 90deg, stroke: 0.4pt + karo))
  })))
  place(center + top, dy: 61mm, box(width: 140mm, height: 90mm, fill: white, radius: 5mm, stroke: 1.6pt + tinte, inset: 3mm,
    box(width: 100%, height: 100%, radius: 3mm, stroke: 0.5pt + tinte, inset: (x: 9mm, y: 6mm), align(left, {
      block(height: 40mm, width: 100%, align(center + horizon, context {
        let g = passend(d.titel, 114mm, 40mm, (30pt, 26pt, 22pt, 18pt, 15pt, 12pt, 9pt), font: hand)
        set par(leading: 0.35em)
        text(font: hand, size: g, d.titel)
      }))
      v(1fr)
      grid(columns: (auto, 1fr), column-gutter: 3mm, row-gutter: 7mm, align: bottom,
        [Gehört], line(length: 100%, stroke: fein), [Gespielt am], line(length: 100%, stroke: fein))
      v(2mm)
    }))))
  if d.inhalt.len() > 0 {
    place(center + top, dy: 171mm, box(fill: white, stroke: 0.5pt + tinte, radius: 2mm, inset: (x: 7mm, y: 5mm),
      grid(columns: if d.inhalt.len() > 9 { 2 } else { 1 }, column-gutter: 10mm, row-gutter: 3.4mm, ..d.inhalt.map(t => text(size: 12pt, t)))))
  }
})

#if d.deckblatt { deckblatt() }
#set page(footer: context {
  set text(size: 8pt)
  d.titel
  h(1fr)
  counter(page).display()
})
#if "ersteSeite" in d { counter(page).update(d.ersteSeite) }
#let vorlagen = (schiffe: schiffe, kaestchen: kaestchen, vier: vier, fuenf: fuenf, tictactoe: tictactoe, stadtland: stadtland, galgen: galgen, punkte: punkte, bingo: bingo, bingoliste: bingoliste, wortsuche: wortsuche, labyrinth: labyrinth,
  kreuzwort: kreuzwort, sudoku: sudoku, nonogramm: nonogramm, futoshiki: futoshiki, kreuzkreis: kreuzkreis, geheim: geheim, salat: salat)
#let alle = d.seiten.map(s => vorlagen.at(s.art)(s)) + d.loesungen.map(loesungsseite)
#if alle.len() > 0 { alle.join(pagebreak()) } else if not d.deckblatt { align(center + horizon)[Dieses Heft ist noch leer.] }
