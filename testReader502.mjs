// SPDX-License-Identifier: GPL-3.0-only
// Lee capítulos ficticios sin red. El editor recibe el motor de síntesis
// del núcleo real y el navegador reproduce la señal con su propia Web Audio API.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

const dir=mkdtempSync(join(tmpdir(),'lectura-'))
const core=spawn(process.env.CORE4,[dir])
const lines=createInterface({input:core.stdout})[Symbol.asyncIterator]()
let chain=Promise.resolve()
function call(action,data={}){
 const reply=chain.then(async()=>{
  core.stdin.write(JSON.stringify({id:1,action,data})+'\n')
  const r=JSON.parse((await lines.next()).value)
  if(r.error)throw Error(r.error)
  return r.value
 })
 chain=reply.catch(()=>{})
 return reply
}
const chapter=(title,body)=>({title,body,note:'Apunte privado'})
const chapters=[
 chapter('El regreso','<p>Al llegar al puerto de madrugada, Ana buscó el antiguo <b>faro</b> de la isla entre las nubes. Solo quedaba la torre.</p><p>El barco ya se alejaba.</p>'),
 chapter('El mensaje','<p>La carta decía que el próximo tren llegaría al anochecer.</p>'),
 chapter('En blanco','<p><br></p>')
]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
try{
 const p=await browser.newPage({viewport:{width:1366,height:840}})
 p.setDefaultTimeout(17000)
 const errors=[],network=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',d=>{errors.push(d.message());return d.dismiss()})
 const url='http://localhost:3000/'
 await p.context().route(/^https?:/,r=>{
  if(r.request().url()===url)return r.fulfill({path:'editor.html',contentType:'text/html'})
  network.push(r.request().url());return r.abort()
 })
 let engines=0
 await p.exposeFunction('plumaAPI',(_,a,v)=>{
  if(a==='ready'||a==='titleTheme')return true
  if(a==='updatePrefs501')return {auto:false}
  if(a==='stableStart501')throw Error('Prueba sin conexión')
  if(a==='readerEngine502')engines++
  return call(a,v)
 })
 // Registrar llamadas reales a start/stop, sin sustituir ni los datos de
 // audio ni el reloj. Conservar una referencia permite comprobar el cierre.
 await p.addInitScript(()=>{
  window.sources502=[]
  const create=AudioContext.prototype.createBufferSource
  AudioContext.prototype.createBufferSource=function(){
   const source=create.call(this)
   const play=source.start,stop=source.stop
   const record={source}
   source.start=function(...args){play.apply(this,args);window.sources502.push(record)}
   source.stop=function(...args){stop.apply(this,args);record.stopped=true}
   source.addEventListener('ended',()=>{record.ended=true})
   return source
  }
 })
 const library={id:0,welcome:false,tips:false,auto373:false,books:[{title:'El puerto',goal:70000,index:0,lists:[chapters,[],[],[],[]]}]}
 await call('save',{rev:0,library})
 await p.goto(url);await p.waitForSelector('#text')
 const original=await p.innerHTML('#text')
 const enter=async(name,key)=>{
  await p.locator('.bar summary').filter({hasText:name}).click()
  await p.click('.bar [data-a='+key+']')
  await p.waitForSelector('dialog#reader502[open]')
 }
 const started=()=>p.evaluate(()=>window.sources502.length)
 const audible=async before=>{
  await p.waitForFunction(n=>window.sources502.length>n&&window.sources502.at(-1).source.context.state==='running',before)
  const signal=await p.evaluate(()=>{
   const {buffer}=window.sources502.at(-1).source
   const data=buffer.getChannelData(0)
   return {duration:buffer.duration,rate:buffer.sampleRate,sound:data.some(n=>Math.abs(n)>.01),finite:data.every(Number.isFinite)}
  })
  assert.ok(signal.sound&&signal.finite&&signal.duration>.1&&signal.rate>=8000,JSON.stringify(signal))
 }
 const silent=()=>p.waitForFunction(()=>window.sources502.every(r=>r.stopped||r.ended||r.source.context.state==='closed'),null,{timeout:1700})
 const play='#readPlay502',stop='#readStop502',chapterSelect='#readChapter502'
 const current=()=>p.locator('#readBody502 .current502').getAttribute('data-part')
 await enter('Vista','reader502')
 const parts=p.locator('#readBody502 span[data-part]')
 assert.ok(await parts.count()>=3)
 assert.doesNotMatch(await p.innerText('#readBody502'),/Apunte privado/)
 const start=await current()
 await p.click('#readNext502');assert.notEqual(await current(),start)
 await p.click('#readPrev502');assert.equal(await current(),start)
 await p.selectOption(chapterSelect,'1')
 assert.match(await p.innerText('#readBody502'),/próximo tren/)
 await p.selectOption(chapterSelect,'2')
 assert.equal(await parts.count(),0)
 assert.ok(await p.isDisabled(play))
 await p.selectOption(chapterSelect,'0')
 assert.equal(await started(),0)
 for(const width of [700,390,320]){
  await p.setViewportSize({width,height:600})
  assert.ok(await p.locator('#reader502').evaluate(d=>d.scrollWidth<=d.clientWidth+1&&d.getBoundingClientRect().right<=innerWidth+1),'Ancho '+width)
 }
 await p.setViewportSize({width:1366,height:840})
 const voices=await p.locator('#readVoice502 option').evaluateAll(os=>os.map(o=>o.value))
 for(const id of ['es-la','es','en/en-us','en/en','pt','pt-pt','fr','de','it','ca','nl','pl'])assert.ok(voices.includes(id),id)
 for(const [voice,rate] of [['es-la','0.8'],['es','1'],['en/en-us','1.2'],['fr','1.4']]){
  await p.selectOption('#readVoice502',voice)
  await p.selectOption('#readRate502',rate)
  const old=await started()
  await p.click(play);await audible(old)
  if(voice==='es-la'){
   assert.match(await p.innerText(play),/Pausar/)
   await p.click(play);assert.match(await p.innerText(play),/Reanudar/)
   await p.click(play);await p.waitForSelector('#readPlay502:has-text("Pausar")')
  }
  await p.click(stop);await silent()
 }
 await p.click('#readClose502')
 await p.waitForSelector('#reader502',{state:'hidden'})
 const old=await started()
 await enter('Herramientas','aloud502')
 await audible(old)
 await p.keyboard.press('Escape')
 await p.waitForSelector('#reader502',{state:'hidden'})
 await silent()
 // La selección limita la lectura. Ninguna otra frase debe entrar en el lector.
 await p.locator('#text').evaluate(e=>{
  const node=document.createTreeWalker(e,NodeFilter.SHOW_TEXT).nextNode()
  e.focus()
  getSelection().setBaseAndExtent(node,0,node,Math.min(7,node.length))
 })
 const selected=await p.evaluate(()=>getSelection().toString())
 assert.ok(selected.trim())
 await enter('Vista','reader502')
 assert.equal(await p.innerText('#readBody502'),selected.trim())
 await p.click('#readClose502')
 await p.waitForSelector('#reader502',{state:'hidden'})
 await p.click('.bar summary:has-text("Herramientas")')
 await p.click('.bar [data-a=lab46]')
 await p.click('#tab463')
 await p.fill('#voice46','La luz del faro iluminaba las aguas del puerto.')
 const prior=await started()
 await p.click('#speak46');await audible(prior)
 await p.click('#tab462');await silent()
 await p.keyboard.press('Escape')
 assert.ok(engines>0)
 assert.equal(await p.innerHTML('#text'),original)
 const stored=JSON.parse((await call('load')).content).books[0]
 assert.deepEqual(stored.lists[0].map(c=>c.body),chapters.map(c=>c.body))
 assert.deepEqual(network,[])
 assert.deepEqual(errors,[])
 console.log('Lectura sin red, navegación, controles y reproducción de voz local verificados sin modificar el manuscrito.')
}finally{await browser.close();await chain;core.stdin.end()}
