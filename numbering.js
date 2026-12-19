// Numeración de capítulos. numberAt y heading resuelven el número y el encabezado que se
// mostrarán.
// La edición del número se gestiona aparte de la posición física en la lista.
// SPDX-License-Identifier: GPL-3.0-only
export const numberAt=(c,i)=>Number.isSafeInteger(c?.number401)&&c.number401>=1&&c.number401<=999999?c.number401:i+1
export const heading=(book,c,i)=>book.printNumbers401?'Capítulo '+numberAt(c,i)+' · '+c.title:c.title

export function chapterDialog({b,modal,esc,entry,onSelect},current=null,folder=null,after=null){
 const items=b.lists[0],folders=b.folders||[],editing=!!current
 const q=id=>document.getElementById(id+'401')
 const pos=items.indexOf(current)
 const choices=folders.map((f,i)=>'<option value="'+i+'" '+(folder===f?'selected':'')+'>'+esc(f.name)+'</option>').join('')
 const newFields='<label>Título<input id="new38" maxlength="180" placeholder="Título del capítulo" required pattern=".*\\S.*"></label>'+
 '<label>Carpeta<select id="folder401"><option value="-1">Sin carpeta</option>'+choices+'<option value="-2">+ Crear carpeta…</option></select></label>'+
 '<label id="group401" hidden>Nombre de la carpeta<input id="name401" maxlength="80" placeholder="Segunda parte" pattern=".*\\S.*"></label>'
 modal(editing?'Cambiar número de capítulo':'Nuevo capítulo','<div class="studio numbering401">'+
 (editing?'<b>'+esc(current.title)+'</b>':newFields+
 '<label>Objetivo del capítulo en palabras (opcional)<input type="number" id="target401" min="1" max="9999999" step="1" placeholder="Ej. 1500"></label>')+
 '<label>Número de capítulo<input type="number" id="num401" min="1" max="999999" step="1" placeholder="Automático" value="'+(editing?(current.number401??''):'')+'"></label>'+
 '<small>Déjalo vacío para usar la posición en el manuscrito.</small>'+
 (editing?'<label><input type="checkbox" id="next401"> Renumerar también los siguientes</label><label>Posición en el manuscrito<input type="number" id="at401" required min="1" max="'+items.length+'" value="'+(pos+1)+'"></label>':'<label><input type="checkbox" id="order401" checked> Insertar según el número indicado</label>')+
 '<label><input type="checkbox" id="print401" '+(b.printNumbers401?'checked':'')+'> Incluir números en las exportaciones de esta novela</label>'+
 '<p id="preview401" role="status"></p></div>',()=>{
  const {value,at}=preview()
  const c=current||entry(document.getElementById('new38').value.trim())
  if(!editing&&q('target').value)c.wordGoal=q('target').valueAsNumber
  if(value)c.number401=value
  else delete c.number401
  b.printNumbers401=q('print').checked
  if(editing){
   const active=items[b.index]
   items.splice(pos,1);items.splice(at,0,c)
   b.index=items.indexOf(active)
   if(q('next').checked)items.slice(at+1).forEach((row,i)=>{
    if(value)row.number401=value+i+1
    else delete row.number401
   })
  }else{
   let f=folders[+q('folder').value]
   if(q('folder').value==='-2'){
    f={id:Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'),name:q('name').value.trim()}
    ;(b.folders??=[]).push(f)
   }
   if(f){f.folded=false;c.folder=f.id}
   items.splice(at,0,c)
   b.index=at;onSelect()
  }
 })
 function preview(){
  const input=q('num'),value=input.valueAsNumber||0
  let at=editing&&q("at").validity.valid?Number(q("at").value)-1:pos
  if(!editing){
   const ind=+q('folder').value
   q('group').hidden=ind!==-2
   q('name').disabled=ind!==-2;q('name').required=ind===-2
   q('order').disabled=!value
   const f=folders[ind]
   at=after?items.indexOf(after)+1:items.length
   if(f&&!after){
    const last=items.findLastIndex(c=>c.folder===f.id)
    if(last>=0)at=last+1
   }
   if(value&&q('order').checked){
    at=items.findIndex((c,i)=>numberAt(c,i)>value)
    if(at<0)at=items.length
   }
  }
  const sequence=editing&&q('next').checked,n=value||at+1
  input.max=String(999999-(sequence?items.length-1-at:0))
  const order=items.slice()
  if(editing)order.splice(pos,1)
  order.splice(at,0,current)
  const proposed=order.map((c,i)=>i===at?n:numberAt(c,i))
  if(sequence)for(let i=at+1;i<items.length;i++)proposed[i]=n+i-at
  const clash=proposed.findIndex((v,i)=>i!==at&&v===n)
  q('preview').textContent=!input.validity.valid?'Usa un número entero entre 1 y '+input.max+'.':
   'Capítulo '+n+' · Posición '+(at+1)+(sequence&&at<items.length-1?' · Hasta el capítulo '+proposed.at(-1):'')+
   (clash>=0?' · Aviso: el número '+n+' se repetirá.':new Set(proposed).size<proposed.length?' · Hay números repetidos.':'')+
   (editing?(pos===at?' El orden se conserva.':' Se moverá el capítulo sin cambiar de carpeta.'):'')
  return {value,at}
 }
 q('num').closest('form').addEventListener('input',preview)
 preview()
}
