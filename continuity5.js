// SPDX-License-Identifier: GPL-3.0-only
// Registro narrativo por capítulo y matriz de escenas. No se analiza ni
// modifica el texto de la novela al consultar o corregir una incidencia.
import './continuity5.css'
import {block52,publish52} from './escena52'
import {numberAt} from './numbering'
import {group5,labels5,validContinuity5,validRecord5,norm5,volumes5,ledger5,grid5,move5} from './continuityModel5.mjs'

const tones=['Violeta','Azul','Verde','Ocre','Rosa','Turquesa','Rojo','Gris']
const paints=['#9074dd','#508edd','#50a572','#da9931','#d6659a','#229caa','#de6958','#8b8ca2']
const categories=['Todo','Personajes','Secretos','Objetos','Pistas']
const names=['Estado actual','Cronología','Pistas abiertas','Avisos']
const stages=['Pendiente','En borrador','Revisada']
const byChapter=(book,i)=>numberAt(book.lists[0][i],i)+' · '+book.lists[0][i].title
const kinds=Object.keys(labels5)
const tag=(e)=>{
 if(e.kind==='change')return e.who+' · '+e.name+' → '+e.value
 return [labels5[e.kind],e.name,e.who,e.value].filter(Boolean).join(' · ')
}
const toneStyle=t=>'style="--strand5:'+paints[t]+'"'

export function openContinuity5({b,db,schedule,esc,modal,go,tab,clean,snapshot,render}){
 const volumes=()=>volumes5(db,b)
 if(!volumes().every(validContinuity5)){
  modal('Continuidad','<p>Hay datos narrativos incompletos en este proyecto. Revisa una copia antes de continuar.</p>')
  return
 }
 let book=b,chapter=b.index,view=0,category=0,query='',page=0,col=0,linePage=0,tagQuery=''
 let callbacks=[],drag=null
 const chapters=b.lists[0]
 // Paginación en ambos ejes: el diálogo permanece utilizable con miles de capítulos.
 const columnCount=12,rowCount=10,batch=48
 col=Math.floor(b.index/columnCount)
 modal('Continuidad y tramas','<div id="continuity5"></div>')
 const root=document.getElementById('continuity5')
 const q=id=>root.querySelector('#c5'+id)
 const value=id=>q(id).value.trim()
 const select=(id,label,items,i=0)=>'<label>'+label+'<select id="c5'+id+'">'+items.map((t,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>'
 const input=(id,label,text='',max=180,extra='')=>'<label>'+label+'<input id="c5'+id+'" value="'+esc(text)+'" maxlength="'+max+'" '+extra+'></label>'
 const area=(id,label,text='',limit=0)=>'<label>'+label+'<textarea id="c5'+id+'" '+(limit?'maxlength="'+limit+'"':'')+'>'+esc(text)+'</textarea></label>'
 const options=(id,items)=>'<datalist id="c5'+id+'">'+[...new Set(items.filter(Boolean))].slice(0,900).map(s=>'<option value="'+esc(s)+'"></option>').join('')+'</datalist>'
 const button=(label,fn,cls='',extra='')=>'<button type="button" class="'+cls+'" data-fn5="'+(callbacks.push(fn)-1)+'" '+extra+'>'+esc(label)+'</button>'
 const start=()=>{callbacks=[];drag=null}
 const paint=html=>{
  root.innerHTML=html+'<div role="status" id="c5msg"></div>'
  root.closest('dialog').scrollTop=0
 }
 const note=text=>{q('msg').textContent=text}
 const nav=()=>'<div class="co5bar">'+button('Continuidad de la saga',()=>{tab='story';story()},tab==='story'?'primary':'')+
  button('Matriz de tramas',()=>{tab='matrix';matrix()},tab==='matrix'?'primary':'')+'</div>'
 const jump=i=>{root.closest('dialog').close();go(i)}
 root.onclick=e=>{
  const target=e.target.closest('button[data-fn5]')
  if(target&&root.contains(target))callbacks[+target.dataset.fn5]?.()
 }
 root.onkeydown=e=>{
  if(e.key==='Enter'&&e.target.tagName==='INPUT'){
   e.preventDefault()
   root.querySelector('[data-confirm5]')?.click()
  }
 }
 function pager(first,total,size,change){
  if(total<=size)return ''
  const next=first+size
  return '<div class="co5bar">'+button('Anterior',()=>change(Math.max(0,first-size)),'',first?'':'disabled')+
   '<small>'+(first+1)+'–'+Math.min(next,total)+' de '+total+'</small>'+
   button('Siguiente',()=>change(next),'',next>=total?'disabled':'')+'</div>'
 }
 function selector(books,target,i){
  return (books.length>1?select('volume','Libro',books.map((n,k)=>(k+1)+' · '+n.title),books.indexOf(target)):'')+
   select('chapter','Capítulo',target.lists[0].map((_,j)=>byChapter(target,j)),i)
 }
 function story(){
  start()
  const books=volumes(),report=ledger5(books,book,chapter)
  const datasets=[report.current,report.events,report.pending,report.warnings]
  const match=norm5(query)
  const rows=datasets[view].filter(r=>(category===0||categories[category]===r.group)&&
    (!match||norm5([tag(r.current||r.e),r.e.note,r.e.when,r.e.place,r.reason,r.chapter.title,r.book.title].join(' ')).includes(match)))
  const status=button('Hasta el final de la saga',()=>{
   book=books.at(-1);chapter=book.lists[0].length-1;page=0;story()
  })
  page=Math.min(page,Math.max(0,Math.ceil(rows.length/batch)-1))
  const paging=()=>pager(page*batch,rows.length,batch,n=>{page=n/batch;story()})
  const list=rows.slice(page*batch,(page+1)*batch).map(r=>{
   const e=view===0&&r.current?r.current:r.e
   const seq=r.chapter.continuity5
   const promote=change=>{
    const j=r.pos+change
    ;[seq[j],seq[r.pos]]=[seq[r.pos],seq[j]]
    schedule();story()
   }
   return '<article '+toneStyle(categories.indexOf(r.group))+'><div><small>'+esc([r.group,r.book.title,byChapter(r.book,r.i),e.when,e.place].filter(Boolean).join(' · '))+'</small>'+
    (r.reason?'<strong>'+esc(r.reason)+'</strong>':'')+
    '<b>'+esc(tag(e))+'</b>'+(e.note?'<p>'+esc(e.note)+'</p>':'')+'</div><div class="co5bar">'+
    (view===1&&r.pos?button('↑',()=>promote(-1),'','aria-label="Adelantar dentro del capítulo"'):'')+
    (view===1&&r.pos+1<seq.length?button('↓',()=>promote(1),'','aria-label="Retrasar dentro del capítulo"'):'')+
    (e.kind==='setup'&&report.pending.includes(r)?button('Resolver',()=>edit(null,'resolve',e.name)):'')+
    button('Editar',()=>edit(r))+(r.book===b?button('Leer',()=>jump(r.i)):'')+'</div></article>'
  }).join('')
  paint(nav()+'<div class="co5bar co5range">'+selector(books,book,chapter)+status+
   (books.length>1?button('Orden de los libros',sortBooks):'')+
   button('+ Registrar hecho',()=>edit(),'primary','id="c5add"')+'</div>'+
   '<p>Ves lo registrado hasta el final del capítulo elegido, en orden de lectura. Los avisos dependen de tus anotaciones.</p>'+
   '<div class="co5bar co5stats">'+names.map((n,i)=>button(n+' · '+datasets[i].length,()=>{view=i;page=category=0;query='';story()},view===i?'primary':'','aria-pressed="'+(view===i)+'"')).join('')+'</div>'+
   '<div class="co5bar">'+(view!==2?select('category','Mostrar',categories,category):'')+input('query','Buscar en el registro',query)+
   button('Buscar',()=>{query=value('query');page=0;story()},'','data-confirm5')+(query?button('Limpiar',()=>{query='';page=0;story()}):'')+'</div>'+
   paging()+'<div class="co5log">'+(list||'<p class="co5hint">'+(query||category?'Sin coincidencias.':view===3?'No hay avisos para los hechos registrados.':view===2?'No hay pistas abiertas.':'Registra un cambio de personaje, un secreto, un objeto o una pista para ver cómo evoluciona tu historia.')+'</p>')+'</div>')
  if(q('volume'))q('volume').onchange=()=>{book=books[+value('volume')];chapter=0;page=0;story()}
  q('chapter').onchange=()=>{chapter=+value('chapter');page=0;story()}
  if(q('category'))q('category').onchange=()=>{category=+value('category');query=value('query');page=0;story()}
 }
 function sortBooks(){
  const order=volumes()
  function draw(){
   start()
   const swap=(i,dir)=>{const j=i+dir;[order[j],order[i]]=[order[i],order[j]];draw()}
   paint('<h3>Orden de lectura de la saga</h3><p>Este orden solo afecta al registro de continuidad. La biblioteca y los manuscritos se conservan.</p>'+
    order.map((n,i)=>'<div class="co5bar"><b>'+(i+1)+'. '+esc(n.title)+'</b>'+
    (i?button('Subir',()=>swap(i,-1)):'')+(i<order.length-1?button('Bajar',()=>swap(i,1)):'')+'</div>').join('')+
    '<div class="co5bar">'+button('Guardar orden',()=>{order.forEach((n,i)=>n.volume5=i+1);schedule();story()},'primary')+button('Cancelar',story)+'</div>')
  }
  draw()
 }
 function edit(row=null,initial='change',preset=''){
  start()
  const books=volumes(),e=row?.e??{name:preset,who:'',value:'',note:'',place:'',when:'',kind:initial}
  let dest=row?.book??book
  const world=db.sagas4?.find(s=>s.id===b.saga4)??b.world4
  const facts=ledger5(books,books.at(-1),books.at(-1).lists[0].length-1).events
  const people=[...books.flatMap(n=>n.lists[2].map(c=>c.title)),...(world?.cards||[]).filter(c=>c.type==='Personaje').map(c=>c.name),...facts.map(r=>r.e.who)]
  const kind=()=>kinds[+value('kind')]
  function update(){
   const group=group5[kind()],person=group==='Personajes',obj=group==='Objetos',secret=group==='Secretos'
   q('name').parentElement.firstChild.data=person?'Atributo que cambia':obj?'Objeto':secret?'Secreto':'Pista'
   q('name').placeholder=person?'Ej. Lealtad':obj?'Ej. Espada de plata':secret?'Ej. La identidad del espía':'Ej. El anillo perdido'
   q('who').parentElement.firstChild.data=obj?'Poseedor':person||secret?'Personaje':'Personaje (opcional)'
   q('value').parentElement.firstChild.data=person?'Nuevo valor':obj?'Estado del objeto':'Detalle (opcional)'
   q('value').placeholder=person?'Ej. Reino del norte':''
   q('fields').innerHTML=options('names',[...(person?['Edad','Título','Ubicación','Estado físico','Lealtad']:[]),
    ...(obj?(world?.cards||[]).filter(c=>c.type==='Objeto').map(c=>c.name):[]),
    ...facts.filter(r=>r.group===group).map(r=>r.e.name)])
   q('name').required=true;q('who').required=person||secret;q('value').required=person
  }
  const remove=()=>row.chapter.continuity5.splice(row.pos,1)
  function keep(){
   const record={kind:kind()}
   for(const key of ['name','who','value','when','place','note']){
    if(q(key).required&&!value(key)){q(key).value='';q(key).reportValidity();return}
    record[key]=value(key)
   }
   if(!validRecord5(record))return note('Comprueba los valores del registro.')
   chapter=+value('chapter');book=dest
   const target=book.lists[0][chapter]
   if(target===row?.chapter)target.continuity5[row.pos]=record
   else{
    if(row)remove()
    ;(target.continuity5??=[]).push(record)
   }
   schedule();view=1;category=0;query=''
   page=Math.floor((ledger5(books,book,chapter).events.length-1)/batch)
   story()
   const log=root.querySelector('.co5log')
   log.scrollTop=log.scrollHeight
   note('Hecho añadido a la cronología.')
  }
  paint('<h3>'+(row?'Editar hecho':'Registrar hecho')+'</h3><div class="co5grid">'+selector(books,dest,row?.i??chapter)+
   select('kind','Acontecimiento',Object.values(labels5),kinds.indexOf(e.kind))+
   input('when','Fecha narrativa (opcional)',e.when)+input('name','Nombre',e.name,180,'list="c5names"')+
   input('who','Personaje',e.who,180,'list="c5people"')+input('value','Valor',e.value)+input('place','Lugar (opcional)',e.place)+'</div>'+
   area('note','Notas sobre el cambio',e.note,3000)+options('people',people)+'<div id="c5fields"></div>'+
   '<p>Usa el mismo nombre para enlazar acontecimientos. La fecha es descriptiva. El orden se ajusta en Cronología.</p>'+
   '<div class="co5bar">'+button('Guardar hecho',keep,'primary','id="c5save" data-confirm5')+button('Cancelar',story)+
   (row?button('Eliminar hecho',()=>{if(confirm('¿Eliminar este hecho del registro?')){remove();schedule();story()}}):'')+'</div>')
  if(q('volume'))q('volume').onchange=()=>{
   dest=books[+value('volume')]
   q('chapter').parentElement.outerHTML=select('chapter','Capítulo',dest.lists[0].map((_,i)=>byChapter(dest,i)))
  }
  q('kind').onchange=update;update();q('kind').focus()
 }
 // La trama se identifica por su nombre normalizado, igual para las
 // escenas del tablero preexistente y las recién creadas en una celda.
 function configure(row=null){
  start()
  const known=b.threads5||[]
  const tone=row?.tone??known.length%8
  const same=x=>row&&norm5(x)===norm5(row.name)
  const apply=(name,tone)=>{
   for(const c of chapters)for(const s of c.scenes||[])if(same(s.strand))s.strand=name
   const threads=known.filter(t=>!same(t.name))
   if(name)threads.push({name,tone})
   b.threads5=threads
   tagQuery='';linePage=Math.max(0,Math.floor((threads.length-1)/rowCount))
   schedule();matrix()
  }
  function saveLine(){
   const name=value('thread')
   if(!name||name.length>80)return note('Escribe un nombre de hasta 80 caracteres.')
   if(!same(name)&&grid5(b).lines.some(l=>norm5(l.name)===norm5(name)))return note('Ya existe esa trama.')
   apply(name,+value('tone'))
  }
  paint('<h3>'+(row?'Editar trama':'Nueva trama')+'</h3><div class="co5grid">'+input('thread','Nombre',row?.name||'',80)+
   select('tone','Color de la trama',tones,tone)+'</div><p>La trama se comparte con Escenas y Tramas y narradores. Cambiar su nombre actualizará las tarjetas de esta novela.</p>'+
   '<div class="co5bar">'+button('Guardar trama',saveLine,'primary','data-confirm5')+button('Cancelar',matrix)+
   (row?.name?button('Quitar trama',()=>{if(confirm('¿Quitar la trama y conservar sus escenas sin asignar?'))apply('',0)}):'')+'</div>')
  q('thread').focus()
 }
 function scene(line,i,card=null){
  start()
  const s=card?.scene||{title:'',pov:'',body:'',turn:'',date:'',stage:0,strand:line.name}
  const entry=(id,label,v,max,extra='')=>input(id,label,v,Math.max(max,(v||'').length),extra)
  function keep(action){
   if(!value('title'))return note('Escribe un título para la escena.')
   const dest=+value('target'),strand=value('strand')
   const text=q('text52').value.trim()
   if(action==='bind'&&!block52(chapters,text,clean))return note('Copia uno o más párrafos completos y únicos, con un salto entre ellos.')
   if(action==='publish'&&!confirm('¿Actualizar el texto vinculado o añadirlo al final del capítulo elegido? Se guardará un borrador de cada capítulo afectado.'))return
   if(card){
    if(!move5(b,card,dest,strand))return note('La tarjeta ya no existe. Vuelve a la matriz.')
   }else (chapters[dest].scenes??=[]).push(s)
   Object.assign(s,{title:value('title'),strand,pov:value('pov'),turn:value('turn'),stage:+value('stage'),body:q('body').value})
   s.text52=text
   if(action==='bind')s.link52=text
   if(action==='detach')delete s.link52
   const result=action==='publish'?publish52({s,chapters,dest:chapters[dest],clean,snapshot}):''
   if(result.startsWith('Manuscrito actualizado'))render()
   schedule();col=Math.floor(dest/columnCount)
   tagQuery=''
   linePage=Math.floor(grid5(b).lines.findIndex(l=>norm5(l.name)===norm5(strand))/rowCount)
   matrix();note(result||'Escena guardada en '+byChapter(b,dest)+'.')
  }
  paint('<h3>'+(card?'Editar escena':'Nueva escena')+'</h3><div class="co5grid">'+
   entry('title','Título',s.title,200)+select('target','Capítulo',chapters.map((_,n)=>byChapter(b,n)),i)+
   entry('strand','Trama',s.strand,80,'list="c5strands"')+entry('pov','Punto de vista',s.pov,80,'list="c5cast"')+
   select('stage','Estado',stages,s.stage)+entry('turn','Consecuencia',s.turn,320)+'</div>'+
   options('strands',grid5(b).lines.map(l=>l.name))+options('cast',b.lists[2].map(x=>x.title))+
   area('body','Sinopsis de la escena',s.body)+
   '<details><summary>Documento de escena · '+(s.link52?'vinculado':'independiente')+'</summary>'+
   area('text52','Texto · un salto por párrafo',typeof s.text52==='string'?s.text52:'',100000)+
   '<p>Guardar escena conserva el borrador independiente. Para vincular texto existente copia párrafos completos y únicos. Publicar también traslada el texto al capítulo elegido. Arrastrar solo mueve la tarjeta.</p><div class="co5bar">'+
   button('Vincular texto existente',()=>keep('bind'))+button('Publicar en manuscrito',()=>keep('publish'))+
   (s.link52?button('Desvincular sin borrar texto',()=>keep('detach')):'')+'</div></details>'+
   '<div class="co5bar">'+button('Guardar escena',()=>keep(),'primary','data-confirm5')+button('Cancelar',matrix)+
   (card?button('Eliminar escena',()=>{
    if(!confirm('¿Eliminar esta tarjeta del tablero de escenas y de la matriz? El texto del manuscrito no cambia.'))return
    const j=chapters[i].scenes.indexOf(s)
    if(j>=0){chapters[i].scenes.splice(j,1);schedule()}
    matrix()
   }):'')+'</div>')
  q('title').focus()
 }
 function matrix(){
  start()
  const {lines,cards,counts}=grid5(b)
  const filtered=lines.filter(l=>norm5(l.name||'Sin asignar').includes(norm5(tagQuery)))
  linePage=Math.min(Math.max(0,linePage),Math.max(0,Math.ceil(filtered.length/rowCount)-1))
  const first=col*columnCount
  const slice=chapters.slice(first,first+columnCount)
  const visible=filtered.slice(linePage*rowCount,(linePage+1)*rowCount)
  const rowTitle=l=>l.name||'Sin asignar'
  function cell(l,j,i){
   const label=byChapter(b,i)+' · '+rowTitle(l)
   return '<td data-at="'+i+'" data-row="'+j+'">'+(l.cells.get(i)||[]).map(id=>{
    const s=cards[id].scene
    return '<button type="button" class="co5card" draggable="true" data-card="'+id+'" data-fn5="'+
     (callbacks.push(()=>scene(l,i,cards[id]))-1)+'"><b>'+esc(s.title)+'</b><small>'+esc([s.pov,stages[s.stage]].filter(Boolean).join(' · '))+'</small></button>'
   }).join('')+button('+',()=>scene(l,i),'co5plus','aria-label="Añadir escena en '+esc(label)+'"')+'</td>'
  }
  const table='<div class="co5scroll" role="region" aria-label="Tramas por capítulo" tabindex="0"><table><thead><tr><th scope="col">Trama</th>'+
   slice.map((c,k)=>'<th scope="col">'+button(byChapter(b,first+k),()=>jump(first+k))+'</th>').join('')+'</tr></thead><tbody>'+
   visible.map((l,j)=>'<tr '+toneStyle(l.tone)+'><th scope="row">'+button(rowTitle(l),()=>configure(l))+
    '<small>'+l.cells.size+' cap.</small></th>'+slice.map((_,k)=>cell(l,j,first+k)).join('')+'</tr>').join('')+'</tbody></table></div>'
  const visibleIndex=l=>filtered.indexOf(l)%rowCount
  const gaps=filtered.flatMap(l=>l.gaps.map(g=>({l,...g})))
  const alerts=gaps.slice(0,32).map(g=>button(rowTitle(g.l)+' · '+g.length+' sin escena desde el cap. '+numberAt(chapters[g.at],g.at),
   ()=>{col=Math.floor(g.at/columnCount);linePage=Math.floor(filtered.indexOf(g.l)/rowCount);matrix();focusCell(g.at,visibleIndex(g.l))})).join('')
  const topics=[...counts].sort((a,b)=>b[1]-a[1])
  paint(nav()+'<div class="co5bar">'+button('+ Nueva trama',()=>configure(),'primary','id="c5newthread"')+
   button('+ Nueva escena',()=>scene({name:''},b.index))+
   input('search','Filtrar tramas',tagQuery,80)+button('Filtrar',()=>{tagQuery=value('search');linePage=0;matrix()},'','data-confirm5')+
   (tagQuery?button('Ver todas',()=>{tagQuery='';matrix()}):'')+'</div>'+
   '<p>Añade una tarjeta con + o arrástrala a otra celda. También puedes abrirla y cambiar la trama o el capítulo. Solo se mueven las escenas del tablero, sin modificar los párrafos del manuscrito.</p>'+
   '<div class="co5bar"><b>'+cards.length+' escenas</b><small>'+chapters.length+' capítulos</small>'+
   (chapters.length>columnCount?'Capítulos'+pager(first,chapters.length,columnCount,n=>{col=n/columnCount;matrix()}):'')+
   (filtered.length>rowCount?'Tramas'+pager(linePage*rowCount,filtered.length,rowCount,n=>{linePage=n/rowCount;matrix()}):'')+'</div>'+
   (filtered.length?table:'<p>Sin tramas coincidentes.</p>')+
   '<details><summary>'+gaps.length+' pausas de tres o más capítulos desde la última escena</summary><div class="co5bar">'+
   (alerts||'Sin pausas largas en las tramas visibles.')+(gaps.length>32?'<small>Se muestran las primeras 32. Filtra por trama.</small>':'')+'</div></details>'+
   '<details><summary>Escenas por narrador · '+counts.size+'</summary><div class="co5voices">'+
   topics.map(([pov,n])=>'<div><span>'+esc(pov)+'</span><meter max="'+cards.length+'" value="'+n+'"></meter><b>'+n+'</b></div>').join('')+'</div></details>')
  // Solo se acepta la tarjeta que originó el arrastre en esta ventana.
  // Nunca se interpreta HTML, rutas ni datos provenientes de otra app.
  const pane=root.querySelector('.co5scroll')
  if(!pane)return
  const clear=()=>pane.querySelectorAll('.co5drop').forEach(el=>el.classList.remove('co5drop'))
  pane.ondragstart=e=>{
   const button=e.target.closest('[data-card]')
   if(!button)return
   drag=cards[+button.dataset.card]
   e.dataTransfer.setData('text/plain','Escena')
   e.dataTransfer.effectAllowed='move'
  }
  pane.ondragover=e=>{
   const td=e.target.closest('[data-at]')
   clear()
   if(drag&&td){e.preventDefault();e.dataTransfer.dropEffect='move';td.classList.add('co5drop')}
  }
  pane.ondragend=()=>{drag=null;clear()}
  pane.ondrop=e=>{
   e.preventDefault();clear()
   const td=e.target.closest('[data-at]')
   if(!td||!drag)return
   const dest=+td.dataset.at,from=drag
   drag=null
   if(move5(b,from,dest,visible[+td.dataset.row].name)){
    const offset=[pane.scrollLeft,pane.scrollTop]
    schedule();matrix()
    root.querySelector('.co5scroll').scrollTo(...offset)
    note('Escena movida a '+byChapter(b,dest)+'.')
   }
  }
 }
 function focusCell(i,j=0){
  const cell=root.querySelector('td[data-at="'+i+'"][data-row="'+j+'"]')
  cell?.scrollIntoView({block:'nearest',inline:'center'})
 }
 if(tab==='matrix'){matrix();focusCell(b.index)}else story()
}
