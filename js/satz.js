// Kapselt Typst (WebAssembly): Daten hinein, PDF oder SVG heraus. Läuft im Worker und in Node.
import initCompiler, { TypstCompilerBuilder } from "../vendor/typst_ts_web_compiler.mjs";
import initRenderer, { TypstRenderer } from "../vendor/typst_ts_renderer.mjs";

export const SCHRIFTEN = ["Heftschrift-Regular", "Heftschrift-Bold", "PlaywriteAT-Regular"];

export async function satzStarten({ compilerWasm, rendererWasm, schriften, vorlage }) {
  await Promise.all([initCompiler({ module_or_path: compilerWasm }), initRenderer({ module_or_path: rendererWasm })]);
  const bau = new TypstCompilerBuilder();
  bau.set_dummy_access_model();
  for (const s of schriften) await bau.add_raw_font(s);
  const compiler = await bau.build();
  const renderer = new TypstRenderer();
  compiler.add_source("/heft.typ", vorlage);

  const setzen = (daten, format) => {
    compiler.map_shadow("/data.json", new TextEncoder().encode(JSON.stringify(daten)));
    const e = compiler.compile("/heft.typ", null, format, 3);
    if (!e.result) throw new Error(e.diagnostics?.map((x) => `${x.range} ${x.message}`).join("\n") || "Satzfehler");
    compiler.reset(); // Zwischenspeicher begrenzen
    return e.result;
  };
  return {
    pdf: (daten) => setzen(daten, "pdf"),
    svg: (daten) => {
      const sitzung = renderer.session_from_artifact(setzen(daten, "vector"), "vector");
      try { return { svg: renderer.svg_data(sitzung), seiten: sitzung.pages_info.page_count }; }
      finally { sitzung.free(); }
    },
  };
}
