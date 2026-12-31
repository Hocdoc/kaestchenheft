import { readFileSync as lesen } from "node:fs";
import { gunzipSync } from "node:zlib";
import { satzStarten, SCHRIFTEN } from "../js/satz.js";
const datei = (p) => lesen(new URL("../" + p, import.meta.url));
export const starten = () => satzStarten({
  compilerWasm: gunzipSync(datei("vendor/typst_ts_web_compiler_bg.wasm.gz")),
  rendererWasm: gunzipSync(datei("vendor/typst_ts_renderer_bg.wasm.gz")),
  schriften: SCHRIFTEN.map((s) => new Uint8Array(datei(`fonts/${s}.ttf`))),
  vorlage: datei("typst/heft.typ").toString(),
});
