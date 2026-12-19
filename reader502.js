// SPDX-License-Identifier: GPL-3.0-only
// El lector usa una copia en texto plano de un único capítulo. No añade
// resaltados al HTML del manuscrito ni cambia la posición guardada del libro.
import {tr} from './ui44'
import {numberAt} from './numbering'
import {included502,narrator502,defaultVoice502} from './readVoice502'
import './reader502.css'

// Evitar cortes dentro de una palabra siempre que quepa en el sintetizador.
// Los signos de cierre se mantienen junto a la frase a la que pertenecen.
function pieces(line){
 const parts=[]
 for(const m of line.matchAll(/[^.!?…。！？]+[.!?…。！？]*[»”’"')\]]*\s*|[.!?…。！？]+\s*/gu)){
  let s=m[0]
  while(s.length>235){
   let at=s.lastIndexOf(' ',232)+1
   if(at<60)at=230
   if(/[\uD800-\uDBFF]/.test(s[at-1]))at--
   const piece=s.slice(0,at)
   if(piece.trim())parts.push(piece)
   s=s.slice(at)
  }
  if(s.trim())parts.push(s)
  else if(parts.length)parts[parts.length-1]+=s
 }
 return parts
}
export function reader502({b,d,chapterText,selection,request,aloud}){
 const books=b.lists[0]
 const q=name=>d.querySelector('#read'+name+'502')
 d.id='reader502'
 d.setAttribute('aria-labelledby','readName502')
 d.innerHTML=`
  <div class="rTop502">
   <div class="rMark502"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></svg><b id="readName502"></b></div>
   <select id="readChapter502"></select>
   <div class="rSizes502"><button id="readLess502">A−</button><button id="readMore502">A+</button><button id="readClose502">×</button></div>
  </div>
  <div id="readScroll502" tabindex="0">
   <div class="rPage502"><div id="readBook502"></div><h1 id="readTitle502"></h1><div id="readBody502"></div></div>
  </div>
  <div class="rBottom502">
   <div class="rPlayback502">
    <button id="readPrev502">❮</button>
    <button id="readPlay502"></button>
    <button id="readNext502">❯</button>
    <button id="readStop502"></button>
   </div>
   <label><span id="readVoiceLabel502"></span><select id="readVoice502"></select></label>
   <label><span id="readRateLabel502"></span><select id="readRate502"></select></label>
   <div class="rInfo502"><span id="readStatus502" role="status"></span><span id="readPosition502"></span></div>
  </div>`
 const label=(el,s)=>{el.title=tr(s);el.setAttribute('aria-label',tr(s))}
 for(const [name,value] of Object.entries({Chapter:'Seleccionar capítulo',Close:'Cerrar',Less:'Reducir texto',More:'Ampliar texto',Prev:'Fragmento anterior',Next:'Fragmento siguiente',Voice:'Voz',Rate:'Velocidad'}))label(q(name),value)
 for(const [name,value] of Object.entries({Name:'Modo lectura',Stop:'Detener',VoiceLabel:'Voz',RateLabel:'Velocidad'}))q(name).textContent=tr(value)
 q('Book').textContent=b.title
 const body=q('Body'),voice=q('Voice'),chapter=q('Chapter'),rate=q('Rate'),viewport=q('Scroll')
 const group=document.createElement('optgroup')
 group.label=tr('Voces incluidas')
 for(const [value,name] of included502)group.append(new Option(name,value))
 voice.append(group)
 voice.value=defaultVoice502()
 for(const speed of [.6,.8,1,1.2,1.4,1.6])rate.add(new Option(speed+'×',String(speed)))
 rate.value='1'
 let locals=[]
 const synth=window.speechSynthesis
 function listVoices(){
  const previous=voice.selectedOptions[0]?.text,selected=voice.value
  voice.querySelector('.system502')?.remove()
  locals=(synth?.getVoices()||[]).filter(v=>v.localService===true)
  const localGroup=document.createElement('optgroup')
  localGroup.className='system502';localGroup.label=tr('Voces locales del equipo')
  locals.forEach((v,i)=>localGroup.append(new Option(v.name+' · '+v.lang,'local:'+i)))
  if(locals.length)voice.append(localGroup)
  if(selected.startsWith('local:')){
   const option=[...localGroup.children].find(x=>x.text===previous)
   if(option)option.selected=true
  }
 }
 listVoices()
 synth?.addEventListener('voiceschanged',listVoices)
 if(selection)chapter.add(new Option(tr('Texto seleccionado'),'selection'))
 books.forEach((c,i)=>chapter.add(new Option(tr('Capítulo')+' '+numberAt(c,i)+' · '+c.title,String(i))))
 chapter.value=selection?'selection':String(b.index)
 let parts=[],index=0,playing=false,paused=false,done=false,size=21,active,endedPaused=false
 const status=s=>q('Status').textContent=tr(s)
 const narrator=narrator502(request,advance,()=>status('Escuchando'),()=>stop('No se pudo reproducir. Prueba con otra voz.'))
 function controls(){
  q('Prev').disabled=index<=0
  q('Next').disabled=index+1>=parts.length
  q('Play').disabled=!parts.length
  q('Play').textContent=tr(!playing?'Leer en voz alta':paused?'Reanudar':'Pausar')
  q('Stop').disabled=!playing
  q('Position').textContent=parts.length?(index+1)+' / '+parts.length:''
 }
 function mark(scroll=true){
  active?.classList.remove('current502')
  active=parts[index]
  active?.classList.add('current502')
  if(active&&scroll){
   const r=active.getBoundingClientRect(),v=viewport.getBoundingClientRect()
   if(r.top<v.top+12||r.bottom>v.bottom-12)active.scrollIntoView({block:'center'})
  }
  controls()
 }
 function stop(note='Lectura detenida.'){
  narrator.stop()
  playing=paused=endedPaused=false
  controls();status(note)
 }
 function run(){
  playing=true;paused=done=endedPaused=false;mark()
  const v=voice.value
  const selected=v.startsWith('local:')?locals[Number(v.slice(6))]:v
  status('Preparando voz…')
  narrator.play(parts[index].textContent.trim(),selected,Number(rate.value))
 }
 function advance(){
  if(!playing)return
  if(paused){endedPaused=true;return}
  if(index+1<parts.length){index++;run()}
  else{done=true;stop('Fin de la lectura.')}
 }
 function seek(n){
  if(!parts[n])return
  index=n;done=false
  if(playing&&!paused)run()
  else{stop('Selecciona un fragmento para empezar por él.');mark()}
 }
 function draw(){
  stop()
  index=0;parts=[];done=false
  const excerpt=chapter.value==='selection'
  const c=books[Number(chapter.value)]
  q('Title').textContent=excerpt?tr('Texto seleccionado'):c.title
  const text=excerpt?selection:chapterText(c)
  body.replaceChildren()
  const fragment=document.createDocumentFragment()
  for(const line of text.split(/\r?\n/)){
   if(!line.trim())continue
   const p=document.createElement('p')
   for(const part of pieces(line)){
    const span=document.createElement('span')
    span.dataset.part=String(parts.length)
    span.textContent=part
    p.append(span);parts.push(span)
   }
   fragment.append(p)
  }
  body.append(fragment)
  if(!parts.length)body.textContent=tr('No hay texto en este capítulo.')
  viewport.scrollTop=0
  mark(false);status(parts.length?'Selecciona un fragmento para empezar por él.':'')
 }
 function resize(delta){
  size=Math.min(36,Math.max(15,size+delta))
  body.style.fontSize=size+'px'
  q('Less').disabled=size===15;q('More').disabled=size===36
 }
 function toggle(){
  if(!parts.length)return
  if(!playing){if(done)index=0;run();return}
  paused=!paused
  if(!paused&&endedPaused){advance();return}
  narrator.pause(paused)
  controls();status(paused?'Lectura en pausa.':'Escuchando')
 }
 q('Play').onclick=toggle
 q('Stop').onclick=()=>stop()
 q('Prev').onclick=()=>seek(index-1)
 q('Next').onclick=()=>seek(index+1)
 q('More').onclick=()=>resize(2)
 q('Less').onclick=()=>resize(-2)
 q('Close').onclick=()=>d.close()
 voice.onchange=rate.onchange=()=>{if(playing)seek(index)}
 chapter.onchange=draw
 body.onclick=e=>{
  if(e.target.hasAttribute('data-part')&&getSelection()?.isCollapsed)seek(+e.target.dataset.part)
 }
 function dispose(){
  narrator.close()
  synth?.removeEventListener('voiceschanged',listVoices)
  window.removeEventListener('pagehide',dispose)
  d.removeEventListener('close',dispose)
  if(!d.open&&d.id==='reader502'){
   d.removeAttribute('id');d.removeAttribute('aria-labelledby');d.replaceChildren()
  }
 }
 window.addEventListener('pagehide',dispose)
 d.addEventListener('close',dispose)
 draw();d.showModal()
 viewport.focus()
 if(aloud&&parts.length)run()
}
