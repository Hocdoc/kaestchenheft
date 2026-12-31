import { SPIELE, HEFTE, heftBauen, neuesSpiel, neuerSeed, alsLink, ausLink } from "./spiele.js";

const $ = (id) => document.getElementById(id);
const el = (tag, eig = {}, ...kinder) => {
  const e = Object.assign(document.createElement(tag), eig);
  e.append(...kinder);
  return e;
};
const kopie = (x) => JSON.parse(JSON.stringify(x));

let heft = HEFTE.Reiseheft();
let letzteVorlage = JSON.stringify(heft);
let offen = null; // Spiel, dessen Einstellungen aufgeklappt sind
let meldungen = [];

// ---------- Verbindung zum Setzer ----------
let worker, nummer = 0;
const wartend = new Map();
function anSetzer(art, daten) {
  if (!worker) {
    worker = new Worker(new URL("./satz-worker.js", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }) => {
      if ("fortschritt" in data) return ladestand(data.fortschritt);
      const w = wartend.get(data.id);
      wartend.delete(data.id);
      data.fehler ? w.reject(new Error(data.fehler)) : w.resolve(data.ergebnis);
    };
    worker.onerror = () => {
      for (const w of wartend.values()) w.reject(new Error("Worker"));
      wartend.clear();
      worker.terminate();
      worker = undefined;
    };
  }
  const id = ++nummer;
  return new Promise((resolve, reject) => {
    wartend.set(id, { resolve, reject });
    worker.postMessage({ id, art, daten });
  });
}
function ladestand(anteil) {
  $("laden").hidden = false;
  $("ladebalken").value = anteil;
}
const melden = (t) => { $("status").textContent = t; };

// ---------- Vorschau ----------
const schatten = $("blaetter").attachShadow({ mode: "open" });
const VORSCHAUFEHLER = "Die Vorschau lässt sich gerade nicht erzeugen. Prüfe deine Internetverbindung und ändere dann etwas am Heft oder lade die Seite neu.";
let laeuft = false, nochmal = false;

async function vorschau() {
  if (laeuft) { nochmal = true; return; }
  laeuft = true;
  try {
    const { daten } = heftBauen(heft);
    const { svg, seiten } = await anSetzer("svg", daten);
    zeichnen(svg);
    $("startbild").hidden = true;
    $("seitenzahl").textContent = seiten === 1 ? "1 Seite" : `${seiten} Seiten`;
    if ($("status").textContent === VORSCHAUFEHLER) melden("");
  } catch (e) {
    console.error(e);
    melden(VORSCHAUFEHLER);
  } finally {
    laeuft = false;
    $("laden").hidden = true;
    if (nochmal) { nochmal = false; vorschau(); }
  }
}

// Typst liefert ein langes SVG. Für einzelne Blätter bekommt jede Seite ihr eigenes.
function zeichnen(svgText) {
  const quelle = new DOMParser().parseFromString(svgText, "text/html").querySelector("svg");
  quelle.querySelectorAll("script").forEach((s) => s.remove());
  const stil = el("style", { textContent: `
    :host { display: grid; gap: 20px; }
    .blatt { display: block; width: 100%; height: auto; background: #fff; box-shadow: 0 1px 0 #d58f9c, 0 6px 14px -8px #7a2a3a; }
    .lager { position: absolute; width: 0; height: 0; overflow: hidden; }` });
  const blaetter = [...quelle.querySelectorAll(".typst-page")].map((g, i) => {
    const b = g.getAttribute("data-page-width") ?? 595.28, h = g.getAttribute("data-page-height") ?? 841.89;
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", `0 0 ${b} ${h}`);
    s.setAttribute("class", "blatt typst-doc");
    s.setAttribute("role", "img");
    s.setAttribute("aria-label", `Vorschau, Seite ${i + 1}`);
    g.removeAttribute("transform");
    s.append(g);
    return s;
  });
  quelle.setAttribute("class", "lager"); // enthält noch Schriftzeichen und Muster
  quelle.setAttribute("aria-hidden", "true");
  schatten.replaceChildren(quelle, stil, ...blaetter);
}
function zeigeSeite(i) {
  const blatt = schatten.querySelectorAll(".blatt")[i];
  const rahmen = $("blattrahmen");
  if (blatt && matchMedia("(min-width: 900px)").matches) {
    rahmen.scrollTo({ top: blatt.getBoundingClientRect().top - rahmen.getBoundingClientRect().top + rahmen.scrollTop - 16, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
}

// ---------- Änderungen ----------
let wecker;
function geaendert({ fertig = true, sofort = false } = {}) {
  melden("");
  meldungen = heftBauen(heft).meldungen;
  meldungenZeigen(fertig);
  clearTimeout(wecker);
  wecker = setTimeout(() => {
    history.replaceState(null, "", "#h=" + alsLink(heft));
    vorschau();
  }, sofort ? 0 : 350);
}
// Während des Tippens Fehler nur wegnehmen, erst nach dem Verlassen des Felds zeigen.
function meldungenZeigen(fertig) {
  document.querySelectorAll("#spiele > li").forEach((li, i) => {
    const { fehler, hinweis } = meldungen[i] ?? {};
    const f = li.querySelector(".fehler"), h = li.querySelector(".hinweis");
    if (fertig || !fehler) f.textContent = fehler;
    if (fertig || !hinweis) h.textContent = hinweis;
    li.querySelector("textarea")?.setAttribute("aria-invalid", String(!!f.textContent));
  });
}

// ---------- Formular ----------
let feldNr = 0;
function feld(f, spiel) {
  const id = `f${++feldNr}`;
  const setzen = (v, fertig = true) => { spiel[f.name] = v; geaendert({ fertig }); };
  if (f.typ === "gruppe") {
    return el("fieldset", { className: "gruppe" }, el("legend", { textContent: f.beschriftung }), ...f.felder.map((x) => feld(x, spiel)));
  }
  const hilfe = f.hilfe ? [el("p", { className: "hilfe", id: id + "h", textContent: f.hilfe })] : [];
  if (f.typ === "auswahl") {
    const fs = el("fieldset", { className: "auswahl" }, el("legend", { textContent: f.beschriftung }),
      el("div", { className: "knoepfe" }, ...f.optionen.map(([wert, name], i) => {
        const r = el("input", { type: "radio", name: id, id: `${id}-${i}`, checked: spiel[f.name] === wert, onchange: () => setzen(wert) });
        return el("span", {}, r, el("label", { htmlFor: r.id, textContent: name }));
      })), ...hilfe);
    if (f.hilfe) fs.setAttribute("aria-describedby", id + "h");
    return fs;
  }
  if (f.typ === "haken") {
    return el("div", { className: "haken" },
      el("input", { type: "checkbox", id, checked: spiel[f.name], onchange: (e) => setzen(e.target.checked) }),
      el("label", { htmlFor: id, textContent: f.beschriftung }));
  }
  let ein;
  if (f.typ === "zahl") {
    ein = el("input", { type: "number", inputMode: "numeric", min: f.min, max: f.max, step: 1, value: spiel[f.name] });
    const lesen = () => Math.min(f.max, Math.max(f.min, Math.round(ein.valueAsNumber)));
    ein.oninput = () => { if (ein.value !== "") setzen(lesen(), false); };
    ein.onchange = () => { if (ein.value !== "") spiel[f.name] = lesen(); ein.value = spiel[f.name]; geaendert(); };
  } else {
    ein = f.typ === "mehrzeilig" ? el("textarea", { rows: 8 }) : el("input", { type: "text", autocomplete: "off" });
    Object.assign(ein, { maxLength: f.max, value: spiel[f.name], oninput: () => setzen(ein.value, false), onchange: () => geaendert() });
  }
  ein.id = id;
  if (f.hilfe) ein.setAttribute("aria-describedby", id + "h");
  return el("div", { className: `feld ${f.typ}` }, el("label", { htmlFor: id, textContent: f.beschriftung }), ein, ...hilfe);
}

function vorlagenWahl(def, spiel) {
  const id = `f${++feldNr}`;
  const { feld: name, liste } = def.vorlagen;
  const wahl = el("select", { id }, ...Object.keys(liste).map((k) => el("option", { textContent: k })));
  const passende = Object.keys(liste).find((k) => liste[k].join("\n") === spiel[name]);
  if (passende) wahl.value = passende;
  const laden = el("button", {
    type: "button", className: "leise", textContent: "Einsetzen",
    onclick: () => {
      const alt = spiel[name];
      const bekannt = Object.values(liste).some((l) => l.join("\n") === alt) || !alt.trim();
      if (!bekannt && !confirm("Deine eigene Liste wird durch die Vorlage ersetzt. Fortfahren?")) return;
      spiel[name] = liste[wahl.value].join("\n");
      spiel.titel = spiel.art === "bingo" ? `${wahl.value}-Bingo` : `Wortsuche: ${wahl.value}`;
      listeZeigen();
      geaendert();
      document.querySelector("#spiele .offen textarea")?.focus();
    },
  });
  return el("div", { className: "feld" }, el("label", { htmlFor: id, textContent: "Fertige Liste" }), el("div", { className: "zeile" }, wahl, laden));
}

const SYMBOLE = {
  schiffe: '<path d="M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18"/><path d="M4.5 12h15" stroke-width="4" stroke-linecap="round"/>',
  kaestchen: '<path d="M4 4h8v8H4zM12 12h8M12 12v8"/><g fill="currentColor"><circle cx="4" cy="4" r="1.8"/><circle cx="12" cy="4" r="1.8"/><circle cx="20" cy="4" r="1.8"/><circle cx="4" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="20" cy="12" r="1.8"/><circle cx="4" cy="20" r="1.8"/><circle cx="12" cy="20" r="1.8"/><circle cx="20" cy="20" r="1.8"/></g>',
  vier: '<path d="M3 3v18h18V3M9 3v18M15 3v18M3 9h18M3 15h18"/><g fill="currentColor"><circle cx="6" cy="18" r="1.8"/><circle cx="12" cy="18" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18" cy="18" r="1.8"/></g>',
  bingo: '<path d="M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18"/><path d="m4.5 4.5 15 15" stroke-width="2.6" stroke-linecap="round"/>',
  wortsuche: '<path d="M4 8h1M9.500 8h1M15 8h1M20 8h0M4 16h1M9.500 16h1M15 16h1M20 16h0" stroke-width="2.6" stroke-linecap="round"/><rect x="1.500" y="4.500" width="18" height="7" rx="3.500"/>',
  labyrinth: '<path d="M7 3h14v18M17 21H3V3M7 3v10h6V7h4v10H7" stroke-linecap="round"/>',
};
function symbol(art) {
  const s = el("span", { className: "symbol" });
  s.innerHTML = `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${SYMBOLE[art]}</svg>`; // feste Texte aus diesem Modul
  return s;
}

function listeZeigen() {
  const li = heft.spiele.map((spiel, i) => {
    const def = SPIELE[spiel.art], istOffen = offen === spiel;
    const name = def.name;
    const kopf = el("button", {
      type: "button", className: "spielname", textContent: spiel.titel || name,
      onclick: () => {
        offen = istOffen ? null : spiel;
        listeZeigen();
        document.querySelectorAll("#spiele .spielname")[i].focus();
        if (offen) zeigeSeite(meldungen[i]?.seite);
      },
    });
    kopf.setAttribute("aria-expanded", String(istOffen));
    const knopf = (text, titel, tun, aus = false) => {
      const b = el("button", { type: "button", className: "klein", textContent: text, disabled: aus, onclick: tun, title: titel });
      b.setAttribute("aria-label", `${name}: ${titel}`);
      return b;
    };
    const schieben = (d) => () => {
      heft.spiele.splice(i, 1);
      heft.spiele.splice(i + d, 0, spiel);
      listeZeigen(); geaendert({ sofort: true });
      const zeile = document.querySelectorAll("#spiele > li")[i + d];
      (zeile.querySelectorAll(".klein:not(:disabled)")[d > 0 && i + d < heft.spiele.length - 1 ? 1 : 0]).focus();
      melden(`${name} ist jetzt an Stelle ${i + d + 1}.`);
    };
    const zeile = el("li", { className: istOffen ? "offen" : "" },
      symbol(spiel.art),
      el("div", { className: "spielkopf" }, kopf,
        knopf("↑", "nach oben", schieben(-1), i === 0),
        knopf("↓", "nach unten", schieben(1), i === heft.spiele.length - 1),
        knopf("×", "entfernen", () => entfernen(i))),
      el("p", { className: "fehler" }), el("p", { className: "hinweis" }));
    zeile.querySelector(".fehler").setAttribute("role", "alert");
    if (istOffen) {
      const form = el("form", { onsubmit: (e) => e.preventDefault() });
      form.setAttribute("aria-label", `${name} einstellen`);
      if (def.vorlagen) form.append(vorlagenWahl(def, spiel));
      form.append(...def.felder.map((f) => feld(f, spiel)));
      if (def.zufaellig) form.append(el("button", { type: "button", className: "leise", textContent: "Neu mischen", onclick: () => { spiel.seed = neuerSeed(); geaendert({ sofort: true }); } }));
      zeile.append(form);
    }
    return zeile;
  });
  $("spiele").replaceChildren(...li);
  $("leer").hidden = heft.spiele.length > 0;
  meldungenZeigen(true);
}

function entfernen(i) {
  const [weg] = heft.spiele.splice(i, 1);
  if (offen === weg) offen = null;
  listeZeigen(); geaendert({ sofort: true });
  const zurueck = $("zurueck");
  zurueck.hidden = false;
  zurueck.textContent = `${SPIELE[weg.art].name} wieder einfügen`;
  zurueck.onclick = () => {
    heft.spiele.splice(i, 0, weg);
    zurueck.hidden = true;
    listeZeigen(); geaendert({ sofort: true });
    document.querySelectorAll("#spiele .spielname")[i]?.focus();
  };
  zurueck.focus();
}

function alles() {
  $("titel").value = heft.titel;
  for (const k of ["deckblatt", "loesungen", "farbe"]) $(k).checked = heft[k];
  $("zurueck").hidden = true;
  meldungen = heftBauen(heft).meldungen;
  listeZeigen();
}

// ---------- Aufbau ----------
$("titel").oninput = (e) => { heft.titel = e.target.value; geaendert({ fertig: false }); };
for (const k of ["deckblatt", "loesungen", "farbe"]) $(k).onchange = (e) => { heft[k] = e.target.checked; geaendert({ sofort: true }); };

for (const [art, def] of Object.entries(SPIELE)) {
  $("hinzufuegen").append(el("li", {}, el("button", {
    type: "button",
    onclick: () => {
      if (heft.spiele.length >= 20) return melden("Mehr als 20 Spiele passen nicht in ein Heft. Entferne zuerst eines.");
      offen = neuesSpiel(art);
      heft.spiele.push(offen);
      $("zurueck").hidden = true;
      listeZeigen(); geaendert({ sofort: true });
      document.querySelector("#spiele .offen .spielname").focus();
      melden(`${def.name} hinzugefügt.`);
    },
  }, symbol(art), el("span", {}, el("strong", { textContent: def.name }), el("span", { textContent: def.kurz })))));
}
for (const [name, bauen] of Object.entries(HEFTE)) {
  $("vorlagen").append(el("button", {
    type: "button", className: "leise", textContent: name,
    onclick: () => {
      if (JSON.stringify(heft) !== letzteVorlage && !confirm(`Dein aktuelles Heft wird durch die Vorlage „${name}“ ersetzt. Fortfahren?`)) return;
      heft = bauen();
      for (const s of heft.spiele) if (SPIELE[s.art].zufaellig) s.seed = neuerSeed();
      letzteVorlage = JSON.stringify(heft);
      offen = null;
      alles(); geaendert({ sofort: true });
      zeigeSeite(0);
    },
  }));
}

$("pdf").onclick = async () => {
  if (!heft.spiele.length && !heft.deckblatt) return melden("Das Heft ist leer. Füge zuerst ein Spiel hinzu.");
  const { daten, meldungen: m } = heftBauen(heft);
  const falsch = m.findIndex((x) => x.fehler);
  if (falsch >= 0) {
    offen = heft.spiele[falsch];
    meldungen = m;
    listeZeigen();
    const ziel = (document.querySelector("#spiele .offen textarea") ?? document.querySelector("#spiele .offen input[type=number]"));
    ziel?.focus();
    return melden(`Bei „${SPIELE[offen.art].name}“ fehlt noch etwas. Die Erklärung steht direkt beim Spiel.`);
  }
  $("pdf").disabled = true;
  melden("PDF wird erstellt …");
  try {
    const pdf = await anSetzer("pdf", kopie(daten));
    const url = URL.createObjectURL(new Blob([pdf], { type: "application/pdf" }));
    const datei = daten.titel.replace(/[\\/:*?"<>|]/g, "").trim() || "Spieleheft";
    const a = el("a", { href: url, download: datei + ".pdf" });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    melden("PDF heruntergeladen. Beim Drucken „Tatsächliche Größe“ wählen, dann stimmen die Maße.");
  } catch (e) {
    console.error(e);
    melden("Das PDF konnte nicht erstellt werden. Prüfe deine Internetverbindung und versuche es noch einmal.");
  } finally {
    $("pdf").disabled = false;
    $("laden").hidden = true;
  }
};

$("teilen").onclick = async () => {
  const link = location.href.split("#")[0] + "#h=" + alsLink(heft);
  try {
    await navigator.clipboard.writeText(link);
    melden("Link kopiert. Er enthält das ganze Heft samt Namen und Listen, also nur an Leute schicken, die das sehen dürfen.");
  } catch {
    history.replaceState(null, "", link);
    melden("Kopieren ist hier nicht erlaubt. Der Link steht jetzt in der Adresszeile.");
  }
};

function ausAdresse() {
  const code = location.hash.match(/^#h=(.+)$/)?.[1];
  if (!code) return false;
  const h = ausLink(code);
  if (!h) { melden("Dieser Link ist unvollständig. Hier ist stattdessen das Beispielheft."); return false; }
  heft = h;
  offen = null;
  return true;
}
const ausLinkGeladen = ausAdresse();
alles();
if (ausLinkGeladen) { $("startbild").hidden = true; geaendert({ sofort: true }); }
addEventListener("hashchange", () => { if (ausAdresse()) { alles(); geaendert({ sofort: true }); } });
