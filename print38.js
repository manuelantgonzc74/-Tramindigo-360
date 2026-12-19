import {references47,front47,bind47} from './notes47'
// Maquetación del libro impreso. La conversión de milímetros a puntos se comparte entre la vista
// previa y el PDF.
// El tamaño en pantalla puede variar sin cambiar los saltos de página del archivo.
import {trims47,check47,bundled47,system47,getFont47,leading47,choices47,marks47,single47} from './design47'
import {cover42} from './cover42'
import {heading} from './numbering'
import {extras4,clearMarks,roman4} from './edition4'
// SPDX-License-Identifier: GPL-3.0-only
import {PDFDocument, rgb} from 'pdf-lib'
import {fit5,lines5,templates5,ornaments5} from './printFlow5.mjs'
import './printFlow5.css'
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
 const {w,h,size,leading}=cfg
 let {inside,outside,top,bottom}=cfg
 let width=w-inside-outside,sectionHeader=''
 const pages=[]
 const ctx=document.createElement('canvas').getContext('2d')
 let foot,limit,page,y,prelim=true,offset=0,currentTitle=""
 function next(blank=false,opening=false){
  const x=pages.length%2?outside:inside
  foot=new Set();limit=h-bottom
  page=[];pages.push(page);y=top
  const odd=pages.length%2===1
  const align=where=>where==='outer'?(odd?'right':'left'):where
  if(!blank&&(!cfg.front||pages.length>1)&&cfg.numbers)put(cfg.roman&&prelim?roman4(pages.length):String(pages.length-offset),9,h-11*mm,align(cfg.folio))
  if(!blank&&!prelim&&(!opening||!cfg.skip)){
   const label=sectionHeader||[cfg.header,cfg.title,cfg.author,currentTitle,odd?currentTitle:cfg.title,odd?cfg.title:cfg.author,odd?cfg.odd:cfg.header,''][cfg.kind]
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
  const measure=s=>ctx.measureText(s).width
  const lines=lines5(str,available,indent,measure,cfg.hyph && !center && pt===size)
  let line=''
  // Componer y reservar las notas ANTES de elegir el salto del párrafo permite
  // trasladar las llamadas junto a sus líneas y evita sumar dos veces una misma nota.
  const refs=lines.map(s=>references47(s,cfg.notes))
  const noteRows=new Map()
  function rows(id){
   if(!noteRows.has(id)){
    ctx.font='9px '+face
    const text='['+id+'] '+cfg.notes[id].replace(/\s+/g,' ')
    noteRows.set(id,lines5(text,width,0,measure,false))
    ctx.font=pt+'px '+face
   }
   return noteRows.get(id)
  }
  function capacity(first){
   let last=limit,n=0
   const seen=new Set(foot)
   for(let i=first;i<lines.length;i++){
    for(const id of refs[i])if(!seen.has(id)){last-=rows(id).length*12;seen.add(id)}
    if(y+n*step>last)break
    n++
   }
   return n
  }
  function draw(wrapped,ids){
   if(ids.length){
    const x=pages.length%2?inside:outside
    const extra=ids.filter(id=>!foot.has(id)).flatMap(rows)
    limit-=extra.length*12
    for(const row of page)if(row.foot)row.y-=extra.length*12
    const prior=page.filter(r=>r.foot).length
    extra.forEach((text,i)=>page.push({text,x,pt:9,y:limit+12*(prior+i+1),foot:true}))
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
  for(let first=0;first<lines.length;){
   const fresh=y===top && !foot.size
   const count=fit5(lines.length-first,capacity(first),fresh,cfg.protect)
   if(!count && fresh)throw Error('Hay demasiadas notas en una línea. Divide el párrafo o amplía el formato.')
   for(let i=0;i<count;i++){
    line=lines[first]
    draw(first<lines.length-1,refs[first])
    first++
   }
   if(first<lines.length){next();ctx.font=pt+'px '+face}
  }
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
   if(y>h-bottom)next()
   ctx.font='11px '+face
   let name=c.title.slice(0,180)
   while(name.length&&ctx.measureText(name).width>width-48)name=name.slice(0,-1)
   const x=pages.length%2?inside:outside
   page.push({text:name+(name===c.title?'':'…'),x,y,pt:11})
   const num={text:'',x:x+width-42,y,pt:11}
   page.push(num);toc.push(num);y+=19
  }
 }
 prelim=false
 for(const [i,c] of chapters.concat(extra.back).entries()){
  const section=c.section||{}
  inside=section.inside||cfg.inside
  outside=section.outside||cfg.outside
  width=w-inside-outside
  top=section.top||cfg.top
  bottom=section.bottom||cfg.bottom
  sectionHeader=section.header||''
  if(cfg.right&&pages.length%2)next(true)
  if(cfg.roman&&i===0)offset=pages.length
  if(section.number)offset=pages.length+1-section.number
  if(toc[i])toc[i].text=String(pages.length+1-offset)
  currentTitle=c.title
  next(false,true);page.chapter5=c.source;y=Math.max(top,h*cfg.opening);block(c.title,cfg.titleSize,cfg.titleSize+7,cfg.titleCenter)
  if(cfg.motif){
   if(y+20>limit)next()
   page.art={x:(pages.length%2?inside:outside)+width/2-60,y:y-9}
   y+=20
  }
  if(cfg.ornament)block(cfg.ornament,14,21,true)
  if(c.picture){
   // Encajar la ilustración dentro de la caja de texto, sin deformarla ni tapar el pie.
   const side=Math.min(width,h*.25,150)
   if(y+side>limit)next()
   page.picture={x:(pages.length%2?inside:outside)+(width-side)/2,y,side,canvas:c.picture}
   y+=side
  }
  y+=18
  const paras=c.paras||c.text.replace(/\r/g,'').trim().split('\n')
  paras.forEach((item,i)=>{
   const s=typeof item==='string'?item:item.text
   if(s.trim()==='[[SALTO]]'){next();return}
   const line=clearMarks(s)
   if(line.trim()==='* * *'){block(cfg.scene||line,size,leading,true);return}
   const quote=cfg.styles && item.kind==='BLOCKQUOTE'
   const heading=cfg.styles && ['H2','H3'].includes(item.kind)
   const pt=heading?cfg.headingSize:quote?cfg.quoteSize:size
   const inset=quote?cfg.inset:0
   const first=i && !quote && !heading?cfg.indent:0
   const align=cfg.justify && (!item.align || item.align==='left')?'justify':item.align
   if(heading && y+pt+6>limit)next()
   block(line,pt,heading?pt+6:pt*leading/size,false,first,align,inset,inset)
   y+=cfg.after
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
 // Sangre exterior y vertical de 1/8 de pulgada. La caja de corte excluye
 // la banda de encuadernación y alterna de lado en páginas pares e impares.
 const bleed=cfg.bleed,W=cfg.w+bleed,H=cfg.h+2*bleed
 for(const [n,rows] of pages.entries()){
  const page=pdf.addPage([W,H]),dx=n%2?bleed:0
  if(bleed){
   page.setTrimBox(dx,bleed,cfg.w,cfg.h)
   page.setBleedBox(0,0,W,H)
  }
  if(cfg.paper&&!rows.verso)page.drawRectangle({x:0,y:0,width:W,height:H,color:rgb(...cfg.paper.map(v=>v/255))})
  if(rows.art)page.drawSvgPath(cfg.motif,{x:dx+rows.art.x,y:H-bleed-rows.art.y})
  if(rows.picture){
   const {canvas,x,y,side}=rows.picture
   const img=await pdf.embedJpg(canvas.toDataURL('image/jpeg',0.96))
   page.drawImage(img,{x:x+dx,y:H-bleed-y-side,width:side,height:side})
  }
  if(rows.cover)page.drawImage(await pdf.embedJpg(rows.cover.toDataURL('image/jpeg',0.96)),{x:0,y:0,width:W,height:H})
  for(const {text,x,y,pt} of [...rows].sort((a,b)=>a.y-b.y)){
   for(const char of text)if(!supported.has(char.codePointAt(0)))missing.add(char)
   if(missing.size)throw Error('La fuente no contiene «'+[...missing].slice(0,5).join('')+'». Prueba otra fuente o revisa esos símbolos.')
   page.drawText(text,{font,size:pt,x:x+dx,y:H-bleed-y})
  }
 }
 return pdf.save()
}
// Conserva la alineación heredada incluso en bloques anidados y saltos manuales.
function paragraphs47(html,clean){
 const root=document.createElement('div'),out=[]
 root.innerHTML=clean(html)
 let row=null
 function visit(n,align,kind){
  if(n.nodeType===3){
   const parts=n.data.replaceAll('\r','').split('\n')
   parts.forEach((part,i)=>{
    if(i||!row){row={text:'',align,kind};out.push(row)}
    row.text+=part
   })
  }else if(n.nodeType===1){
   const block=n.matches('p,div,li,h2,h3,blockquote')
   if(block)row=null
   if(n.matches('br')){row={text:'',align,kind};out.push(row);return}
   for(const child of n.childNodes)visit(child,n.style.textAlign||align,n.matches('blockquote,h2,h3')?n.tagName:kind)
   if(block)row=null
  }
 }
 visit(root,'left')
 return out
}
export function printBook({b,modal,esc,chapterText,clean,request,schedule}){
 modal('Compilar libro impreso',`<div id="print38">
 <div class="setup38">${front47(b,esc)}
 <label>Plantilla editorial<select id="preset38"><option value="">Elegir una plantilla…</option>${templates5.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('')}</select></label>
 <small>Aplica un estilo al interior. Pulsa «Recordar diseño» para conservar los cambios.</small>
 <details class="press5"><summary>Composición y estilos</summary>
 <label><input type="checkbox" id="protect38" checked> Evitar viudas y huérfanas</label>
 <label><input type="checkbox" id="hyph38"> Separar sílabas en español</label>
 <label><input type="checkbox" id="justify38"> Justificar párrafos a la izquierda</label>
 <small>La alineación centrada o derecha se conserva.</small>
 <div class="grid5">
 <label>Título (pt)<input type="number" id="titleSize38" min="14" max="30" value="19" required></label>
 <label>Apertura (%)<input type="number" id="opening38" min="12" max="42" value="20" required></label>
 <label>Sangría (mm)<input type="number" id="indent38" min="0" max="25" step="0.1" placeholder="Auto"></label>
 <label>Después (pt)<input type="number" id="after38" min="0" max="30" value="0" required></label></div>
 <label><input type="checkbox" id="styles38"> Estilizar subtítulos y citas</label>
 <div class="grid5" id="extraStyles38">
 <label>Subtítulo (pt)<input id="headingSize38" type="number" min="10" max="22" value="15" required></label>
 <label>Cita (pt)<input id="quoteSize38" type="number" min="9" max="16" value="10" required></label>
 <label>Cita · margen por lado (mm)<input id="inset38" type="number" min="0" max="18" value="6" required></label>
 </div><label>Adorno vectorial<select id="motif38"><option>Ninguno</option><option>Diamante</option><option>Flecha</option><option>Hojas</option></select></label>
 <label>Fondo de página<select id="paper38"><option>Blanco</option><option>Marfil</option><option>Niebla</option><option>Lavanda</option></select></label>
 <small>Los fondos de color consumen tinta. Usa blanco para impresión monocroma.</small>
 </details>
 <details class="press5"><summary>Márgenes, sangrado y lomo</summary>
 <div class="grid5">
 <label>Arriba (mm)<input type="number" min="18" max="40" id="top38" value="20" required></label>
 <label>Abajo (mm)<input type="number" min="18" max="40" id="bottom38" value="20" required></label>
 </div>
 <label><input type="checkbox" id="bleed38"> Sangrado exterior, superior e inferior de 3,175 mm</label>
 <label><input type="checkbox" checked id="guides38"> Mostrar corte en la vista previa</label>
 <label>Grosor por hoja (mm)<input id="stock38" type="number" min="0.04" max="0.30" step="0.001" value="0.114" required></label>
 <p id="sheetInfo38"></p><small>El lomo estimado usa una hoja por cada dos páginas del interior. Confirma el grosor con tu imprenta.</small>
 </details>
 <details class="press5"><summary>Secciones por capítulo</summary>
 <label>Capítulo<select id="section38">${b.lists[0].map((c,i)=>'<option value="'+i+'">'+esc(heading(b,c,i))+'</option>').join('')}</select></label>
 <small>En blanco se usan los ajustes del libro. La numeración continúa hasta el siguiente reinicio.</small>
 <div class="grid5">
 ${[['inside','Interior',12,36],['outside','Exterior',10,30],['top','Arriba',18,40],['bottom','Abajo',18,40]].map(([key,label,min,max])=>'<label>'+label+' (mm)<input data-part5="'+key+'" type="number" min="'+min+'" max="'+max+'" placeholder="Libro"></label>').join('')}
 </div>
 <label>Reiniciar número en<input data-part5="number" type="number" min="1" max="9999" placeholder="Continuar"></label>
 <label>Encabezado específico<input data-part5="header" maxlength="90"></label>
 <label>Ilustración de apertura · JPG o PNG<input type="file" accept="image/png,image/jpeg" id="picture38"></label>
 <p id="pictureName38" role="status"></p>
 <small>Solo para este PDF. Hasta 15 MiB por imagen, 20 imágenes y 32 MiB en total. Las áreas transparentes se imprimen sobre blanco.</small>
 <button type="button" id="clearPicture38">Quitar ilustración</button>
 <button type="button" id="clearSection38">Usar márgenes y numeración del libro</button>
 </details>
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
 <small>Interior de texto sin cubierta envolvente. Los estilos se aplican al PDF, sin modificar el original. Comprueba las medidas de tu imprenta.</small>
 </div>
 <div class="viewer38"><div id="spread38"></div>
 <section><button type="button" id="back38">‹ Anterior</button><strong id="folio38"></strong><button type="button" id="next38">Siguiente ›</button></section>
 <section><button type="button" id="pair38">Dos páginas</button><button type="button" id="pdf38" class="primary">Exportar PDF</button></section>
 <small id="kdp47"></small><small role="status" id="hint38"></small></div></div>`)
 const root=document.querySelector('#print38'),q=id=>root.querySelector('#'+id+'38')
 const keys='size face pt line gutter edge front right num toc roman folioPos headMode header odd headPos skip center ornament scene protect hyph justify titleSize opening indent after styles headingSize quoteSize inset motif paper top bottom bleed guides stock'.split(' ')
 for(const k of keys){
  const el=q(k),v=b.print47?.[k]
  if(el.type==='checkbox'){if(typeof v==='boolean')el.checked=v}
  else if(typeof v==='string'&&v.length<=90){
   const initial=el.value
   el.value=v
   if(el.selectedIndex===-1||(el.type==='number'&&(!v||!el.validity.valid)))el.value=initial
  }
 }
 // Un cambio de capítulo solo conmuta los campos. Las secciones se guardan con
 // el capítulo y no con su índice para que sobrevivan a una reordenación posterior.
 const partFields=[...root.querySelectorAll('[data-part5]')]
 const parts=b.lists[0].map(c=>{
  const section={}
  for(const el of partFields){
   const key=el.dataset.part5,v=c.printSection5?.[key]
   if(key==='header'&&typeof v==='string')section[key]=v.slice(0,90)
   else if(Number.isInteger(v)&&v>=+el.min&&v<=+el.max&&key!=='header')section[key]=v
  }
  return section
 })
 q('section').selectedIndex=Math.max(0,Math.min(b.lists[0].length-1,b.index||0))
 // Los archivos de imagen se mantienen en memoria durante la sesión de imprenta.
 // Al cambiar el selector no se escribe una ruta local en el archivo del proyecto.
 const pictures=new Map()
 function pictureLabel(){
  const item=pictures.get(q('section').selectedIndex)
  q('pictureName').textContent=item?item.file.name:'Sin ilustración'
  q('clearPicture').disabled=!item
  q('picture').value=''
 }
 q('clearPicture').onclick=()=>{
  pictures.delete(q('section').selectedIndex)
  pictureLabel()
  root.oninput({target:q('picture')})
 }
 let invalidField
 const showPart=()=>{
  const part=parts[q('section').selectedIndex]
  for(const e of partFields)e.value=part?.[e.dataset.part5]??''
  invalidField=null
  q('section').disabled=!part
  q('picture').disabled=!part
  pictureLabel()
 }
 showPart()
 function changePart(){
  const part=parts[q('section').selectedIndex]
  invalidField=partFields.find(el=>!el.validity.valid)
  q('section').disabled=!!invalidField
  q('picture').disabled=!!invalidField
  if(!part||invalidField)return
  for(const el of partFields){
   const key=el.dataset.part5
   if(!el.value.trim())delete part[key]
   else part[key]=key==='header'?el.value.trim():el.valueAsNumber
  }
 }
 q('clearSection').onclick=()=>{
  parts[q('section').selectedIndex]={}
  showPart()
  root.oninput({target:q('section')})
 }
 function applyTemplate(){
  if(q('preset').value==='')return
  const [name,face,pt,line,titleSize,gutter,edge,mode,ornament,motif]=templates5[+q('preset').value]
  q('ttf').value=''
  q('face').selectedIndex=face
  q('headMode').selectedIndex=mode
  q('motif').selectedIndex=motif
  for(const [k,v] of Object.entries({pt,line,titleSize,gutter,edge,ornament,opening:20,after:0,indent:name==='Poesía'?0:''}))q(k).value=v
  q('center').checked=name!=='Minimalista'
  q('skip').checked=name!=='Original'
  q('preset').value=''
  root.querySelector('#stored47').textContent='Aplicada · '+name
 }
 q('persist').onclick=()=>{
  if(!pages.length||localFace)return
  parts.forEach((part,i)=>{
   if(Object.keys(part).length)b.lists[0][i].printSection5={...part}
   else delete b.lists[0][i].printSection5
  })
  b.print47=Object.fromEntries(keys.map(k=>[k,q(k).type==='checkbox'?q(k).checked:q(k).value]))
  schedule();root.querySelector('#stored47').textContent='Diseño guardado sin imágenes ni selección de capítulos.'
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
  const bleed=cfg.bleed,W=cfg.w+bleed,H=cfg.h+2*bleed
  const scale=Math.min((spread.clientWidth-22)/(pair?2:1)/W,(spread.clientHeight-12)/H)
  for(let n=start;n<stop;n++){
   const canvas=document.createElement('canvas')
   canvas.width=Math.ceil(W*2);canvas.height=Math.ceil(H*2)
   canvas.style.width=Math.max(1,W*scale)+'px'
   canvas.style.height=Math.max(1,H*scale)+'px'
   const ctx=canvas.getContext('2d')
   canvas.setAttribute('aria-label','Página '+(n+1))
   ctx.scale(2,2)
   ctx.fillStyle=cfg.paper&&!pages[n].verso?'rgb('+cfg.paper.join(',')+')':'#fff'
   ctx.fillRect(0,0,W,H)
   if(pages[n].cover)ctx.drawImage(pages[n].cover,0,0,W,H)
   ctx.translate(n%2?bleed:0,bleed)
   if(bleed && q('guides').checked){
    ctx.strokeStyle='#b53970';ctx.setLineDash([4,3]);ctx.strokeRect(0,0,cfg.w,cfg.h)
   }
   ctx.fillStyle='#111'
   if(pages[n].picture){
    const {canvas,x,y,side}=pages[n].picture
    ctx.drawImage(canvas,x,y,side,side)
   }
   const art=pages[n].art
   if(art){
    ctx.save();ctx.translate(art.x,art.y)
    ctx.fill(new Path2D(cfg.motif))
    ctx.restore()
   }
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
   if(invalidField)throw Error('Comprueba los parámetros de la sección seleccionada.')
   Object.assign(cfg,{
    hyph:q('hyph').checked,protect:q('protect').checked,justify:q('justify').checked,
    opening:num('opening')/100,titleSize:num('titleSize'),indent:q('indent').value||q('indent').validity.badInput?num('indent')*mm:size*1.35,
    after:num('after'),styles:q('styles').checked,headingSize:q('styles').checked?num('headingSize'):15,quoteSize:q('styles').checked?num('quoteSize'):10,inset:(q('styles').checked?num('inset'):6)*mm,
    top:num('top')*mm,bottom:num('bottom')*mm,
    bleed:q('bleed').checked?9:0,motif:ornaments5[q('motif').selectedIndex],
    paper:[null,[255,250,235],[242,247,249],[246,244,255]][q('paper').selectedIndex]
   })
   const sections=selected.map(c=>{
    const n=b.lists[0].indexOf(c)
    const section={...parts[n]}
    for(const key of ['inside','outside','top','bottom'])if(section[key])section[key]*=mm
    return {title:heading(b,c,n),paras:paragraphs47(c.body,clean),notes4:c.notes4,section,source:n}
   })
   const count=[...pictures.values()].reduce((s,p)=>s+p.file.size,0)
   if(pictures.size>20||count>32*1024*1024)throw Error('Reduce las ilustraciones de apertura a 20 imágenes y 32 MiB en total.')
   for(const c of sections){
    const item=pictures.get(c.source)
    if(!item)continue
    if(!item.canvas){
     try{item.canvas=await cover42(item.file,150,150,false)}
     catch{throw Error('No se pudo abrir la ilustración de «'+c.title+'». Elige un JPG o PNG de hasta 15 MiB.')}
     if(id!==token)return
    }
    c.picture=item.canvas
   }
   const draft=layout(cfg,sections,face)
   const inches=cfg.bleed/mm
   const press=q('sheetInfo')
   press.textContent='PDF · '+(trim.w+inches).toFixed(3)+' × '+(trim.h+inches*2).toFixed(3)+' mm. Lomo orientativo · '+(Math.ceil(draft.length/2)*num('stock')).toFixed(2)+' mm.'
   root.querySelector('#kdp47').textContent=check47(trim,draft.length,sections.reduce((min,c)=>Math.min(min,c.section.inside||cfg.inside),cfg.inside)/mm,!!q('cover').files.length,cfg.bleed,cfg.paper)
   if(q('cover').files.length){
    const cover=await cover42(q('cover').files[0],w+cfg.bleed,h+cfg.bleed*2,q('crop').checked)
    if(id!==token)return
    if(q('verso').checked)draft.unshift(Object.assign([],{verso:true}))
    draft.unshift(Object.assign([],{cover}))
   }
   pages=draft
   const focused=root.querySelector('.pre47 :focus')
   const target=focused?.closest('[data-indent472]')?.dataset.indent472||focused?.dataset.pre47||preKey
   index=target?Math.max(0,pages.findIndex(p=>p.preKey===target)):0
   if(preKey==='section')index=Math.max(0,pages.findIndex(p=>p.chapter5===q('section').selectedIndex))
   draw();exportBtn.disabled=false;q('persist').disabled=!!localFace
  }catch(e){if(id===token){pages=[];hint.textContent=e.message}}
 }
 q('clear').onclick=()=>{q('cover').value='';root.oninput()}
 root.oninput=event=>{
  const el=event?.target
  if(el===q('section'))showPart()
  if(el?.dataset.part5)changePart()
  if(el===q('picture')&&el.files.length){
   pictures.set(q('section').selectedIndex,{file:el.files[0]})
   pictureLabel()
  }
  const preKey=el===q('section')||el===q('picture')||el?.dataset.part5?'section':event?.target?.closest('[data-indent472]')?.dataset.indent472||event?.target?.dataset.pre47
  const trim=trims47[q('size').selectedIndex]
  root.querySelector('#measure47').textContent=trim.w.toFixed(2)+' × '+trim.h.toFixed(2)+' mm'
  root.querySelector('#kdp47').textContent=''
  root.querySelector('#stored47').textContent=''
  q('persist').disabled=true
  if(el===q('preset'))applyTemplate()
  q('sheetInfo').textContent=''
  q('guides').disabled=!q('bleed').checked
  q('extraStyles').hidden=!q('styles').checked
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
