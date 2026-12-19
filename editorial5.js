// SPDX-License-Identifier: GPL-3.0-only
// Comprobación de EPUB 3 sin conexión. El contenido XML se inspecciona solo
// en documentos inertes. No se inserta HTML del libro ni se visitan enlaces.
import {unzipSync} from 'fflate'
import './editorial5.css'
const MiB=1024*1024
const maxFile=32*MiB
const decode=new TextDecoder('utf-8',{fatal:true})
const epubNS='http://www.idpf.org/2007/ops'
const elements=(doc,name)=>Array.from(doc.getElementsByTagNameNS('*',name))
const value=(el,key)=>el?.getAttribute(key)?.trim()||''
const fail=message=>{throw Error(message)}
function resolve5(path,ref){
 if(!ref)return null
 const [file,id]=ref.split('#')
 const stack=path.split('/')
 if(file){
  stack.pop()
  for(const part of decodeURIComponent(file).split('/')){
   if(part==='..'){if(!stack.length)return null;stack.pop()}
   else if(part!=='.'&&part)stack.push(part)
  }
 }
 return {name:stack.join('/'),id:decodeURIComponent(id||'')}
}

// Se limitan el directorio y los bytes declarados antes de descomprimir.
// Se omiten imágenes, audio y fuentes. Nunca se crean archivos en disco.
function extract5(bytes){
 if(bytes.length<58||bytes.length>maxFile)fail('Se requiere un EPUB de hasta 32 MiB.')
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.length)
 if(view.getUint32(0,true)!==0x04034b50||view.getUint16(8,true)!==0||
    view.getUint16(26,true)!==8||view.getUint16(28,true)!==0||
    decode.decode(bytes.subarray(30,38))!=='mimetype')fail('El primer archivo debe ser mimetype sin compresión ni campos adicionales.')
 const names=new Set()
 let requested=0,packed=0
 const xml=unzipSync(bytes,{filter:entry=>{
  const {name,size,originalSize,compression}=entry
  if(!name||names.size>=2500||name.length>500||names.has(name)||name.startsWith('/')||name.includes('\\')||
   /[\u0000-\u001f:]/.test(name)||name.split('/').some(s=>s==='.'||s==='..'))fail('Ruta duplicada o no admitida. Máximo 2500 entradas.')
  names.add(name)
  if(name!=='mimetype'&&!/\.(?:opf|html|xhtml|xml)$/i.test(name))return false
  requested+=originalSize;packed+=size
  if(![0,8].includes(compression)||compression===0&&size!==originalSize||packed>bytes.length||
     requested>24*MiB||originalSize>4*MiB)fail('Compresión o tamaño no admitido. Máximo 4 MiB por documento y 24 MiB de texto.')
  return true
 }})
 if(!xml.mimetype||decode.decode(xml.mimetype)!=='application/epub+zip')fail('El tipo de archivo EPUB no es válido.')
 return {xml,names}
}
export async function inspectEpub5(bytes,alive=()=>true){
 const {xml,names}=extract5(bytes)
 let tags=0,issues=0,external=0,pages=0
 const notes=[],seen=new Map(),refs=[]
 function warn(s){
  issues++
  if(notes.length<40)notes.push(s.slice(0,220))
 }
 function parse(file,root){
  if(!xml[file])fail('Falta un documento del libro o el formato no es compatible.')
  const source=decode.decode(xml[file])
  if(/<!ENTITY|<!DOCTYPE(?!\s+html\s*>)/i.test(source))fail('No se procesan definiciones de entidades ni DTD externas.')
  tags+=(source.match(/</g)||[]).length
  if(tags>180000)fail('El documento tiene demasiadas etiquetas para esta revisión rápida.')
  const doc=new DOMParser().parseFromString(source,'application/xml')
  if(doc.documentElement.localName!==root||doc.getElementsByTagName('parsererror').length)fail('XML no válido en '+file.slice(0,150))
  return doc
 }
 const container=parse('META-INF/container.xml','container')
 const path=value(elements(container,'rootfile')[0],'full-path')
 const opf=parse(path,'package')
 if(!value(opf.documentElement,'version').startsWith('3.'))fail('Esta comprobación admite EPUB 3.')
 const metadata=elements(opf,'metadata')[0]
 if(!metadata)fail('No se encontraron metadatos del libro.')
 for(const [tag,label] of [['title','título'],['language','idioma'],['identifier','identificador']]){
  const nodes=Array.from(metadata.getElementsByTagNameNS('http://purl.org/dc/elements/1.1/',tag))
  if(!nodes.some(n=>n.textContent.trim()))warn('Falta el '+label+' en los metadatos.')
 }
 const key=value(opf.documentElement,'unique-identifier')
 if(!key||!elements(metadata,'identifier').some(el=>value(el,'id')===key))warn('El identificador principal no se corresponde con su referencia.')
 if(!elements(metadata,'meta').some(el=>value(el,'property')==='dcterms:modified'&&el.textContent.trim()))warn('Falta la fecha de modificación.')
 const manifest=elements(opf,'manifest')[0],spine=elements(opf,'spine')[0]
 if(!manifest||!spine)fail('Falta el manifiesto o el orden de lectura.')
 const items=new Map(),docs=new Map(),nav=new Set()
 for(const item of elements(manifest,'item')){
  const id=value(item,'id'),type=value(item,'media-type'),ref=value(item,'href')
  if(!id||items.has(id)||!type)warn('Hay un recurso sin identificación, repetido o sin tipo.')
  const resolved=resolve5(path,ref)
  if(!resolved||!names.has(resolved.name)){warn('Recurso ausente en el manifiesto · '+ref);continue}
  items.set(id,type)
  if(type==='application/xhtml+xml')docs.set(resolved.name,id)
  if(value(item,'properties').split(/\s+/).includes('nav'))nav.add(resolved.name)
 }
 const order=elements(spine,'itemref')
 if(!order.length)warn('Orden de lectura vacío.')
 for(const el of order)if(!items.has(value(el,'idref')))warn('El orden de lectura apunta a un recurso inexistente.')
 if(nav.size!==1||!docs.has([...nav][0]))warn('Se requiere exactamente un índice de navegación XHTML.')
 let until=performance.now()+24
 for(const file of docs.keys()){
  if(performance.now()>until){
   await new Promise(r=>setTimeout(r,0))
   if(!alive())return
   until=performance.now()+24
  }
  const doc=parse(file,'html'),ids=new Set()
  seen.set(file,ids);pages++
  if(!elements(doc,'title')[0]?.textContent.trim()||!elements(doc,'body')[0])warn('Falta el título o el cuerpo · '+file)
  if(nav.has(file)&&!elements(doc,'nav').some(n=>n.getAttributeNS(epubNS,'type')?.split(/\s+/).includes('toc')&&elements(n,'a').some(a=>value(a,'href'))))warn('No se encontró un índice con enlaces · '+file)
  for(const el of doc.getElementsByTagName('*')){
   const id=value(el,'id')
   if(id){if(ids.has(id))warn('Identificador repetido · '+file+'#'+id);ids.add(id)}
   if(el.localName==='img'&&!el.hasAttribute('alt'))warn('Imagen sin atributo alt · '+file)
   if(!['img','a','link'].includes(el.localName))continue
   const ref=value(el,el.localName==='img'?'src':'href')
   if(!ref&&el.localName==='a'&&id)continue
   if(/^(?:https?:|mailto:|tel:|\/\/)/i.test(ref)){external++;continue}
   if(ref.length>1000||refs.length>=16000)fail('Demasiados enlaces o direcciones excesivamente largas.')
   const end=resolve5(file,ref)
   if(!end||!names.has(end.name))warn('Enlace o imagen sin destino · '+file+' → '+ref)
   else if(end.id)refs.push(end)
  }
 }
 for(const {name,id} of refs)if(seen.has(name)&&!seen.get(name).has(id))warn('Destino interno ausente · '+name+'#'+id)
 return {issues,notes,external,pages}
}

// Referencias en pulgadas por página de interior para tapa blanda KDP.
// La cifra final depende del papel elegido y de la plantilla de la imprenta.
const stock5=[
 ['Tinta negra · papel blanco',0.002252],
 ['Tinta negra · papel crema',0.0025],
 ['Color estándar · papel blanco',0.002252],
 ['Color prémium · papel blanco',0.002347]
]
export function spineWidth5(pages,stock){
 if(!Number.isInteger(pages)||pages<24||pages>828||!Number.isInteger(stock)||!stock5[stock])return null
 const count=pages+pages%2
 const inches=count*stock5[stock][1]
 return {count,inches,mm:25.4*inches}
}
export function editorial5({d,modal}){
 modal('Verificar EPUB y calcular lomo','<div id="editorial5"><div><h3>Revisión local · EPUB 3</h3>'+
 '<p>Comprueba el paquete, metadatos, índice, orden de lectura, enlaces internos y atributo alt de imágenes. Ningún archivo se envía a Internet.</p>'+
 '<label>Libro EPUB · máximo 32 MiB<input type="file" accept=".epub,application/epub+zip" id="readE5"></label>'+
 '<div id="reportE5" role="status"></div><small>Control básico de EPUB 3 en UTF-8. No sustituye a EPUBCheck ni comprueba la accesibilidad completa o los enlaces externos.</small></div>'+
 '<div><h3>Lomo · Tapa blanda</h3><label>Páginas del PDF interior<input type="number" min="24" max="828" step="1" placeholder="Ej. 320" id="pagesE5"></label>'+
 '<label>Tinta y papel<select id="stockE5">'+stock5.map(([name])=>'<option>'+name+'</option>').join('')+'</select></label>'+
 '<div id="widthE5" role="status"></div><small>Estimación para KDP. Incluye las páginas en blanco y excluye la cubierta. Verifica límites de páginas, grosor y medidas finales con la plantilla de tu imprenta.</small></div></div>')
 const root=d.querySelector('#editorial5'),get=id=>root.querySelector('#'+id+'E5')
 const pages=get('pages'),stock=get('stock'),file=get('read'),report=get('report')
 pages.oninput=stock.onchange=()=>{
  const result=spineWidth5(pages.valueAsNumber,stock.selectedIndex)
  if(!result){get('width').textContent='Escribe un número entero de 24 a 828.';return}
  const {count,inches,mm}=result
  get('width').textContent=mm.toFixed(2).replace('.',',')+' mm · '+inches.toFixed(4).replace('.',',')+' pulgadas · '+count+' páginas'+(count===pages.valueAsNumber?'':' (redondeo a par)')+(count<80?' · Evita texto en el lomo.':'')
 }
 let generation=0
 file.onchange=async()=>{
  const id=++generation
  const active=()=>id===generation&&root.isConnected&&d.open
  const book=file.files[0]
  if(!book){report.replaceChildren();return}
  if(book.size>maxFile){report.textContent='El máximo admitido es de 32 MiB.';return}
  report.textContent='Comprobando el libro…'
  try{
   const bytes=new Uint8Array(await book.arrayBuffer())
   if(!active())return
   const result=await inspectEpub5(bytes,active)
   if(!active()||!result)return
   const {notes,external,pages,issues}=result
   report.textContent=pages+' documentos XHTML · '+issues+' avisos · '+external+' enlaces externos sin verificar.'
   if(issues>notes.length)report.append(' Se muestran los primeros '+notes.length+'.')
   for(const note of notes){const item=document.createElement('p');item.textContent=note;report.append(item)}
  }catch(e){
   if(active())report.textContent='No se pudo verificar el EPUB. '+String(e.message).slice(0,180)
  }
 }
}
