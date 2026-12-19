// SPDX-License-Identifier: GPL-3.0-only
// El sintetizador incluido se carga del ejecutable, por separado del editor.
// El Worker solo recibe una frase. Se destruye al salir del lector.
export const included502=[
 ['es-la','Español · Latinoamérica'],['es','Español · España'],
 ['en/en-us','English · US'],['en/en','English · UK'],
 ['pt','Português · Brasil'],['pt-pt','Português · Portugal'],
 ['fr','Français'],['de','Deutsch'],['it','Italiano'],['ca','Català'],
 ['nl','Nederlands'],['pl','Polski']
]

async function workerCode(request){
 const data=await request('readerEngine502')
 if(typeof data!=='string'||data.length>6000000)throw Error()
 const raw=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
 const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))
 return new Blob([await new Response(stream).arrayBuffer()],{type:'text/javascript'})
}

export function defaultVoice502(){
 const code=document.documentElement.lang.split('-')[0]
 return ({en:'en/en-us',fr:'fr',pt:'pt'})[code]||'es-la'
}

export function narrator502(request,onEnd,onStart,onError){
 let engine,code,ctx,source,utterance,pending,timer,closed=false,serial=0,paused=false
 function stop(){
  serial++;paused=false;clearTimeout(timer)
  if(pending){pending(null);pending=null}
  if(utterance){
   utterance.onend=utterance.onerror=utterance.onstart=null
   speechSynthesis.cancel()
   utterance=null
  }
  if(source){source.onended=null;source.stop();source.disconnect();source=null}
 }
 function fail(){
  stop();engine?.terminate();engine=null;code=null
  if(!closed)onError()
 }
 function synthesize(message){
  // Una respuesta tardía no puede iniciar el audio del fragmento siguiente.
  return new Promise(resolve=>{
   pending=resolve
   engine.onmessage=({data})=>{
    if(!pending||data.id!==message.id)return
    pending=null
    resolve(data.wav)
   }
   engine.postMessage(message)
  })
 }
 async function play(text,voice,rate){
  stop()
  if(closed)return
  const id=serial
  const valid=()=>!closed&&serial===id
  const started=()=>{if(valid()){clearTimeout(timer);if(!paused)onStart()}}
  const ended=()=>{if(valid()){clearTimeout(timer);onEnd()}}
  const failed=()=>{if(valid())fail()}
  timer=setTimeout(failed,15000)
  try{
   if(typeof voice!=='string'){
    // Solo voces declaradas locales por el sistema y aún disponibles.
    if(!voice?.localService||!speechSynthesis.getVoices().includes(voice))throw Error()
    const u=utterance=new SpeechSynthesisUtterance(text)
    u.voice=voice;u.lang=voice.lang;u.rate=rate
    u.onstart=started;u.onend=ended;u.onerror=failed
    speechSynthesis.speak(u)
    return
   }
   ctx??=new AudioContext()
   await ctx.resume()
   if(!valid())return
   if(!engine){
    code??=workerCode(request)
    const blob=await code
    if(!valid())return
    const url=URL.createObjectURL(blob)
    try{engine=new Worker(url)}finally{URL.revokeObjectURL(url)}
    engine.onerror=e=>{e.preventDefault();fail()}
   }
   const wav=await synthesize({id,text,voice,rate})
   if(!valid())return
   if(!(wav instanceof ArrayBuffer)||wav.byteLength<45)throw Error()
   const pcm=await ctx.decodeAudioData(wav)
   if(!valid())return
   source=ctx.createBufferSource()
   source.buffer=pcm
   source.connect(ctx.destination)
   source.onended=ended
   source.start();started()
  }catch{failed()}
 }
 function pause(value){
  paused=value
  if(utterance){
   if(value)speechSynthesis.pause()
   else speechSynthesis.resume()
  }else if(ctx){
   const epoch=serial
   ;(value?ctx.suspend():ctx.resume()).catch(()=>{if(epoch===serial)fail()})
  }
 }
 function close(){
  closed=true;stop();engine?.terminate();engine=null;code=null
  ctx?.close().catch(()=>{})
 }
 return {play,stop,pause,close}
}
