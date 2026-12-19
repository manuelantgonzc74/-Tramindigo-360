// SPDX-License-Identifier: GPL-3.0-only
// Prueba visual de la revisión en un diálogo de escritorio, sin llamar al disco
// del usuario ni alterar editor.html. Vite procesa el mismo JS que la aplicación.
import { build } from 'vite'
import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const result=await build({logLevel:'silent',build:{write:false,lib:{entry:'literary5.js',name:'literary',formats:['iife']}}})
const {output}=Array.isArray(result)?result[0]:result
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
try{
 const page=await browser.newPage({viewport:{width:1280,height:820}})
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 page.on('dialog',d=>{errors.push(d.message());d.dismiss()})
 page.setDefaultTimeout(12000)
 await page.setContent('<div class="scroll"><div id="text" contenteditable="true"></div></div><dialog></dialog>')
 await page.addStyleTag({content:readFileSync('style.css','utf8')})
 await page.addStyleTag({content:output.find(r=>r.fileName.endsWith('.css')).source})
 await page.addScriptTag({content:output.find(r=>r.type==='chunk').code})
 await page.evaluate(()=>{
  window.book={index:0,lists:[[
   {title:'El faro',body:'<p>El faro brillaba.</p>'},
   {title:'<b>La carta</b>',body:'<p>Marina abrió la carta y miró la ventana. Camina lentamente, suavemente.</p><p>- Hola —dijo Marina.</p><p>— Bien —dijo Marina.</p><p>La carta era suya. De repente, de repente.</p><p>Marí<b>no</b>s dijo "basta". &lt;img src=x&gt;</p><p>'+'silencio '.repeat(155)+'</p>'}
  ],[],[{title:'Marinos'}],[],[]]}
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const modal=(title,html)=>{
   const d=document.querySelector('dialog')
   d.innerHTML='<section><h2>'+title+'</h2></section><form>'+html+'</form>'
   d.showModal()
  }
  const go=i=>{book.index=i;document.querySelector('#text').innerHTML=book.lists[0][i].body}
  window.testOpen=()=>window.literary.openLiterary5({b:book,db:{books:[book]},clean:s=>s,go,schedule:()=>{},modal,esc})
  testOpen()
 })
 const done=()=>page.waitForSelector('#pickL5:visible')
 await done()
 assert.equal(await page.innerText('#numberL5'),'0 avisos')
 await page.selectOption('#scopeL5','all')
 await page.click('#runL5')
 await done()
 const options=await page.locator('#pickL5 option').allTextContents()
 assert.equal(options.length,11)
 for(const op of options.slice(1))assert(!op.endsWith('· 0'),op)
 await page.selectOption('#pickL5','repeat')
 assert.equal(await page.locator('#resultsL5 .hitL5').count(),25)
 await page.getByText('Mostrar más',{exact:true}).click()
 assert.equal(await page.locator('#resultsL5 .hitL5').count(),50)
 await page.selectOption('#pickL5','name')
 assert.equal(await page.locator('#resultsL5 mark').first().innerText(),'Marínos')
 assert.equal(await page.locator('#resultsL5 :is(img,b)').count(),0)
 assert.match(await page.locator('#resultsL5 strong').first().textContent(),/<b>La carta<\/b>/)
 await page.click('#literary5 summary')
 await page.selectOption('#modeL5','1')
 await page.fill('#listL5','de repente, <img onerror=hola>')
 await page.click('#saveL5')
 await page.locator('#resultsL5 button').first().click()
 assert.equal(await page.evaluate(()=>getSelection().toString()),'Marínos')
 assert.equal(await page.evaluate(()=>book.index),1)
 await page.evaluate(()=>{document.documentElement.classList.add('night');testOpen()})
 await done()
 assert.equal(await page.inputValue('#modeL5'),'1')
 assert.equal(await page.inputValue('#listL5'),'de repente, <img onerror=hola>')
 await page.click('#literary5 summary')
 for(const width of [920,600,390]){
  await page.setViewportSize({width,height:760})
  assert(await page.locator('dialog').evaluate(n=>n.scrollWidth<=n.clientWidth+1),String(width))
 }
 // Un millón de palabras genera avisos abundantes. Se debe poder cancelar
 // y al terminar solo quedan cien ejemplos como máximo por categoría.
 await page.evaluate(()=>{
  const body='<p>'+'palabra '.repeat(1000)+'</p>'
  book.lists[0].splice(0,2,...Array.from({length:1000},(_,i)=>({title:'Capítulo '+i,body})))
 })
 await page.selectOption('#scopeL5','all')
 await page.evaluate(()=>{const btn=document.querySelector('#runL5');btn.click();btn.click()})
 await page.waitForSelector('#progressL5:has-text("detenido")')
 await page.click('#runL5')
 await page.waitForSelector('#pickL5:visible',{timeout:60000})
 assert.equal(await page.locator('#summaryL5 b').first().innerText(),'1.000.000')
 await page.selectOption('#pickL5','repeat')
 assert.match(await page.innerText('#numberL5'),/999\.000 avisos · 100 ejemplos/)
 assert.deepEqual(errors,[])
 console.log('Revisión literaria, navegación, perfiles, cancelación y un millón de palabras comprobados.')
}finally{await browser.close()}
