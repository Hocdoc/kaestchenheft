import { satzStarten, SCHRIFTEN } from "./satz.js";

const holen = async (pfad, fortschritt) => {
  const a = await fetch(new URL("../" + pfad, import.meta.url));
  if (!a.ok) throw new Error(`${pfad}: ${a.status}`);
  if (!fortschritt || !a.body) return new Uint8Array(await a.arrayBuffer());
  const teile = [];
  let geladen = 0;
  for (const leser = a.body.getReader(); ;) {
    const { done, value } = await leser.read();
    if (done) break;
    teile.push(value);
    fortschritt((geladen += value.length));
  }
  return new Uint8Array(await new Blob(teile).arrayBuffer());
};
// Manche Server entpacken .gz schon selbst, daher am Inhalt erkennen.
const entpacken = async (b) => (b[0] === 0x1f && b[1] === 0x8b
  ? new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer())
  : b);

const COMPILER_GROESSE = 10_767_645;
let bereit;
const starten = () => (bereit ??= (async () => {
  const [compilerWasm, rendererWasm, vorlage, ...schriften] = await Promise.all([
    holen("vendor/typst_ts_web_compiler_bg.wasm.gz", (n) => postMessage({ fortschritt: Math.min(1, n / COMPILER_GROESSE) })).then(entpacken),
    holen("vendor/typst_ts_renderer_bg.wasm.gz").then(entpacken),
    holen("typst/heft.typ").then((b) => new TextDecoder().decode(b)),
    ...SCHRIFTEN.map((s) => holen(`fonts/${s}.ttf`)),
  ]);
  return satzStarten({ compilerWasm, rendererWasm, schriften, vorlage });
})().catch((e) => { bereit = undefined; throw e; }));

onmessage = async ({ data: { id, art, daten } }) => {
  try {
    const satz = await starten();
    postMessage({ id, ergebnis: satz[art](daten) });
  } catch (e) {
    postMessage({ id, fehler: String(e?.message ?? e) });
  }
};
