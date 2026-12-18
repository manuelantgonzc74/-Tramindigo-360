import {references47,front47,bind47} from './notes47'
// Maquetación del libro impreso. La conversión de milímetros a puntos se comparte entre la vista
// previa y el PDF.
// El tamaño en pantalla puede variar sin cambiar los saltos de página del archivo.
import {trims47,check47,bundled47,system47,getFont47,leading47,choices47,marks47,single47} from './design47'
import {cover42} from './cover42'
import {heading} from './numbering'
import {extras4,clearMarks,roman4} from './edition4'
// SPDX-License-Identifier: GPL-3.0-only
import {PDFDocument} from 'pdf-lib'
import fontkit from '@pdf-lib/fontkit'
import serif from './manual/Lora.ttf?inline'
import sans from './manual/DM.ttf?inline'
import {download} from './publication'

const mm=72/25.4
const family=['Lora','DM Sans',...bundled47,...system47]
const sources=[serif,sans].map(src=>Uint8Array.from(atob(src.split(',')[1]),v=>v.charCodeAt(0)))
const tick=()=>new Promise(resolve=>setTimeout(resolve,0))
const faces=[]
async function fontFor(i,request){
 if(!faces[i]){
  const data=sources[i]||await getFont47(family[i],request)
  const face=new FontFace('Interior'+i,data)
  document.fonts.add(await face.load())
  faces[i]=face;sources[i]=data
 }
 return 'Interior'+i
}
// La vista previa y el PDF consumen las mismas filas en puntos tipográficos.
// La portada ilustrada y su reverso se insertan después de numerar el interior.
function layout(cfg,chapters,face){
 const {w,h,inside,outside,size,leading}=cfg
 const pages=[],width=w-inside-outside
 const ctx=document.createElement('canvas').getContext('2d')
 let foot,limit,page,y,prelim=true,offset=0,currentTitle=""
 function next(blank=false,opening=false){
  const x=pages.length%2?outside:inside
  foot=new Set();limit=h-20*mm
  page=[];pages.push(page);y=20*mm
  const odd=pages.length%2===1
  const align=where=>where==='outer'?(odd?'right':'left'):where
  if(!blank&&(!cfg.front||pages.length>1)&&cfg.numbers)put(cfg.roman&&prelim?roman4(pages.length):String(pages.length-offset),9,h-11*mm,align(cfg.folio))
  if(!blank&&!prelim&&(!opening||!cfg.skip)){
   const label=[cfg.header,cfg.title,cfg.author,currentTitle,odd?currentTitle:cfg.title,odd?cfg.title:cfg.author,odd?cfg.odd:cfg.header,''][cfg.kind]
   if(label){
    ctx.font='9px '+face
    let name=label.slice(0,120)
    while(name&&ctx.measureText(name+'…').width>width)name=name.slice(0,-1)
    put(name+(name!==label?'…':''),9,12*mm,align(cfg.align))
   }
  }
  function put(text,pt,base,align){
   ctx.font=pt+'px '+face
   const measured=ctx.measureText(text).width
   page.push({text,pt,x:x+(align==='center'?(width-measured)/2:align==='right'?width-measured:0),y:base})
  }
 }
 function block(str,pt,step,center=false,indent=0,align='left',leftInset=0,rightInset=0){
  const available=width-leftInset-rightInset
  if(available-indent<pt*3)throw Error('Reduce las sangrías de los preliminares o los márgenes del libro. Falta espacio para el texto.')
  if(align==='center'||align==='right')indent=0
  ctx.font=pt+'px '+face
  let line=''
  function draw(wrapped=false){
   // Reservar el pie antes de colocar la línea evita superponer texto.
   const ids=references47(line,cfg.notes)
   function rows(){
    ctx.font='9px '+face
    const out=[]
    for(const id of ids)if(!foot.has(id)){
     let row=''
     for(const ch of '['+id+'] '+cfg.notes[id].replace(/\s+/g,' ')){
      if(ctx.measureText(row+ch).width>width){out.push(row);row=''}
      row+=ch
     }
     out.push(row)
    }
    ctx.font=pt+'px '+face
    return out
   }
   let lines=ids.length?rows():[]
   if(y>limit-lines.length*12){next();ctx.font=pt+'px '+face;lines=ids.length?rows():[]}
   if(y>limit-lines.length*12)throw Error('Hay demasiadas notas en una línea. Divide el párrafo o amplía el formato.')
   if(ids.length){
    const x=pages.length%2?inside:outside
    limit-=lines.length*12
    for(const row of page)if(row.foot)row.y-=lines.length*12
    const prior=page.filter(r=>r.foot).length
    lines.forEach((text,i)=>page.push({text,x,pt:9,y:limit+12*(prior+i+1),foot:true}))
    ids.forEach(id=>foot.add(id))
    line=line.replace(/\[\^(\d{1,8})\]/g,(m,id)=>foot.has(id)?'['+id+']':m)
   }
   const x=(pages.length%2?inside:outside)+leftInset
   // El lienzo y el PDF consumen las mismas coordenadas. La última línea queda libre.
   if(line){
    const space=available-ctx.measureText(line).width
    if(align==='justify'&&wrapped&&line.includes(' ')){
     const words=line.split(' '),sizes=words.map(w=>ctx.measureText(w).width)
     const gap=(available-indent-sizes.reduce((a,b)=>a+b,0))/(words.length-1)
     let left=x+indent
     words.forEach((text,i)=>{page.push({text,pt,x:left,y});left+=sizes[i]+gap})
    }else page.push({text:line,pt,x:x+(center||align==='center'?space/2:align==='right'?space:indent),y})
   }
   indent=0;line='';y+=step
  }
  for(const token of str.normalize('NFC').trim().split(/\s+/)){
   const full=line?line+' '+token:token
   if(ctx.measureText(full).width<=available-indent){line=full;continue}
   if(line)draw(true)
   if(ctx.measureText(token).width<=available-indent){line=token;continue}
   const ref=token.match(/^(.*?)(\[\^\d{1,8}\].*)$/)
   if(ref&&ctx.measureText(ref[1]).width<=available-indent&&ctx.measureText(ref[2]).width<=available){
    line=ref[1];draw();line=ref[2];continue
   }
   for(const char of token){
    if(ctx.measureText(line+char).width>available-indent)draw()
    line+=char
   }
  }
  draw()
 }
 if(cfg.front){
  next();y=h*.36;block(cfg.title,24,32,true)
  if(cfg.author){y+=20;block(cfg.author,14,21,true)}
 }
 const extra=cfg.extra
 for(const c of extra.front){
  next();page.preKey=c.key
  block(c.title,18,24,true);y+=14
  const [left,first,right]=(c.indents||[0,0,0]).map(n=>n*10*mm)
  c.text.split('\n').forEach(s=>block(s,size,leading,false,first,'left',left,right))
 }
 const toc=[]
 if(cfg.toc){
  next();block('Índice',18,30,true)
  for(const c of chapters){
   if(y>h-20*mm)next()
   ctx.font='11px '+face
   let name=c.title.slice(0,180)
   while(name.length&&ctx.measureText(name).width>width-48)name=name.slice(0,-1)
   const x=pages.length%2?inside:outside
   page.push({text:name+(name===c.title?'':'…'),x,y,pt:11})
   const num={text:'',x:x+width-32,y,pt:11}
   page.push(num);toc.push(num);y+=19
  }
 }
 prelim=false
 for(const [i,c] of chapters.concat(extra.back).entries()){
  if(cfg.right&&pages.length%2)next(true)
  if(cfg.roman&&i===0)offset=pages.length
  if(toc[i])toc[i].text=String(pages.length+1-offset)
  currentTitle=c.title
  next(false,true);y=h*.20;block(c.title,19,26,cfg.titleCenter)
  if(cfg.ornament)block(cfg.ornament,14,21,true)
  y+=18
  const paras=c.paras||c.text.replace(/\r/g,'').trim().split('\n')
  paras.forEach((item,i)=>{
   const s=typeof item==='string'?item:item.text
   if(s.trim()==='[[SALTO]]'){next();return}
   const line=clearMarks(s)
   if(y+leading>h-20*mm&&ctx.measureText(line).width>width)next()
   if(line.trim()==='* * *')block(cfg.scene||line,size,leading,true);else block(line,size,leading,false,i?size*1.35:0,item.align)
  })
  if(c.notes4){y+=16;block('Notas',size,leading);block(String(c.notes4),9,12)}

 }
 return pages
}
async function makePDF(cfg,pages){
 const pdf=await PDFDocument.create()
 pdf.registerFontkit(fontkit)
 pdf.setTitle(cfg.title);pdf.setAuthor(cfg.author)
 const font=await pdf.embedFont(cfg.data)
 const supported=new Set(font.getCharacterSet())
 const missing=new Set()
 for(const rows of pages){
  const page=pdf.addPage([cfg.w,cfg.h])
  if(rows.cover)page.drawImage(await pdf.embedJpg(rows.cover.toDataURL('image/jpeg',0.96)),{x:0,y:0,width:cfg.w,height:cfg.h})
  for(const {text,x,y,pt} of [...rows].sort((a,b)=>a.y-b.y)){
   for(const char of text)if(!supported.has(char.codePointAt(0)))missing.add(char)
   if(missing.size)throw Error('La fuente no contiene «'+[...missing].slice(0,5).join('')+'». Prueba otra fuente o revisa esos símbolos.')
   page.drawText(text,{font,size:pt,x,y:cfg.h-y})
  }
 }
 return pdf.save()
}
// Conserva la alineación heredada incluso en bloques anidados y saltos manuales.
function paragraphs47(html,clean){
 const root=document.createElement('div'),out=[]
 root.innerHTML=clean(html)
 let row=null
 function visit(n,align){
  if(n.nodeType===3){
   const parts=n.data.replaceAll('\r','').split('\n')
   parts.forEach((part,i)=>{
    if(i||!row){row={text:'',align};out.push(row)}
    row.text+=part
   })
  }else if(n.nodeType===1){
   const block=n.matches('p,div,li,h2,h3,blockquote')
   if(block)row=null
   if(n.matches('br')){row={text:'',align};out.push(row);return}
   for(const child of n.childNodes)visit(child,n.style.textAlign||align)
   if(block)row=null
  }
 }
 visit(root,'left')
 return out
}
export function printBook({b,modal,esc,chapterText,clean,request,schedule}){
 modal('Compilar libro impreso',`<div id="print38">
 <div class="setup38">${front47(b,esc)}
 <label>Portada opcional · JPG o PNG, hasta 15 MiB<input id="cover38" type="file" accept="image/jpeg,image/png" style="max-width:100%"></label>
 <div><label><input type="checkbox" checked id="crop38"> Rellenar y recortar</label><button type="button" id="clear38">Quitar portada</button></div>
 <label><input type="checkbox" checked id="verso38"> Reverso en blanco para impresión a doble cara</label>
 <label>Título<input id="book38" value="${esc(b.title)}"></label>
 <label>Autor<input id="writer38" value="${esc(b.author||'')}"></label>
 <label>Formato<select id="size38">${trims47.map(v=>'<option>'+v.label+'</option>').join('')}</select></label>
 <small id="measure47"></small>
 <label>Tipografía<select id="face38">${family.map((v,i)=>'<option>'+v+(i>7?' · sistema':'')+'</option>').join('')}</select></label>
 <label>Fuente TTF local opcional<input id="ttf38" type="file" accept=".ttf"></label><small>Solo fuentes estáticas con licencia para incrustar. Hasta 8 MiB. La selección local dura esta sesión de impresión.</small><button type="button" id="resetFont38">Quitar TTF</button>
 <div><label>Cuerpo (pt)<input type="number" min="9" max="16" value="11" id="pt38"></label><label>Interlineado<select id="line38">${choices47(leading47,1.4)}</select></label></div>
 <div><label>Interior (mm)<input type="number" min="12" max="36" value="22" id="gutter38"></label><label>Exterior (mm)<input type="number" min="10" max="30" value="17" id="edge38"></label></div>
 <label><input type="checkbox" checked id="front38"> Portadilla</label>
 <label><input type="checkbox" checked id="right38"> Capítulos en página derecha</label>
 <label><input type="checkbox" checked id="num38"> Numerar páginas</label>
 <label><input type="checkbox" id="toc38"> Índice automático</label>
 <label><input type="checkbox" id="roman38"> Preliminares en romanos</label>
 <label>Posición del número<select id="folioPos38"><option value="center">Centro</option><option value="outer">Borde exterior</option><option value="left">Izquierda</option><option value="right">Derecha</option></select></label>
 <label>Encabezado<select id="headMode38"><option>Texto personalizado</option><option>Libro</option><option>Autor</option><option>Capítulo</option><option>Libro / capítulo</option><option>Autor / libro</option><option>Pares e impares</option><option>Ninguno</option></select></label>
 <label id="custom47">Texto o páginas pares<input id="header38" maxlength="90"></label>
 <label id="odd47">Páginas impares<input id="odd38" maxlength="90"></label>
 <label>Alineación del encabezado<select id="headPos38"><option value="center">Centro</option><option value="outer">Borde exterior</option><option value="left">Izquierda</option><option value="right">Derecha</option></select></label>
 <label><input type="checkbox" id="skip38"> Omitir en aperturas de capítulo</label>
 <label><input type="checkbox" checked id="center38"> Centrar títulos</label>
 <label>Adorno de capítulo<select id="ornament38">${choices47(marks47,'')}</select></label>
 <label>Separador de escena<select id="scene38">${choices47(marks47.slice(1),'* * *')}</select></label>
 <button type="button" id="persist38">Recordar diseño en esta novela</button>
 <small id="stored47" role="status"></small>
 <details open><summary>Capítulos incluidos</summary>${b.lists[0].map((c,i)=>'<label><input type="checkbox" checked data-include="'+i+'"> '+esc(heading(b,c,i))+'</label>').join('')}</details>
 <small>Interior de texto sin cubierta ni sangrado. Se unifica el formato de los párrafos. Comprueba las medidas de tu imprenta.</small>
 </div>
 <div class="viewer38"><div id="spread38"></div>
 <section><button type="button" id="back38">‹ Anterior</button><strong id="folio38"></strong><button type="button" id="next38">Siguiente ›</button></section>
 <section><button type="button" id="pair38">Dos páginas</button><button type="button" id="pdf38" class="primary">Exportar PDF</button></section>
 <small id="kdp47"></small><small role="status" id="hint38"></small></div></div>`)
 const root=document.querySelector('#print38'),q=id=>root.querySelector('#'+id+'38')
 const keys='size face pt line gutter edge front right num toc roman folioPos headMode header odd headPos skip center ornament scene'.split(' ')
 for(const k of keys){
  const el=q(k),v=b.print47?.[k]
  if(el.type==='checkbox'){if(typeof v==='boolean')el.checked=v}
  else if(typeof v==='string'&&v.length<=90){
   const initial=el.value
   el.value=v
   if(el.selectedIndex===-1||(el.type==='number'&&(!v||!el.validity.valid)))el.value=initial
  }
 }
 q('persist').onclick=()=>{
  if(!pages.length||localFace)return
  b.print47=Object.fromEntries(keys.map(k=>[k,q(k).type==='checkbox'?q(k).checked:q(k).value]))
  schedule();root.querySelector('#stored47').textContent='Diseño guardado sin portada ni selección de capítulos.'
 }
 let localFile,localFace,localData
 const forget=()=>{if(localFace)document.fonts.delete(localFace);localFace=localFile=localData=null}
 q('resetFont').onclick=()=>{q('ttf').value='';root.oninput()}
 let index=0,pair=false,cfg,pages=[],token=0,timer
 const exportBtn=q('pdf'),hint=q('hint')
 bind47(root,b,schedule,key=>{
  const target=pages.findIndex(p=>p.preKey===key)
  if(target>=0&&index!==target){index=target;draw()}
 })
 function draw(){
  const start=pair&&index?index-(index%2===0?1:0):index
  const stop=Math.min(pages.length,start+(pair&&start?2:1))
  q('back').disabled=start===0;q('next').disabled=stop===pages.length
  q('folio').textContent=(start+1)+(stop>start+1?'–'+stop:'')+' de '+pages.length
  q('back').onclick=()=>{index=Math.max(0,start-1);draw()}
  q('next').onclick=()=>{index=stop;draw()}
  const spread=q('spread');spread.replaceChildren()
  const scale=Math.min((spread.clientWidth-22)/(pair?2:1)/cfg.w,(spread.clientHeight-12)/cfg.h)
  for(let n=start;n<stop;n++){
   const canvas=document.createElement('canvas')
   canvas.width=cfg.w*2;canvas.height=cfg.h*2
   canvas.style.width=Math.max(1,cfg.w*scale)+'px'
   canvas.style.height=Math.max(1,cfg.h*scale)+'px'
   const ctx=canvas.getContext('2d')
   ctx.scale(2,2);ctx.fillStyle='#fff';ctx.fillRect(0,0,cfg.w,cfg.h)
   ctx.fillStyle='#111'
   if(pages[n].cover)ctx.drawImage(pages[n].cover,0,0,cfg.w,cfg.h)
   for(const row of pages[n]){
    ctx.font=row.pt+'px '+cfg.face
    ctx.fillText(row.text,row.x,row.y)
   }
   spread.append(canvas)
  }
  hint.textContent=pages[start].cover?"Portada · sin numerar":pages[start].verso?"Reverso de portada":pages.slice(start,stop).some(p=>!p.length)?'Página en blanco para comenzar el capítulo en el lado derecho.':'Vista previa del interior · '+pages.length+' páginas'
 }
 q('pair').onclick=()=>{pair=!pair;q('pair').textContent=pair?'Una página':'Dos páginas';if(pages.length)draw()}
 async function prepare(id,preKey){
  if(root.querySelector('.indent472 input:invalid')){hint.textContent='Revisa las sangrías de los preliminares.';return}
  try{
   const selected=[...root.querySelectorAll('[data-include]:checked')].map(el=>b.lists[0][+el.dataset.include])
   if(!selected.length)throw Error('Selecciona al menos un capítulo.')
   const trim=trims47[q('size').selectedIndex],w=trim.w*mm,h=trim.h*mm
   const num=k=>{const input=q(k);if(!input.value||!input.validity.valid)throw Error('Revisa el tamaño y los márgenes.');return +input.value}
   const size=num('pt'),font=q('face').selectedIndex
   const file=q('ttf').files[0]
   let face
   if(file!==localFile)forget()
   if(file){
    if(!localFace){
     if(file.size>8388608)throw Error('El archivo TTF supera los 8 MiB.')
     const data=single47(new Uint8Array(await file.arrayBuffer()))
     const loaded=await new FontFace('InteriorLocal'+id,data).load()
     if(id!==token)return
     document.fonts.add(loaded);localFile=file;localData=data;localFace=loaded
    }
    face=localFace.family
   }else{
    try{face=await fontFor(font,request)}catch{throw Error('No se pudo incrustar '+family[font]+'. Elige una fuente incluida o carga su TTF con permiso de incrustación.')}
   }
   if(id!==token)return
   cfg={notes:b.foot47,w,h,size,font,face,data:localData||sources[font],kind:q('headMode').selectedIndex,align:q('headPos').value,odd:q('odd').value,skip:q('skip').checked,folio:q('folioPos').value,titleCenter:q('center').checked,ornament:q('ornament').value,scene:q('scene').value,extra:extras4(b),header:q('header').value,toc:q('toc').checked,roman:q('roman').checked,leading:size*Number(q('line').value),inside:num('gutter')*mm,outside:num('edge')*mm,front:q('front').checked,right:q('right').checked,numbers:q('num').checked,title:q('book').value.trim()||b.title,author:q('writer').value.trim()}
   pages=layout(cfg,selected.map(c=>({title:heading(b,c,b.lists[0].indexOf(c)),paras:paragraphs47(c.body,clean),notes4:c.notes4})),face)
   root.querySelector('#kdp47').textContent=check47(trim,pages.length,cfg.inside/mm,!!q('cover').files.length)
   if(q('cover').files.length){
    const cover=await cover42(q('cover').files[0],w,h,q('crop').checked)
    if(id!==token)return
    if(q('verso').checked)pages.unshift(Object.assign([],{verso:true}))
    pages.unshift(Object.assign([],{cover}))
   }
   const focused=root.querySelector('.pre47 :focus')
   const target=focused?.closest('[data-indent472]')?.dataset.indent472||focused?.dataset.pre47||preKey
   index=target?Math.max(0,pages.findIndex(p=>p.preKey===target)):0
   draw();exportBtn.disabled=false;q('persist').disabled=!!localFace
  }catch(e){if(id===token){pages=[];hint.textContent=e.message}}
 }
 q('clear').onclick=()=>{q('cover').value='';root.oninput()}
 root.oninput=event=>{
  const preKey=event?.target?.closest('[data-indent472]')?.dataset.indent472||event?.target?.dataset.pre47
  const trim=trims47[q('size').selectedIndex]
  root.querySelector('#measure47').textContent=trim.w.toFixed(2)+' × '+trim.h.toFixed(2)+' mm'
  root.querySelector('#kdp47').textContent=''
  root.querySelector('#stored47').textContent=''
  q('persist').disabled=true
  const kind=q('headMode').selectedIndex
  root.querySelector('#custom47').hidden=kind!==0&&kind!==6
  root.querySelector('#odd47').hidden=kind!==6
  q('face').disabled=!(!q('ttf').files.length)
  q('resetFont').disabled=!q('ttf').files.length
  for(const key of ['crop','clear','verso'])q(key).disabled=!q('cover').files.length
  clearTimeout(timer);pages=[];q('spread').replaceChildren();q('folio').textContent=''
  q('back').disabled=q('next').disabled=exportBtn.disabled=true
  hint.textContent='Maquetando…'
  const id=++token;timer=setTimeout(()=>prepare(id,preKey),220)
 }
 exportBtn.onclick=async()=>{
  const id=token
  exportBtn.disabled=true;hint.textContent='Creando el PDF…'
  try{
   await tick()
   if(id!==token)return
   const data=await makePDF(cfg,pages)
   if(id!==token)return
   download(cfg.title+(pages[0].cover?' - con portada.pdf':' - interior.pdf'),data,'application/pdf')
   hint.textContent='PDF generado. Comprueba el archivo antes de enviarlo a imprimir.'
  }catch(e){if(id===token)hint.textContent=e.message}
  finally{if(id===token)exportBtn.disabled=false}
 }
 const observer=new ResizeObserver(()=>{if(pages.length)draw()})
 observer.observe(q('spread'))
 root.closest('dialog').addEventListener('close',()=>{token++;clearTimeout(timer);observer.disconnect();forget()},{once:true})
 root.oninput()
}
