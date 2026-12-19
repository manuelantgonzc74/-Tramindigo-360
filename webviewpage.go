// Prepara el documento para WebView2. Comprime el módulo del editor y entrega una página que lo
// descomprime al cargar.
// Devuelve un error si falta el módulo esperado o se supera el límite de tamaño.
package main

import (
	"bytes"
	"compress/gzip"
	"encoding/base64"
	"errors"
	"strconv"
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

// El documento inicial de Windows contiene solo los estilos, la marca y el cargador.
// El módulo viaja después en fragmentos autenticados, sin servidor ni HTML temporal.
func startupPage46(page, key string) (string, string, error) {
	const open = `<script type="module">`
	prefix, tail, ok := strings.Cut(page, open)
	module, suffix, end := strings.Cut(tail, "</script>")
	if !ok || !end || module == "" || len(key) != 64 {
		return "", "", errors.New("El editor de Windows está incompleto.")
	}
	payload := base64.StdEncoding.EncodeToString([]byte(module))
	loader := `<script>
 (() => {
 const token="` + key + `";
 const splash=document.getElementById("splash45");
 const api=(name,value={})=>window.plumaAPI(token,name,value);
 function fail(){
  if(!splash?.isConnected)return;
  splash.querySelector("small").textContent="El inicio está tardando. Si persiste, cierra y vuelve a abrir. También tienes el modo compatible en Inicio.";
 }
 const timer=setTimeout(fail,30000);
 async function start(){
  for(let n=0;n<150&&!window.plumaAPI;n++)await new Promise(resolve=>setTimeout(resolve,30));
  await new Promise(resolve=>setTimeout(resolve,0));
  const chunks=[];
  for(let i=0;i<` + strconv.Itoa((len(payload)+chunk46-1)/chunk46) + `;i++){
    const part=await api("startupChunk46",i);
    if(typeof part!=="string"||part.length===0)throw Error();
    chunks.push(part);
  }
  const raw=Uint8Array.from(atob(chunks.join("")),c=>c.charCodeAt(0));
  const script=document.createElement("script");
  script.type="module";
  script.textContent=new TextDecoder("utf-8",{fatal:true}).decode(raw);
  script.onerror=fail;
  const observer=new MutationObserver(()=>{
    if(splash.isConnected)return;
    clearTimeout(timer);observer.disconnect();
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
     if(document.querySelector("#text") && !document.querySelector("#repair"))
      api("painted46").catch(()=>{});
     else if(document.querySelector("#repair"))api("repairPainted5").catch(()=>{});
    }));
  });
  observer.observe(document.body,{childList:true});
  document.head.append(script);
 }
 start().catch(fail);
 })()
 </script>`
	shell := prefix + strings.Replace(suffix, "</body>", loader+"</body>", 1)
	if len(shell) >= 900000 || !strings.Contains(shell, "startupChunk46") {
		return "", "", errors.New("La pantalla inicial supera el tamaño permitido.")
	}
	return shell, payload, nil
}

const chunk46 = 128 * 1024

func readChunk46(source string, index int) (string, error) {
	if index < 0 || index >= (len(source)+chunk46-1)/chunk46 {
		return "", errors.New("Fragmento inválido")
	}
	return source[index*chunk46 : min(len(source), (index+1)*chunk46)], nil
}
