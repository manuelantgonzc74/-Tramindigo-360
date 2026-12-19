// Interfaz de grabación y escucha. Mientras hay una grabación, el editor consulta recording antes
// de cambiar de proyecto.
let locked=false
export const recording=()=>locked
const valid=k=>/^[a-f0-9]{32}\.(wav|webm)$/.test(k)
export function voiceNotes({book,chapter,modal,request,save,esc}){
 const notes=Array.isArray(book.voices)?book.voices.filter(v=>v&&valid(v.key)):[]
 modal('Notas de voz',`<div class="studio" id="voice373">
 <label>Título de la nota<input maxlength="100" placeholder="Idea, diálogo o escena"></label>
 <p>Hasta 3 minutos por nota. Solo se activa el micrófono al grabar.</p>
 <div class="actions"><button type="button" class="primary" id="record373">Grabar</button>
 <button type="button" id="stop373" disabled>Detener y guardar</button>
 <button type="button" id="discard373" hidden>Descartar</button></div>
 <p role="status"></p><audio controls hidden style="width:100%"></audio><div id="clips373"></div>
 <p>Los audios se guardan en Biblioteca/Voces. Copia también esa carpeta al trasladar la novela. El JSON solo contiene referencias.</p>
 <button type="button" data-a="folder">Abrir carpeta de novelas</button></div>`)
 const el=document.querySelector('#voice373'),dialog=el.closest('dialog')
 const get=s=>el.querySelector(s),title=get('input'),rec=get('#record373'),stop=get('#stop373'),discard=get('#discard373'),status=get('[role=status]'),audio=get('audio'),list=get('#clips373')
 let native=false,stream,recorder,chunks=[],clock,started,url,attempt=0
 function lock(on){
  locked=on
  rec.disabled=on
  dialog.querySelector('[data-a=close]').disabled=on
  list.inert=on
  stop.disabled=true
  discard.hidden=true
 }
 function release(){
  clearInterval(clock)
  stream?.getTracks().forEach(t=>t.stop())
  stream=null
 }
 function reset(){
  release()
  recorder=null
  chunks=[]
  lock(false)
 }
 function clearPlayer(){
  attempt++
  audio.pause()
  audio.removeAttribute('src')
  audio.hidden=true
  if(url)URL.revokeObjectURL(url)
  url=null
 }
 const cancel=e=>{if(locked)e.preventDefault()}
 dialog.addEventListener('cancel',cancel)
 dialog.addEventListener('close',()=>{
  dialog.removeEventListener('cancel',cancel)
  clearPlayer()
  if(locked&&native)request('voiceCancel').catch(()=>{})
  reset()
 },{once:true})
 function show(){
  list.innerHTML=notes.length?notes.map((v,i)=>`<div style="border-top:1px solid #8885;padding:12px 0;overflow-wrap:anywhere">
  <b>${esc(v.title)}</b><p>${esc(v.chapter)} · ${esc(new Date(v.time).toLocaleString())}</p>
  <button type="button" data-play="${i}">Escuchar</button>
  <button type="button" data-remove="${i}">Eliminar</button></div>`).join(''):'Todavía no hay grabaciones en esta novela.'
 }
 show()
 list.onclick=async e=>{
  const {play,remove}=e.target.dataset
  if(locked||(!play&&!remove))return
  const note=notes[Number(play??remove)]
  clearPlayer()
  const current=attempt
  try{
   if(remove){
    if(!confirm('¿Eliminar este audio del disco? También dejará de estar disponible en las copias que lo usen.'))return
    await request('voiceDelete',{key:note.key})
    notes.splice(notes.indexOf(note),1);book.voices=notes;save();show()
    status.textContent='Nota eliminada.'
   }else{
    const data=await request('voiceRead',{key:note.key})
    if(current!==attempt)return
    const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
    url=URL.createObjectURL(new Blob([bytes],{type:note.key.endsWith('.wav')?'audio/wav':'audio/webm'}))
    audio.src=url;audio.hidden=false;await audio.play()
    status.textContent=note.title
   }
  }catch{status.textContent='No se pudo abrir el audio. Comprueba la carpeta Voces.'}
 }
 async function finish(){
  if(stop.disabled)return
  stop.disabled=true
  discard.hidden=true
  clearInterval(clock)
  status.textContent='Guardando…'
  try{
   let key
   if(native)key=await request('voiceStop')
   else{
    if(recorder.state!=='inactive'){
     await new Promise(resolve=>{recorder.onstop=resolve;recorder.stop()})
    }
    release()
    const blob=new Blob(chunks)
    if(!blob.size)throw Error()
    const data=await new Promise((resolve,reject)=>{
     const r=new FileReader()
     r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=reject;r.readAsDataURL(blob)
    })
    key=await request('voiceWrite',{audio:data})
   }
   if(!valid(key))throw Error()
   notes.unshift({key,title:title.value.trim()||'Nota de voz',chapter:chapter.title,time:Date.now()})
   book.voices=notes;title.value='';reset();show();save()
   status.textContent='Audio guardado en el PC.'
  }catch{
   release()
   status.textContent='No se pudo guardar. Comprueba el espacio disponible y vuelve a intentarlo.'
   stop.disabled=false;discard.hidden=false
  }
 }
 discard.onclick=async()=>{
  if(!confirm('¿Descartar la grabación pendiente?'))return
  if(native)await request('voiceCancel').catch(()=>{})
  reset();status.textContent='Grabación descartada.'
 }
 stop.onclick=finish
 rec.onclick=async()=>{
  clearPlayer();lock(true);status.textContent='Preparando el micrófono…'
  try{
   native=await request('voiceBackend')==='windows'
   if(native)await request('voiceStart')
   else{
    stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false})
    recorder=new MediaRecorder(stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:64000})
    recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
    recorder.onstop=()=>finish()
    recorder.start(500)
   }
   started=Date.now()
   stop.disabled=false
   status.textContent='● Grabando 00:00'
   clock=setInterval(()=>{
    const n=Math.floor((Date.now()-started)/1000)
    status.textContent='● Grabando '+new Date(n*1000).toISOString().slice(14,19)
    if(n>=180)finish()
   },250)
  }catch{
   reset();status.textContent='No se pudo iniciar la grabación. Revisa el micrófono y los permisos del sistema.'
  }
 }
}
