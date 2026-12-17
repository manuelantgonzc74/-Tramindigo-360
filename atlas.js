// Mapas de la novela. validAtlas controla la estructura y atlas conecta las tarjetas con el
// editor.
// El mapa inicial se conserva en map37 para poder abrir proyectos anteriores.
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
export function validAtlas(m){
 if(!m||Array.isArray(m)||!Array.isArray(m.nodes)||!Array.isArray(m.edges)||m.title!=null&&!text(m.title))return false
 const ids=new Set(m.nodes.map(n=>n?.id))
 return ids.size===m.nodes.length&&m.nodes.every(n=>n&&dimension(n.pattern43??0,0,designs.length-1)&&dimension(widthOf(n),210)&&dimension(heightOf(n),164)&&text(n.id)&&text(n.text)&&Number.isFinite(n.x)&&Number.isFinite(n.y)&&(!n.photo||photo(n.photo))&&(!n.link||[0,2,3,4].includes(n.link.kind)&&text(n.link.key)))&&
 m.edges.every(e=>Array.isArray(e)&&e.length===2&&e.every(x=>text(x)&&ids.has(x)))&&(!m.styles||Array.isArray(m.styles)&&m.styles.every(v=>v&&text(v.name)))
}
const words=s=>String(s).replace(/[\x00-\x1f]/g,' ').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const svgEl=(name,attr)=>{const g=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attr))g.setAttribute(k,v);return g}
export function atlas({b,d,request,modal,schedule,render,openItem},snippet=''){
 const base=b.map37??={nodes:[],edges:[],title:'Mapa general'}
 const other=b.maps41??=[]
 const maps=[base,...other]
 let map=(Number.isInteger(b.mapIndex41)&&maps[b.mapIndex41])||base,selected=new Set(),source,zoom=1,past=[],future=[],spanX=2400,spanY=1600
 modal('Atlas · Mapas mentales','<div id="atlas"><div class="atBar"></div><div class="atBar"></div><div class="atView"><div class="extent37"><div class="plane37"></div></div></div><aside class="atMini"></aside><output></output></div>')
 const box=d.querySelector('#atlas'),[bar,tools]=box.querySelectorAll('.atBar'),plane=box.querySelector('.plane37'),view=box.querySelector('.atView'),mini=box.querySelector('.atMini'),out=box.querySelector('output')
 const tell=s=>out.textContent=s
 const group=(el,names,fn)=>{const s=document.createElement('select');names.forEach(n=>s.add(new Option(tr(n),n)));s.setAttribute('aria-label',names[0]);s.onchange=()=>{const i=s.selectedIndex;s.selectedIndex=0;if(i)fn(i)};el.append(s);return s}
 const choose=group(bar,['Mapas'],()=>{})
 const chosen=()=>map.nodes.filter(n=>selected.has(n.id))
 const one=()=>chosen()[0]
 function remember(){past.push(structuredClone(map));if(past.length>24)past.shift();future=[]}
 function edit(fn){remember();fn();draw();schedule()}
 function undo(a,z){if(!a.length)return;z.push(structuredClone(map));const m=a.pop();for(const k of Object.keys(map))delete map[k];Object.assign(map,m);source=null;selected.clear();draw();schedule()}
 function activate(i){map=maps[i];b.mapIndex41=i;past=[];future=[];source=null;selected.clear();zoom=clamp(+map.zoom||1,.1,4);draw();view.scrollTo(+map.left||0,+map.top||0);schedule()}
 const blank=title=>({title,nodes:[],edges:[]})
 function append(m){other.push(m);maps.push(m);activate(maps.length-1)}
 choose.onchange=()=>activate(choose.selectedIndex)
 group(bar,['Mapa…','Nuevo','Duplicar','Renombrar','Eliminar adicional','Plantilla · Trama','Plantilla · Familia','Plantilla · Conflicto'],i=>{
 if(i===4){const j=maps.indexOf(map);if(!j)return tell('El mapa general siempre se conserva.');if(confirm('¿Eliminar el mapa actual?')){maps.splice(j,1);other.splice(j-1,1);activate(0)}return}
 const title=prompt('Nombre del mapa',i===2?(map.title||'Mapa')+' · copia':'Mapa '+(maps.length+1))?.trim()
 if(!title)return
 if(i===3)return edit(()=>map.title=title)
 const m=i===2?structuredClone(map):blank(title);m.title=title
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
 function scale(z){const x=(view.scrollLeft+view.clientWidth/2)/zoom,y=(view.scrollTop+view.clientHeight/2)/zoom;zoom=map.zoom=clamp(z,.1,4);size();view.scrollTo(x*zoom-view.clientWidth/2,y*zoom-view.clientHeight/2);schedule()}
 function bounds(){let x=Infinity,y=Infinity,r=0,h=0;for(const n of map.nodes){x=Math.min(x,n.x);y=Math.min(y,n.y);r=Math.max(r,n.x+widthOf(n));h=Math.max(h,n.y+heightOf(n))}return {x:Math.max(0,(map.nodes.length?x:0)-30),y:Math.max(0,(map.nodes.length?y:0)-30),r:r+30,h:h+30}}
 function fit(){const {x,y,r,h}=bounds();scale(Math.min(1,view.clientWidth/(r-x),view.clientHeight/(h-y)));view.scrollTo(x*zoom,y*zoom)}
 bar.append(btn('−',()=>scale(zoom-.1)),btn('+',()=>scale(zoom+.1)),btn('Centrar',fit),btn('Ampliar',()=>d.classList.toggle('atlasWide')))
 d.addEventListener('close',()=>d.classList.remove('atlasWide'),{once:true})
 const lineType=group(tools,['Línea','Flecha','Doble','Discontinua','Curva'],()=>{})
 lineType.onchange=null
 const label=document.createElement('input');label.placeholder='Relación';label.maxLength=100;label.style.width='110px'
 const color=document.createElement('input');color.type='color';color.value='#9376cb';color.title='Color de línea';color.style.width='38px'
 const weight=group(tools,['Fina','Media','Gruesa'],()=>{});weight.onchange=null
 tools.append(label,color)
 function join(a,z){
 if(a===z)return
 const idx=map.edges.findIndex(e=>e.includes(a)&&e.includes(z))
 if(idx>=0&&!confirm('¿Actualizar la relación? Cancelar conserva la anterior.'))return
 edit(()=>{const j=idx<0?map.edges.length:idx;map.edges[j]=[a,z];map.styles??=map.edges.map(()=>({name:''}));map.styles[j]={name:label.value,type:lineType.selectedIndex,color:color.value,width:weight.selectedIndex}})
 }
 function cut(ids){const keep=map.edges.map(e=>!e.some(x=>ids.has(x)));map.edges=map.edges.filter((_,i)=>keep[i]);if(map.styles)map.styles=map.styles.filter((_,i)=>keep[i]);source=null}
 group(tools,['Organizar…','Agrupar','Separar','Alinear arriba','Apilar','Distribuir en fila','Bloquear / desbloquear','Desconectar','Duplicar selección','Borrar selección','Cuadrícula','Ajuste magnético','Cambiar forma','Cambiar fuente','Tamaño de texto','Borde'],i=>{
 let ns=chosen();if(i===10||i===11)return edit(()=>{const k=i===10?'plain':'snap';map[k]=!map[k]})
 if(!ns.length)return tell('Selecciona una tarjeta o varias con Mayús.')
 if(i===9&&!confirm('¿Borrar las tarjetas seleccionadas y sus conexiones?'))return
 const g=id(),x=ns[0].x,y=ns[0].y
 edit(()=>{
 if(i===7||i===9)cut(selected)
 if(i===9){map.nodes=map.nodes.filter(n=>!selected.has(n.id));selected.clear();return}
 let rowY=y,colX=x
 ns.forEach(n=>{
 if(i===1)n.group=g
 if(i===2)delete n.group
 if(i===6)n.lock=!n.lock
 if(i===8)map.nodes.push({...n,id:id(),x:n.x+50,y:n.y+60,group:''})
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
 const linkTarget=n=>n.link&&b.lists[n.link.kind].find(x=>x.atlasId===n.link.key)
 const targetName=n=>linkTarget(n)?.title||types[n.kind]||'Idea'
 const picker=document.createElement('select');picker.setAttribute('aria-label','Vincular al mapa');picker.add(new Option('Vincular…'));tools.append(picker)
 const items=[]
 for(const kind of [0,2,3,4])for(const item of b.lists[kind]){items.push({item,kind});picker.add(new Option(['Capítulo','','Personaje','Lugar','Nota'][kind]+' · '+item.title))}
 picker.onchange=()=>{const entry=items[picker.selectedIndex-1];if(!entry)return;const {item,kind}=entry;item.atlasId??=id();add(null,null,'',{link:{kind,key:item.atlasId}});picker.selectedIndex=0}
 group(tools,['Convertir en…','Capítulo','Personaje','Lugar','Nota'],i=>{
 const n=one();if(!n)return tell('Selecciona primero una tarjeta.')
 const title=prompt('Título',n.text.split('\n')[0].slice(0,90))?.trim();if(!title)return
 const k=[0,0,2,3,4][i],item={title,body:k?n.text:'<p>'+words(n.text)+'</p>',note:'',atlasId:id()}
 b.lists[k].push(item);n.link={kind:k,key:item.atlasId};schedule();d.close();render()
 })
 function file(accept,fn){const f=document.createElement('input');f.type='file';f.accept=accept;const m=map;f.onchange=async()=>{try{if(f.files[0]&&d.open&&map===m)await fn(f.files[0],m)}catch{alert('Archivo no válido o demasiado grande.')}};f.click()}
 tools.append(btn('Imagen',()=>file('image/*',async(f,m)=>{const photo=await resize(f);if(d.open&&map===m)add(null,null,'',{photo,kind:12})})))
 group(bar,['Archivo…','Importar JSON','Guardar JSON','Esquema TXT','SVG','PNG','PDF','Imprimir PDF'],async i=>{
 const name=(map.title||'Mapa').slice(0,90)
 if(i===1)return file('.json',async f=>{
 if(f.size>24000000)throw Error()
 const m=JSON.parse(await f.text(),(k,v)=>['__proto__','constructor','prototype'].includes(k)?undefined:v)
 if(!validAtlas(m)||m.nodes.length>3000||m.edges.length>9000)throw Error()
 for(const n of m.nodes)delete n.link
 if(d.open)append(m)
 })
 if(i===2)return download(name+'.json',JSON.stringify(map),'application/json')
 if(i===3)return download(name+'.txt',map.nodes.map(n=>targetName(n)+' · '+n.text).join('\n\n')+'\n\n'+map.edges.map(([a,z],j)=>[a,map.styles?.[j]?.name||'→',z].map(x=>map.nodes.find(n=>n.id===x)?.text||x).join(' ')).join('\n'))
 try{await exportMap(i,name)}catch{alert('No se pudo exportar el mapa. Prueba SVG.')}
 })

 function size(){
 const {r,h}=bounds();spanX=Math.min(100000,Math.max(2400,r+600));spanY=Math.min(100000,Math.max(1600,h+600))
 Object.assign(plane.style,{width:spanX+'px',height:spanY+'px',transform:'scale('+zoom+')',backgroundImage:map.plain?'none':''})
 Object.assign(plane.parentNode.style,{width:spanX*zoom+'px',height:spanY*zoom+'px'})
 tell(Math.round(zoom*100)+' % · '+map.nodes.length+' tarjetas · Mayús selecciona varias · Arrastra el fondo para navegar')
 }
 function lines(){
 const svg=svgEl('svg',{width:spanX,height:spanY,style:'width:'+spanX+'px;height:'+spanY+'px;stroke:none'})
 const nodes=new Map(map.nodes.map(n=>[n.id,n])),areas=new Map()
 for(const n of map.nodes)if(n.group){
 const g=areas.get(n.group)||{l:n.x,t:n.y,r:n.x,h:n.y};g.l=Math.min(g.l,n.x);g.t=Math.min(g.t,n.y);g.r=Math.max(g.r,n.x+widthOf(n));g.h=Math.max(g.h,n.y+heightOf(n));areas.set(n.group,g)
 }
 for(const g of areas.values())svg.append(svgEl('rect',{x:g.l-12,y:g.t-12,width:g.r-g.l+24,height:g.h-g.t+24,rx:20,fill:'#8074c52a',stroke:'#8976ba'}))
 map.edges.forEach(([a,b],j)=>{
 const n=nodes.get(a),m=nodes.get(b);if(!n||!m)return
 const style=map.styles?.[j]||{},c=/^#[0-9a-f]{6}$/i.test(style.color)?style.color:'#9684c4'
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
 const s=svgEl('svg',{viewBox:'0 0 '+spanX+' '+spanY,width:'100%',height:'100%',preserveAspectRatio:'none'})
 for(const n of map.nodes)s.append(svgEl('rect',{x:n.x,y:n.y,width:widthOf(n),height:heightOf(n),fill:'#a397ed'}))
 s.append(svgEl('rect',{x:view.scrollLeft/zoom,y:view.scrollTop/zoom,width:view.clientWidth/zoom,height:view.clientHeight/zoom,stroke:'#29c49b','stroke-width':spanX/90,fill:'none'}))
 mini.replaceChildren(s)
 }
 mini.onclick=e=>{const r=mini.getBoundingClientRect();view.scrollTo((e.clientX-r.left)/r.width*spanX*zoom-view.clientWidth/2,(e.clientY-r.top)/r.height*spanY*zoom-view.clientHeight/2)}
 view.onscroll=()=>{if(!d.open||!d.contains(view))return;map.left=view.scrollLeft;map.top=view.scrollTop;preview();schedule()}
 view.onwheel=e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();scale(zoom+(e.deltaY<0?.1:-.1))}}
 function drag(e,move,end){
 e.preventDefault()
 const done=ev=>{window.removeEventListener('pointermove',motion);window.removeEventListener('pointerup',done);window.removeEventListener('pointercancel',done);end?.(ev)}
 const motion=ev=>{if(!d.open||!d.contains(view))return done(ev);move(ev.clientX-e.clientX,ev.clientY-e.clientY)}
 window.addEventListener('pointermove',motion);window.addEventListener('pointerup',done);window.addEventListener('pointercancel',done)
 }
 plane.onpointerdown=e=>{if(e.target!==plane)return;selected.clear();source=null;highlight();const x=view.scrollLeft,y=view.scrollTop;drag(e,(a,b)=>view.scrollTo(x-a,y-b))}
 plane.ondblclick=e=>{if(e.target===plane)add(Math.max(0,e.offsetX-100),Math.max(0,e.offsetY-60))}
 function highlight(){Array.from(plane.querySelectorAll('.idea37')).forEach((c,j)=>c.classList.toggle('picked',selected.has(map.nodes[j].id)))}
 function draw(){
 size();choose.replaceChildren(...maps.map((m,i)=>new Option(m.title||'Mapa '+(i+1))));choose.selectedIndex=maps.indexOf(map)
 plane.replaceChildren(lines())
 const cards=[]
 for(const n of map.nodes){
 n.x=clamp(n.x,0,99000);n.y=clamp(n.y,0,99000)
 const card=document.createElement('div');card.className='idea37'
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
 const title=btn(targetName(n),()=>{const item=linkTarget(n);if(item){d.close();openItem(n.link.kind,b.lists[n.link.kind].indexOf(item))}else tell(n.link?'El elemento vinculado ya no está disponible.':'Selecciona Convertir en… para crear una ficha.')})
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
 card.onpointerdown=e=>{if(e.shiftKey){e.preventDefault();selected.has(n.id)?selected.delete(n.id):selected.add(n.id);highlight();return}
 if(!selected.has(n.id))selected=new Set([n.id])
 if(n.group)map.nodes.filter(o=>o.group===n.group).forEach(o=>selected.add(o.id))
 highlight()
 if(e.target!==handle||n.lock)return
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
 const svg=lines();svg.removeAttribute('style');svg.setAttribute('viewBox',[x,y,w,height].join(' '));svg.setAttribute('width',w);svg.setAttribute('height',height)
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

