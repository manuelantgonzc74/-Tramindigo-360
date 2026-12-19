// SPDX-License-Identifier: GPL-3.0-only
// Ejecuta la biblioteca contra una novela aislada. La compilación y el WAV
// se crean en memoria para no dejar archivos en la carpeta de trabajo.
import {strict as assert} from 'node:assert'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {build} from 'vite'
import {chromium} from 'playwright'
const output=(await build({configFile:false,logLevel:'error',build:{write:false,lib:{entry:resolve('research5.js'),name:'Research',formats:['iife']}}}))[0].output
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
try{
 const p=await browser.newPage({viewport:{width:1440,height:960}})
 const errors=[],external=[]
 p.setDefaultTimeout(4000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',d=>d.accept())
 await p.route('**/*',route=>{external.push(route.request().url());return route.abort()})
 await p.setContent('<dialog></dialog>')
 await p.addStyleTag({content:await readFile('style.css','utf8')})
 await p.addStyleTag({content:output.find(e=>e.fileName.endsWith('.css')).source})
 await p.addScriptTag({content:output.find(e=>e.type==='chunk').code})
 await p.evaluate(()=>{
  const d=document.querySelector('dialog')
  window.b={index:1,lists:[[{title:'La víspera'},{title:'El puerto'}],[],[],[],[{title:'Historia',body:'El puerto del siglo XIX',note:''}]]}
  window.writes=0
  window.show=()=>Research.research5({b,d,schedule:()=>writes++,render:()=>{},go:i=>{window.index=i},
   esc:s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),
   modal:(title,html)=>{d.innerHTML='<h2>'+title+'</h2><form>'+html+'</form>';d.showModal()}
  })
  show()
 })
 const send=(name,buffer,mimeType='text/plain',id='rsUpload')=>p.setInputFiles('#'+id,{name,buffer,mimeType})
 const rejected=async(name,content,message)=>{
  await send(name,content)
  await p.waitForSelector('#rsNotice:has-text("'+message+'")')
 }
 await rejected('max.txt',Buffer.alloc(1024*1024+1),'1 MiB')
 await rejected('nota.md',Buffer.from([0xff,0]),'UTF-8')
 await rejected('nota.svg',Buffer.from('<svg>'),'1 MiB')
 await p.selectOption('#rsScope',{index:2})
 await p.click('#rsList button')
 await p.fill('#rsTags','Cartografía')
 await p.keyboard.press('Control+s')
 assert.equal(await p.evaluate(()=>b.lists[4].length),1)
 await send('El faro.md',Buffer.from('Una ruta oculta\n<img src="https://example.org/pixel">'))
 await p.waitForFunction(()=>document.querySelector('#rsBody').value.includes('oculta'))
 await p.locator('#rsBody').evaluate(el=>el.setSelectionRange(0,15))
 await p.click('#rsCopy')
 assert.equal(await p.inputValue('#rsQuote'),'Una ruta oculta')
 await p.fill('#rsTags','<img src=x>')
 await p.click('#rsSave')
 assert.equal(await p.locator('#res5 img').count(),0)
 await p.fill('#rsFind','cartografía')
 assert.equal(await p.locator('#rsList button').count(),1)
 assert.equal(await p.evaluate(()=>Research.validResearch5(b)),true)
 assert.equal(await p.evaluate(()=>{const n=structuredClone(b);n.lists[4][0].research5.tags={};return Research.validResearch5(n)}),false)
 await send('falso.mp3',Buffer.from('#EXTM3U\nhttps://example.org/video.ts'),'audio/mpeg','rsLocal')
 await p.waitForSelector('#rsNotice:has-text("Formato")')
 const wav=Buffer.alloc(8044)
 wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8)
 wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22)
 wav.writeUInt32LE(8000,24);wav.writeUInt32LE(8000,28);wav.writeUInt16LE(1,32);wav.writeUInt16LE(8,34)
 wav.write('data',36);wav.writeUInt32LE(8000,40)
 await send('Entrevista.wav',wav,'audio/wav','rsLocal')
 await p.waitForFunction(()=>document.querySelector('audio')?.duration===1)
 assert.ok(!JSON.stringify(await p.evaluate(()=>b)).includes('blob:'))
 await p.click('#rsStop')
 assert.equal(await p.locator('audio').count(),0)
 for(const width of [1120,740,390]){
  await p.setViewportSize({width,height:740})
  assert.ok(await p.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'ancho '+width)
 }
 await p.evaluate(()=>b.lists[0].reverse())
 await p.evaluate(()=>document.querySelector('dialog').close())
 await p.waitForTimeout(50)
 await p.evaluate(()=>show())
 await p.click('#rsGo')
 assert.equal(await p.evaluate(()=>window.index),0)
 assert.equal(await p.evaluate(()=>writes),2)
 await p.waitForTimeout(50)
 // Eliminar un enlace nunca debe reasignar una referencia a otro capítulo.
 await p.evaluate(()=>{b.lists[0].shift();b.index=0;show()})
 await p.selectOption('#rsScope',{index:3})
 assert.equal(await p.locator('#rsList button').count(),2)
 assert.equal(await p.locator('#rsGo').isDisabled(),true)
 await p.click('#rsRemove')
 assert.equal(await p.evaluate(()=>b.lists[4].length),2)
 assert.equal(await p.evaluate(()=>b.lists[4][0].research5),undefined)
 assert.equal(await p.evaluate(()=>b.lists[4][0].body),'El puerto del siglo XIX')
 assert.deepEqual(external,[])
 assert.deepEqual(errors,[])
 console.log('Notas, citas, capítulos, archivos locales, reproducción, interfaz y ausencia de tráfico verificados.')
}finally{await browser.close()}
