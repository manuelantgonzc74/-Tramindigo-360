// SPDX-License-Identifier: GPL-3.0-only
// Una consulta por proceso. La ventana sigue disponible para escribir, guardar
// o cerrar mientras el núcleo verifica los metadatos públicos de GitHub.
import './desktop501.css'
import {tr} from './ui44'

const day=24*60*60*1000
const valid=tag=>typeof tag==='string'&&/^v[1-9]\d{0,4}\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/.test(tag)
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))

// La espera de cada mensaje también está acotada por si se cierra el puente.
async function bounded(promise,ms){
 let timer
 try{
  return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error()),ms)})])
 }finally{clearTimeout(timer)}
}
export function desktopUpdates501({request,modal,d,version,newer,releaseLink,quiet}){
 // La edición MSIX recibe las actualizaciones desde la biblioteca de la tienda.
 if(import.meta.env?.VITE_MSIX==='1')return {
  init(){},
  open(){modal('Tramíndigo '+version,'<p>Abre Microsoft Store y busca actualizaciones en la biblioteca.</p>')}
 }
 let initialized=false,enabled=false,loading=true,saving=false,inFlight=false
 let tag='',failed=false,problem='',early,daily,retry,unread=false,manual=false
 const $=id=>d.querySelector('#'+id)
 const visible=()=>d.open&&!!$('stable4')
 function removeNotice(){
  clearTimeout(retry)
  document.getElementById('notice501')?.remove()
 }
 function display(){
  if(!visible())return
  const check=$('stable4'),out=$('release4'),auto=$('auto501')
  auto.checked=enabled
  auto.disabled=loading||saving
  $('prefStatus501').textContent=problem?tr(problem):''
  check.disabled=inFlight
  check.textContent=tr(inFlight?'Comprobando…':'Comprobar ahora')
  out.dataset.state=inFlight?'pending':failed?'error':!tag?'idle':newer(tag)?'new':'current'
  if(inFlight)out.textContent=tr('Consultando la versión estable en GitHub…')
  else if(failed)out.textContent=tr('No se pudo consultar GitHub. Comprueba la conexión y vuelve a intentarlo.')
  else if(!tag)out.textContent=tr('Puedes comprobar la versión en cualquier momento.')
  else if(newer(tag))out.textContent=tr('Disponible')+' '+tag+' · '+tr('Guarda tu trabajo antes de instalar.')
  else out.textContent=tr('Tienes la última versión estable.')
 }
 // Respetar la concentración y no robar el foco del teclado, incluso si la
 // respuesta llega mientras el usuario está escribiendo o abre un diálogo.
 function announce(){
  clearTimeout(retry)
  if(!enabled||!unread||!tag||!newer(tag)||inFlight)return
  if(visible()){unread=false;return}
  if(quiet()||document.hidden||document.querySelector('dialog[open]')){
   retry=setTimeout(announce,2000)
   return
  }
  const previous=document.querySelector('#notice501 b')
  const message=tr('Actualización disponible')+' · '+tag
  // Una nueva publicación puede llegar mientras sigue abierto el aviso de ayer.
  if(previous){previous.textContent=message;return}
  const panel=document.createElement('div')
  panel.id='notice501'
  panel.setAttribute('role','status')
  const heading=document.createElement('b')
  heading.textContent=message
  const see=document.createElement('button'),later=document.createElement('button')
  see.type=later.type='button'
  see.id='see501';later.id='later501'
  see.textContent=tr('Ver actualización');later.textContent=tr('Más tarde')
  see.onclick=open
  later.onclick=()=>{unread=false;removeNotice()}
  panel.append(heading,see,later)
  document.body.append(panel)
 }
 async function check(user=false){
  if(user){manual=true;unread=false;removeNotice()}
  if(inFlight||(!user&&(!enabled||saving)))return
  inFlight=true;failed=false;manual=user;display()
  try{
   const end=Date.now()+18000
   if(await bounded(request('stableStart501'),5000)!==true)throw Error()
   for(;;){
    if(Date.now()>=end)throw Error()
    const info=await bounded(request('stablePoll501'),Math.min(5000,end-Date.now()))
    if(info?.state==='ready'&&valid(info.tag)){tag=info.tag;break}
    if(info?.state!=='pending')throw Error()
    await wait(400)
   }
   unread=enabled&&!manual&&newer(tag)&&!visible()
  }catch{tag='';failed=true;unread=false}
  finally{
   inFlight=false;display()
   if(unread)announce()
   else removeNotice()
  }
 }
 function arm(){
  clearTimeout(early);clearInterval(daily)
  if(!enabled){unread=false;removeNotice();return}
  // Retrasar la primera petición para no interferir con el arranque. Las
  // comprobaciones manuales sustituyen la inicial si ocurren antes.
  early=setTimeout(()=>{check();daily=setInterval(()=>check(),day)},12000)
 }
 async function init(previous){
  if(initialized)return
  initialized=true
  try{
   const pref=await bounded(request('updatePrefs501'),5000)
   if(typeof pref?.auto!=='boolean'&&pref?.auto!==null)throw Error()
   enabled=pref.auto??(previous!==false)
  }catch{enabled=false;problem='No se pudo leer el ajuste. La comprobación automática está desactivada.'}
  loading=false;display();arm()
 }
 async function change(e){
  if(saving||loading)return
  const before=enabled
  enabled=e.target.checked
  saving=true;problem='';clearTimeout(early);clearInterval(daily)
  if(!enabled){unread=false;removeNotice()}
  display()
  try{
   if(await bounded(request('saveUpdatePrefs501',{auto:enabled}),5000)!==true)throw Error()
  }catch{enabled=before;problem='No se pudo guardar el ajuste. Inténtalo de nuevo.'}
  finally{saving=false;display();arm()}
 }
 function open(){
  unread=false;removeNotice()
  if(inFlight)manual=true
  modal('Buscar actualizaciones',
   '<div class="updates501"><div class="build501"><b>Tramíndigo '+version+'</b><span>'+tr('Canal estable')+'</span></div>'+
   '<p id="release4" aria-live="polite" role="status"></p>'+
   '<button type="button" class="primary" id="stable4"></button>'+
   '<label><input type="checkbox" id="auto501">'+tr('Buscar al abrir y cada 24 horas mientras la aplicación esté abierta')+'</label>'+
   '<small id="prefStatus501" role="status"></small>'+
   '<p>'+tr('GitHub recibe tu dirección IP. La consulta no envía tu novela ni descarga o instala programas.')+'</p></div>')
  releaseLink()
  $('auto501').onchange=change
  $('stable4').onclick=()=>{
   clearTimeout(early)
   if(enabled){clearInterval(daily);daily=setInterval(()=>check(),day)}
   check(true)
  }
  display()
 }
 return {init,open}
}
