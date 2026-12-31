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

// ---------- Lösungen ----------
#let loesungsseite(liste) = {
  kopf("Lösungen", "Erst selbst probieren, dann nachschauen.")
  grid(columns: (1fr, 1fr), column-gutter: 10mm, row-gutter: 9mm, ..liste.map(s => {
    context text(size: passend(s.titel, 82mm, 6mm, (10.5pt, 8.5pt, 7pt, 6pt), weight: "bold"), weight: "bold", s.titel)
    v(2mm, weak: true)
    if s.art == "wortsuche" { buchstaben(s, 82mm / s.n, lagen: s.lagen) } else {
      gaenge(s, calc.min(82mm / s.b, 98mm / s.h), 0.6pt, loesung: s.loesung)
    }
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
      stack(spacing: 3.4mm, ..d.inhalt.map(t => text(size: 12pt, t)))))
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
#let vorlagen = (schiffe: schiffe, kaestchen: kaestchen, vier: vier, bingo: bingo, bingoliste: bingoliste, wortsuche: wortsuche, labyrinth: labyrinth)
#let alle = d.seiten.map(s => vorlagen.at(s.art)(s)) + d.loesungen.map(loesungsseite)
#if alle.len() > 0 { alle.join(pagebreak()) } else if not d.deckblatt { align(center + horizon)[Dieses Heft ist noch leer.] }
