// SPDX-License-Identifier: GPL-3.0-only
const states=['Sin estado','Por escribir','Borrador','En revisión','Terminado']
const colors=['Sin etiqueta','Violeta','Azul','Verde','Ámbar','Rosa']
const dots=['','#bb9cff','#70c5ff','#78e1ae','#ffc66d','#ff95bc']
const swap=(a,i,j)=>{[a[i],a[j]]=[a[j],a[i]]}
export function organize({b,modal,esc,render,save,folder,entry,chapterText,count}){
 const rail=document.querySelector('.chapters'),items=b.lists[0],groups=b.folders||[]
 const current=items[b.index]
 function finish(active=current){
  if(!items.length)items.push(entry('Sin título'))
  b.index=items.includes(active)?items.indexOf(active):Math.min(b.index,items.length-1)
  const scroll=rail.scrollTop
  render();save()
  const list=document.querySelector('.chapters')
  list.scrollTop=scroll
  list.querySelector('.current')?.scrollIntoView({block:'nearest'})
 }
 function annotate(c){
  const options=(arr,val)=>arr.map((s,i)=>'<option value="'+i+'" '+(val===i?'selected':'')+'>'+s+'</option>').join('')
  modal('Estado y etiqueta','<div class="studio"><b>'+esc(c.title)+'</b><label>Estado<select id="stage38">'+options(states,c.stage38)+'</select></label><label>Etiqueta de color<select id="color38">'+options(colors,c.color38)+'</select></label></div>',()=>{
   c.stage38=Number(document.querySelector('#stage38').value)
   c.color38=Number(document.querySelector('#color38').value)
  })
 }
 function assign(c,f){
  items.splice(items.indexOf(c),1)
  if(f){c.folder=f.id;f.folded=false}else delete c.folder
  const last=f?items.findLastIndex(v=>v.folder===f.id):-1
  items.splice(last<0?items.length:last+1,0,c)
  finish()
 }
 function relocate(c){
  modal('Mover capítulo','<div class="studio"><label>Carpeta<select id="dest38"><option value="-1">Sin carpeta</option>'+groups.map((f,i)=>'<option value="'+i+'" '+(f.id===c.folder?'selected':'')+'>'+esc(f.name)+'</option>').join('')+'</select></label><p>El capítulo se colocará al final del grupo elegido.</p><button type="button" id="move38" class="primary">Mover</button></div>')
  document.querySelector('#move38').onclick=()=>{
   const f=groups[Number(document.querySelector('#dest38').value)]
   document.querySelector('dialog').close();assign(c,f)
  }
 }
 function newChapter(f,after){
  modal('Nuevo capítulo','<label>Título<input id="new38" required maxlength="180"></label>',()=>{
   const c=entry(document.querySelector('#new38').value.trim()||'Sin título')
   if(f){c.folder=f.id;f.folded=false}
   const i=after?items.indexOf(after):items.findLastIndex(v=>v.folder===f?.id)
   b.index=i<0?items.length:i+1
   items.splice(b.index,0,c)
  })
 }
 function moveGroup(f,to){
  const from=groups.indexOf(f)
  if(from===to||!groups[to])return
  groups.splice(from,1);groups.splice(to,0,f)
  const byGroup=new Map(groups.map(g=>[g.id,[]]))
  const free=[]
  for(const c of items)(byGroup.get(c.folder)||free).push(c)
  const ordered=Array.from(byGroup.values()).flat().concat(free)
  ordered.forEach((c,i)=>items[i]=c)
  finish()
 }
 function removeGroup(f,withContents){
  const records=items.flatMap((c,index)=>c.folder===f.id?[{item:c,index}]:[])
  if(!confirm(withContents?'¿Enviar «'+f.name+'» y sus '+records.length+' capítulos a la papelera?':'¿Quitar la carpeta y mantener sus capítulos en el manuscrito?'))return
  const index=groups.indexOf(f)
  groups.splice(index,1)
  if(withContents){
   ;(b.folderBin??=[]).unshift({folder:f,index,records})
   for(const row of records.reverse())items.splice(row.index,1)
   records.reverse()
  }else for(const {item} of records)delete item.folder
  finish()
 }
 function removeChapter(c){
  if(!confirm('¿Enviar «'+c.title+'» a la papelera?'))return
  const index=items.indexOf(c)
  ;(b.trash??=[]).unshift({item:c,index,group:0})
  items.splice(index,1);finish()
 }
 function actions(c,f){
  if(!c){
   const i=groups.indexOf(f)
   return [
    ['Editar carpeta',()=>folder(f)],
    ['Añadir capítulo',()=>newChapter(f)],
    ['Subir carpeta',()=>moveGroup(f,i-1),i===0],
    ['Bajar carpeta',()=>moveGroup(f,i+1),i===groups.length-1],
    [f.folded?'Desplegar':'Plegar',()=>{f.folded=!f.folded;finish()}],
    ['Quitar carpeta y conservar capítulos',()=>removeGroup(f,false)],
    ['Enviar carpeta y capítulos a la papelera',()=>removeGroup(f,true)]]
  }
  const siblings=items.filter(v=>v.folder===c.folder||(!v.folder&&!c.folder))
  const i=siblings.indexOf(c)
  const step=n=>{swap(items,items.indexOf(c),items.indexOf(siblings[i+n]));finish()}
  return [
   ['Cambiar título',()=>modal('Cambiar título','<input id="rename38" required maxlength="200" value="'+esc(c.title)+'">',()=>{c.title=document.querySelector('#rename38').value.trim()||c.title})],
   ['Estado y etiqueta',()=>annotate(c)],
   ['Añadir capítulo después',()=>newChapter(f,c)],
   ['Duplicar capítulo',()=>{const copy=structuredClone(c);delete copy.id4;copy.title+=' (copia)';items.splice(items.indexOf(c)+1,0,copy);finish(copy)}],
   ['Subir capítulo',()=>step(-1),i===0],['Bajar capítulo',()=>step(1),i===siblings.length-1],
   ['Mover a carpeta…',()=>relocate(c)],
   ['Enviar a la papelera',()=>removeChapter(c)]]
 }
 function menu(e,node,c,f){
  const members=c?[c]:items.filter(v=>v.folder===f.id)
  const title=(c?c.title:f.name)+' · '+members.reduce((n,v)=>n+count(chapterText(v)),0)+' palabras'
  contextMenu(e,node,title,actions(c,f))
 }
 let drag
 function bind(node,c,f){
  node.oncontextmenu=e=>menu(e,node,c,f)
  node.onkeydown=e=>{if(e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10'))menu(e,node,c,f)}
  node.draggable=true
  node.ondragstart=e=>{drag={c,f};e.dataTransfer.setData('application/x-tram-binder','1');e.dataTransfer.effectAllowed='move'}
  node.ondragend=()=>{drag=null;rail.querySelectorAll('.over38').forEach(el=>el.classList.remove('over38'))}
  node.ondragover=e=>{if(drag&&(!c||drag.c)){e.preventDefault();node.classList.add('over38')}}
  node.ondragleave=()=>node.classList.remove('over38')
  node.ondrop=e=>{
   e.preventDefault();node.classList.remove('over38')
   if(!drag)return
   const src=drag.c
   if(!src){if(!c)moveGroup(drag.f,groups.indexOf(f));return}
   if(!c)return assign(src,f)
   if(src===c)return
   const to=items.indexOf(c)
   items.splice(items.indexOf(src),1);items.splice(to,0,src)
   if(f)src.folder=f.id;else delete src.folder
   finish()
  }
 }
 for(const node of rail.querySelectorAll('[data-a^=chap]')){
  const c=items[+node.dataset.a.slice(4)]
  bind(node,c,groups.find(g=>g.id===c.folder))
  const state=Number.isInteger(c.stage38)&&states[c.stage38]
  const dot=Number.isInteger(c.color38)&&dots[c.color38]
  if(dot)node.style.boxShadow='inset 4px 0 '+dot
  if(state&&c.stage38){
   const badge=document.createElement('small')
   badge.textContent=state;badge.className='badge38';node.append(badge)
  }
  node.title=c.title+' · '+count(chapterText(c))+' palabras'+(state?' · '+state:'')
 }
 for(const el of rail.querySelectorAll('details')){
  const f=groups[+el.dataset.folder]
  bind(el.querySelector('summary'),null,f)
 }
}

export function arrange(db,schedule){
 if(!db)return
 const section=(selector,name,key)=>{
  const nodes=Array.from(document.querySelectorAll(selector))
  if(!nodes.length||nodes[0].dataset.arranged)return
  const stored=db.toolbar38?.[name]
  function place(seq){
   const slots=nodes.map(el=>{const marker=document.createComment('');el.before(marker);return marker})
   seq.forEach((el,i)=>slots[i].replaceWith(el))
   nodes.splice(0,nodes.length,...seq)
  }
  if(Array.isArray(stored)){
   const rank=el=>stored.includes(key(el))?stored.indexOf(key(el)):stored.length
   place([...nodes].sort((a,b)=>rank(a)-rank(b)))
  }
  let dragged
  for(const el of nodes){
   el.dataset.arranged='1'
   const handle=el.querySelector('summary')||el
   handle.draggable=true
   handle.ondragstart=e=>{
    dragged=el
    document.querySelectorAll('.bar details[open]').forEach(v=>v.open=false)
    e.dataTransfer.setData('application/x-tram-toolbar',name)
    e.dataTransfer.effectAllowed='move'
   }
   handle.ondragend=()=>{dragged=null;nodes.forEach(v=>v.classList.remove('over38'))}
   handle.ondragover=e=>{if(dragged){e.preventDefault();el.classList.add('over38')}}
   handle.ondragleave=()=>el.classList.remove('over38')
   handle.ondrop=e=>{
    if(!dragged)return
    e.preventDefault()
    const next=nodes.slice()
    next.splice(nodes.indexOf(dragged),1)
    next.splice(nodes.indexOf(el),0,dragged)
    place(next)
    dragged=null;nodes.forEach(v=>v.classList.remove('over38'))
    const order=nodes.map(key)
    const previous=Array.isArray(stored)?stored:[]
    if(!db.toolbar38||typeof db.toolbar38!=='object'||Array.isArray(db.toolbar38))db.toolbar38={}
    db.toolbar38[name]=order.concat(previous.filter(v=>!order.includes(v)))
    schedule()
   }
  }
 }
 const action=el=>el.dataset.a
 section('.bar > details','menus',el=>el.firstElementChild.textContent.trim())
 section('.bar > button','quick',action)
 section('.ribbon37 > div:first-child > [data-a^=tab37]','tabs',action)
 const active=document.querySelector('.ribbon37 [aria-pressed=true]')
 if(active)section('.ribbon37 > div:nth-child(2) > button',active.dataset.a,action)
 section('.tools > button[data-a^=fmt]','format',action)
}

export function contextMenu(e,node,heading,options){
  e.preventDefault()
  const pop=document.createElement('div')
  pop.className='context38';pop.setAttribute('role','menu')
  pop.setAttribute('popover','auto')
  const name=document.createElement('strong')
  name.textContent=heading
  pop.append(name)
  for(const [title,run,disabled] of options){
   const button=document.createElement('button')
   button.type='button';button.textContent=title;button.disabled=!!disabled;button.setAttribute('role','menuitem')
   button.onclick=()=>{pop.hidePopover();run()}
   pop.append(button)
  }
  ;(node.closest("dialog")||document.body).append(pop)
  pop.ontoggle=()=>{if(!pop.matches(':popover-open'))pop.remove()}
  pop.showPopover()
  const r=node.getBoundingClientRect()
  pop.style.left=Math.max(6,Math.min(e.clientX||r.left,innerWidth-pop.offsetWidth-8))+'px'
  pop.style.top=Math.max(6,Math.min(e.clientY||r.bottom,innerHeight-pop.offsetHeight-8))+'px'
  const buttons=[...pop.querySelectorAll('button:enabled')]
  buttons[0].focus()
  pop.onkeydown=ev=>{
   if(ev.key==='Escape'){pop.hidePopover();node.focus()}
   if(['ArrowDown','ArrowUp'].includes(ev.key)){
    ev.preventDefault();buttons[(buttons.indexOf(document.activeElement)+(ev.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus()
   }
  }
 }
