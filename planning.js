import {validRealms} from "./realms.js"
// Planificación de la novela. Agrupa carpetas, fichas de capítulos, pizarra y enlaces al mapa.
// Recibe del editor las funciones que actualizan la vista y programan el guardado.
import {atlas,validAtlas,validMapBin} from './atlas'
import {numberAt} from './numbering'
// SPDX-License-Identifier: GPL-3.0-only
import {resize} from './patterns'
const advice=[
 'Prueba a empezar una escena justo cuando alguien toma una decisión difícil. ¿Qué puedes contar después?',
 'Para dar voz propia a un personaje, escribe cómo pediría disculpas sin decir «lo siento».',
 'Describe un mismo lugar desde la mirada de quien vuelve a casa y de quien intenta escapar.',
 'Lee el diálogo en voz alta. Si dos personajes suenan iguales, cambia el ritmo de las frases de uno de ellos.',
 'Dale a tu protagonista dos deseos incompatibles. La elección entre ambos puede sostener un capítulo.',
 'En una escena de tensión, deja que un personaje haga una tarea cotidiana. ¿Qué detalle delata sus nervios?',
 'Antes de cerrar un capítulo, pregúntate qué sabe ahora el lector que aún ignora el protagonista.',
 'Prueba a sustituir una explicación por un gesto. ¿Cómo doblaría una carta alguien que acaba de recibir una mala noticia?',
 'Revisa una escena desde el punto de vista del antagonista. ¿Qué cree que está protegiendo?',
 'Una promesa pequeña también crea suspense. Anota en qué capítulo se hace y en cuál se cumple o se rompe.',
 'Al corregir, busca el primer momento en que algo cambia. Prueba a comenzar el relato ahí.',
 'Elige un sonido que se repita en tres escenas y cambia lo que significa cada vez.'
]
const id=()=>crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
const imageOK=s=>typeof s==='string'&&s.length<1500000&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+={0,2}$/.test(s)
const optional=(a,f)=>a==null||Array.isArray(a)&&a.every(f)
export function validPlan(b){
 return validRealms(b,imageOK)&&optional(b.folders,f=>typeof f?.name==='string'&&typeof f.id==='string'&&(f.parent5==null||typeof f.parent5==='string'))&&
 b.lists[0].every(c=>c.synopsis==null||typeof c.synopsis==='string')&&
 b.lists[4].every(n=>optional(n.photos,imageOK))&&
 (!b.map37||validAtlas(b.map37))&&optional(b.maps41,validAtlas)&&validMapBin(b)

}
export function planning({b,db,d,request,btn,esc,modal,schedule,render,chapterText,count,openItem,updateBin}){
 const chapters=b.lists[0],folders=b.folders||[]
 const q=s=>d.querySelector(s)
 // No anidar ciclos procedentes de archivos antiguos o editados externamente.
 function parents(f){
  const seen=new Set([f.id])
  const ids=[]
  let p=f.parent5
  while(p&&!seen.has(p)&&ids.length<10){
   const item=folders.find(v=>v.id===p)
   if(!item)break
   ids.push(p);seen.add(p);p=item.parent5
  }
  return ids
 }
 function rail(){
   const numbered=folders.length||chapters.some(c=>c.number401)
   const rows=f=>chapters.map((c,i)=>{
     if(f?c.folder!==f.id:folders.some(v=>v.id===c.folder))return ''
     return btn('FileText','Capítulo '+numberAt(c,i),'chap'+i,'<span>'+(numbered?numberAt(c,i)+'. ':'')+esc(c.title)+'</span>')
   }).join('')
   const used=new Set()
   function branch(f,i,depth=0){
    if(used.has(f))return ''
    used.add(f)
    const children=depth<9?folders.map((g,j)=>g.parent5===f.id?branch(g,j,depth+1):'').join(''):''
    return '<details data-folder="'+i+'" '+(f.folded?'':'open')+'><summary><span>'+esc(f.name)+'</span><button title="Editar carpeta" data-folder-edit="'+i+'">···</button></summary>'+rows(f)+children+'</details>'
   }
   return folders.map((f,i)=>!parents(f).length?branch(f,i):'').join('')+folders.map((f,i)=>branch(f,i)).join('')+rows()
 }
 function mount(page){
   document.querySelectorAll('.chapters details').forEach(el=>{
     const f=folders[+el.dataset.folder]
     el.ontoggle=()=>{if(!!f.folded===el.open){f.folded=!el.open;schedule()}}
     el.querySelector('button').onclick=e=>{e.preventDefault();folder(f)}
   })
   if(page===4)document.querySelectorAll('[data-gallery]').forEach(el=>gallery(el,b.lists[4][+el.dataset.gallery]))
 }
 function folder(existing,parent){
   const descendants=existing?folders.filter(g=>parents(g).includes(existing.id)):[]
   const depth=descendants.reduce((n,g)=>Math.max(n,parents(g).indexOf(existing.id)+1),0)
   const available=folders.filter(g=>g!==existing&&!descendants.includes(g)&&parents(g).length+depth<9)
   if(parent&&!available.includes(parent))return alert('Máximo de diez niveles de carpetas.')
   const choices='<label>Dentro de<select id="parent5"><option value="-1">Nivel principal</option>'+available.map((g,j)=>'<option value="'+j+'" '+(g===parent||g.id===existing?.parent5?'selected':'')+'>'+esc(g.name)+'</option>').join('')+'</select></label>'
   modal(existing?'Organizar carpeta':'Nueva carpeta','<div class="studio"><label>Nombre<input id="folderName" required pattern=".*\\S.*" maxlength="80" placeholder="Primera parte" value="'+esc(existing?.name)+'"></label>'+choices+'<small>MARCA LOS CAPÍTULOS QUE QUIERES AGRUPAR</small><div class="folderList">'+
   chapters.map((c,i)=>'<label><input type="checkbox" value="'+i+'" '+(existing&&c.folder===existing.id?'checked':'')+'> '+numberAt(c,i)+'. '+esc(c.title)+'</label>').join('')+'</div><p>La carpeta organiza la barra lateral. La numeración y la exportación conservan el orden del manuscrito.</p>'+
   (existing?'<button type="button" id="ungroup">Eliminar carpeta y conservar capítulos</button>':'')+'</div>',()=>{
     const f=existing||{id:id()}
     f.name=q('#folderName').value.trim();f.folded=false
     const up=available[Number(q('#parent5').value)]
     if(up){f.parent5=up.id;up.folded=false}else delete f.parent5
     if(!existing)(b.folders??=[]).push(f)
     for(const el of d.querySelectorAll('.folderList input')){
       const c=chapters[+el.value]
       if(el.checked)c.folder=f.id
       else if(c.folder===f.id)delete c.folder
     }
   })
   if(existing)q('#ungroup').onclick=()=>{
     if(!confirm('¿Quitar la carpeta sin borrar sus capítulos?'))return
     folders.splice(folders.indexOf(existing),1)
     for(const c of chapters)if(c.folder===existing.id)delete c.folder
     d.close();render();schedule()
   }
 }
 function options(c){
   return '<option value="">Sin carpeta</option>'+folders.map(f=>'<option value="'+esc(f.id)+'" '+(f.id===c.folder?'selected':'')+'>'+esc(f.name)+'</option>').join('')
 }
 function chapterFields(c){
   return '<label>Sinopsis de la pizarra<textarea id="synopsis37">'+esc(c.synopsis??c.note)+'</textarea></label><label>Carpeta<select id="group37">'+options(c)+'</select></label>'
 }
 function readFields(c){
   c.folder=q('#group37').value;c.synopsis=q('#synopsis37').value
 }
 function cork(){
   modal('Pizarra de capítulos','<div class="cork37"><div class="boardHead"><b>'+esc(b.title)+'</b><span>'+chapters.length+' capítulos · Arrastra una ficha por su cabecera para reordenar</span></div><div class="cards37"></div></div>')
   const cards=q('.cards37')
   d.addEventListener('close',()=>render(),{once:true})
   function move(from,to){
     if(from===to||!chapters[from]||!chapters[to])return
     const current=chapters[b.index]
     chapters.splice(to,0,chapters.splice(from,1)[0]);b.index=chapters.indexOf(current)
     schedule();draw()
   }
   function draw(){
     cards.innerHTML=chapters.map((c,i)=>'<div class="index37"><div draggable="true"><b>⠿ &nbsp; '+String(numberAt(c,i)).padStart(2,'0')+'</b><span>'+count(chapterText(c))+' palabras</span></div><h3>'+esc(c.title)+'</h3><textarea aria-label="Sinopsis del capítulo '+numberAt(c,i)+'" placeholder="¿Qué sucede aquí?">'+esc(c.synopsis??c.note)+'</textarea><select aria-label="Carpeta">'+options(c)+'</select><div><button type="button" title="Adelantar" '+(!i?'disabled':'')+'>←</button><button type="button" title="Retrasar" '+(i===chapters.length-1?'disabled':'')+'>→</button><button type="button">Escribir ↗</button></div></div>').join('')
     Array.from(cards.children).forEach((card,i)=>{
       const c=chapters[i], [up,down,open]=card.querySelectorAll('button')
       card.querySelector('textarea').oninput=e=>{c.synopsis=e.target.value;schedule()}
       card.querySelector('select').onchange=e=>{c.folder=e.target.value;schedule()}
       card.firstChild.ondragstart=e=>e.dataTransfer.setData('application/x-chapter',String(i))
       card.ondragover=e=>e.preventDefault()
       card.ondrop=e=>{e.preventDefault();const n=e.dataTransfer.getData('application/x-chapter');if(n!=='')move(+n,i)}
       up.onclick=()=>move(i,i-1);down.onclick=()=>move(i,i+1)
       open.onclick=()=>{d.close();document.querySelector('.chapters [data-a="chap'+i+'"]').click()}
     })
   }
   draw()
 }
 function gallery(el,note){
   el.innerHTML='<button type="button" class="attach37">＋ Imagen</button><input type="file" hidden accept="image/png,image/jpeg,image/webp" multiple><div class="thumb37"></div>'
   const file=el.querySelector('input'),add=el.firstChild
   add.onclick=()=>file.click()
   file.onchange=async()=>{
     add.disabled=true;add.textContent='Preparando…'
     try{
       for(const f of file.files){
         const image=await resize(f)
         if(!b.lists[4].includes(note))break
         ;(note.photos??=[]).push(image);schedule()
       }
     }catch{alert('Usa imágenes JPG, PNG o WebP de hasta 10 MB cada una.')}
     finally{if(el.isConnected)gallery(el,note)}
   }
   for(const [i,url] of (note.photos||[]).entries()){
     if(!imageOK(url))continue
     const button=document.createElement('button')
     button.type='button';button.innerHTML='<img alt="Referencia '+(i+1)+'" src="'+url+'">'
     button.onclick=()=>{
       modal('Referencia · '+esc(note.title),'<img class="photo37" alt="Imagen de referencia" src="'+url+'"><button type="button" id="removePhoto">Quitar imagen</button>')
       q('#removePhoto').onclick=()=>{
         if(!confirm('¿Quitar la imagen de esta nota?'))return
         note.photos.splice(i,1);schedule();d.close();gallery(el,note)
       }
     }
     el.lastChild.append(button)
   }
 }
 function tips(after){
   const tip=document.createElement('div');tip.className='tip37'
   tip.innerHTML='<b>¿Sabías que…?</b><p></p><div><label><input type="checkbox" '+(db.tips!==false?'checked':'')+'> Al iniciar</label><button type="button">Otro consejo ↻</button></div>'
   function next(){
     let i=Math.floor(Math.random()*advice.length)
     try{i=Number(localStorage.tip37||0)%advice.length;localStorage.tip37=(i+1)%advice.length}catch{}
     tip.querySelector('p').textContent=advice[i]
   }
   tip.querySelector('button').onclick=next
   tip.querySelector('input').onchange=e=>{db.tips=e.target.checked;schedule()}
   if(after)after.after(tip)
   else{modal('Consejos de escritura','');q('form').append(tip)}
   next()
 }
 function toast(){
   const box=document.createElement('div');box.className='toast37'
   box.innerHTML='<button type="button" aria-label="Cerrar consejo">×</button>'
   document.body.append(box);tips(box.firstChild)
   box.firstChild.onclick=()=>box.remove()
   setTimeout(()=>box.remove(),18000)
 }
 function mind(snippet){atlas({b,db,d,request,modal,schedule,render,openItem,updateBin},snippet)}
 return {rail,mount,folder,chapterFields,readFields,cork,gallery,tips,toast,mind}
}
