// Erzeugt bilder/start-*.svg neu. Nötig nach Änderungen am Reiseheft oder an der Druckvorlage.
import { writeFileSync } from "node:fs";
import { starten } from "./node-satz.mjs";
import { HEFTE, heftBauen } from "../js/spiele.js";
const satz = await starten();
const { daten } = heftBauen(HEFTE.Reiseheft());
const leer = { ...daten, loesungen: [] };
const einzeln = [{ ...leer, seiten: [] }, ...[0, 1].map((i) => ({ ...leer, deckblatt: false, ersteSeite: i + 2, seiten: [daten.seiten[i]] }))];
einzeln.forEach((d, i) => {
  const { svg } = satz.svg(d);
  writeFileSync(new URL(`../bilder/start-${i + 1}.svg`, import.meta.url), svg.replace(/<script[\s\S]*?<\/script>/g, ""));
});
