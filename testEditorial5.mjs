// SPDX-License-Identifier: GPL-3.0-only
// EPUB pequeños producidos en memoria. Se comprueba navegación entre documentos,
// errores de empaquetado, contenido activo tratado como datos y medición del lomo.
import {build} from 'vite'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {zipSync,strToU8} from 'fflate'
import {readFileSync} from 'node:fs'
const result=await build({logLevel:'silent',build:{write:false,lib:{entry:'editorial5.js',name:'tools5',formats:['iife']}}})
const {output}=Array.isArray(result)?result[0]:result
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
try{
 const p=await browser.newPage({viewport:{width:1280,height:800}})
 const errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 const requests=[]
 await p.route('**/*',r=>{requests.push(r.request().url());return r.abort()})
 await p.setContent('<dialog></dialog>')
 await p.addStyleTag({content:readFileSync('style.css','utf8')})
 await p.addStyleTag({content:output.find(r=>r.fileName.endsWith('.css')).source})
 await p.addScriptTag({content:output.find(r=>r.type==='chunk').code})
 await p.evaluate(()=>{
  const d=document.querySelector('dialog')
  const modal=(t,h)=>{d.innerHTML='<section><h2>'+t+'</h2></section><form>'+h+'</form>';d.showModal()}
  tools5.editorial5({d,modal})
 })
 await p.fill('#pagesE5','319')
 assert.match(await p.innerText('#widthE5'),/18,30 mm.*320 páginas/)
 await p.selectOption('#stockE5',{index:1})
 assert.match(await p.innerText('#widthE5'),/20,32 mm/)
 await p.fill('#pagesE5','1000')
 assert.match(await p.innerText('#widthE5'),/24 a 828/)
 const files={
  mimetype:[strToU8('application/epub+zip'),{level:0}],
  'META-INF/container.xml':strToU8('<container><rootfiles><rootfile full-path="OEBPS/book.opf"/></rootfiles></container>'),
  'OEBPS/book.opf':strToU8('<package xmlns:dc="http://purl.org/dc/elements/1.1/" version="3.0" unique-identifier="work"><metadata><dc:title>El faro</dc:title><dc:identifier id="work">abc</dc:identifier><dc:language>es</dc:language><meta property="dcterms:modified">2026-12-19T10:00:00Z</meta></metadata><manifest><item id="a" media-type="application/xhtml+xml" href="contents.xhtml" properties="nav"/><item id="b" media-type="application/xhtml+xml" href="chapter.xhtml"/></manifest><spine><itemref idref="b"/></spine></package>'),
  'OEBPS/contents.xhtml':strToU8('<html xmlns:epub="http://www.idpf.org/2007/ops"><head><title>Índice</title></head><body><nav epub:type="toc"><a href="chapter.xhtml#start">Uno</a></nav></body></html>'),
  'OEBPS/chapter.xhtml':strToU8('<html><head><title>Uno</title></head><body id="start">Luz de luna</body></html>')
 }
 const inspect=async buffer=>{
  await p.setInputFiles('#readE5',{name:'prueba.epub',mimeType:'application/epub+zip',buffer:Buffer.from(buffer)})
  await p.waitForFunction(()=>!/Comprobando/.test(document.querySelector('#reportE5').textContent))
  return p.innerText('#reportE5')
 }
 assert.match(await inspect(zipSync(files)),/2 documentos XHTML · 0 avisos/)
 const report=await inspect(zipSync({...files,'OEBPS/chapter.xhtml':strToU8('<html><head><title>Uno</title></head><body><img src="https://example.com/image"/><a href="missing.xhtml">Ir</a></body></html>')}))
 assert.match(report,/sin atributo alt/)
 assert.match(report,/sin destino/)
 assert.match(report,/Destino interno ausente/)
 assert.match(await inspect(zipSync({...files,'OEBPS/chapter.xhtml':strToU8('<!DOCTYPE html [<!ENTITY a "x">]><html/>')})),/entidades/)
 assert.match(await inspect(zipSync({...files,'large.xml':new Uint8Array(4200000)})),/tamaño no admitido/)
 assert.match(await inspect(zipSync({...files,'../oops.xml':strToU8('abc')})),/Ruta duplicada/)
 assert.match(await inspect(strToU8('incompleto')),/No se pudo verificar/)
 if(process.env.EPUB5)assert.match(await inspect(readFileSync(process.env.EPUB5)),/· 0 avisos/)
 await p.setViewportSize({width:390,height:760})
 assert(await p.locator('dialog').evaluate(n=>n.scrollWidth<=n.clientWidth+1))
 assert.deepEqual(errors,[])
 assert.deepEqual(requests,[])
 console.log('Verificación local EPUB y cálculo de lomo comprobados.')
}finally{await browser.close()}
