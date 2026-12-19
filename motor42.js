// Interfaz del proceso LanguageTool. Convierte párrafos en lotes y devuelve propuestas referidas
// al texto original.
// El identificador del trabajo permite reconocer resultados que pertenecen a otra solicitud.
const pause=ms=>new Promise(r=>setTimeout(r,ms))
const call=(request,op,data={})=>request('motor42',{op,...data})
export const status42=request=>call(request,'status')
// El proceso conserva una sola respuesta. Recogerla antes de iniciar otra revisión.
let pending42=Promise.resolve()
export function analyze42(request,lines,alive=()=>true){
 const job=pending42.then(()=>run42(request,lines,alive))
 pending42=job.catch(()=>{})
 return job
}
// Los lotes pueden partir un párrafo largo. Guardar el índice de la línea y
// su desplazamiento inicial permite devolver sugerencias en coordenadas del editor.
async function run42(request,lines,alive){
 const result=[]
 let batch=[],count=0
 async function send(){
  if(!alive())throw Error('Revisión cancelada.')
  let s=await call(request,'check',{lines:batch.map(x=>x.text)})
  const id=s.ID
  while(s.Busy){
   await pause(180)
   s=await status42(request)
   if(s.ID!==id)throw Error('Revisión interrumpida.')
  }
  if(!alive())throw Error('Revisión cancelada.')
  if(s.Failed||!s.Matches)throw Error(s.Phase||'Revisión incompleta.')
  for(const m of s.Matches){
   const {i,start}=batch[m.line]
   result.push({...m,line:i,offset:m.offset+start})
  }
  batch=[];count=0
 }
 for(const [i,text] of lines.entries()){
  for(let start=0;start<text.length;){
   let end=Math.min(start+6000,text.length)
   if(end<text.length){
    const cut=text.lastIndexOf(' ',end-1)
    if(cut>start+3000)end=cut+1
    if(/[\uD800-\uDBFF]/.test(text[end-1]))end--
   }
   const part=text.slice(start,end)
   if(count+part.length>6000||batch.length>=200)await send()
   batch.push({text:part,i,start});count+=part.length
   start=end
  }
 }
 if(batch.length)await send()
 return result
}
export async function panel42({request,modal,openChapter,book}){
 modal('LanguageTool · Corrección avanzada','<div id="motor42" style="max-height:65vh;overflow:auto;overflow-wrap:anywhere"><p role="status">Consultando…</p></div>')
 const box=document.querySelector('#motor42')
 const alive=()=>box.isConnected&&box.closest('dialog').open
 const button=(op,label)=>'<button type="button" data-op="'+op+'">'+label+'</button>'
 async function show(op='status'){
  box.querySelectorAll('button').forEach(b=>b.disabled=true)
  try{
   let s=await call(request,op==='live'?'on':op,{live:op==='live'})
   while(alive()){
    box.innerHTML='<h3>Corrector local de español</h3><p>El texto se analiza en este equipo. La revisión integrada sigue disponible.</p><p role="status"></p><div class="actions" style="display:flex;flex-wrap:wrap;gap:8px"></div>'
    box.querySelector('p[role]').textContent=s.Phase||(s.Enabled?'Activo · '+(s.Live?'revisión al escribir':'revisión manual'):s.Installed?'Desactivado':'Descarga opcional de LanguageTool 6.6 y Java 21 de Eclipse Temurin. Reserva 1 GB para la instalación. Solo la descarga necesita Internet.')
    box.querySelector('.actions').innerHTML=s.Busy?button('cancel','Cancelar'):!s.Installed?button('install','Descargar e instalar LanguageTool y Java'):
     (s.Enabled?button('chapter','Revisar capítulo')+button('all','Revisar manuscrito')+button(s.Live?'on':'live',s.Live?'Desactivar subrayado':'Subrayar al escribir')+button('off','Desactivar'):button('on','Activar'))+button('remove','Desinstalar motor')
    if(!s.Busy)return
    await pause(500);s=await status42(request)
   }
  }catch{box.textContent='Motor no disponible. Cierra este panel y vuelve a intentarlo.'}
 }
 box.onclick=async e=>{
  const op=e.target.dataset.op
  if(!op)return
  if(op==='chapter'||op==='all')return openChapter(op==='all'?0:book.index,op==='all')
  if(op==='remove'&&!confirm('¿Quitar LanguageTool y su Java privado? Se conservarán tus novelas.'))return
  if(['off','remove','on','live'].includes(op))document.dispatchEvent(new Event('reset42'))
  await show(op)
  if(op==='live')document.dispatchEvent(new Event('live42'))
 }
 await show()
}
