// Genera los diccionarios comprimidos y convierte la salida de Vite en editor.html.
// Los archivos incrustados por Go deben estar actualizados antes de compilar el núcleo.
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { build } from "vite";
import "./voicePack502.mjs";

// El diccionario se empaqueta en el editor para funcionar sin red.
const data = ["aff", "dic"].map((ext) =>
  readFileSync("diccionario/index." + ext, "utf8").replaceAll("\r\n", "\n"),
);
writeFileSync(
  "es.txt",
  gzipSync(JSON.stringify(data), { level: 9 }).toString("base64"),
);
for(const code of ["DO","ES","MX","AR","UY","CU","PR"]){
 const data=["aff","dic"].map(ext=>readFileSync("diccionario/regional/es_"+code+"."+ext,"utf8").replaceAll("\r\n","\n"));
 writeFileSync("es-"+code+".txt",gzipSync(JSON.stringify(data),{level:9}).toString("base64"))
}
await build();

// WebView2 recibe una sola página con el código, estilos y fuentes incorporados.
const read = (file) => readFileSync("dist/" + file, "utf8");
let html = read("index.html");
const script = html.match(/<script[^>]+src="\/([^"]+)"[^>]*><\/script>/);
const sheet = html.match(/<link rel="stylesheet"[^>]+href="\/([^"]+)"[^>]*>/);
if (!script || !sheet) throw Error("No se encontraron los recursos de Vite");
const css = read(sheet[1]).replace(
  /url\(["']?\/(assets\/[\w.-]+\.(woff2?))["']?\)/g,
  (_, file, type) =>
    "url(data:font/" +
    type +
    ";base64," +
    readFileSync("dist/" + file).toString("base64") +
    ")",
);
html = html.replace("__LOGO45__", "data:image/png;base64,"+readFileSync("icono.png").toString("base64"))
  .replace(
    script[0],
    () => '<script type="module">' + read(script[1]) + "</script>",
  )
  .replace(sheet[0], () => "<style>" + css + "</style>");
writeFileSync("editor.html", html);
