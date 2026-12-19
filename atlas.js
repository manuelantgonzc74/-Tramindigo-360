// Mapas de la novela. validAtlas controla la estructura y atlas conecta las tarjetas con el
// editor.
// El mapa inicial se conserva en map37 para poder abrir proyectos anteriores.
// SPDX-License-Identifier: GPL-3.0-only
import './atlas5.css'
import {moveMapToBin,sagaFor} from './mapBin502'
import {tr} from './ui44'
import {ideaReview} from "./revision"
import {download} from './publication'
import {resize} from './patterns'
import {PDFDocument} from 'pdf-lib'
const id=()=>crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
const btn=(t,f)=>{const e=document.createElement('button');e.type='button';e.textContent=tr(t);e.onclick=f;return e}
const colors=['#fff4ce','#ccecdc','#d7e8ff','#ecdfff','#ffd7cc']
// Solo se guarda el índice del diseño. La textura es decorativa, no recibe
// eventos y se restringe a la cabecera para dejar limpia la zona de lectura.
const designs=[
 ['Sin patrón',''],
 ['Puntos','M4 4h.2 M16 16h.2'],
 ['Cuadrícula','M0 12H24M12 0V24'],
 ['Ondas','M0 6 Q6 0 12 6 T24 6 M0 18 Q6 12 12 18 T24 18'],
 ['Rombos','M0 12 12 0 24 12 12 24Z'],
 ['Hojas','M4 20Q2 4 20 4Q20 20 4 20L16 8'],
 ['Estrellas','M12 3Q12 12 21 12Q12 12 12 21Q12 12 3 12Q12 12 12 3Z']
]
function motif(i){
 return svgEl('path',{d:designs[i][1],stroke:'#443166','stroke-opacity':i===1 ? .19 : .13,'stroke-linecap':'round','stroke-width':i===1?3:1.2,fill:'none'})
}
function texture(i){
 const tile=svgEl('svg',{width:24,height:24})
 tile.append(motif(i))
 return 'url("data:image/svg+xml,'+encodeURIComponent(new XMLSerializer().serializeToString(tile))+'")'
}
const types=['Idea','Escena','Personaje','Lugar','Nota','Capítulo','Acontecimiento','Pregunta','Conflicto','Secreto','Tarea','Objeto','Imagen']
const clamp=(n,l,h)=>Math.min(h,Math.max(l,n))
const photo=x=>typeof x==='string'&&x.length<1500000&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+={0,2}$/.test(x)
// El tamaño se guarda en unidades del lienzo, nunca en píxeles de pantalla.
// Las tarjetas anteriores conservan sus dimensiones sin migrar los proyectos.
const widthOf=n=>n.cardWidth43??210
const heightOf=n=>n.cardHeight43??164
const dimension=(v,min,max=960)=>Number.isInteger(v)&&v>=min&&v<=max
const text=x=>typeof x==='string'
// Las conexiones apuntan a identificadores de tarjetas. Comprobar que son
// únicos y que ambos extremos existen antes de trabajar con el mapa.
// Un trazo sólo contiene coordenadas del lienzo, color y grosor. Nunca
// incorporamos comandos SVG enviados por un proyecto o un JSON externo.
const maxInk=32000
const validColor=c=>text(c)&&/^#[0-9a-f]{6}$/i.test(c)
function validDrawing(ink){
 let total=0
 return ink==null||Array.isArray(ink)&&ink.length<=1000&&ink.every(s=>
   s&&validColor(s.color)&&[2,4,7].includes(s.width)&&Array.isArray(s.xy)&&
   s.xy.length>=4&&s.xy.length%2===0&&(total+=s.xy.length)<=maxInk*2&&
   s.xy.every(v=>dimension(v,0,100000)))
}
// El contenido de la papelera se valida con las mismas reglas que el
// lienzo activo, incluso si el archivo procede de otra instalación.
export const validMapBin=owner=>owner?.mapBin502==null||Array.isArray(owner.mapBin502)&&
 owner.mapBin502.every(t=>Number.isSafeInteger(t?.index)&&t.index>=0&&validAtlas(t.map))
export function validSagaAtlas(w){
 if(!validMapBin(w))return false
 const maps=w?.maps5??[]
 if(!Array.isArray(maps)||!maps.every(validAtlas))return false
 const ids=maps.map(m=>m.uid5).concat((w?.mapBin502||[]).map(t=>t.map.uid5))
 return ids.every(text)&&new Set(ids).size===ids.length
}
const categories5=['Escena','Reino','Mapa geográfico','Universo','Cronología','Mapa mental','Archivo del mundo']
function validReference(n){
 if(n.ref5!=null&&(!categories5.includes(n.ref5.kind)||!text(n.ref5.key)||n.ref5.book5!=null&&!text(n.ref5.book5)))return false
 if(n.group!=null&&!text(n.group))return false
 if(n.kind!=null&&!dimension(n.kind,0,types.length-1)||n.color!=null&&!dimension(n.color,0,colors.length-1))return false
 return !n.link||[0,2,3,4].includes(n.link.kind)&&text(n.link.key)&&(n.link.book5==null||text(n.link.book5))
}
export function validAtlas(m){
 if(m?.uid5!=null&&!text(m.uid5))return false
 if(![m?.left,m?.top,m?.zoom].every(v=>v==null||Number.isFinite(v)))return false
 if(!validDrawing(m?.ink5)||m?.collapsed5!=null&&(!Array.isArray(m.collapsed5)||!m.collapsed5.every(text)))return false
 if(!m||Array.isArray(m)||!Array.isArray(m.nodes)||!Array.isArray(m.edges)||m.title!=null&&!text(m.title))return false
 const ids=new Set(m.nodes.map(n=>n?.id))
 return ids.size===m.nodes.length&&m.nodes.every(n=>n&&dimension(n.pattern43??0,0,designs.length-1)&&dimension(widthOf(n),210)&&dimension(heightOf(n),164)&&text(n.id)&&text(n.text)&&Number.isFinite(n.x)&&Number.isFinite(n.y)&&(!n.photo||photo(n.photo))&&validReference(n))&&
 m.edges.every(e=>Array.isArray(e)&&e.length===2&&e.every(x=>text(x)&&ids.has(x)))&&(!m.styles||Array.isArray(m.styles)&&m.styles.every(v=>v&&text(v.name)))
}
const words=s=>String(s).replace(/[\x00-\x1f]/g,' ').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const svgEl=(name,attr)=>{const g=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attr))g.setAttribute(k,v);return g}
export function atlas({b,db,d,request,modal,schedule,render,openItem,updateBin},snippet=''){
 const base=b.map37??={nodes:[],edges:[],title:'Mapa general'}
 const other=b.maps41??=[]
 // Las vistas de saga apuntan al mismo objeto compartido sin copiar los
 // contenidos en cada libro. Los mapas de novela conservan su índice original.
 const saga=sagaFor(db,b)
 const shared=saga&&validSagaAtlas(saga)?(saga.maps5??=[]):[]
 const maps=[base,...other,...shared]
 const isShared=m=>shared.includes(m)
 let map=shared.find(m=>m.uid5===b.sagaMap5)||
   (Number.isInteger(b.mapIndex41)&&b.mapIndex41<=other.length&&maps[b.mapIndex41])||base
 let selected=new Set(),source,zoom=1,past=[],future=[],spanX=2400,spanY=1600,mode='pan'
 modal('Atlas · Mapas mentales','<div id="atlas"><div class="atBar"></div><div class="atBar"></div><div class="atView"><div class="extent37"><div class="plane37"></div></div></div><aside class="atMini"></aside><output></output></div>')
 const box=d.querySelector('#atlas'),[bar,tools]=box.querySelectorAll('.atBar'),plane=box.querySelector('.plane37'),view=box.querySelector('.atView'),mini=box.querySelector('.atMini'),out=box.querySelector('output')
 const tell=s=>out.textContent=s
 const group=(el,names,fn)=>{const s=document.createElement('select');names.forEach(n=>s.add(new Option(tr(n),n)));s.setAttribute('aria-label',names[0]);s.onchange=()=>{const i=s.selectedIndex;s.selectedIndex=0;if(i)fn(i)};el.append(s);return s}
 const choose=group(bar,['Mapas'],()=>{})
 const chosen=()=>map.nodes.filter(n=>selected.has(n.id))
 const one=()=>chosen()[0]
 // Los datos de fotos y dibujos pueden ser grandes. El historial sólo
 // conserva unas pocas instantáneas si el mapa supera varios megabytes.
 function remember(){
   const bytes=map.nodes.reduce((v,n)=>v+n.text.length*2+(n.photo?.length||0)+320,0)+
     (map.ink5||[]).reduce((v,p)=>v+p.xy.length*8,0)+map.edges.length*256
   past.push(structuredClone(map))
   const keep=clamp(Math.floor(36000000/Math.max(1,bytes)),1,24)
   if(past.length>keep)past.splice(0,past.length-keep)
   future=[]
 }
 function edit(fn){remember();fn();draw();schedule()}
 function undo(a,z){if(!a.length)return;z.push(structuredClone(map));const m=a.pop();for(const k of Object.keys(map))delete map[k];Object.assign(map,m);updateChoices();source=null;selected.clear();draw();schedule()}
 function activate(i){
   map=maps[i]
   if(isShared(map))b.sagaMap5=map.uid5
   else{b.mapIndex41=i;delete b.sagaMap5}
   past=[];future=[];source=null;selected.clear()
   zoom=clamp(Number.isFinite(map.zoom)?map.zoom:1,.001,4)
   updateChoices()
   mode='pan';draw();view.scrollTo(+map.left||0,+map.top||0);schedule()
 }
 const blank=title=>({title,nodes:[],edges:[]})
 function append(m,toSaga=false){
   delete m.temporary502
   if(toSaga){
     m.uid5=id()
     for(const n of m.nodes)for(const link of [n.link,n.ref5]){
       if(link&&!link.book5&&!(n.ref5&&['Universo','Cronología'].includes(link.kind)))link.book5=bookId()
     }
     shared.push(m);maps.push(m)
   }else{
     delete m.uid5
     other.push(m);maps.splice(other.length,0,m)
   }
   activate(maps.indexOf(m))
 }
 choose.onchange=()=>activate(choose.selectedIndex)
 group(bar,['Mapa…','Nuevo','Duplicar','Renombrar','Enviar a la papelera','Plantilla · Trama','Plantilla · Familia','Plantilla · Conflicto',...(saga?['Nuevo en la saga','Copiar a la saga']:[])],i=>{
 if(i===4){
   const common=isShared(map)
   const name=map.title||'Mapa '+(maps.indexOf(map)+1)
   const question=tr('¿Enviar este mapa mental a la papelera?')+' «'+name+'»'
   const scope=common?' '+tr('Se retirará de todos los libros de la saga.'):''
   if(!confirm(question+scope)||!moveMapToBin(db,b,map,common))return
   // Reconstruir la lista también invalida selecciones, vínculos en pantalla
   // e historial de deshacer del mapa que acaba de salir del editor.
   maps.length=0
   maps.push(b.map37,...other,...shared)
   activate(0)
   updateBin()
   tell(tr('Mapa enviado a la papelera.'))
   return
 }
 const title=prompt('Nombre del mapa',i===2||i===9?(map.title||'Mapa')+' · copia':'Mapa '+(maps.length+1))?.trim()
 if(!title)return
 if(i===3)return edit(()=>{map.title=title;updateChoices()})
 const m=i===2||i===9?structuredClone(map):blank(title);m.title=title;delete m.atlasId
 if(i===8||i===9)return append(m,true)
 if(i>4){
 const names=[['Inicio','Incidente','Giro','Clímax','Desenlace'],['Progenitor A','Progenitor B','Descendiente'],['Objetivo','Obstáculo','Consecuencia']][i-5]
 m.nodes=names.map((text,j)=>({id:id(),text,x:i===6?[60,460,260][j]:40+j%3*260,y:i===6?(j===2?300:50):40+Math.floor(j/3)*220}))
 m.edges=names.slice(1).map((_,j)=>[m.nodes[j].id,m.nodes[i===6?2:j+1].id])
 }
 append(m)
 })
 function add(x,y,t='',extra={}){
 const cols=Math.max(1,Math.floor(view.clientWidth/zoom/248))
 let k=0
 if(x==null)while(k<1000&&map.nodes.some(o=>Math.abs(o.x-(view.scrollLeft/zoom+35+k%cols*248))<218&&Math.abs(o.y-(view.scrollTop/zoom+35+Math.floor(k/cols)*194))<175))k++
 const n={id:id(),text:t,x:x??view.scrollLeft/zoom+35+k%cols*248,y:y??view.scrollTop/zoom+35+Math.floor(k/cols)*194,...extra}
 edit(()=>{map.nodes.push(n);selected=new Set([n.id])})
 plane.querySelector('.picked textarea')?.focus()
 }
 const plus=btn('＋ Idea',()=>add());plus.id='addIdea';bar.append(plus)
 group(bar,['Tarjeta…',...types.slice(1)],i=>add(null,null,'',{kind:i}))
 bar.append(btn('Deshacer',()=>undo(past,future)),btn('Rehacer',()=>undo(future,past)))
 function scale(z,px=view.clientWidth/2,py=view.clientHeight/2){const x=(view.scrollLeft+px)/zoom,y=(view.scrollTop+py)/zoom;zoom=map.zoom=clamp(z,.001,4);size();view.scrollTo(x*zoom-px,y*zoom-py);preview();schedule()}
 function bounds(items=map.nodes){
   let x=Infinity,y=Infinity,r=0,h=0
   function point(l,t){x=Math.min(x,l);y=Math.min(y,t);r=Math.max(r,l);h=Math.max(h,t)}
   for(const n of items){point(n.x,n.y);point(n.x+widthOf(n),n.y+heightOf(n))}
   if(items===map.nodes)for(const s of map.ink5||[])for(let j=0;j<s.xy.length;j+=2)point(s.xy[j],s.xy[j+1])
   return {x:Math.max(0,(isFinite(x)?x:0)-30),y:Math.max(0,(isFinite(y)?y:0)-30),r:r+30,h:h+30}
 }
 function fit(items=map.nodes){
   const {x,y,r,h}=bounds(items)
   scale(Math.min(1,view.clientWidth/(r-x),view.clientHeight/(h-y)))
   view.scrollTo(x*zoom,y*zoom)
 }
 bar.append(btn('−',()=>scale(zoom/1.2)),btn('+',()=>scale(zoom*1.2)),btn('Centrar',()=>fit()),btn('Ampliar',()=>d.classList.toggle('atlasWide')))
 d.addEventListener('close',()=>d.classList.remove('atlasWide'),{once:true})
 const lineType=group(tools,['Línea','Flecha','Doble','Discontinua','Curva'],()=>{})
 lineType.onchange=null
 const label=document.createElement('input');label.placeholder='Relación';label.setAttribute('aria-label','Relación de las tarjetas');label.maxLength=100;label.style.width='110px'
 const color=document.createElement('input');color.type='color';color.value='#9376cb';color.title='Color de línea y lápiz';color.style.width='38px'
 const weight=group(tools,['Fina','Media','Gruesa'],()=>{});weight.onchange=null
 tools.append(label,color)
 function join(a,z){
 if(a===z)return
 const idx=map.edges.findIndex(e=>e.includes(a)&&e.includes(z))
 if(idx>=0&&!confirm('¿Actualizar la relación? Cancelar conserva la anterior.'))return
 edit(()=>{const j=idx<0?map.edges.length:idx;map.edges[j]=[a,z];map.styles??=[];while(map.styles.length<j)map.styles.push({name:''});map.styles[j]={name:label.value,type:lineType.selectedIndex,color:color.value,width:weight.selectedIndex}})
 }
 function cut(ids){const keep=map.edges.map(e=>!e.some(x=>ids.has(x)));map.edges=map.edges.filter((_,i)=>keep[i]);if(map.styles)map.styles=map.styles.filter((_,i)=>keep[i]);source=null}
 group(tools,['Organizar…','Agrupar','Separar','Alinear arriba','Apilar','Distribuir en fila','Bloquear / desbloquear','Desconectar','Duplicar selección','Borrar selección','Cuadrícula','Ajuste magnético','Cambiar forma','Cambiar fuente','Tamaño de texto','Borde',
 'Plegar / desplegar grupo','Cuadrícula automática','Alinear izquierda','Centrar verticalmente',
 'Ajustar altura al texto','Seleccionar todo'],i=>{
 if(i===21){selected=new Set(map.nodes.map(n=>n.id));highlight();return}
 let ns=chosen();if(i===10||i===11)return edit(()=>{const k=i===10?'plain':'snap';map[k]=!map[k]})
 if(!ns.length)return tell('Selecciona una tarjeta o varias con Mayús.')
 if(i===9&&!confirm('¿Borrar las tarjetas seleccionadas y sus conexiones?'))return
 if(i===16){
   const groups=new Set(ns.map(n=>n.group).filter(g=>text(g)&&g))
   if(!groups.size)return tell('Agrupa primero las tarjetas que quieras plegar.')
   return edit(()=>{
     const folded=new Set(map.collapsed5)
     for(const g of groups)folded.has(g)?folded.delete(g):folded.add(g)
     map.collapsed5=[...folded]
   })
 }
 if(i===8){
   // Una copia conserva sus conexiones internas, sin añadir vínculos
   // accidentales a las tarjetas originales ni a grupos anteriores.
   const ids=new Map(ns.map(n=>[n.id,id()])),groups=new Map()
   return edit(()=>{
     for(const n of ns){
       if(n.group&&!groups.has(n.group))groups.set(n.group,id())
       map.nodes.push({...structuredClone(n),id:ids.get(n.id),x:n.x+50,y:n.y+60,group:groups.get(n.group)||''})
     }
     map.edges.slice().forEach(([a,z],j)=>{
       if(ids.has(a)&&ids.has(z)){
         map.edges.push([ids.get(a),ids.get(z)])
         if(map.styles){
           while(map.styles.length<map.edges.length-1)map.styles.push({name:''})
           map.styles[map.edges.length-1]=structuredClone(map.styles[j]||{name:''})
         }
       }
     })
     selected=new Set(ids.values());source=null
   })
 }
 const g=id(),x=ns[0].x,y=ns[0].y
 const cols=Math.ceil(Math.sqrt(ns.length))
 const cw=ns.reduce((v,n)=>Math.max(v,widthOf(n)),0)+28,ch=ns.reduce((v,n)=>Math.max(v,heightOf(n)),0)+28
 if(i===17&&(cols*cw>99000||Math.ceil(ns.length/cols)*ch>99000))return tell('Reduce la selección para organizarla dentro del lienzo.')
 if(i===20){
   const fields=plane.querySelectorAll('.idea37 textarea')
   return edit(()=>map.nodes.forEach((n,j)=>{
     if(selected.has(n.id)&&!n.lock&&!fields[j].closest('.idea37').hidden){
       fields[j].style.height='0';n.cardHeight43=clamp(Math.ceil(fields[j].scrollHeight)+85,164,960)
     }
   }))
 }
 edit(()=>{
 if(i===7||i===9)cut(selected)
 if(i===9){map.nodes=map.nodes.filter(n=>!selected.has(n.id));selected.clear();return}
 let rowY=y,colX=x
 ns.forEach((n,j)=>{
 if(i===1)n.group=g
 if(i===2)delete n.group
 if(i===6)n.lock=!n.lock
 if(!n.lock){
   if(i===17){
     n.x=clamp(x,0,99000-cols*cw)+j%cols*cw
     n.y=clamp(y,0,99000-Math.ceil(ns.length/cols)*ch)+Math.floor(j/cols)*ch
   }
   if(i===18)n.x=x
   if(i===19)n.y=clamp(y+(heightOf(ns[0])-heightOf(n))/2,0,99000)
 }
 if(i===12)n.square=!n.square
 if(i===13)n.serif=!n.serif
 if(i===14)n.large=!n.large
 if(i===15)n.border=!n.border
 if(!n.lock){if(i===3)n.y=y;if(i===4){n.x=x;n.y=Math.min(99000,rowY);rowY+=heightOf(n)+16}if(i===5){n.x=Math.min(99000,colX);colX+=widthOf(n)+20;n.y=y}}
 })
 })
 })
 group(tools,['Diseño…',...designs.map(v=>v[0])],i=>{
   const targets=chosen()
   if(!targets.length)return tell('Selecciona una idea o varias con Mayús.')
   edit(()=>{for(const n of targets)n.pattern43=i-1})
 })
 // Un enlace en una saga identifica también el libro original. Un tablero
 // compartido nunca abrirá una tarjeta homónima del libro equivocado.
 function bookId(){
   if(!text(b.atlasBook5)||!b.atlasBook5)b.atlasBook5=id()
   return b.atlasBook5
 }
 const owner=link=>!link?.book5||link.book5===b.atlasBook5?b:db?.books.find(o=>o.saga4===b.saga4&&o.atlasBook5===link.book5)
 const linkBook=n=>owner(n.link||n.ref5)
 const linkTarget=n=>n.link&&linkBook(n)?.lists[n.link.kind].find(x=>x.atlasId===n.link.key)
 const targetName=n=>linkTarget(n)?.title||lookup(n)?.title||types[n.kind]||'Idea'
 const picker=document.createElement('select');picker.setAttribute('aria-label','Vincular al mapa');tools.append(picker)
 const items=[]
 // Los objetivos se resuelven localmente. El catálogo se reconstruye al
 // cambiar de mapa y no se guardan rutas, direcciones web ni código.
 const catalogs=new Map()
 function catalog(book){
   if(catalogs.has(book))return catalogs.get(book)
   const refs=[]
   const addRef=(k,list,describe,key=x=>x.atlasId)=>{
     for(const obj of list||[]){
       const kind=categories5[k]
       refs.push({kind,item:obj,title:obj.title||obj.name||'Sin título',details:()=>describe(obj),key:()=>key(obj)})
     }
   }
   addRef(0,book.lists[0].flatMap(c=>c.scenes||[]),s=>[s.date,s.strand,s.pov,s.body,s.turn])
   addRef(1,book.realms43,r=>[r.capital,r.land,r.borders,r.people,r.history])
   addRef(2,(book.realms43||[]).flatMap(r=>r.maps),m=>m.pins.map(p=>p.name))
   const world=saga||book.world4
   addRef(3,world?.cards,c=>[c.type,c.text],c=>c.id)
   addRef(4,world?.events,e=>[e.who,e.place,e.book,e.chapter,e.text],e=>e.id)
   addRef(5,maps.filter(m=>m!==map),()=>[])
   // Archivo del mundo reemplaza la ficha al editarla. Usamos el nombre y
   // la categoría para consultar cambios de texto sin duplicar sus datos.
   addRef(6,book.world45,x=>[x.type,x.body],x=>JSON.stringify([x.type,x.name]))
   catalogs.set(book,refs)
   return refs
 }
 function lookup(n){
   if(!n.ref5)return
   const book=linkBook(n)
   if(!book)return
   return catalog(book).find(e=>e.kind===n.ref5.kind&&e.key()===n.ref5.key)
 }
 function updateChoices(){
   items.length=0;catalogs.clear()
   picker.replaceChildren(new Option('Vincular…'))
   for(const kind of [0,2,3,4])for(const item of b.lists[kind]){
     items.push({item,kind});picker.add(new Option(['Capítulo','','Personaje','Lugar','Nota'][kind]+' · '+item.title))
   }
   for(const e of catalog(b)){
     items.push(e);picker.add(new Option(e.kind+' · '+e.title))
   }
 }
 function ref(kind,item,key){
   if(!key){
     if(!text(item.atlasId)||!item.atlasId)item.atlasId=id()
     key=item.atlasId
   }
   const link={kind,key}
   if(isShared(map)&&!['Universo','Cronología'].includes(kind))link.book5=bookId()
   return link
 }
 function showRef(n){
   const entry=lookup(n)
   if(!entry)return tell('La referencia ya no está disponible. Vuelve a vincular la tarjeta.')
   if(entry.kind==='Mapa mental')return activate(maps.indexOf(entry.item))
   const boxRef=document.createElement('dialog')
   boxRef.className='atlasRef5'
   const title=document.createElement('h3'),detail=document.createElement('p')
   title.textContent=entry.kind+' · '+entry.title
   detail.textContent=entry.details().filter(text).filter(Boolean).join('\n\n')||'Esta ficha aún no tiene descripción.'
   boxRef.append(title,detail)
   if(entry.kind==='Mapa geográfico'){
     const image=new Image();image.src=entry.item.src;image.alt=entry.title;boxRef.append(image)
   }
   boxRef.append(btn('Volver al mapa',()=>boxRef.close()))
   boxRef.onclose=()=>boxRef.remove()
   box.append(boxRef);boxRef.showModal()
 }
 picker.onchange=()=>{
   const entry=items[picker.selectedIndex-1];if(!entry)return
   const {item,kind}=entry,link=ref(kind,item,entry.key?.())
   const field=text(kind)?'ref5':'link'
   if(relink.checked&&one())edit(()=>{
     for(const n of chosen()){delete n.ref5;delete n.link;n[field]={...link}}
   })
   else add(null,null,'',{[field]:link})
   picker.selectedIndex=0
 }
 group(tools,['Convertir en…','Capítulo','Personaje','Lugar','Nota'],i=>{
 const n=one();if(!n)return tell('Selecciona primero una tarjeta.')
 const title=prompt('Título',n.text.split('\n')[0].slice(0,90))?.trim();if(!title)return
 const k=[0,0,2,3,4][i],item={title,body:k?n.text:'<p>'+words(n.text)+'</p>',note:'',atlasId:id()}
 b.lists[k].push(item);delete n.ref5;n.link=ref(k,item);schedule();d.close();render()
 })
 function file(accept,fn){const f=document.createElement('input');f.type='file';f.accept=accept;const m=map;f.onchange=async()=>{try{if(f.files[0]&&d.open&&map===m)await fn(f.files[0],m)}catch{alert('Archivo no válido o demasiado grande.')}};f.click()}
 tools.append(btn('Imagen',()=>file('image/*',async(f,m)=>{const photo=await resize(f);if(d.open&&map===m)add(null,null,'',{photo,kind:12})})))
 group(bar,['Archivo…','Importar JSON','Guardar JSON','Esquema TXT','SVG','PNG','PDF','Imprimir PDF'],async i=>{
 const name=(map.title||'Mapa').slice(0,90)
 if(i===1)return file('.json',async f=>{
 if(f.size>24000000)throw Error()
 const m=JSON.parse(await f.text(),(k,v)=>['__proto__','constructor','prototype'].includes(k)?undefined:v)
 if(!validAtlas(m)||m.nodes.length>3000||m.edges.length>9000)throw Error()
 for(const n of m.nodes){delete n.link;delete n.ref5}
 delete m.atlasId
 if(d.open)append(m)
 })
 if(i===2)return download(name+'.json',JSON.stringify(map),'application/json')
 if(i===3)return download(name+'.txt',map.nodes.map(n=>targetName(n)+' · '+n.text).join('\n\n')+'\n\n'+map.edges.map(([a,z],j)=>[a,map.styles?.[j]?.name||'→',z].map(x=>map.nodes.find(n=>n.id===x)?.text||x).join(' ')).join('\n'))
 try{await exportMap(i,name)}catch{alert('No se pudo exportar el mapa. Prueba SVG.')}
 })

 // Los controles nuevos se añaden después de los originales para mantener
 // el orden de teclado y las opciones de archivo conocidas por los usuarios.
 const more=document.createElement('div')
 more.className='atBar extras5'
 tools.after(more)
 const relink=document.createElement('input')
 relink.type='checkbox'
 const toggle=document.createElement('label')
 toggle.append(relink,' Vincular selección')
 toggle.title='Vincular… usará las tarjetas seleccionadas en lugar de crear otra.'
 const pen=btn('Lápiz',()=>setMode(mode==='pen'?'pan':'pen'))
 const eraser=btn('Borrar trazo',()=>setMode(mode==='erase'?'pan':'erase'))
 const area=btn('Marco',()=>setMode(mode==='box'?'pan':'box'))
 area.title='Arrastra un marco sobre las tarjetas para seleccionarlas. También puedes pulsar Mayús al arrastrar.'
 pen.title='Dibuja en el fondo con el color y grosor de la línea.'
 eraser.title='Pulsa un trazo del fondo para quitarlo.'
 const reset=btn('100 %',()=>scale(1))
 more.append(pen)
 const shape=group(more,['Trazo libre','Recta','Rectángulo','Elipse'],()=>{})
 shape.onchange=()=>setMode('pen')
 shape.setAttribute('aria-label','Forma del lápiz')
 more.append(eraser,area,reset)
 const search=document.createElement('input')
 search.type='search';search.placeholder='Buscar idea';search.setAttribute('aria-label','Buscar idea')
 function findNext(){
   const query=search.value.toLocaleLowerCase().trim()
   if(!query)return tell('Escribe una palabra para localizar una tarjeta.')
   const hits=map.nodes.filter(n=>(targetName(n)+' '+n.text).toLocaleLowerCase().includes(query))
   if(!hits.length)return tell('Sin coincidencias en este mapa.')
   const index=(hits.indexOf(one())+1)%hits.length,n=hits[index]
   if(n.group&&map.collapsed5?.includes(n.group))map.collapsed5=map.collapsed5.filter(g=>g!==n.group)
   selected=new Set([n.id]);draw();fit([n])
   tell('Coincidencia '+(index+1)+' de '+hits.length)
 }
 search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();findNext()}}
 more.append(search,btn('Siguiente',findNext),toggle)
 group(more,['Lienzo…','Mostrar / ocultar minimapa','Encuadrar selección','Quitar vínculos','Limpiar dibujo',
   'Añadir imagen a selección','Quitar imagen de selección','Desplegar todos los grupos'],i=>{
   if(i===1)return edit(()=>map.hideMini5=!map.hideMini5)
   if(i===4){
     if(map.ink5?.length&&confirm('¿Quitar todos los trazos de este mapa?'))edit(()=>map.ink5=[])
     return
   }
   if(i===7)return edit(()=>map.collapsed5=[])
   const ns=chosen()
   if(!ns.length)return tell('Selecciona una tarjeta o varias con Mayús.')
   if(i===2)return fit(ns)
   if(i===3)return edit(()=>{for(const n of ns){delete n.link;delete n.ref5}})
   if(i===5){
     if(ns.length!==1)return tell('Selecciona una sola idea para adjuntar una imagen.')
     return file('image/png,image/jpeg,image/webp',async(f,m)=>{
       const data=await resize(f)
       if(d.open&&map===m&&map.nodes.includes(ns[0]))edit(()=>ns[0].photo=data)
     })
   }
   if(i===6)edit(()=>{for(const n of ns)delete n.photo})
 })
 function setMode(next,repaint=false){
   mode=next
   if(!repaint&&source){
     source=null
     for(const card of plane.querySelectorAll('.idea37'))card.querySelector('div button').textContent=tr('Unir')
   }
   plane.dataset.mode=mode
   for(const [button,tool] of [[pen,'pen'],[eraser,'erase'],[area,'box']])button.setAttribute('aria-pressed',String(mode===tool))
   size()
 }
 function size(){
 const {r,h}=bounds();spanX=Math.min(100000,Math.max(2400,r+600));spanY=Math.min(100000,Math.max(1600,h+600))
 Object.assign(plane.style,{width:spanX+'px',height:spanY+'px',transform:'scale('+zoom+')',backgroundImage:map.plain?'none':''})
 Object.assign(plane.parentNode.style,{width:spanX*zoom+'px',height:spanY*zoom+'px'})
 const help={pan:'Mayús + arrastre selecciona · Ctrl + rueda amplía',box:'Arrastra un marco sobre el fondo',pen:'Dibuja sobre el fondo · ajusta el color y el grosor en Línea',erase:'Pulsa el trazo que quieres borrar'}
 tell(Number((zoom*100).toFixed(1))+' % · '+map.nodes.length+' tarjetas · '+help[mode])
 mini.hidden=!!map.hideMini5
 }
 // Plegar cambia la representación del grupo, sin tocar las coordenadas
 // ni las aristas. Las exportaciones muestran el contenido completo.
 function leaders(){
   const result=new Map(),folded=new Set(map.collapsed5)
   for(const n of map.nodes)if(n.group&&folded.has(n.group)&&!result.has(n.group))result.set(n.group,n)
   return result
 }
 function inkPath(s){
   return svgEl('polyline',{points:s.xy.join(' '),stroke:s.color,'stroke-width':s.width,
     fill:'none','stroke-linecap':'round','stroke-linejoin':'round',class:'ink5'})
 }
 function lines(expanded=false){
 const svg=svgEl('svg',{width:spanX,height:spanY,style:'width:'+spanX+'px;height:'+spanY+'px;stroke:none'})
 for(const stroke of map.ink5||[]){
   const line=inkPath(stroke)
   if(!expanded)line.onpointerdown=e=>{
     if(mode!=='erase'||e.button!==0)return
     e.preventDefault();e.stopPropagation()
     edit(()=>map.ink5=map.ink5.filter(s=>s!==stroke))
   }
   svg.append(line)
 }
 const reps=expanded?new Map():leaders()
 const nodes=new Map(map.nodes.map(n=>[n.id,reps.get(n.group)||n])),areas=new Map()
 for(const n of map.nodes)if(n.group&&!reps.has(n.group)){
 const g=areas.get(n.group)||{l:n.x,t:n.y,r:n.x,h:n.y};g.l=Math.min(g.l,n.x);g.t=Math.min(g.t,n.y);g.r=Math.max(g.r,n.x+widthOf(n));g.h=Math.max(g.h,n.y+heightOf(n));areas.set(n.group,g)
 }
 for(const g of areas.values())svg.append(svgEl('rect',{x:g.l-12,y:g.t-12,width:g.r-g.l+24,height:g.h-g.t+24,rx:20,fill:'#8074c52a',stroke:'#8976ba'}))
 map.edges.forEach(([a,b],j)=>{
 const n=nodes.get(a),m=nodes.get(b);if(!n||!m||n===m)return
 const style=map.styles?.[j]||{},c=validColor(style.color)?style.color:'#9684c4'
 // Intersección de la línea entre centros con los bordes de cada tarjeta.
 const cx=o=>o.x+widthOf(o)/2,cy=o=>o.y+heightOf(o)/2
 const dx=cx(m)-cx(n),dy=cy(m)-cy(n)
 const edge=o=>Math.min(.5,1/Math.max(Math.abs(dx)*2/widthOf(o),Math.abs(dy)*2/heightOf(o)))
 const x=cx(n)+edge(n)*dx,y=cy(n)+edge(n)*dy,u=cx(m)-edge(m)*dx,v=cy(m)-edge(m)*dy
 const mid=(x+u)/2,top=(y+v)/2
 svg.append(svgEl('path',{d:'M'+x+' '+y+(style.type===4?' Q'+mid+' '+(top-100):' L')+' '+u+' '+v,fill:'none',stroke:c,'stroke-width':[2,4,7][style.width]||2,'stroke-dasharray':style.type===3?'8 5':'none'}))
 function arrow(px,py,angle){svg.append(svgEl('path',{d:'M0 0 L-16 7 L-16 -7 Z',transform:'translate('+px+' '+py+') rotate('+angle+')',fill:c}))}
 const angle=Math.atan2(dy,dx)*180/Math.PI
 if(style.type===1||style.type===2)arrow(u,v,angle)
 if(style.type===2)arrow(x,y,angle+180)
 const txt=svgEl('text',{x:mid,y:top-(style.type===4?53:5),'text-anchor':'middle',fill:c,'font-size':15});txt.textContent=style.name||'';svg.append(txt)
 })
 return svg
 }
 function preview(){
 if(mini.hidden)return
 const s=svgEl('svg',{viewBox:'0 0 '+spanX+' '+spanY,width:'100%',height:'100%',preserveAspectRatio:'none'})
 const reps=leaders()
 for(const stroke of map.ink5||[]){
   const path=inkPath(stroke);path.setAttribute('stroke-width',spanX/170);s.append(path)
 }
 for(const n of map.nodes)if(!reps.has(n.group)||reps.get(n.group)===n)s.append(svgEl('rect',{x:n.x,y:n.y,width:widthOf(n),height:heightOf(n),fill:selected.has(n.id)?'#ffdf8a':'#a397ed'}))
 s.append(svgEl('rect',{x:view.scrollLeft/zoom,y:view.scrollTop/zoom,width:view.clientWidth/zoom,height:view.clientHeight/zoom,stroke:'#29c49b','stroke-width':spanX/90,fill:'none'}))
 mini.replaceChildren(s)
 }
 // El indicador de vista se desplaza sin volver a crear miles de nodos al
 // navegar. En el borde del lienzo se reserva espacio para nuevas tarjetas.
 mini.title='Minimapa · pulsa o arrastra para navegar'
 mini.onpointerdown=e=>{
   if(e.button!==0)return
   const r=mini.getBoundingClientRect(),w=spanX,h=spanY
   const move=(dx,dy)=>view.scrollTo((e.clientX+dx-r.left)/r.width*w*zoom-view.clientWidth/2,(e.clientY+dy-r.top)/r.height*h*zoom-view.clientHeight/2)
   move(0,0);drag(e,move)
 }
 view.onscroll=()=>{
   if(!d.open||!d.contains(view))return
   map.left=view.scrollLeft;map.top=view.scrollTop
   const rect=mini.firstChild?.lastChild
   if(rect){rect.setAttribute('x',map.left/zoom);rect.setAttribute('y',map.top/zoom)}
   schedule()
 }
 view.onwheel=e=>{
   if(e.ctrlKey||e.metaKey){
     e.preventDefault()
     const r=view.getBoundingClientRect()
     scale(zoom*(e.deltaY<0?1.15:1/1.15),e.clientX-r.left,e.clientY-r.top)
   }
 }
 function drag(e,move,end){
 e.preventDefault()
 const startMap=map
 const done=ev=>{
   if(ev.pointerId!==e.pointerId)return
   window.removeEventListener('pointermove',motion);window.removeEventListener('pointerup',done);window.removeEventListener('pointercancel',done)
   if(d.open&&d.contains(view)&&startMap===map)end?.(ev)
 }
 const motion=ev=>{if(ev.pointerId!==e.pointerId)return;if(!d.open||!d.contains(view)||startMap!==map)return done(ev);move(ev.clientX-e.clientX,ev.clientY-e.clientY)}
 window.addEventListener('pointermove',motion);window.addEventListener('pointerup',done);window.addEventListener('pointercancel',done)
 }
 function sketch(e,x,y){
   const ink=map.ink5||[]
   const free=maxInk-ink.reduce((v,s)=>v+s.xy.length/2,0)
   if(ink.length>=1000||free<2)return tell('Límite de dibujo alcanzado. Quita trazos o crea otro mapa.')
   const stroke={xy:[x,y],color:color.value,width:[2,4,7][weight.selectedIndex]}
   const path=inkPath(stroke)
   plane.firstChild.append(path)
   const points=stroke.xy,kind=shape.selectedIndex
   if(kind&&free<[0,2,5,65][kind]){
     path.remove();return tell('No hay espacio para esta forma. Quita algún trazo.')
   }
   drag(e,(dx,dy)=>{
     const a=clamp(Math.round(x+dx/zoom),0,100000),b=clamp(Math.round(y+dy/zoom),0,100000)
     if(kind===0){
       if(points.length>=Math.min(8192,free*2)||Math.hypot(a-points.at(-2),b-points.at(-1))*zoom<2)return
       points.push(a,b)
     }else if(kind===1)points.splice(2,2,a,b)
     else if(kind===2)points.splice(2,8,a,y,a,b,x,b,x,y)
     else{
       points.length=0
       for(let i=0;i<=64;i++){
         const theta=i*Math.PI/32
         points.push(Math.round((a+x)/2+(a-x)*Math.cos(theta)/2),Math.round((b+y)/2+(b-y)*Math.sin(theta)/2))
       }
     }
     path.setAttribute('points',points.join(' '))
   },()=>{
     if(points.length===2)points.push(x,y)
     // Otro puntero puede haber terminado su gesto durante este arrastre.
     // Comprobar de nuevo el límite evita guardar un mapa que no se pueda leer.
     if(!validDrawing([...(map.ink5||[]),stroke])){
       path.remove();return tell('Límite de dibujo alcanzado. Quita trazos o crea otro mapa.')
     }
     edit(()=>(map.ink5??=[]).push(stroke))
   })
 }
 function marquee(e,x,y){
   const before=e.shiftKey?new Set(selected):new Set()
   const rect=document.createElement('div');rect.className='marquee5';plane.append(rect)
   const reps=leaders()
   const move=(dx,dy)=>{
     const l=Math.min(x,x+dx/zoom),t=Math.min(y,y+dy/zoom),w=Math.abs(dx/zoom),h=Math.abs(dy/zoom)
     Object.assign(rect.style,{left:l+'px',top:t+'px',width:w+'px',height:h+'px'})
     selected=new Set(before)
     const groups=new Set()
     for(const n of map.nodes){
       if(reps.has(n.group)&&reps.get(n.group)!==n)continue
       if(n.x<l+w&&n.y<t+h&&n.x+widthOf(n)>l&&n.y+heightOf(n)>t){
         selected.add(n.id)
         if(n.group)groups.add(n.group)
       }
     }
     for(const n of map.nodes)if(groups.has(n.group))selected.add(n.id)
     highlight()
   }
   move(0,0)
   drag(e,move,()=>{rect.remove();setMode('pan');preview();tell(selected.size+' tarjetas seleccionadas')})
 }
 plane.onpointerdown=e=>{
   if(e.target!==plane||e.button!==0||!e.isPrimary)return
   const r=plane.getBoundingClientRect(),x=clamp(Math.round((e.clientX-r.left)/zoom),0,100000),y=clamp(Math.round((e.clientY-r.top)/zoom),0,100000)
   if(e.shiftKey||mode==='box')return marquee(e,x,y)
   if(mode==='pen')return sketch(e,x,y)
   selected.clear();setMode(mode);highlight();preview()
   const ox=view.scrollLeft,oy=view.scrollTop
   drag(e,(a,b)=>view.scrollTo(ox-a,oy-b))
 }
 plane.ondblclick=e=>{if(e.target===plane&&mode==='pan'&&!e.shiftKey)add(Math.max(0,e.offsetX-100),Math.max(0,e.offsetY-60))}
 function highlight(){Array.from(plane.querySelectorAll('.idea37')).forEach((c,j)=>c.classList.toggle('picked',selected.has(map.nodes[j].id)))}
 function draw(){
 setMode(mode,true);choose.replaceChildren(...maps.map((m,i)=>new Option((isShared(m)?'Saga · ':'')+(m.title||'Mapa '+(i+1)))));choose.selectedIndex=maps.indexOf(map)
 plane.replaceChildren(lines())
 const cards=[],reps=leaders()
 for(const n of map.nodes){
 n.x=clamp(n.x,0,99000);n.y=clamp(n.y,0,99000)
 const card=document.createElement('div');card.className='idea37'
 if(reps.has(n.group)){
   card.hidden=reps.get(n.group)!==n
   if(!card.hidden){
     const show=btn('Desplegar grupo',()=>edit(()=>map.collapsed5=map.collapsed5.filter(g=>g!==n.group)))
     show.className='showGroup5'
     card.append(show)
   }
 }
 const pos=()=>{card.style.left=n.x+'px';card.style.top=n.y+'px'}
 pos();card.style.background=colors[n.color]||colors[0];if(n.square)card.style.borderRadius='0';if(n.border)card.style.border='2px solid #67599f'
 const top=document.createElement('div'),handle=document.createElement('b');handle.textContent=n.lock?'🔒':'⠿';handle.title='Mover · arrastra el botón Unir sobre otra tarjeta para conectar'
 const connect=btn(source===n?'Cancelar':'Unir',()=>{if(!source){source=n;connect.textContent='Cancelar'}else{const a=source;source=null;join(a.id,n.id);draw()}})
 connect.draggable=true;connect.ondragstart=e=>e.dataTransfer.setData('application/x-idea',n.id)
 card.ondragover=e=>e.preventDefault()
 card.ondrop=e=>{e.preventDefault();const a=e.dataTransfer.getData('application/x-idea');if(map.nodes.some(x=>x.id===a))join(a,n.id)}
 const del=btn('×',()=>edit(()=>{cut(new Set([n.id]));map.nodes.splice(map.nodes.indexOf(n),1);selected.delete(n.id)}))
 if(n.pattern43){
   top.style.backgroundImage=texture(n.pattern43)
   top.style.borderRadius='5px'
 }
 top.append(handle,connect,btn('◉',()=>edit(()=>n.color=((+n.color||0)+1)%5)),del)
 const title=btn(targetName(n),()=>{if(n.ref5)return showRef(n);const item=linkTarget(n);if(item&&linkBook(n)!==b)return tell('Vínculo de otra novela. Ábrela desde la biblioteca: '+linkBook(n).title);if(item){d.close();openItem(n.link.kind,b.lists[n.link.kind].indexOf(item))}else tell(n.link?'El elemento vinculado ya no está disponible.':'Selecciona Convertir en… para crear una ficha.')})
 title.className='atTitle';title.textContent=targetName(n)
 const field=document.createElement('textarea');field.value=n.text;field.placeholder=tr('Escribe una idea…');field.onfocus=()=>remember();field.oninput=()=>{n.text=field.value;schedule()}
 if(n.large)field.style.fontSize='19px';if(n.serif)field.style.fontFamily='Georgia,serif'
 card.append(top,title,field)
 field.oncontextmenu=e=>ideaReview(e,field,b,request,remember)
 if(n.photo){const img=new Image();img.src=n.photo;img.alt='Referencia';card.append(img);field.style.width='52%'}
 function layout(){
   card.style.width=widthOf(n)+'px'
   card.style.height=heightOf(n)+'px'
   field.style.height=(heightOf(n)-78)+'px'
   if(n.photo)card.querySelector('img').style.height=field.style.height
 }
 layout()
 if(!n.lock){
   const grip=document.createElement('span')
   grip.className='resize43'
   grip.title='Arrastra para cambiar el tamaño de la idea'
   grip.onpointerdown=e=>{
     if(e.button!==0)return
     e.stopPropagation()
     const w=widthOf(n),h=heightOf(n),scale=zoom
     // Una entrada en el historial por gesto, aunque se reciban muchos movimientos.
     remember()
     drag(e,(dx,dy)=>{
       n.cardWidth43=clamp(Math.round(w+dx/scale),210,960)
       n.cardHeight43=clamp(Math.round(h+dy/scale),164,960)
       layout()
       size()
       plane.firstChild.replaceWith(lines())
       preview()
     },()=>{schedule();draw()})
   }
   card.append(grip)
 }
 card.onpointerdown=e=>{if(e.shiftKey||e.ctrlKey||e.metaKey){
   if(e.target.closest('button'))return
   e.preventDefault()
   const remove=selected.has(n.id)
   for(const o of map.nodes)if(o===n||reps.has(n.group)&&o.group===n.group)remove?selected.delete(o.id):selected.add(o.id)
   highlight();preview();return
 }
 if(!selected.has(n.id))selected=new Set([n.id])
 if(n.group)map.nodes.filter(o=>o.group===n.group).forEach(o=>selected.add(o.id))
 highlight();preview()
 if(e.target!==handle||n.lock||e.button!==0)return
 const origins=cards.filter(c=>selected.has(c.n.id)&&!c.n.lock).map(c=>({...c,x:c.n.x,y:c.n.y}))
 remember();const align=v=>clamp(map.snap?Math.round(v/20)*20:Math.round(v),0,99000)
 drag(e,(dx,dy)=>{for(const o of origins){o.n.x=align(o.x+dx/zoom);o.n.y=align(o.y+dy/zoom);o.pos()}plane.firstChild.replaceWith(lines());size();preview()},()=>{schedule();draw()})
 }
 cards.push({n,pos});plane.append(card)
 }
 highlight();preview()
 }
 async function exportMap(i,name){
 const {x,y,r,h}=bounds(),w=Math.max(100,r-x),height=Math.max(100,h-y)
 const svg=lines(true);svg.removeAttribute('style');svg.setAttribute('viewBox',[x,y,w,height].join(' '));svg.setAttribute('width',w);svg.setAttribute('height',height)
 // Los patrones de la exportación proceden del mismo catálogo cerrado.
 const defs=svgEl('defs',{})
 for(const i of new Set(map.nodes.map(n=>n.pattern43).filter(Boolean))){
   const pattern=svgEl('pattern',{id:'design'+i,width:24,height:24,patternUnits:'userSpaceOnUse'})
   pattern.append(motif(i))
   defs.append(pattern)
 }
 svg.append(defs)
 for(const n of map.nodes){
 svg.append(svgEl('rect',{x:n.x,y:n.y,width:widthOf(n),height:heightOf(n),rx:n.square?0:10,fill:colors[n.color]||colors[0]}))
 if(n.pattern43)svg.append(svgEl('rect',{x:n.x+5,y:n.y+3,width:widthOf(n)-10,height:19,rx:4,fill:'url(#design'+n.pattern43+')'}))
 if(n.photo)svg.append(svgEl('image',{x:n.x+widthOf(n)*.53,y:n.y+35,width:widthOf(n)*.44,height:heightOf(n)-45,href:n.photo}))
 // Limitar el texto a la superficie disponible también en SVG, PNG y PDF.
 const cols=Math.floor((widthOf(n)*(n.photo ? .51 : 1)-12)/8),rows=Math.floor((heightOf(n)-8)/19)
 const content=[targetName(n),...(n.text.match(new RegExp('.{1,'+cols+'}','gu'))||[])]
 content.slice(0,rows).forEach((v,j)=>{
   const t=svgEl('text',{x:n.x+8,y:n.y+18+j*19,'font-size':13,fill:'#282437'})
   t.textContent=Array.from(v).slice(0,cols).join('')+(j===rows-1&&content.length>rows?'…':'')
   svg.append(t)
 })
 }
 const data=new XMLSerializer().serializeToString(svg)
 if(i===4)return download(name+'.svg',data,'image/svg+xml')
 const canvas=document.createElement('canvas'),s=Math.min(2,5000/Math.max(w,height));canvas.width=Math.ceil(w*s);canvas.height=Math.ceil(height*s)
 const ctx=canvas.getContext('2d'),img=new Image()
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(data);await img.decode()
 ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height)
 const png=await new Promise(r=>canvas.toBlob(r))
 if(!png)throw Error()
 if(i===5)return download(name+'.png',png,'image/png')
 const pdf=await PDFDocument.create(),pic=await pdf.embedPng(await png.arrayBuffer())
 const cols=i===7?Math.min(8,Math.ceil(w/1100)):1,rows=i===7?Math.min(8,Math.ceil(height/750)):1
 for(let b=0;b<rows;b++)for(let a=0;a<cols;a++){
 const pw=w/cols,ph=height/rows,ratio=Math.min(842/pw,595/ph)
 pdf.addPage([pw*ratio,ph*ratio]).drawImage(pic,{x:-a*pw*ratio,y:-(rows-b-1)*ph*ratio,width:w*ratio,height:height*ratio})
 }
 download(name+'.pdf',await pdf.save(),'application/pdf')
 }
 activate(maps.indexOf(map))
 if(snippet)add(null,null,snippet)
}

