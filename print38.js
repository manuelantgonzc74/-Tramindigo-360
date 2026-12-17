// Maquetación del libro impreso. La conversión de milímetros a puntos se comparte entre la vista
// previa y el PDF.
// El tamaño en pantalla puede variar sin cambiar los saltos de página del archivo.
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
const sizes=[[148,210],[152.4,228.6],[139.7,215.9],[210,297]]
const family=['Lora','DM Sans']
const sources=[serif,sans]
const bytes=i=>Uint8Array.from(atob(sources[i].split(',')[1]),v=>v.charCodeAt(0))
const tick=()=>new Promise(resolve=>setTimeout(resolve,0))
const faces=[]
async function fontFor(i){
 if(!faces[i]){
  const face=new FontFace('Interior'+i,bytes(i))
  document.fonts.add(await face.load())
  faces[i]=face
 }
 return 'Interior'+i
}
// La vista previa y el PDF consumen las mismas filas en puntos tipográficos.
// La portada ilustrada y su reverso se insertan después de numerar el interior.
function layout(cfg,chapters,face){
 const {w,h,inside,outside,size,leading}=cfg
 const pages=[],width=w-inside-outside
 const ctx=document.createElement('canvas').getContext('2d')
 let page,y,prelim=true,offset=0
 function next(blank=false){
  const x=pages.length%2?outside:inside
  page=[];pages.push(page);y=20*mm
  if(!blank&&(!cfg.front||pages.length>1)&&cfg.numbers)put(cfg.roman&&prelim?roman4(pages.length):String(pages.length-offset),9,h-11*mm,'center')
  if(!blank&&cfg.header&&!prelim){
   ctx.font='9px '+face
   if(ctx.measureText(cfg.header).width<=width)put(cfg.header,9,12*mm,'center')
  }
  function put(text,pt,base,align){
   ctx.font=pt+'px '+face
   const measured=ctx.measureText(text).width
   page.push({text,pt,x:x+(align==='center'?(width-measured)/2:0),y:base})
  }
 }
 function block(str,pt,step,center=false,indent=0){
  ctx.font=pt+'px '+face
  let line=''
  function draw(){
   if(y>h-20*mm){next();ctx.font=pt+'px '+face}
   const x=pages.length%2?inside:outside
   if(line)page.push({text:line,pt,x:x+(center?(width-ctx.measureText(line).width)/2:indent),y})
   indent=0;line='';y+=step
  }
  for(const token of str.normalize('NFC').trim().split(/\s+/)){
   const full=line?line+' '+token:token
   if(ctx.measureText(full).width<=width-indent){line=full;continue}
   if(line)draw()
   if(ctx.measureText(token).width<=width-indent){line=token;continue}
   for(const char of token){
    if(ctx.measureText(line+char).width>width-indent)draw()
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
  next();block(c.title,18,24,true);y+=14
  c.text.split('\n').forEach(s=>block(s,size,leading))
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
  next();y=h*.20;block(c.title,19,26,true);y+=18
  const paras=c.text.replace(/\r/g,'').trim().split('\n')
  paras.forEach((s,i)=>{
   if(s.trim()==='[[SALTO]]'){next();return}
   const line=clearMarks(s)
   if(y+leading>h-20*mm&&ctx.measureText(line).width>width)next()
   block(line,size,leading,line==='* * *',i?size*1.35:0)
  })
  if(c.notes4){y+=16;block('Notas',size,leading);block(String(c.notes4),9,12)}

 }
 return pages
}
async function makePDF(cfg,pages){
 const pdf=await PDFDocument.create()
 pdf.registerFontkit(fontkit)
 pdf.setTitle(cfg.title);pdf.setAuthor(cfg.author)
 const font=await pdf.embedFont(bytes(cfg.font))
 const supported=new Set(font.getCharacterSet())
 const missing=new Set()
 for(const rows of pages){
  const page=pdf.addPage([cfg.w,cfg.h])
  if(rows.cover)page.drawImage(await pdf.embedJpg(rows.cover.toDataURL('image/jpeg',0.96)),{x:0,y:0,width:cfg.w,height:cfg.h})
  for(const {text,x,y,pt} of rows){
   for(const char of text)if(!supported.has(char.codePointAt(0)))missing.add(char)
   if(missing.size)throw Error('La fuente no contiene «'+[...missing].slice(0,5).join('')+'». Prueba otra fuente o revisa esos símbolos.')
   page.drawText(text,{font,size:pt,x,y:cfg.h-y})
  }
 }
 return pdf.save()
}
export function printBook({b,modal,esc,chapterText}){
 modal('Compilar libro impreso',`<div id="print38">
 <div class="setup38">
 <label>Portada opcional · JPG o PNG, hasta 15 MiB<input id="cover38" type="file" accept="image/jpeg,image/png" style="max-width:100%"></label>
 <div><label><input type="checkbox" checked id="crop38"> Rellenar y recortar</label><button type="button" id="clear38">Quitar portada</button></div>
 <label><input type="checkbox" checked id="verso38"> Reverso en blanco para impresión a doble cara</label>
 <label>Título<input id="book38" value="${esc(b.title)}"></label>
 <label>Autor<input id="writer38" value="${esc(b.author||'')}"></label>
 <label>Formato<select id="size38"><option>A5 · 148 × 210 mm</option><option>6 × 9 pulgadas</option><option>5,5 × 8,5 pulgadas</option><option>A4 · 210 × 297 mm</option></select></label>
 <label>Tipografía<select id="face38">${family.map(v=>'<option>'+v+'</option>').join('')}</select></label>
 <div><label>Cuerpo (pt)<input type="number" min="9" max="16" value="11" id="pt38"></label><label>Interlineado<select id="line38"><option>1.25</option><option selected>1.4</option><option>1.6</option></select></label></div>
 <div><label>Interior (mm)<input type="number" min="12" max="36" value="22" id="gutter38"></label><label>Exterior (mm)<input type="number" min="10" max="30" value="17" id="edge38"></label></div>
 <label><input type="checkbox" checked id="front38"> Portadilla</label>
 <label><input type="checkbox" checked id="right38"> Capítulos en página derecha</label>
 <label><input type="checkbox" checked id="num38"> Numerar páginas</label>
 <label><input type="checkbox" id="toc38"> Índice automático</label>
 <label><input type="checkbox" id="roman38"> Preliminares en romanos</label>
 <label>Encabezado<input id="header38" maxlength="40"></label>
 <details open><summary>Capítulos incluidos</summary>${b.lists[0].map((c,i)=>'<label><input type="checkbox" checked data-include="'+i+'"> '+esc(heading(b,c,i))+'</label>').join('')}</details>
 <small>Interior de texto sin cubierta ni sangrado. Se unifica el formato de los párrafos. Comprueba las medidas de tu imprenta.</small>
 </div>
 <div class="viewer38"><div id="spread38"></div>
 <section><button type="button" id="back38">‹ Anterior</button><strong id="folio38"></strong><button type="button" id="next38">Siguiente ›</button></section>
 <section><button type="button" id="pair38">Dos páginas</button><button type="button" id="pdf38" class="primary">Exportar PDF</button></section>
 <small role="status" id="hint38"></small></div></div>`)
 const root=document.querySelector('#print38'),q=id=>root.querySelector('#'+id+'38')
 let index=0,pair=false,cfg,pages=[],token=0,timer
 const exportBtn=q('pdf'),hint=q('hint')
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
    ctx.font=row.pt+'px Interior'+cfg.font
    ctx.fillText(row.text,row.x,row.y)
   }
   spread.append(canvas)
  }
  hint.textContent=pages[start].cover?"Portada · sin numerar":pages[start].verso?"Reverso de portada":pages.slice(start,stop).some(p=>!p.length)?'Página en blanco para comenzar el capítulo en el lado derecho.':'Vista previa del interior · '+pages.length+' páginas'
 }
 q('pair').onclick=()=>{pair=!pair;q('pair').textContent=pair?'Una página':'Dos páginas';if(pages.length)draw()}
 async function prepare(id){
  try{
   const selected=[...root.querySelectorAll('[data-include]:checked')].map(el=>b.lists[0][+el.dataset.include])
   if(!selected.length)throw Error('Selecciona al menos un capítulo.')
   const [w,h]=sizes[q('size').selectedIndex].map(n=>n*mm)
   const num=k=>{const input=q(k);if(!input.value||!input.validity.valid)throw Error('Revisa el tamaño y los márgenes.');return +input.value}
   const size=num('pt'),font=q('face').selectedIndex
   const face=await fontFor(font)
   if(id!==token)return
   cfg={w,h,size,font,extra:extras4(b),header:q('header').value,toc:q('toc').checked,roman:q('roman').checked,leading:size*Number(q('line').value),inside:num('gutter')*mm,outside:num('edge')*mm,front:q('front').checked,right:q('right').checked,numbers:q('num').checked,title:q('book').value.trim()||b.title,author:q('writer').value.trim()}
   pages=layout(cfg,selected.map(c=>({title:heading(b,c,b.lists[0].indexOf(c)),text:chapterText(c),notes4:c.notes4})),face)
   if(q('cover').files.length){
    const cover=await cover42(q('cover').files[0],w,h,q('crop').checked)
    if(id!==token)return
    if(q('verso').checked)pages.unshift(Object.assign([],{verso:true}))
    pages.unshift(Object.assign([],{cover}))
   }
   index=0;draw();exportBtn.disabled=false
  }catch(e){if(id===token)hint.textContent=e.message}
 }
 q('clear').onclick=()=>{q('cover').value='';root.oninput()}
 root.oninput=()=>{
  for(const key of ['crop','clear','verso'])q(key).disabled=!q('cover').files.length
  clearTimeout(timer);pages=[];q('spread').replaceChildren();q('folio').textContent=''
  q('back').disabled=q('next').disabled=exportBtn.disabled=true
  hint.textContent='Maquetando…'
  const id=++token;timer=setTimeout(()=>prepare(id),220)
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
 root.closest('dialog').addEventListener('close',()=>{token++;clearTimeout(timer);observer.disconnect()},{once:true})
 root.oninput()
}
