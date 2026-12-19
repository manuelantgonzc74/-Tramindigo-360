// SPDX-License-Identifier: GPL-3.0-only
// Herramientas locales. Nunca se interpretan HTML, rutas ni URL del archivo bibliográfico.
import {narrator502,defaultVoice502} from './readVoice502'
import {familyTree5,validHouses5} from './family5'
import {download} from './publication'
import {scriptFile,blocks} from './script46'
const str=(v,n)=>typeof v==='string'&&v.length<=n
export function validLab(b){
 return validHouses5(b)&&(b.sources46==null||Array.isArray(b.sources46)&&b.sources46.length<=2000&&b.sources46.every(x=>x&&['title','author','year','publication','doi'].every(k=>str(x[k],600))))&&
 b.lists[0].every(c=>(c.script46==null||str(c.script46,250000))&&(c.voiceDraft46==null||str(c.voiceDraft46,60000)))
}
const truncate=x=>typeof x==='string'?x.replace(/\s+/g,' ').trim().slice(0,600):''
function source(x){
 const title=truncate(x?.title)
 if(!title)return null
 const author=Array.isArray(x.author)?truncate(x.author.slice(0,12).map(a=>truncate(a?.literal)||[truncate(a?.family),truncate(a?.given)].filter(Boolean).join(', ')).filter(Boolean).join(' · ')):''
 const date=x.issued?.['date-parts']?.[0]?.[0]
 const year=Number.isInteger(date)&&date>0&&date<=9999?String(date):'s. f.'
 return {title,author,year,publication:truncate(x['container-title'])||truncate(x.publisher),doi:truncate(x.DOI)}
}
export function lab({b,d,modal,esc,editor,range,schedule,request,file,files,chapterText,pending}){
 const c=b.lists[0][b.index]
 const q=s=>d.querySelector(s)
 const button=(id,label)=>'<button type="button" id="'+id+'">'+label+'</button>'
 const set=(id,fn)=>q('#'+id).onclick=fn
 const tabs=['Fuentes y Zotero','Árbol familiar','Guion','Voz','Sincronización']
 let cleanup=()=>{}
 const slot=()=>q('#pane46')
 const note=s=>{q('#hint46').textContent=s}
 modal('Taller de autor','<div id="lab46"><div class="row46">'+tabs.map((x,i)=>button('tab46'+i,x)).join('')+'</div><div id="pane46"></div><p role="status" id="hint46"></p></div>')
 function show(i){
  cleanup();cleanup=()=>{}
  tabs.forEach((_,j)=>q('#tab46'+j).classList.toggle('primary',i===j))
  note('');slot().replaceChildren()
  ;[sources,tree,script,voice,sync][i]()
 }
 tabs.forEach((_,i)=>set('tab46'+i,()=>show(i)))
 d.addEventListener('close',()=>cleanup(),{once:true})
 // Conserva el punto de inserción original y no reemplaza una selección inadvertidamente.
 function insert(text){
  if(!editor?.isConnected||!text.trim())return note('Abre el manuscrito y coloca el cursor en el capítulo.')
  if(!range||!editor.contains(range.commonAncestorContainer)){
   range=document.createRange();range.selectNodeContents(editor)
  }
  range.collapse(false);d.close();editor.focus()
  const sel=getSelection();sel.removeAllRanges();sel.addRange(range)
  if(!document.execCommand('insertText',false,text))alert('No se pudo insertar. El original sigue en el taller.')
 }
 function sources(){
  const items=b.sources46||[]
  slot().innerHTML='<h3>Biblioteca de fuentes</h3><p>En Zotero selecciona las referencias, elige Exportar y usa CSL JSON. Importa la copia aquí. Hasta 5 MiB y 2.000 fuentes por novela.</p><div class="row46"><input type="file" hidden id="csl46" aria-label="Importar CSL JSON" accept=".json,application/json"><button type="button" id="import46">Importar CSL JSON</button>'+button('bib46','Exportar bibliografía')+'</div><input type="search" id="find46" placeholder="Buscar autor, título o año" aria-label="Buscar fuentes"><div id="list46"></div>'
  const root=q('#list46')
  const ref=x=>[x.author||'Anónimo','('+x.year+')',x.title,x.publication,x.doi].filter(Boolean).join('. ')
  set('bib46',()=>download('Bibliografía.txt',items.map(ref).sort((a,b)=>a.localeCompare(b)).join('\n\n')))
  function draw(){
   root.replaceChildren()
   q('#bib46').disabled=!items.length
   const term=q('#find46').value.toLowerCase()
   const results=items.filter(x=>ref(x).toLowerCase().includes(term))
   for(const x of results.slice(0,50)){
    const row=document.createElement('div');row.className='card46'
    row.innerHTML='<strong>'+esc(x.title)+'</strong><p>'+esc([x.author,x.year,x.publication,x.doi].filter(Boolean).join(' · '))+'</p>'+button('cite46','Insertar cita')+button('reference46','Insertar referencia')+button('remove46','Quitar')
    for(const el of row.querySelectorAll('button'))el.removeAttribute('id')
    const [cite,full,remove]=row.querySelectorAll('button')
    cite.onclick=()=>insert('('+(x.author||x.title)+', '+x.year+')')
    full.onclick=()=>insert(ref(x))
    remove.onclick=()=>{if(confirm('¿Quitar esta referencia de la biblioteca? Las citas insertadas se conservan.')){items.splice(items.indexOf(x),1);schedule();draw()}}
    root.append(row)
   }
   note(results.length+' fuentes encontradas'+(results.length>50?' · Se muestran 50. Afina la búsqueda.':''))
  }
  q('#find46').oninput=draw
  set('import46',()=>q('#csl46').click())
  q('#csl46').onchange=async e=>{
   const f=e.target.files[0];e.target.value=''
   if(!f)return
   try{
    if(f.size>5242880)throw Error()
    const data=JSON.parse((await f.text()).replace(/^\uFEFF/,''))
    if(!root.isConnected||!d.open)return
    if(!Array.isArray(data)||data.length>2000)throw Error()
    const key=x=>JSON.stringify(x.doi?['doi',x.doi.toLowerCase()]:[x.author,x.year,x.title,x.publication])
    const known=new Set(items.map(key))
    const fresh=[]
    for(const entry of data){
     const s=source(entry)
     if(!s||known.has(key(s)))continue
     known.add(key(s));fresh.push(s)
    }
    if(fresh.length+items.length>2000)throw Error()
    if(fresh.length){items.push(...fresh);b.sources46=items;schedule()}
    q('#find46').value='';draw()
    note(fresh.length+' añadidas · '+(data.length-fresh.length)+' duplicadas o sin título.')
   }catch{if(root.isConnected)note('No se pudo importar. Comprueba el formato CSL JSON y los límites.')}
  }
  draw()
 }
 // Los enlaces se guardan con los mismos identificadores que el mapa de relaciones.
 function tree(){
  familyTree5(slot(),b,schedule,note)
 }
 function script(){
  slot().innerHTML='<h3>Guion · '+esc(c.title)+'</h3><p>Borrador independiente del manuscrito. Elige el tipo de línea y usa Intro para continuar. Las líneas sin marca tras un personaje son diálogo.</p><div class="row46" id="tools46"></div><div class="cols46"><textarea spellcheck="true" aria-label="Texto del guion" id="screen46" maxlength="250000"></textarea><div id="preview46"></div></div><div class="row46">'+button('copy46','Traer texto del capítulo')+button('fountain46','Fountain')+button('fdx46','Final Draft · FDX')+'</div>'
  const box=q('#screen46')
  box.value=c.script46||''
  const preview=()=>{
   const rows=blocks(box.value)
   q('#preview46').innerHTML=rows.slice(0,800).map(([k,t])=>'<div class="s46'+k.replace(' ','')+'">'+esc(t)+'</div>').join('')
   note(rows.filter(([k])=>k==='Scene Heading').length+' escenas · '+rows.filter(([k])=>k==='Dialogue').length+' líneas de diálogo'+(rows.length>800?' · Vista previa de las primeras 800 líneas.':''))
  }
  let timer
  cleanup=()=>clearTimeout(timer)
  box.oninput=()=>{c.script46=box.value;schedule();clearTimeout(timer);timer=setTimeout(preview,130)}
  for(const [name,mark] of [['Escena','.'],['Acción','!'],['Personaje','@'],['Acotación','()'],['Diálogo',''],['Transición','>']]){
   const el=document.createElement('button');el.type='button';el.textContent=name
   el.onclick=()=>{
    const start=box.selectionStart?box.value.lastIndexOf('\n',box.selectionStart-1)+1:0
    const line=box.value.slice(start).split('\n',1)[0]
    const clean=line.replace(/^[.!@>]/,'').replace(/^\((.*)\)$/,'$1')
    const text=mark==='()'?'('+clean+')':mark+clean
    if(box.value.length-line.length+text.length>250000)return note('Límite de 250.000 caracteres.')
    box.focus();box.setRangeText(text,start,start+line.length,'end')
    if(mark==='()')box.selectionStart=box.selectionEnd=start+text.length-1
    box.oninput()
   };q('#tools46').append(el)
  }
  set('copy46',()=>{
   const text=chapterText(c)
   if(text.length>250000)return note('El texto excede los 250.000 caracteres.')
   if(!box.value||confirm('¿Reemplazar el borrador de guion con el texto del capítulo?')){box.value=text;box.oninput()}
  })
  for(const ext of ['fdx','fountain'])set(ext+'46',()=>box.value.trim()?scriptFile(box.value,ext):note('Escribe una escena primero.'))
  preview()
 }
 function voice(){
  slot().innerHTML='<h3>Dictado y lectura</h3><p>Coloca el cursor en el recuadro. En Windows pulsa Windows + H. En macOS activa Dictado en Teclado y usa su atajo. En Linux usa tu herramienta de dictado.</p><p>El reconocimiento depende del sistema y podría enviar audio a su proveedor. Comprueba sus ajustes antes de dictar.</p><textarea id="voice46" aria-label="Borrador de voz" maxlength="60000"></textarea><div class="row46">'+button('paste46','Insertar en el capítulo')+button('speak46','Leer en voz alta')+button('stop46','Detener')+'</div><p>Lee el borrador o, si está vacío, el capítulo. Usa la voz incluida para el idioma de la interfaz. En Herramientas → Leer en voz alta puedes elegir otras voces para el manuscrito.</p>'
  const box=q('#voice46')
  box.value=c.voiceDraft46||''
  box.oninput=()=>{c.voiceDraft46=box.value;schedule()}
  set('paste46',()=>insert(box.value))
  // El borrador usa la misma síntesis local que el lector, aunque el sistema
  // no ofrezca voces. Al cambiar de apartado se destruye el motor.
  let text='',offset=0
  const narrator=narrator502(request,speak,()=>note('Leyendo el texto…'),()=>note('No se pudo reproducir la voz.'))
  cleanup=()=>narrator.close()
  function speak(){
   if(offset>=text.length)return note('Fin de la lectura.')
   let end=Math.min(offset+190,text.length)
   if(end<text.length){
    const boundary=text.lastIndexOf(' ',end)
    if(boundary>offset)end=boundary+1
    if(/[\uD800-\uDBFF]/.test(text[end-1]))end--
   }
   const part=text.slice(offset,end)
   offset=end
   narrator.play(part,defaultVoice502(),1)
  }
  set('stop46',()=>{narrator.stop();note('Lectura detenida.')})
  set('speak46',()=>{
   text=(box.value.trim()||chapterText(c)).replace(/\s+/gu,' ').trim()
   offset=0
   narrator.stop()
   if(!text)return note('No hay texto que leer.')
   note('Preparando voz…');speak()
  })
  box.focus()
 }
 function sync(){
  slot().innerHTML='<h3>Carpeta sincronizada</h3><p>1. Guarda el archivo en una carpeta sincronizada por tu proveedor. Márcalo como disponible sin conexión.</p><p>2. Antes de cambiar de equipo, cierra el proyecto y espera a que el proveedor termine de sincronizar en ambos equipos.</p><p>3. Abre el mismo archivo en el otro equipo. Evita editarlo simultáneamente. Si hay diferencias, guarda otra copia y compara antes de elegir.</p><div class="card46"><strong>'+esc(file?.split(/[\\/]/).pop()||'Biblioteca local · sin archivo externo')+'</strong><p id="state46" role="status"></p></div><div class="row46">'+button('check46','Comprobar archivo')+button('as46','Guardar como copia')+button('open46','Abrir archivo')+'</div><p>Se comprueba el archivo en este equipo. Tramíndigo no recibe credenciales ni comprueba el servidor del proveedor.</p>'
  const state=q('#state46')
  async function check(){
   if(!file)return
   state.textContent='Comprobando…'
   try{
    const result=await request('docCheck46')
    state.textContent=result==='same'?(pending()?'Hay cambios pendientes de guardar.':'La copia local coincide con el último archivo leído o guardado.'):result==='changed'?'El archivo cambió en el disco. Guarda tus cambios con otro nombre.':'No se puede leer el archivo. Conserva una copia aparte.'
   }catch{state.textContent='No se pudo verificar el archivo.'}
  }
  q('#check46').disabled=!file
  set('check46',check);check()
  set('as46',()=>{d.close();files('as')})
  set('open46',()=>{d.close();files('open')})
 }
 show(0)
}
