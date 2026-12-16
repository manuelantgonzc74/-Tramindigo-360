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
 return optional(b.folders,f=>typeof f?.name==='string'&&typeof f.id==='string')&&
 b.lists[0].every(c=>c.synopsis==null||typeof c.synopsis==='string')&&
 b.lists[4].every(n=>optional(n.photos,imageOK))&&
 (!b.map37||Array.isArray(b.map37.nodes)&&Array.isArray(b.map37.edges)&&
 b.map37.nodes.every(n=>typeof n?.text==='string'&&typeof n.id==='string'&&Number.isFinite(n.x)&&Number.isFinite(n.y))&&
 b.map37.edges.every(e=>Array.isArray(e)&&e.length===2&&e.every(x=>typeof x==='string')))
}
export function planning({b,db,d,btn,esc,modal,schedule,render,chapterText,count}){
 const chapters=b.lists[0],folders=b.folders||[]
 const q=s=>d.querySelector(s)
 function rail(){
   const numbered=folders.length||chapters.some(c=>c.number401)
   const rows=f=>chapters.map((c,i)=>{
     if(f?c.folder!==f.id:folders.some(v=>v.id===c.folder))return ''
     return btn('FileText','Capítulo '+numberAt(c,i),'chap'+i,'<span>'+(numbered?numberAt(c,i)+'. ':'')+esc(c.title)+'</span>')
   }).join('')
   return folders.map((f,i)=>'<details data-folder="'+i+'" '+(f.folded?'':'open')+'><summary><span>'+esc(f.name)+'</span><button title="Editar carpeta" data-folder-edit="'+i+'">···</button></summary>'+rows(f)+'</details>').join('')+rows()
 }
 function mount(page){
   document.querySelectorAll('.chapters details').forEach(el=>{
     const f=folders[+el.dataset.folder]
     el.ontoggle=()=>{if(!!f.folded===el.open){f.folded=!el.open;schedule()}}
     el.querySelector('button').onclick=e=>{e.preventDefault();folder(f)}
   })
   if(page===4)document.querySelectorAll('[data-gallery]').forEach(el=>gallery(el,b.lists[4][+el.dataset.gallery]))
 }
 function folder(existing){
   modal(existing?'Organizar carpeta':'Nueva carpeta','<div class="studio"><label>Nombre<input id="folderName" required pattern=".*\\S.*" maxlength="80" placeholder="Primera parte" value="'+esc(existing?.name)+'"></label><small>MARCA LOS CAPÍTULOS QUE QUIERES AGRUPAR</small><div class="folderList">'+
   chapters.map((c,i)=>'<label><input type="checkbox" value="'+i+'" '+(existing&&c.folder===existing.id?'checked':'')+'> '+numberAt(c,i)+'. '+esc(c.title)+'</label>').join('')+'</div><p>La carpeta organiza la barra lateral. La numeración y la exportación conservan el orden del manuscrito.</p>'+
   (existing?'<button type="button" id="ungroup">Eliminar carpeta y conservar capítulos</button>':'')+'</div>',()=>{
     const f=existing||{id:id()}
     f.name=q('#folderName').value.trim();f.folded=false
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
 function mind(){mindMap({b,modal,q,esc,schedule})}
 return {rail,mount,folder,chapterFields,readFields,cork,gallery,tips,toast,mind}
}
function mindMap({b,modal,q,esc,schedule}){
 const map=b.map37??={nodes:[],edges:[]}
 modal('Mapa mental','<div class="mind37"><div class="boardHead"><button type="button" id="addIdea">＋ Idea</button><button type="button" id="zoomOut">−</button><output></output><button type="button" id="zoomIn">＋</button><span></span></div><div class="viewport37"><div class="extent37"><div class="plane37"><svg width="2400" height="1600"></svg></div></div></div></div>')
 const plane=q('.plane37'),view=q('.viewport37'),svg=plane.firstChild
 let zoom=1,source=null
 function scale(level){
   zoom=Math.min(1.5,Math.max(.25,level))
   plane.style.transform='scale('+zoom+')'
   plane.parentNode.style.cssText='width:'+2400*zoom+'px;height:'+1600*zoom+'px'
   q('output').textContent=Math.round(zoom*100)+'%'
 }
 q('#zoomIn').onclick=()=>scale(zoom+.25)
 q('#zoomOut').onclick=()=>scale(zoom-.25)
 function lines(){
   const nodes=new Map(map.nodes.map(n=>[n.id,n]))
   svg.innerHTML=map.edges.map(([a,b])=>{
     const l=nodes.get(a),r=nodes.get(b)
     return l&&r?'<line x1="'+(l.x+95)+'" y1="'+(l.y+59)+'" x2="'+(r.x+95)+'" y2="'+(r.y+59)+'"/>':''
   }).join('')
 }
 function place(n,x,y){
   n.x=Math.round(Math.max(0,Math.min(2210,x)))
   n.y=Math.round(Math.max(0,Math.min(1482,y)))
 }
 function add(x,y){
   const n={id:id(),text:'',color:map.nodes.length%5}
   place(n,x,y)
   while(map.nodes.some(m=>m.x===n.x&&m.y===n.y)&&n.y<1482)place(n,n.x+20,n.y+130)
   map.nodes.push(n);draw();schedule();plane.lastChild.lastChild.focus()
 }
 q('#addIdea').onclick=()=>add(view.scrollLeft/zoom+32,view.scrollTop/zoom+32)
 plane.ondblclick=e=>{
   const rect=plane.getBoundingClientRect()
   if(e.target===plane)add((e.clientX-rect.left)/zoom-95,(e.clientY-rect.top)/zoom-59)
 }
 function draw(){
   plane.replaceChildren(svg)
   q('.boardHead span').textContent=source?'Pulsa Unir en otra idea para crear o quitar el enlace.':'Doble clic para crear · Arrastra por ⠿ · Unir enlaza dos ideas'
   for(const n of map.nodes){
     const card=document.createElement('div')
     card.className='idea37'
     card.innerHTML='<div><b title="Mover">⠿</b><button type="button">'+(source===n?'Cancelar':'Unir')+'</button><button type="button" title="Cambiar color">◉</button><button type="button" title="Eliminar idea">×</button></div><textarea aria-label="Idea" placeholder="Escribe una idea…">'+esc(n.text)+'</textarea>'
     plane.append(card)
     const [link,color,remove]=card.querySelectorAll('button')
     const position=()=>{card.style.left=n.x+'px';card.style.top=n.y+'px'}
     position()
     const tint=()=>{card.style.background=['#fff2bb','#d9f4ed','#e5dfff','#ffdcca','#d9edff'][n.color]||'#fff2bb'}
     tint();color.onclick=()=>{n.color=((Number(n.color)||0)+1)%5;tint();schedule()}
     card.lastChild.oninput=e=>{n.text=e.target.value;schedule()}
     link.onclick=()=>{
       if(!source)source=n
       else{
         if(source!==n){
           const i=map.edges.findIndex(e=>e.includes(source.id)&&e.includes(n.id))
           if(i<0)map.edges.push([source.id,n.id]);else map.edges.splice(i,1)
           schedule()
         }
         source=null
       }
       draw()
     }
     remove.onclick=()=>{
       if(!confirm('¿Eliminar esta idea y sus enlaces?'))return
       map.nodes.splice(map.nodes.indexOf(n),1);map.edges=map.edges.filter(e=>!e.includes(n.id))
       source=null;draw();schedule()
     }
     const handle=card.querySelector('b')
     handle.onpointerdown=e=>{
       handle.setPointerCapture(e.pointerId)
       const x=n.x,y=n.y
       handle.onpointermove=m=>{
         place(n,x+(m.clientX-e.clientX)/zoom,y+(m.clientY-e.clientY)/zoom)
         position();lines()
       }
       handle.onlostpointercapture=()=>{handle.onpointermove=null;schedule()}
     }
   }
   lines()
 }
 scale(1);draw()
}
