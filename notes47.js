import {bindIndents,indentFields} from './front472.mjs'
// SPDX-License-Identifier: GPL-3.0-only
// Una referencia textual sobrevive a deshacer, a mover párrafos y a la copia digital.
export function foot47({b,editor,range,modal,d,esc,schedule}){
 if(!editor)return alert('Abre un capítulo del manuscrito.')
 const notes=b.foot47||{}
 const ids=Object.keys(notes).filter(id=>/^\d{1,8}$/.test(id)&&typeof notes[id]==='string')
 modal('Notas al pie',`<label>Referencia<select id="ref47"><option value="">Nueva nota en el cursor</option>${ids.map(id=>'<option value="'+id+'">[^'+id+'] '+esc(notes[id].slice(0,45))+'</option>').join('')}</select></label><textarea id="fn47" maxlength="280" required placeholder="Texto de la nota"></textarea><p>La llamada [^n] acompaña al texto. Para quitarla borra la llamada del manuscrito. Solo se exportan las notas citadas.</p><button class="primary" type="submit">Guardar nota</button>`)
 const select=d.querySelector('#ref47'),field=d.querySelector('#fn47')
 select.onchange=()=>{field.value=select.value?notes[select.value]:''}
 d.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  const text=field.value.trim()
  if(!text)return
  let id=select.value
  d.close()
  if(!id){
   id=String(ids.reduce((a,i)=>Math.max(a,+i),0)+1)
   if(id.length>8)return alert('Límite de notas alcanzado.')
   editor.focus()
   if(!range){range=document.createRange();range.selectNodeContents(editor)}
   range.collapse(false)
   const sel=getSelection();sel.removeAllRanges();sel.addRange(range)
   if(!document.execCommand('insertText',false,'[^'+id+']'))return alert('Selecciona una posición del manuscrito.')
  }
  b.foot47={...notes,[id]:text};schedule()
 }
}
export function references47(text,notes){
 return [...new Set([...text.matchAll(/\[\^(\d{1,8})\]/g)].map(m=>m[1]).filter(id=>typeof notes?.[id]==='string'))]
}
// Los enlaces son fragmentos internos y el cuerpo de la nota se inserta como texto.
export function link47(root,notes){
 if(!notes)return
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[]
 while(walk.nextNode())nodes.push(walk.currentNode)
 let i=0
 for(const n of nodes){
  const parts=n.data.split(/(\[\^\d{1,8}\])/g)
  if(parts.length===1)continue
  n.replaceWith(...parts.map((part,k)=>{
   const id=part.slice(2,-1)
   if(k%2===0||typeof notes[id]!=='string')return part
   const a=document.createElement('a'),aside=document.createElement('aside'),back=document.createElement('a')
   a.id='ref'+(++i);aside.id='foot'+i
   a.href='#'+aside.id;back.href='#'+a.id
   a.textContent=back.textContent='['+id+']'
   a.setAttributeNS('http://www.idpf.org/2007/ops','epub:type','noteref')
   aside.setAttributeNS('http://www.idpf.org/2007/ops','epub:type','footnote')
   aside.append(back,' '+notes[id]);root.append(aside)
   return a
  }))
 }
}
export function front47(b,esc){
 return `<details class="pre47"><summary>Copyright y dedicatoria</summary><small>Compartidos por el PDF y el eBook. Deja en blanco para omitir.</small>${[['rights','Copyright'],['dedication','Dedicatoria']].map(([key,label])=>'<label>'+label+'<textarea data-pre47="'+key+'">'+esc(b.edition4?.[key]||'')+'</textarea></label>'+indentFields(b.edition4,key)).join('')}</details>`
}
export function bind47(root,b,schedule,preview=()=>{}){
 bindIndents(root,(key,values)=>{
  b.edition4={...b.edition4,[key+'Indent']:values}
  schedule()
  preview(key)
 })
 // Al volver a los campos ya guardados, mostrar el preliminar en su página.
 root.querySelector('.pre47').addEventListener('focusin',e=>{
  const key=e.target.closest('[data-indent472]')?.dataset.indent472||e.target.dataset.pre47
  if(key)preview(key)
 })
 for(const field of root.querySelectorAll('[data-pre47]'))field.oninput=()=>{
  b.edition4={...b.edition4,[field.dataset.pre47]:field.value};schedule();preview(field.dataset.pre47)
 }
}
