// SPDX-License-Identifier: GPL-3.0-only
// La ficha amplía una nota existente. El texto no se duplica al etiquetar,
// abrir en otro panel o desvincular un capítulo.
import './research5.css'
import {numberAt} from './numbering'

const maxText=1024*1024
const limits={source:1200,quote:12000,tags:400,chapter:256}
const validRef=r=>!!r&&Object.entries(limits).every(([k,max])=>typeof r[k]==='string'&&r[k].length<=max)
export const validResearch5=b=>b.lists[4].every(n=>n.research5==null||validRef(n.research5))
const key=v=>v.normalize('NFC').toLocaleLowerCase('es').trim()
const uid=()=>Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')

// Solo se admiten contenedores locales reconocibles. Se excluyen listas
// de reproducción, páginas web y enlaces que podrían resolver recursos remotos.
export function media5(name,bytes){
 const at=(offset,signature)=>[...signature].every((v,i)=>bytes[i+offset]===v.charCodeAt(0))
 const ext=name.toLowerCase().split('.').at(-1)
 if(ext==='wav'&&at(0,'RIFF')&&at(8,'WAVE'))return 'audio/wav'
 if(ext==='mp3'&&(at(0,'ID3')||bytes[0]===255&&(bytes[1]&224)===224))return 'audio/mpeg'
 if(ext==='ogg'&&at(0,'OggS'))return 'audio/ogg'
 if(ext==='webm'&&at(0,'\x1a\x45\xdf\xa3'))return 'video/webm'
 if(['mp4','m4a'].includes(ext)&&at(4,'ftyp'))return ext==='mp4'?'video/mp4':'audio/mp4'
 return ''
}

export function research5({b,d,modal,esc,schedule,render,go}){
 if(!validResearch5(b)){
  modal('Biblioteca de investigación','<p>Hay referencias incompletas. Verifica los datos de la novela antes de continuar.</p>')
  return
 }
 const notes=b.lists[4],chapters=b.lists[0]
 const caption=i=>numberAt(chapters[i],i)+' · '+(chapters[i].title||'Sin título')
 const positions=new Map(chapters.map((c,i)=>[c.id4,i]))
 const linked=n=>n?.research5?.chapter?(positions.get(n.research5.chapter)??-1):-1
 modal('Biblioteca de investigación',`<div id="res5">
  <div class="rsBar"><button type="button" class="primary" id="rsNew">+ Nueva ficha</button>
   <button type="button" id="rsText">Importar TXT o MD</button>
   <input type="file" id="rsUpload" accept=".txt,.md" hidden>
   <button type="button" id="rsPlay">Abrir audio o vídeo</button>
   <input type="file" id="rsLocal" accept=".mp3,.wav,.ogg,.m4a,.webm,.mp4" hidden>
  </div>
  <small>Las fichas se guardan en Notas. Importa texto UTF-8 de hasta 1 MiB. El audio y el vídeo se reproducen localmente y no se guardan en la novela.</small>
  <div id="rsNotice" role="status"></div>
  <div class="rsColumns">
   <div class="rsIndex">
    <label>Buscar en las notas<input type="search" id="rsFind" placeholder="Título, texto, cita, fuente o etiqueta"></label>
    <label>Mostrar<select id="rsScope"><option>Fichas de investigación</option><option>Capítulo actual</option>
      <option>Todas las notas</option><option>Enlaces pendientes</option></select></label>
    <div id="rsTotal"></div><div id="rsList"></div>
    <div class="rsBar" id="rsPager"><button type="button" id="rsPrev">Anterior</button><button type="button" id="rsNext">Siguiente</button></div>
   </div>
   <div class="rsPanel">
    <div id="rsPreview" hidden><div class="rsBar"><b id="rsFile"></b><button type="button" id="rsStop">Cerrar multimedia</button></div>
      <div id="rsPlayer"></div></div>
    <div id="rsEdit">
     <div class="rsPair"><label>Título<input id="rsTitle" maxlength="240" placeholder="Ej. El puerto en el siglo XIX"></label>
      <label>Capítulo<select id="rsChapter"></select></label></div>
     <label>Fuente o referencia<input id="rsSource" maxlength="1200" placeholder="Autor, obra, página, minuto o URL de consulta"></label>
     <label>Etiquetas<input id="rsTags" maxlength="400" placeholder="Navegación, historia, lugares…"></label>
     <label>Texto de la nota<textarea id="rsBody" placeholder="Escribe tus apuntes o importa un archivo de texto."></textarea></label>
     <div class="rsBar"><button type="button" id="rsCopy">Usar selección como cita</button><small>Selecciona un fragmento de la nota.</small></div>
     <label>Cita textual<textarea id="rsQuote" maxlength="12000" placeholder="Transcripción o pasaje de la fuente"></textarea></label>
     <div class="rsBar"><button type="button" class="primary" id="rsSave">Guardar ficha</button>
      <button type="button" id="rsGo">Ir al capítulo</button>
      <button type="button" id="rsRemove">Quitar de la biblioteca</button></div>
     <small id="rsState" role="status"></small>
    </div>
   </div>
  </div></div>`)
 const $=id=>d.querySelector('#rs'+id)
 const root=d.querySelector('#res5')
 const setNotice=s=>{
  $('Notice').textContent=s
  if(s)$('Notice').scrollIntoView({block:'nearest'})
 }
 let selected=null,dirty=false,offset=0,resource='',version=0,mediaVersion=0,changed=false
 const active=()=>d.open&&root.isConnected
 const discard=()=>!dirty||confirm('¿Descartar los cambios sin guardar en esta ficha?')
 const size=30
 function showList(reset=true){
  if(reset)offset=0
  const mode=$('Scope').selectedIndex,term=key($('Find').value)
  const rows=notes.filter(n=>{
   const r=n.research5
   if(mode!==2&&!r||mode===1&&linked(n)!==b.index||mode===3&&(!r.chapter||linked(n)>=0))return false
   return !term||[n.title,r?.tags,r?.source,r?.quote,n.body].some(v=>v&&key(v).includes(term))
  })
  if(offset>=rows.length)offset=0
  $('Total').textContent=rows.length? (offset+1)+'–'+Math.min(rows.length,offset+size)+' de '+rows.length:'Sin resultados'
  $('Pager').hidden=rows.length<=size
  $('Prev').disabled=offset===0
  $('Next').disabled=offset+size>=rows.length
  const page=rows.slice(offset,offset+size)
  $('List').innerHTML=page.map((n,i)=>{
   const r=n.research5,j=linked(n)
   const info=!r?'Nota sin ficha':j>=0?caption(j):r.chapter?'Capítulo no disponible':'General'
   return '<button type="button" data-ref="'+i+'" aria-pressed="'+(selected===n)+'"><b>'+esc(n.title)+'</b><small>'+esc(info)+'</small>'+
    (r?.tags?'<span>'+esc(r.tags)+'</span>':'')+'</button>'
  }).join('')||'<small>Prueba con «Todas las notas» para añadir una ficha a una nota existente.</small>'
  $('List').onclick=e=>{
   const btn=e.target.closest('[data-ref]')
   if(btn&&discard())load(page[+btn.dataset.ref])
  }
 }
 function load(n=null,imported=null){
  ++version
  selected=n
  const r=n?.research5,fields=$('Chapter')
  fields.innerHTML='<option value="-1">General · sin capítulo</option>'+chapters.map((_,i)=>'<option value="'+i+'">'+esc(caption(i))+'</option>').join('')
  const j=r?linked(n):b.index
  // No reasignar en silencio si el capítulo se encuentra en la papelera.
  if(j<0&&r?.chapter){fields.add(new Option('Capítulo no disponible','-2'));fields.value='-2'}
  else fields.value=String(j)
  $('Title').value=n?.title??imported?.title??''
  $('Source').value=r?.source??imported?.source??''
  $('Body').value=n?.body??imported?.body??''
  $('Quote').value=r?.quote??''
  $('Tags').value=r?.tags??''
  $('Remove').hidden=!r
  dirty=!!imported
  $('Go').disabled=j<0
  $('State').textContent=imported?'Texto importado. Guarda la ficha para conservarlo.':r?'Ficha guardada.':n?'Al guardar, esta nota pasará a la biblioteca.':'Nueva ficha sin guardar.'
  setNotice('')
  showList(false)
 }
 function touch(){
  ++version
  dirty=true
  $('State').textContent='Cambios sin guardar.'
  $('Go').disabled=+$('Chapter').value<0
 }
 // El atajo guarda la ficha abierta sin invocar la descarga del navegador.
 root.onkeydown=e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&!e.shiftKey){
   e.preventDefault()
   if(dirty)$('Save').click()
  }
 }
 $('Edit').oninput=touch
 $('Find').oninput=()=>showList()
 $('Scope').onchange=()=>showList()
 $('Prev').onclick=()=>{offset-=size;showList(false)}
 $('Next').onclick=()=>{offset+=size;showList(false)}
 $('New').onclick=()=>{if(discard()){load();$('Title').focus()}}
 $('Copy').onclick=()=>{
  const area=$('Body'),t=area.value.slice(area.selectionStart,area.selectionEnd)
  if(!t.trim()||t.length>limits.quote)return setNotice('Selecciona entre 1 y 12 000 caracteres de la nota.')
  if($('Quote').value&&!confirm('¿Sustituir la cita actual por el fragmento seleccionado?'))return
  $('Quote').value=t
  setNotice('');touch()
 }
 $('Save').onclick=()=>{
  const title=$('Title').value.trim(),j=+$('Chapter').value
  if(!title){$('Title').focus();return setNotice('Escribe un título para identificar la ficha.')}
  const c=chapters[j]
  const id=c?(c.id4||uid()):j===-2?selected.research5.chapter:''
  const r={source:$('Source').value.trim(),tags:$('Tags').value.trim(),quote:$('Quote').value,chapter:id}
  if(!validRef(r))return setNotice('Revisa la longitud de los campos y el capítulo seleccionado.')
  if(c){c.id4=id;positions.set(id,j)}
  const n=selected??{note:''}
  Object.assign(n,{title,body:$('Body').value,research5:r})
  if(!selected)notes.push(n)
  changed=true
  schedule()
  $('Scope').selectedIndex=0;$('Find').value=''
  offset=Math.floor(notes.filter(e=>e.research5).indexOf(n)/size)*size
  load(n)
  $('List').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
 }
 $('Remove').onclick=()=>{
  if(!selected?.research5||!discard()||!confirm('¿Quitar la fuente, la cita, las etiquetas y el enlace? El título y el texto de la nota se conservarán.'))return
  delete selected.research5
  changed=true;schedule()
  load(notes.find(n=>n.research5))
  setNotice('Ficha retirada. La nota sigue en la novela.')
 }
 $('Go').onclick=()=>{
  const i=+$('Chapter').value
  if(!chapters[i]||!discard())return
  changed=false
  stop()
  d.close();go(i)
 }
 // Evitar que una lectura lenta sustituya una ficha ya editada.
 $('Text').onclick=()=>$('Upload').click()
 $('Upload').onchange=async e=>{
  const file=e.target.files[0]
  e.target.value=''
  if(!file)return
  if(!/\.(md|txt)$/i.test(file.name)||file.size>maxText)return setNotice('Elige un archivo TXT o MD de hasta 1 MiB.')
  const rev=++version
  try{
   const body=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())
   if(!active()||rev!==version)return
   if(body.includes('\0'))throw Error()
   if(discard())load(null,{title:file.name.replace(/\.[^.]+$/,'').slice(0,240),source:file.name.slice(0,1200),body})
  }catch{if(active()&&rev===version)setNotice('No se pudo importar el texto. Comprueba que esté en UTF-8.')}
 }
 // El reproductor y su URL se destruyen con el diálogo. Ningún dato
 // multimedia ni ruta de archivo pasa a los metadatos del proyecto.
 function stop(){
  ++mediaVersion
  const player=root.querySelector('#rsPlayer')
  const el=player.firstElementChild
  if(el){el.onerror=null;el.pause();el.removeAttribute('src');el.load();el.remove()}
  if(resource)URL.revokeObjectURL(resource)
  resource=''
  root.querySelector('#rsPreview').hidden=true
 }
 $('Stop').onclick=stop
 $('Play').onclick=()=>$('Local').click()
 $('Local').onchange=async e=>{
  const file=e.target.files[0]
  e.target.value=''
  if(!file)return
  stop()
  const rev=mediaVersion
  const fail=()=>{if(active()&&mediaVersion===rev){stop();setNotice('Formato no compatible con este sistema. Prueba MP3, WAV, OGG, M4A, WebM o MP4.')}}
  try{
   const type=media5(file.name,new Uint8Array(await file.slice(0,16).arrayBuffer()))
   if(!active()||rev!==mediaVersion)return
   if(!type)return fail()
   const el=document.createElement(type.split('/')[0])
   if(!el.canPlayType(type))return fail()
   resource=URL.createObjectURL(file.slice(0,file.size,type))
   el.controls=true;el.preload='metadata';el.onerror=fail;el.src=resource
   $('Player').replaceChildren(el)
   $('File').textContent=file.name
   $('Preview').hidden=false
   setNotice('')
  }catch{fail()}
 }
 const guard=e=>{
  if(!active()||e.type==='click'&&!e.target.closest('[data-a=close]'))return
  if(!discard()){e.preventDefault();e.stopImmediatePropagation()}
 }
 d.addEventListener('cancel',guard)
 d.addEventListener('click',guard,true)
 d.addEventListener('close',()=>{
  stop()
  d.removeEventListener('cancel',guard)
  d.removeEventListener('click',guard,true)
  if(changed&&!d.open){
   const scroll=document.querySelector('.scroll')?.scrollTop
   render()
   const pane=document.querySelector('.scroll')
   if(pane&&scroll!=null)pane.scrollTop=scroll
  }
 },{once:true})
 load(notes.find(n=>linked(n)===b.index)??notes.find(n=>n.research5))
}
