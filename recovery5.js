// SPDX-License-Identifier: GPL-3.0-only
// Los datos de recuperación nunca se asocian al editor directamente. Primero se
// valida el paquete y se solicita un nombre libre, o se añade el texto como capítulo.
export async function recovery5({b,request,modal,d,esc,schedule,clean,render,canSave=()=>true}){
 modal('Recuperar archivo anterior','<div id="recovery5" style="display:grid;gap:.65rem;min-width:0;grid-template-columns:minmax(0,1fr)">Buscando copias locales…</div>')
 const root=d.querySelector('#recovery5')
 const current=()=>root.isConnected&&d.open
 const get=id=>root.querySelector('#'+id)
 let rows
 try{rows=await request('docRecoverList5')}catch{
  root.textContent='No se pudieron leer las copias locales. Comprueba la carpeta de datos.'
  return
 }
 if(!current())return
 if(!rows.length){
  root.textContent='Aún no hay copias de archivos .tramindigo. Al actualizar un archivo se guarda aquí la versión anterior. Para revisar la biblioteca usa su historial.'
  return
 }
 root.innerHTML='<p>Elige una versión guardada en este equipo. El archivo original se conservará.</p>'+
  '<label style="display:grid;gap:.25em">Archivo y fecha de la copia<select id="source5" style="width:100%;min-width:0"></select></label>'+
  '<label hidden id="locked5">Contraseña de la copia<input id="key5" type="password" autocomplete="off"></label>'+
  '<button type="button" class="primary" id="verify5">Revisar copia</button><p id="status5" role="status"></p><div id="preview5" style="display:grid;gap:.65rem;grid-template-columns:minmax(0,1fr)"></div>'
 const source=get('source5'),pass=get('key5'),preview=get('preview5'),status=get('status5'),verify=get('verify5')
 // Los nombres de archivo, títulos y manuscritos proceden del usuario.
 // Usar nodos de texto también para la previsualización de fragmentos.
 rows.forEach((r,index)=>source.add(new Option(r.name+' · '+new Date(r.modified).toLocaleString(document.documentElement.lang||'es')+(r.encrypted?' · Cifrada':''),String(index))))
 source.onchange=()=>{
  pass.value=''
  preview.replaceChildren()
  status.textContent=''
  get('locked5').hidden=!rows[source.selectedIndex].encrypted
 }
 source.onchange()
 const lock=value=>{for(const el of root.querySelectorAll('select,input,button'))el.disabled=value}
 const clearPreview=()=>{preview.replaceChildren();status.textContent=''}
 pass.oninput=clearPreview
 pass.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();verify.click()}}
 verify.onclick=async()=>{
  clearPreview()
  const row=rows[source.selectedIndex]
  lock(true);status.textContent='Comprobando la integridad del archivo…'
  try{
   const data=await request('docRecoverPreview5',{id:row.id,pass:pass.value})
   if(!current())return
   const books=data.library.books
   status.textContent='Copia verificada. Puedes guardarla con otro nombre o recuperar un capítulo.'
   preview.innerHTML='<button class="primary" type="button" id="copy5">Guardar copia completa como…</button>'+
    '<label style="display:grid;gap:.25em">Novela<select style="width:100%;min-width:0" id="book5"></select></label><label style="display:grid;gap:.25em">Capítulo<select style="width:100%;min-width:0" id="chapter5"></select></label>'+
    '<p id="sample5" style="max-height:7em;overflow:auto;overflow-wrap:anywhere;padding:.6rem .8rem;border-inline-start:3px solid currentColor;margin:0"></p>'+
    '<p style="font-size:.93em;margin:0;overflow-wrap:anywhere">Solo se añadirán el texto y la nota del capítulo al final de «'+esc(b.title)+'». Los adjuntos y las notas al pie requieren recuperar la copia completa.</p>'+
    '<button type="button" id="add5" style="border:1px solid currentColor">Añadir capítulo recuperado</button>'
   const book=get('book5'),chapter=get('chapter5')
   const selected=()=>books[book.selectedIndex].lists[0][chapter.selectedIndex]
   books.forEach((v,j)=>book.add(new Option(v.title||'Sin título',String(j))))
   book.onchange=()=>{
    chapter.replaceChildren()
    books[book.selectedIndex].lists[0].forEach((v,j)=>chapter.add(new Option((j+1)+'. '+(v.title||'Sin título'),String(j))))
    chapter.onchange()
   }
   chapter.onchange=()=>{
    const sample=document.createElement('template')
    sample.innerHTML=clean(selected().body)
    get('sample5').textContent=sample.content.textContent.slice(0,450)||'Sin texto.'
   }
   book.onchange()
   get('copy5').onclick=async()=>{
    lock(true)
    try{
     const name=row.name.replace(/\.tramindigo$/i,'')+' - copia'
     if(!await request('docPick',{save:true,name})||!current())return
     await request('docRecoverAs5',{id:row.id,pass:pass.value,hash:data.hash})
     status.textContent='Copia guardada. Para trabajar en ella, usa Archivo → Abrir.'
    }catch{status.textContent='Elige un nombre nuevo y comprueba el espacio. Si la copia cambió, vuelve a revisarla.'}
    finally{lock(false)}
   }
   get('add5').onclick=()=>{
    if(!canSave()){status.textContent='Espera a que se guarden los cambios o resuelve el conflicto primero.';return}
    const c=selected()
    const warning=row.encrypted?'El capítulo adoptará la protección del destino y podría quedar sin cifrar. ':''
    if(!confirm(warning+'¿Añadir un capítulo al final de «'+b.title+'»? Se conservarán los capítulos actuales.'))return
    // Los números de notas pertenecen al libro de origen. Evitar que aparezcan
    // vinculados a una nota distinta en el manuscrito de destino.
    const body=clean(c.body.replace(/\[\^(\d{1,8})\]/g,'〔Nota $1〕'))
    b.lists[0].push({title:(c.title||'Sin título')+' (recuperado)',body,note:c.note})
    schedule();d.close();render()
   }
  }catch{preview.replaceChildren();status.textContent='No se pudo verificar. Comprueba la contraseña o elige otra versión.'}
  finally{lock(false)}
 }
 // Limitar la vida de la selección y la contraseña al diálogo activo.
 d.addEventListener('close',()=>{pass.value='';preview.replaceChildren();root.remove()},{once:true})
}
