// Prepara el documento para WebView2. Comprime el módulo del editor y entrega una página que lo
// descomprime al cargar.
// Devuelve un error si falta el módulo esperado o se supera el límite de tamaño.
package main

import (
	"bytes"
	"compress/gzip"
	"encoding/base64"
	"errors"
	"strings"
)

// WebView2 NavigateToString has a 2 MiB limit. Compress the embedded module
// after substituting the per-session token. No network or temporary HTML.
func webviewPage(page string) (string, error) {
	const open = `<script type="module">`
	prefix, tail, ok := strings.Cut(page, open)
	source, suffix, end := strings.Cut(tail, "</script>")
	if !ok || !end {
		return "", errors.New("No se encontró el editor integrado.")
	}
	var buf bytes.Buffer
	z := gzip.NewWriter(&buf)
	if _, err := z.Write([]byte(source)); err != nil {
		return "", err
	}
	if err := z.Close(); err != nil {
		return "", err
	}
	out := prefix + open + `
 try {
 const raw=Uint8Array.from(atob("` + base64.StdEncoding.EncodeToString(buf.Bytes()) + `"),c=>c.charCodeAt(0));
 const module=document.createElement("script");
 module.type="module";
 module.textContent=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
 document.head.append(module);
 } catch {document.getElementById("app").textContent="No se pudo abrir el editor. Actualiza WebView2."}
 </script>` + suffix
	if len(out) >= 2<<20 {
		return "", errors.New("La página excede el límite de WebView2.")
	}
	return out, nil
}
