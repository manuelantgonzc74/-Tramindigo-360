// SPDX-License-Identifier: GPL-3.0-only
import {exchange} from "./formats45"
// Las colecciones se calculan al abrirlas. Nunca copian ni reordenan el manuscrito.
import {numberAt} from './numbering'
import {states,colors} from './binder'
const types=['Cultura','Facción','Sistema de magia','Religión','Tecnología','Idioma','Objeto']
const fields=['pov','kind','place','cast','tags','collection']
const filters=['query','stage','color','group',...fields]
const labels=['Punto de vista','Tipo de escena','Lugar','Personajes','Palabras clave','Colección']
const norm=s=>s.normalize('NFC').toLocaleLowerCase('es').trim()
const record=(o,keys,max)=>o&&typeof o==='object'&&!Array.isArray(o)&&keys.every(k=>typeof o[k]==='string'&&o[k].length<=max)
const list=(v,max,test)=>v==null||Array.isArray(v)&&v.length<=max&&v.every(test)
export function validDesk(b){
 return list(b?.filters45,80,x=>record(x,['name',...filters],200))&&
 list(b?.world45,500,x=>record(x,['name','type'],100)&&types.includes(x.type)&&record(x,['body'],12000))&&
 Array.isArray(b?.lists?.[0])&&b.lists[0].every(c=>c?.meta45==null||record(c.meta45,fields,200))
}
export function desk({b,d,modal,esc,chapterText,count,schedule,open}){
 const q=s=>d.querySelector(s)
 const chapters=b.lists[0]
 const folders=new Map((b.folders||[]).map(f=>[f.id,f.name]))
 const data=chapters.map((c,i)=>{
  const text=chapterText(c), summary=String(c.synopsis??c.note)
  return {c,i,summary,words:count(text),hay:norm([c.title,summary,text].join('\n'))}
 })
 const button=(id,t)=>'<button type="button" id="'+id+'">'+t+'</button>'
 const options=a=>a.map((s,i)=>'<option value="'+i+'">'+esc(s)+'</option>').join('')
 const input=(k,t,v='')=>'<label>'+t+'<input id="m45'+k+'" maxlength="200" value="'+esc(v)+'"></label>'
 const read=keys=>Object.fromEntries(keys.map(k=>[k,q('#m45'+k).value.trim()]))
 const empty=()=>Object.fromEntries(filters.map(k=>[k,'']))
 let filter=empty(),selected=-1
 function view(){
  modal('Mesa de trabajo','<div id="desk45"><div class="tabs45">'+button('index45','Esquema')+button('world45','Archivo del mundo')+'</div><div id="area45"></div></div>')
  q('#index45').onclick=index
  q('#world45').onclick=()=>world()
  index()
 }
 function panel(id,html){
  for(const el of d.querySelectorAll('#desk45 .tabs45 button'))el.classList.toggle('primary',el.id===id)
  q('#area45').innerHTML=html
  d.scrollTop=0
 }
 function index(){
  const presets=b.filters45||[]
  const select=(k,t,items)=>'<label>'+t+'<select id="m45'+k+'"><option value="">Todos</option>'+options(items)+'</select></label>'
  panel('index45','<div class="line45"><select id="preset45" aria-label="Búsquedas guardadas"><option value="-1">Búsquedas guardadas</option>'+options(presets.map(x=>x.name))+'</select>'+button('remove45','Eliminar filtro')+button('clear45','Limpiar')+'</div>'+
   '<div class="grid45">'+input('query','Texto, título o sinopsis')+select('stage','Estado',states)+select('color','Etiqueta',colors)+input('group','Carpeta')+'</div>'+
   '<details><summary>Filtros narrativos</summary><div class="grid45">'+fields.map((k,i)=>input(k,labels[i])).join('')+'</div></details>'+
   '<div class="line45"><input id="name45" maxlength="80" placeholder="Nombre de la búsqueda" aria-label="Nombre de la búsqueda">'+button('add45','Guardar búsqueda')+'<span role="status" id="total45"></span></div><details id="export45"><summary>Exportar los resultados</summary><p>Solo títulos y texto, en orden de manuscrito. Sin imágenes ni formato enriquecido.</p><div class="line45"><select aria-label="Formato" id="format45"><option value="odt">OpenDocument · ODT</option><option value="tex">LaTeX · TEX</option><option value="fountain">Guion · Fountain</option><option value="fdx">Guion básico · FDX</option></select>'+button('download45','Exportar')+'</div><small>Fountain conserva las marcas escritas. En FDX usa @ para personaje, . para escena, &gt; para transición y ! para acción al principio de línea. El resto se exporta como acción.</small></details><div id="rows45"></div>')
  for(const k of filters){
   const el=q('#m45'+k)
   el.value=filter[k]
   el.oninput=()=>{selected=-1;q('#preset45').value='-1';filter=read(filters);rows()}
  }
  q('details').open=fields.some(k=>filter[k])
  q('#preset45').value=String(selected)
  q('#preset45').onchange=e=>{selected=Number(e.target.value);filter=presets[selected]||empty();index()}
  q('#clear45').onclick=()=>{filter=empty();selected=-1;index()}
  q('#remove45').onclick=()=>{
   if(presets[selected]&&confirm('¿Eliminar esta búsqueda guardada?')){presets.splice(selected,1);selected=-1;schedule();index()}
  }
  q('#add45').onclick=()=>{
   const name=q('#name45').value.trim()
   if(!name||presets.some(p=>norm(p.name)===norm(name))||presets.length>=80){
    q('#total45').textContent='Usa otro nombre. Máximo 80 búsquedas.';return
   }
   selected=presets.push({...read(filters),name})-1;b.filters45=presets;schedule();index()
  }
  rows()
 }
 function rows(){
  q('#remove45').disabled=selected<0
  const terms=norm(filter.query).split(/\s+/).filter(Boolean)
  const hits=data.filter(({c,hay})=>
   (!filter.stage||String(c.stage38??0)===filter.stage)&&
   (!filter.color||String(c.color38??0)===filter.color)&&
   norm(folders.get(c.folder)||'').includes(norm(filter.group))&&
   fields.every(k=>!filter[k]||norm(c.meta45?.[k]||'').includes(norm(filter[k])))&&
   terms.every(t=>hay.includes(t)))
  q('#total45').textContent=hits.length+' de '+data.length+' capítulos · '+hits.reduce((n,x)=>n+x.words,0).toLocaleString('es')+' palabras'
  q('#download45').disabled=!hits.length
  q('#download45').onclick=()=>exchange(q('#format45').value,hits,chapterText)
  const root=q('#rows45')
  root.innerHTML=hits.length?'':'<p>No hay coincidencias. Prueba a quitar un filtro.</p>'
  let offset=0
  function more(){
   q('#more45')?.remove()
   for(const {c,i,summary,words} of hits.slice(offset,offset+50)){
    const row=document.createElement('article')
    const m=c.meta45||{}
    row.innerHTML='<div><small>'+esc([folders.get(c.folder),states[c.stage38]||states[0],words+' palabras'].filter(Boolean).join(' · '))+'</small><h3>'+numberAt(c,i)+' · '+esc(c.title)+'</h3><p>'+esc(summary.slice(0,300))+'</p><strong>'+esc(fields.map(k=>m[k]).filter(Boolean).join(' · '))+'</strong></div>'+button('edit45-'+i,'Ficha')+button('open45-'+i,'Abrir')
    row.querySelector('#edit45-'+i).onclick=()=>edit(c)
    row.querySelector('#open45-'+i).onclick=()=>{d.close();open(i)}
    root.append(row)
   }
   offset+=50
   if(offset<hits.length){root.insertAdjacentHTML('beforeend',button('more45','Mostrar más'));q('#more45').onclick=more}
  }
  more()
 }
 function edit(c){
  panel('index45','<h3>'+esc(c.title)+'</h3><div class="grid45">'+fields.map((k,i)=>input(k,labels[i],c.meta45?.[k])).join('')+'</div><p>Estos datos acompañan al capítulo al cambiarlo de posición.</p>'+button('keep45','Guardar ficha')+button('back45','Cancelar'))
  q('#keep45').onclick=()=>{c.meta45=read(fields);schedule();index()}
  q('#back45').onclick=index
  q('#m45pov').focus()
 }
 // Las menciones se buscan literalmente. No se ejecutan expresiones del proyecto.
 function world(i=0){
  const items=b.world45||[],item=items[i]
  panel('world45','<div class="world45"><div id="catalog45">'+button('new45','+ Nueva ficha')+'</div><div><div class="grid45"><label>Categoría<select id="type45">'+options(types)+'</select></label><label>Nombre<input maxlength="100" id="title45"></label></div><label>Descripción, reglas e historia<textarea maxlength="12000" id="body45" rows="7"></textarea></label><div class="line45">'+button('store45','Guardar ficha')+(item?button('delete45','Eliminar')+button('mentions45','Ver menciones'):'')+'</div><p role="status" id="notice45"></p></div></div>')
  items.forEach((x,j)=>{
   const el=document.createElement('button')
   el.type='button';el.textContent=x.type+' · '+x.name
   el.classList.toggle('primary',i===j)
   el.onclick=()=>{if(leave())world(j)}
   q('#catalog45').append(el)
  })
  const title=q('#title45'),body=q('#body45'),type=q('#type45')
  title.value=item?.name||'';body.value=item?.body||'';type.value=String(item?types.indexOf(item.type):0)
  const leave=()=>title.value===(item?.name||'')&&body.value===(item?.body||'')&&types[type.value]===(item?.type||types[0])||confirm('¿Descartar los cambios de la ficha?')
  q('#index45').onclick=()=>{if(leave()){q('#index45').onclick=index;index()}}
  q('#new45').onclick=()=>{if(leave())world(items.length)}
  q('#store45').onclick=()=>{
   const name=title.value.trim()
   if(!name||i>=500||items.some((x,j)=>i!==j&&norm(x.name)===norm(name))){
    q('#notice45').textContent='Elige un nombre único. Máximo 500 fichas.';return
   }
   items[i]={name,body:body.value,type:types[type.value]};b.world45=items;schedule();world(i)
   q('#notice45').textContent='Ficha incorporada al proyecto.'
  }
  if(item){
   q('#delete45').onclick=()=>{if(confirm('¿Eliminar esta ficha del mundo?')){items.splice(i,1);schedule();world()}}
   q('#mentions45').onclick=()=>{if(leave()){selected=-1;filter={...empty(),query:item.name};q('#index45').onclick=index;index()}}
  }
 }
 view()
}
