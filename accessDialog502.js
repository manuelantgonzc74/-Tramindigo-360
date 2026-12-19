// SPDX-License-Identifier: GPL-3.0-only
// El diálogo edita una copia. Solo Guardar entrega el nuevo orden de todas las
// barras, de modo que cambiar de pestaña o pulsar Esc no modifica el perfil.
import './accessDialog502.css'

// Las acciones y los grupos usan el catálogo de ui44. Estos mensajes son
// exclusivos del selector y siguen el mismo orden de idiomas.
const phrases={
 hint:['Elige una barra y marca las acciones que quieras ver.','Choose a bar and check the actions you want to see.','Choisissez une barre et cochez les actions à afficher.','Escolha uma barra e marque as ações que deseja ver.'],
 target:['Barra o pestaña de la cinta','Sidebar or ribbon tab','Barre latérale ou onglet du ruban','Barra lateral ou guia da faixa de opções'],
 available:['Acciones','Actions','Actions','Ações'],
 selected:['En esta barra','On this bar','Sur cette barre','Nesta barra'],
 search:['Buscar acciones','Search actions','Rechercher des actions','Buscar ações'],
 none:['No hay coincidencias. Prueba con otra palabra.','No matches. Try another word.','Aucun résultat. Essayez un autre mot.','Nenhum resultado. Tente outra palavra.'],
 empty:['Esta barra está vacía. Elige una acción para añadirla.','This bar is empty. Choose an action to add it.','Cette barre est vide. Sélectionnez une action à ajouter.','Esta barra está vazia. Escolha uma ação para adicioná-la.'],
 reset:['Restablecer esta barra','Reset this bar','Réinitialiser cette barre','Restaurar esta barra'],
 up:['Subir','Move up','Monter','Mover para cima'],
 down:['Bajar','Move down','Descendre','Mover para baixo'],
 remove:['Quitar','Remove','Retirer','Remover']
}
const fold502=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()

export function openAccess502({dialog,catalog,groups,chosen,defaults,tab,apply,tr,ic}){
 const lang=['es','en','fr','pt-BR'].indexOf(document.documentElement.lang)
 const msg=key=>phrases[key][lang]??phrases[key][0]
 const known=new Set(catalog.map(item=>item.id))
 const copy=ids=>[...new Set(ids.filter(id=>known.has(id)))]
 const next=Object.fromEntries(groups.map(({id})=>[id,copy(chosen[id])]))
 let dest=groups.some(g=>g.id===tab)?tab:'side'

 // Los textos, incluso los ya traducidos, siempre se insertan como texto.
 const node=(tag,parent,text,id)=>{
  const el=document.createElement(tag)
  if(text!=null)el.textContent=text
  if(id)el.id=id
  parent.append(el)
  return el
 }
 function button(parent,text,action,id){
  const el=node('button',parent,text,id)
  el.type='button'
  el.onclick=action
  return el
 }
 function namedButton(parent,symbol,label,action,id){
  const el=button(parent,symbol,action,id)
  el.title=label
  el.setAttribute('aria-label',label)
  return el
 }
 dialog.replaceChildren()
 const root=node('div',dialog,null,'access502')
 root.dataset.mode='catalog'
 const head=node('div',root,null,'head502')
 node('h2',head,tr('Personalizar accesos'),'title502')
 namedButton(head,'×',tr('Cerrar'),cancel,'close502')
 node('p',root,msg('hint'),'hint502')
 const tabs=node('div',root,null,'destination502')
 tabs.setAttribute('role','group')
 tabs.setAttribute('aria-label',msg('target'))
 const picker=node('select',root,null,'target502')
 picker.setAttribute('aria-label',msg('target'))
 for(const {id,label} of groups){
  button(tabs,tr(label),()=>choose(id)).dataset.dest=id
  node('option',picker,tr(label)).value=id
 }
 picker.onchange=()=>choose(picker.value)
 const views=node('div',root,null,'views502')
 const showCatalog=button(views,msg('available'),()=>mode('catalog'),'showCatalog502')
 const showSelected=button(views,msg('selected'),()=>mode('selected'),'showSelected502')
 function mode(name){
  root.dataset.mode=name
  showCatalog.setAttribute('aria-pressed',name==='catalog')
  showSelected.setAttribute('aria-pressed',name==='selected')
 }
 const columns=node('div',root,null,'columns502')
 const left=node('div',columns,null,'options502')
 const search=node('input',left,null,'find502')
 search.type='search'
 search.autocomplete='off'
 search.placeholder=msg('search')
 search.setAttribute('aria-label',msg('search'))
 const list=node('div',left,null,'catalog502')
 const none=node('p',list,msg('none'),'none502')
 none.setAttribute('role','status')
 const right=node('div',columns,null,'chosen502')
 const summary=node('div',right,null,'summary502')
 node('b',summary,msg('selected'))
 const count=node('span',summary,null,'count502')
 count.setAttribute('role','status')
 const selected=node('div',right,null,'selected502')
 const empty=node('p',selected,msg('empty'),'empty502')

 // Montar cada fila una sola vez conserva los iconos y el foco al buscar.
 // La posición se toma de la lista del destino, nunca del catálogo filtrado.
 const rows=new Map()
 for(const {id,label,icon,group} of catalog){
  const name=tr(label),category=tr(group)
  const option=node('label',list)
  const check=node('input',option)
  check.type='checkbox'
  check.value=id
  check.setAttribute('aria-label',name)
  if(icon&&/^[A-Za-z][A-Za-z0-9]*$/.test(icon)){
   const mark=node('span',option)
   mark.className='mark502'
   mark.setAttribute('aria-hidden','true')
   mark.innerHTML=ic(icon)
  }
  const text=node('span',option)
  node('span',text,name)
  if(category&&category!==name)node('small',text,category)
  const row=node('div',selected)
  row.dataset.id=id
  node('span',row,name)
  const control=(symbol,key,step)=>{
   const el=namedButton(row,symbol,msg(key)+' · '+name,()=>change(id,step))
   if(step)el.dataset.step=String(step)
   else el.dataset.remove=''
   return el
  }
  const up=control('↑','up',-1),down=control('↓','down',1),remove=control('×','remove',0)
  rows.set(id,{row,option,check,up,down,remove,query:fold502([name,category,label,group].join(' '))})
  check.onchange=()=>{
   const selectedIds=next[dest]
   if(!check.checked)next[dest]=selectedIds.filter(key=>key!==id)
   else if(!selectedIds.includes(id))selectedIds.push(id)
   refresh()
   if(check.checked)selected.scrollTop=selected.scrollHeight
  }
 }
 search.oninput=()=>{
  const words=fold502(search.value).split(/\s+/)
  let matches=0
  for(const item of rows.values()){
   item.option.hidden=!words.every(word=>item.query.includes(word))
   if(!item.option.hidden)matches++
  }
  none.hidden=matches>0
  list.scrollTop=0
 }
 function refresh(){
  const ids=next[dest]
  const marked=new Set(ids)
  for(const [key,item] of rows){
   item.check.checked=marked.has(key)
   if(!item.check.checked)item.row.remove()
  }
  ids.forEach((key,index)=>{
   const item=rows.get(key)
   item.up.disabled=index===0
   item.down.disabled=index===ids.length-1
   selected.append(item.row)
  })
  empty.hidden=ids.length>0
  count.textContent=String(ids.length)
  showSelected.textContent=msg('selected')+' ('+ids.length+')'
 }
 function choose(id){
  dest=id
  picker.value=id
  for(const btn of tabs.children)btn.setAttribute('aria-pressed',btn.dataset.dest===id)
  refresh()
  selected.scrollTop=0
 }
 // Si se alcanza un extremo o se quita una acción, conserva el teclado en
 // el control útil más cercano. No se cambian los demás destinos.
 function change(id,step){
  const ids=next[dest],index=ids.indexOf(id)
  if(index<0||index+step<0||index+step>=ids.length)return
  ids.splice(index,1)
  if(step)ids.splice(index+step,0,id)
  refresh()
  const item=rows.get(ids[Math.min(index+step,ids.length-1)])
  if(!item){
   mode('catalog')
   search.focus()
   return
  }
  const target=step<0?item.up:step>0?item.down:item.remove
  const alternate=step<0?item.down:item.up
  if(target.disabled)alternate.focus()
  else target.focus()
 }
 const actions=node('div',root,null,'actions502')
 button(actions,msg('reset'),()=>{
  next[dest]=copy(defaults[dest])
  refresh()
  selected.scrollTop=0
 },'reset502')
 button(actions,tr('Cancelar'),cancel,'cancel502')
 button(actions,tr('Guardar'),()=>{
  if(!dialog.open)return
  cancel()
  apply(next)
 },'save502').className='primary'
 // El diálogo se comparte con el resto del editor. El cierre nativo (Esc)
 // descarta el borrador y no debe limpiar el contenido de un diálogo nuevo.
 const oldLabel=dialog.getAttribute('aria-labelledby')
 dialog.setAttribute('aria-labelledby','title502')
 function cancel(){
  dialog.close()
  cleanup()
 }
 function cleanup(){
  if(dialog.open)return
  dialog.removeEventListener('close',cleanup)
  if(dialog.getAttribute('aria-labelledby')==='title502'){
   if(oldLabel==null)dialog.removeAttribute('aria-labelledby')
   else dialog.setAttribute('aria-labelledby',oldLabel)
  }
  root.remove()
 }
 dialog.addEventListener('close',cleanup)
 mode('catalog')
 search.oninput()
 choose(dest)
 dialog.showModal()
 search.focus()
}
