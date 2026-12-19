// SPDX-License-Identifier: GPL-3.0-only
// Cada pestaña se guarda en el documento, no por posición. Mover un capítulo
// conserva la pestaña, el favorito y el estado de revisión.
import './workspace5.css'
import {states,colors} from './binder'
const docs=b=>[0,2,3,4].flatMap(type=>b.lists[type].map((c,i)=>({type,c,i})))
const kinds=['Capítulo','','Personaje','Lugar','Nota']
const button=(name,action)=>{
 const el=document.createElement('button')
 el.type='button';el.textContent=name;el.onclick=action
 return el
}
const selection=new WeakMap()
export function workspace5({b,modal,d,esc,schedule,render,go,page}){
 const chapters=b.lists[0]
 const active=chapters[b.index]
 const list=docs(b)
 const tabs=list.filter(r=>r.c.open5===true)
 const current={type:0,c:active,i:b.index}
 const open=r=>{
  if(d.open)d.close()
  if(!page&&b.tabs5)active.open5=true
  r.c.open5=true
  go(r.i,r.type)
 }
 function panel(){
  const root=document.querySelector('main > header')
  if(!b.tabs5||!root)return
  const row=document.createElement('div')
  row.className='tabsBook5';root.after(row)
  row.append(button('＋ Abrir',browse))
  if(!tabs.some(r=>r.c===active)&&!page)tabs.push(current)
  for(const r of tabs){
   const item=document.createElement('div')
   const show=button((r.c.star5?'★ ':'')+(r.c.title||'Sin título'),()=>open(r))
   show.title=kinds[r.type]+' · '+r.c.title
   show.setAttribute('aria-pressed',String(!page&&r.c===active))
   const hide=button('×',()=>{
    delete r.c.open5
    if(!page&&r.c===active){
     const next=tabs.find(a=>!a.type&&a.c!==active)
     if(next)return go(next.i,next.type)
     b.tabs5=false;row.remove()
    }
    item.remove();schedule()
   })
   hide.title='Cerrar pestaña de '+r.c.title
   item.append(show,hide);row.append(item)
  }
  const selected=row.querySelector('[aria-pressed=true]')
  if(selected)row.scrollLeft=Math.max(0,selected.offsetLeft-row.offsetLeft-row.clientWidth/2)
 }
 function browse(){
  modal('Pestañas y favoritos','<div class="studio shelf5"><label>Buscar en la novela<input id="query5" placeholder="Capítulo, ficha o nota"></label><div class="line5"><label><input type="checkbox" id="star5"> Solo favoritos</label><button type="button" id="toggle5">'+(b.tabs5?'Ocultar pestañas':'Mostrar pestañas')+'</button></div><div class="rows5"></div></div>')
  const find=s=>d.querySelector(s)
  const draw=()=>{
   const ul=find('.rows5')
   ul.replaceChildren()
   for(const r of list){
    if(find('#star5').checked&&!r.c.star5||!r.c.title.toLowerCase().includes(find('#query5').value.toLowerCase()))continue
    const box=document.createElement('div')
    const star=button(r.c.star5?'★':'☆',()=>{r.c.star5=!r.c.star5;schedule();draw()})
    star.title='Favorito · '+r.c.title
    star.setAttribute('aria-pressed',String(!!r.c.star5))
    const show=button(kinds[r.type]+' · '+(r.c.title||'Sin título'),()=>{b.tabs5=true;open(r)})
    box.append(star,show);ul.append(box)
   }
   if(!ul.children.length)ul.textContent='No hay coincidencias.'
  }
  find('#query5').oninput=find('#star5').onchange=draw
  find('#toggle5').onclick=()=>{b.tabs5=!b.tabs5;if(b.tabs5)active.open5=true;d.close();render();schedule()}
  draw()
 }
 // El rango se calcula en el orden visible de la barra. La operación conserva
 // por separado el orden del manuscrito y la identidad del capítulo activo.
 function batch(initial){
  const chosen=new Set(initial)
  const opts=arr=>arr.map((v,i)=>'<option value="'+i+'">'+esc(v)+'</option>').join('')
  modal('Organizar capítulos','<div class="studio batch5"><div class="line5"><b id="count5"></b><button type="button" id="all5">Todos</button><button type="button" id="none5">Ninguno</button></div><div class="rows5">'+chapters.map((c,i)=>'<label><input type="checkbox" '+(chosen.has(c)?'checked':'')+'>'+esc(c.title)+'</label>').join('')+'</div><div class="pair5"><label>Carpeta<select id="to5"><option value="-2">Sin cambios</option><option value="-1">Sin carpeta</option>'+opts((b.folders||[]).map(f=>f.name))+'</select></label><label>Estado<select id="stage5"><option value="-1">Sin cambios</option>'+opts(states)+'</select></label><label>Etiqueta<select id="color5"><option value="-1">Sin cambios</option>'+opts(colors)+'</select></label><label>Estado personalizado<input id="custom5" maxlength="32" placeholder="Ej. Lector beta"></label></div><small>El estado personalizado tiene prioridad. Elige un estado de la lista para sustituirlo.</small><div class="line5"><button type="button" id="apply5" class="primary">Aplicar</button><button type="button" id="favorite5">Añadir a favoritos</button><button type="button" id="open5">Abrir pestañas</button></div></div>')
  const q=id=>d.querySelector('#'+id+'5')
  const inputs=[...d.querySelectorAll('.rows5 input')]
  let last
  const sync=()=>{q('count').textContent=inputs.filter(el=>el.checked).length+' seleccionados'}
  inputs.forEach((el,i)=>el.onclick=e=>{
   if(e.shiftKey&&last!=null)for(const box of inputs.slice(Math.min(i,last),Math.max(i,last)+1))box.checked=el.checked
   last=i;sync()
  })
  for(const k of ['all','none'])q(k).onclick=()=>{inputs.forEach(el=>el.checked=k==='all');sync()}
  for(const op of ['apply','favorite','open'])q(op).onclick=()=>{
   const selected=chapters.filter((_,i)=>inputs[i].checked)
   if(!selected.length)return
   if(op==='open'&&selected.length>50)return alert('Abre hasta 50 capítulos cada vez.')
   for(const c of selected){
    if(op==='favorite'){c.star5=true;continue}
    if(op==='open'){b.tabs5=c.open5=true;continue}
    const f=+q('to').value
    if(f===-1)delete c.folder
    if(f>=0){c.folder=b.folders[f].id;b.folders[f].folded=false}
    if(+q('stage').value>=0){c.stage38=+q('stage').value;delete c.stage5}
    if(q('custom').value.trim())c.stage5=q('custom').value.trim()
    if(+q('color').value>=0)c.color38=+q('color').value
   }
   selection.delete(b);d.close();render();schedule()
  }
  sync()
 }
 function mount(){
  panel()
  const rail=document.querySelector('.chapters')
  const nodes=[...rail.querySelectorAll('[data-a^=chap]')]
  const at=node=>chapters[Number(node.dataset.a.slice(4))]
  const set=selection.get(b)||new Set()
  selection.set(b,set)
  for(const row of set)if(!chapters.includes(row))set.delete(row)
  const bar=document.createElement('div')
  bar.className='batchBar5'
  const edit=button('',()=>batch(set))
  bar.append(edit,button('×',()=>{set.clear();sync()}))
  function sync(){
   if(set.size&&!bar.isConnected)rail.prepend(bar)
   if(!set.size)bar.remove()
   edit.textContent='Organizar ('+set.size+')'
   nodes.forEach(el=>el.classList.toggle('selected5',set.has(at(el))))
  }
  let anchor=nodes.find(el=>at(el)===active)
  for(const node of nodes){
   node.addEventListener('click',e=>{
    if(!e.shiftKey&&!e.ctrlKey&&!e.metaKey){set.clear();return}
    e.preventDefault();e.stopPropagation()
    if(e.shiftKey&&anchor){
     const i=nodes.indexOf(anchor),j=nodes.indexOf(node)
     for(const el of nodes.slice(Math.min(i,j),Math.max(i,j)+1))if(el.getClientRects().length)set.add(at(el))
    }else{
     const c=at(node)
     if(set.has(c))set.delete(c);else set.add(c)
     anchor=node
    }
    sync()
   })
  }
  sync()
 }
 return {mount,browse,batch:()=>batch(selection.get(b)?.size?selection.get(b):[active])}
}

// El separador es un control nativo para que se pueda redimensionar con teclado.
export function splitControls(box,b,schedule){
 const panes=box.querySelector('.panes37')
 const top=box.querySelector('.top37')
 const slider=document.createElement('input')
 slider.type='range';slider.min='25';slider.max='75';slider.value=String(b.size5??50)
 slider.setAttribute('aria-label','Tamaño del primer panel')
 const toggle=button('',()=>{b.axis5=!(b.axis5??(innerWidth<780));apply();schedule()})
 function apply(){
  const stacked=b.axis5??(innerWidth<780)
  panes.style.flexDirection=stacked?'column':'row'
  toggle.textContent=stacked?'Lado a lado':'Apilar'
  const [a,z]=panes.children
  a.style.flex=slider.value+' 1 0px';z.style.flex=(100-slider.value)+' 1 0px'
 }
 slider.oninput=()=>{b.size5=Number(slider.value);apply();schedule()}
 top.append(toggle,slider)
 apply()
}
