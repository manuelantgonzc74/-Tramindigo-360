// SPDX-License-Identifier: GPL-3.0-only
// Decodifica audio de todos los idiomas sin red, con las restricciones de
// Electron. El bucle largo cubre los reinicios internos del sintetizador.
import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath: process.env.CHROMIUM})
try{
 const p=await b.newPage()
 const csp=readFileSync("shell/main.cjs","utf8").match(/"Content-Security-Policy":"(.*?)"/)[1]
 const errors=[]
 p.on("pageerror",err=>errors.push(err.message))
 p.on("console",ev=>errors.push(ev.text()))
 let requested=0
 await p.route("**/*",r=>{requested++;return r.request().url()==="http://localhost:3000/"?r.fulfill({body:"<!doctype html><body>QA",contentType:"text/html",headers:{"Content-Security-Policy":csp}}):r.abort()})
 await p.goto("http://localhost:3000/")
 const result=await p.evaluate(async data=>{
  const buf=await new Response(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const url=URL.createObjectURL(new Blob([buf],{type:'text/javascript'}))
  const w=new Worker(url)
  URL.revokeObjectURL(url)
  const ctx=new AudioContext
  let id=0
  const call=async m=>new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('timeout')),6000)
   w.onmessage=e=>{clearTimeout(timer);resolve(e.data)}
   w.onerror=e=>{clearTimeout(timer);reject(Error(e.message+' '+e.lineno+' '+e.colno))}
   w.postMessage({id:++id,rate:1,...m})
  })
  const voices={'es-la':'La luz iluminó la costa.',es:'El mar guardaba un secreto.','en/en-us':'It was a dark and stormy night.','en/en':'The dawn rose over the harbour.',pt:'O barco saiu do porto.','pt-pt':'O rio ficou tranquilo.',fr:'La lumière de la lune.',de:'Das ist ein Buch.',it:'Una casa sul mare.',ca:'El llibre és aquí.',nl:'Het licht van de maan.',pl:'To jest książka.'}
  const result=[]
  for(const [voice,text] of Object.entries(voices)){
   const r=await call({voice,text})
   if(!r.wav||r.id!==id)throw Error(voice+' '+JSON.stringify(r))
   const v=await ctx.decodeAudioData(r.wav)
   const amp=v.getChannelData(0).reduce((a,b)=>Math.max(a,Math.abs(b)),0)
   if(v.duration<.2||amp<.03)throw Error(voice+' baja amplitud')
   result.push([voice,v.duration.toFixed(2),amp.toFixed(3)])
  }
  for(let i=0;i<110;i++){
   const r=await call({voice:'es',text:'Café.'})
   if(!r.wav||r.id!==id)throw Error('continuidad '+i)
  }
  for(const m of [{voice:'__proto__'},{voice:'https://example.invalid'},{text:'a'.repeat(301)},{rate:4},{rate:null},{text:''}]){
   const r=await call({text:'hola',voice:'es',...m})
   if(!r.error||r.id!==id||Object.keys(r).length!==2)throw Error('datos inválidos')
  }
  const d=[]
  for(const rate of [.6,1.6]){
   const {wav}=await call({text:'--hola, esta frase empieza por guiones.',voice:'es-la',rate})
   d.push((await ctx.decodeAudioData(wav)).duration)
  }
  if(d[1]>=d[0])throw Error('velocidad')
  for(let i=0;i<115;i++){
   const r=await call({voice:'es-la',text:'Más allá.'})
   if(!r.wav||r.id!==id)throw Error('repetición '+i)
  }
  w.terminate()
  await ctx.close()
  return result
 },readFileSync("readerEngine502.txt","utf8"))
 console.table(result)
 console.log('red',requested,'errores',errors)
 assert.equal(requested,1);assert.deepEqual(errors,[])
}finally{await b.close()}
