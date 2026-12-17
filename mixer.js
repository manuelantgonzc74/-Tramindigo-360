// Mezclador de ambientes. Coordina la reproducción, las preferencias de volumen y la selección de
// pistas.
// Los sonidos breves de las teclas se sintetizan aparte en typewriter.mjs.
import {createIcons,CloudRain,Coffee,Flame,Waves,Trees,CloudLightning,BookOpen,Moon,Building2,Wind,TrainFront,Ship,Keyboard,Orbit,AudioLines,Play,Pause,Headphones} from 'lucide'
const icons={CloudRain,Coffee,Flame,Waves,Trees,CloudLightning,BookOpen,Moon,Building2,Wind,TrainFront,Ship,Keyboard,Orbit,AudioLines,Play,Pause,Headphones}
const tracks=[
 ['rain','Lluvia','CloudRain'],['coffee-shop','Café literario','Coffee'],['fireplace','Chimenea','Flame'],
 ['waves','Orilla del mar','Waves'],['birds','Bosque','Trees'],['storm','Tormenta','CloudLightning'],
 ['library','Biblioteca','BookOpen'],['summer-night','Grillos','Moon'],['city','Ciudad','Building2'],
 ['wind','Viento','Wind'],['train','Tren','TrainFront'],['boat','Barco','Ship'],
 ['white','Ruido blanco','AudioLines'],['pink','Ruido rosa','AudioLines'],['brown','Ruido marrón','AudioLines'],
 ['keys','Tecleo','Keyboard'],['space','Estación espacial','Orbit']]
const presets=[
 ['Café bajo la lluvia',{rain:65,'coffee-shop':32,fireplace:12}],
 ['Refugio de montaña',{fireplace:64,wind:18,birds:30}],
 ['Mansión encantada',{storm:48,wind:38,'summer-night':26}],
 ['Taberna medieval',{'coffee-shop':36,fireplace:60,wind:12}],
 ['Viaje interestelar',{space:62,brown:26}],
 ['A bordo',{boat:36,waves:56,wind:15}],
 ['Sala de lectura',{library:32,keys:10,pink:16}]]
const clamp=x=>Math.max(0,Math.min(100,Number(x)||0))
const icon=n=>'<i data-lucide="'+n+'"></i>'
export function mixer({db,book,modal,esc,save,request}){
 const $=s=>document.querySelector(s)
 const settings=()=>db().ambience??={levels:{rain:55},master:38,custom:[],favorites:[],sync:false}
 const all=()=>[...tracks,...settings().custom.map(x=>[x.key,x.name,'Headphones'])]
 let ctx,master,playing=false,deadline=0,lastSession=null,notice='',loading=false
 const voices=new Map()
 function ramp(node,v,duration=.45){
  const a=node.gain,t=ctx.currentTime
  a.cancelAndHoldAtTime(t);a.linearRampToValueAtTime(v,t+duration)
 }
 function initialize(){
  if(!ctx){
   ctx=new AudioContext()
   master=ctx.createGain();master.gain.value=0
   const limiter=ctx.createDynamicsCompressor()
   limiter.threshold.value=-10;limiter.ratio.value=12
   master.connect(limiter).connect(ctx.destination)
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{notice='Pulsa reproducir para activar el audio.';refresh()})
 }
 async function layer(key,v){
  const current=voices.get(key)
  if(!v){
   if(!current)return
   voices.delete(key)
   if(current.node){ramp(current.gain,0);current.node.stop(ctx.currentTime+.5)}
   return
  }
  if(current){if(current.node)ramp(current.gain,v/100,.13);return}
  const slot={};voices.set(key,slot)
  try{
   const str=await request('getAudio',{key})
   if(voices.get(key)!==slot)return
   const bytes=Uint8Array.from(atob(str),c=>c.charCodeAt(0))
   const buf=await ctx.decodeAudioData(bytes.buffer)
   if(voices.get(key)!==slot)return
   const node=ctx.createBufferSource(),gain=ctx.createGain()
   node.buffer=buf;node.loop=true;gain.gain.value=0
   node.connect(gain).connect(master)
   Object.assign(slot,{node,gain})
   node.start();ramp(gain,clamp(settings().levels[key])/100,.7)
  }catch{
   if(voices.get(key)!==slot)return
   voices.delete(key)
   notice='No se pudo abrir «'+(all().find(t=>t[0]===key)?.[1]||'audio')+'». Comprueba el archivo.'
   settings().levels[key]=0;save()
   if(!voices.size)playing=false
   const input=$('#mix34 [data-level="'+key+'"]')
   if(input)input.value=0
  }
  refresh()
 }
 function syncAudio(){
  const s=settings()
  if(playing)initialize()
  if(master)ramp(master,playing?clamp(s.master)/100:0,.35)
  for(const [key] of all())layer(key,playing?clamp(s.levels[key]):0)
  refresh()
 }
 function play(on){
  if(on&&!all().some(([k])=>clamp(settings().levels[k]))){notice='Sube el volumen de algún ambiente para empezar.';refresh();return}
  playing=on;notice='';syncAudio()
 }
 function session(){
  const t=book()?.session
  return t?.end>Date.now()?t:null
 }
 function tick(){
  if(!db()?.ambience)return
  const active=session()
  if(settings().sync&&lastSession!==active){
   if(active)play(true)
   else if(lastSession)play(false)
  }
  lastSession=active
  if(deadline&&deadline<=Date.now()){deadline=0;play(false);notice='Fin del temporizador de audio.'}
  refresh()
 }
 function refresh(){
  const s=settings()
  document.querySelectorAll('[data-a=ambience]').forEach(el=>el.classList.toggle('live34',playing))
  const panel=$('#mix34');if(!panel)return
  $('#sleep34').textContent=deadline?'Cancelar apagado':'Programar'
  const toggle=$('#play34')
  toggle.textContent=playing?'Pausar':'Reproducir'
  toggle.setAttribute('aria-pressed',String(playing))
  const n=all().filter(([k])=>clamp(s.levels[k])).length
  $('#mixStatus').textContent=notice||(playing?'Sonando':'En pausa')+' · '+n+(n===1?' pista':' pistas')+(deadline?' · '+Math.max(1,Math.ceil((deadline-Date.now())/60000))+' min restantes':'')
  for(const input of panel.querySelectorAll('input[type=range]')){
   input.nextElementSibling.textContent=input.value+' %'
   input.style.setProperty('--pct',input.value+'%')
   input.closest('label').classList.toggle('active34',+input.value>0)
  }
 }
 function open(){
  const s=settings()
  const slider=(k,name,v)=>'<input type="range" aria-label="'+esc(name)+'" min="0" max="100" data-level="'+k+'" value="'+clamp(v)+'"><output></output>'
  const options=(list,prefix)=>list.map(([name],i)=>'<option value="'+prefix+i+'">'+esc(name)+'</option>').join('')
  const cards=all().map(([k,name,ic])=>'<div class="track34"><label><span>'+icon(ic)+esc(name)+'</span>'+slider(k,name,s.levels[k])+'</label>'+(k.startsWith('user-')?'<button type="button" data-delete="'+k+'" title="Eliminar audio">×</button>':'')+'</div>').join('')
  modal('Ambientes de escritura','<div class="studio" id="mix34">'+
   '<div class="master34"><button type="button" id="play34"></button><label>Volumen general'+slider('master','Volumen general',s.master)+'</label><span id="mixStatus" role="status"></span></div>'+
   '<div class="row34"><select id="preset34" aria-label="Elegir mezcla"><option value="">Elegir mezcla…</option><optgroup label="Ambientes">'+options(presets,'p')+'</optgroup><optgroup label="Mis favoritas">'+options(s.favorites,'f')+'</optgroup></select><button type="button" id="remove34" hidden>Eliminar favorita</button><button type="button" id="clear34">A cero</button><button type="button" id="upload34">Importar audio</button><input type="file" hidden id="file34" accept=".mp3,.wav,.ogg"></div>'+
   '<div class="tracks34">'+cards+'</div>'+
   '<div class="row34"><input id="name34" placeholder="Nombre de la mezcla" maxlength="60" aria-label="Nombre de la mezcla"><button type="button" id="save34">Guardar favorita</button></div>'+
   '<div class="row34"><label class="switch"><input type="checkbox" id="sync34" '+(s.sync?'checked':'')+'>Seguir la sesión de escritura</label><label>Apagar en <input id="minutes34" type="number" min="1" max="720" value="30"> min</label><button type="button" id="sleep34">'+(deadline?'Cancelar apagado':'Programar')+'</button></div>'+
   '<small>MP3, WAV u OGG · hasta 12 MB y 5 min por pista. Ctrl + Mayús + M abre el mezclador.</small></div>')
  const panel=$('#mix34')
  createIcons({icons,root:panel})
  const preset=$('#preset34')
  const reset=()=>{preset.value='';$('#remove34').hidden=true}
  function change(levels){
   s.levels={...levels}
   for(const input of panel.querySelectorAll('[data-level]'))input.value=clamp(input.dataset.level==='master'?s.master:s.levels[input.dataset.level])
   save();play(true)
  }
  panel.oninput=e=>{
   const k=e.target.dataset.level;if(!k)return
   const v=+e.target.value
   if(k==='master'){s.master=v;if(master&&playing)ramp(master,v/100,.08)}
   else {reset();s.levels[k]=v;if(playing)layer(k,v);if(playing&&!voices.size)playing=false}
   notice='';save();refresh()
  }
  $('#play34').onclick=()=>play(!playing)
  $('#clear34').onclick=()=>{reset();play(false);s.levels={};for(const x of panel.querySelectorAll('[data-level]:not([data-level=master])'))x.value=0;save();refresh()}
  preset.onchange=()=>{
   $('#remove34').hidden=!preset.value.startsWith('f')
   if(!preset.value)return
   const [name,levels,volume]=(preset.value[0]==='p'?presets:s.favorites)[+preset.value.slice(1)]
   $('#name34').value=name
   if(volume!=null)s.master=volume
   change(levels)
  }
  $('#remove34').onclick=()=>{if(preset.value.startsWith('f')&&confirm('¿Quitar esta mezcla de favoritas?')){s.favorites.splice(+preset.value.slice(1),1);save();open()}}
  $('#save34').onclick=()=>{
   const name=$('#name34').value.trim()
   if(!name){$('#name34').focus();return}
   const i=s.favorites.findIndex(v=>v[0]===name)
   if(i>=0&&!confirm('¿Actualizar esta mezcla?'))return
   s.favorites[i<0?s.favorites.length:i]=[name,{...s.levels},s.master]
   save();notice='Favorita guardada.';open()
  }
  $('#sync34').onchange=e=>{s.sync=e.target.checked;lastSession=session();if(s.sync&&lastSession)play(true);save();refresh()}
  $('#sleep34').onclick=e=>{
   const input=$('#minutes34')
   if(!deadline&&(!input.value||!input.reportValidity()))return
   deadline=deadline?0:Date.now()+Number(input.value)*60000
   e.target.textContent=deadline?'Cancelar apagado':'Programar'
   notice='';refresh()
  }
  $('#upload34').onclick=()=>{if(!loading)$('#file34').click()}
  $('#file34').onchange=async e=>{
   const f=e.target.files[0];if(!f||loading)return
   loading=true;notice='Comprobando pista…';refresh()
   try{
    if(!/\.(mp3|wav|ogg)$/i.test(f.name)||f.size>12*1024*1024)throw Error()
    initialize()
    const buf=await ctx.decodeAudioData(await f.arrayBuffer())
    if(!buf.duration||buf.duration>300)throw Error()
    const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=reject;r.readAsDataURL(f)})
    const key=await request('addAudio',{data})
    if(!/^user-[a-f0-9]{64}$/.test(key))throw Error()
    if(!s.custom.some(t=>t.key===key))s.custom.unshift({key,name:f.name})
    s.levels[key]=30;save();play(true)
    if(panel.isConnected&&panel.closest('dialog').open){open();$('.tracks34').scrollTop=$('.tracks34').scrollHeight}
   }catch{notice='No se pudo importar. Usa MP3, WAV u OGG de hasta 12 MB y 5 min.';refresh()}
   finally{loading=false}
  }
  for(const del of panel.querySelectorAll('[data-delete]'))del.onclick=async()=>{
   const key=del.dataset.delete
   if(!confirm('¿Eliminar la copia de este sonido y quitarlo de las mezclas? Se conservará tu archivo original.'))return
   try{await request('dropAudio',{key})}catch{notice='Error al eliminar el archivo.';refresh();return}
   layer(key,0);if(!voices.size)playing=false;delete s.levels[key];for(const f of s.favorites)delete f[1][key]
   s.custom=s.custom.filter(v=>v.key!==key);save();open()
  }
  refresh()
 }
 return {open,tick}
}
