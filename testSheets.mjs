// SPDX-License-Identifier: GPL-3.0-only
// Prueba de regresión del desplazamiento en el editor distribuido. Se necesita
// un único párrafo partido entre hojas. Con varios párrafos cortos el motor
// podía mantener el cursor a la vista incluso antes de la corrección.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
try{
 const page=await browser.newPage({viewport:{width:1280,height:730}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(10000)
 const start='Empieza el día.'
 const phrase=' La mañana en que se apagó el faro las gaviotas volvieron a dormir.'
 const chapter={title:'El regreso',body:'<p>'+start+'</p>',note:''}
 const db={id:0,welcome:false,tips:false,books:[{index:0,sheets471:true,title:'Mareas',goal:80000,lists:[[chapter],[],[],[],[]]}]}
 let rev=0
 await page.exposeFunction('plumaAPI',(_,a)=>{
  if(a==='load')return {rev,content:JSON.stringify(db)}
  if(a==='save')return {rev:++rev}
  if(a==='docRecent')return []
  if(a==='projectInfo')return {documents:true}
  if(a==='pending4')return false
  if(a==='updatePrefs501')return {auto:false}
  return true
 })
 await page.route('**/*',r=>r.fulfill({path:process.env.EDITOR_HTML||'editor.html',contentType:'text/html'}))
 const editor=page.locator('#text')
 const open=async typewriter=>{
  db.typewriter=typewriter
  await page.goto('http://localhost:3000/editor')
  await page.waitForSelector('.sheet471')
  await page.evaluate(()=>document.fonts.ready)
  await editor.evaluate(e=>{
   e.focus()
   getSelection().collapse(e.firstChild.firstChild,e.firstChild.textContent.length)
  })
 }
 // Medir después de pintar para incluir también desplazamientos nativos tardíos.
 const measure=()=>editor.evaluate(async e=>{
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
  const sel=getSelection()
  const range=sel.getRangeAt(0)
  let r=range.getBoundingClientRect()
  if(!r.height&&sel.focusNode.nodeType===1){
   // Para una línea vacía al final del párrafo usamos su último
   // fragmento visual. Chromium puede localizar el br en otra hoja.
   const node=sel.focusNode,fragments=node.getClientRects()
   const end=fragments[fragments.length-1].bottom
   const h=parseFloat(getComputedStyle(node).lineHeight)
   r=new DOMRect(0,end-h,0,h)
  }
  const view=e.closest('.scroll'),b=view.getBoundingClientRect()
  const ruler=view.querySelector('.measureR3').getBoundingClientRect()
  return {top:r.top, bottom:r.bottom, height:r.height, limit:Math.max(b.top,ruler.bottom), end:b.bottom,
   pos:view.scrollTop,folio:Number(view.querySelector('.writing471')?.dataset.folio),
   center:b.top+b.height/2,focused:document.activeElement===e&&sel.isCollapsed&&e.contains(sel.focusNode)}
 })
 const visible=async()=>{
  const m=await measure()
  assert.ok(m.focused&&m.height>0&&m.top>=m.limit-1&&m.bottom<=m.end+1,'Cursor oculto '+JSON.stringify(m))
  return m
 }
 await open(false)
 let previous=0,expected=start
 for(let i=0;i<80;i++){
  await page.keyboard.insertText(phrase)
  expected+=phrase
  const m=await visible()
  assert.ok(m.pos>=previous-1,'La vista volvió hacia arriba al escribir')
  previous=m.pos
 }
 assert.ok((await visible()).folio>=3)
 assert.equal(await editor.textContent(),expected)
 // Desplazar la vista a mano y seguir escribiendo sin mover la línea visible.
 await editor.evaluate(e=>{e.closest('.scroll').scrollTop+=124})
 const anchor=await visible()
 for(const key of ['f','i','n']){
  await page.keyboard.press(key)
  expected+=key
  assert.ok(Math.abs((await visible()).pos-anchor.pos)<2,'Se perdió el desplazamiento manual')
 }
 assert.equal(await editor.textContent(),expected)
 await page.keyboard.press('Shift+Enter')
 await visible()
 await page.keyboard.press('Enter')
 await visible()
 await page.keyboard.insertText('Otra línea.')
 await visible()
 await page.keyboard.press('Backspace')
 await visible()
 await page.keyboard.press('Control+z')
 await visible()
 await page.setViewportSize({width:1024,height:650})
 await page.keyboard.insertText(' Continúa el viaje.')
 await visible()
 assert.equal(await editor.locator('.sheet471,.folios471').count(),0)
 await open(true)
 await page.keyboard.insertText(phrase.repeat(40))
 const centered=await visible()
 assert.ok(Math.abs(centered.top-centered.center)<3,'Se perdió el centrado de máquina de escribir')
 for(const key of ['f','i','n']){
  await page.keyboard.press(key)
  const m=await visible()
  assert.ok(Math.abs(m.top-m.center)<3,'La pulsación desplazó la línea centrada')
 }
 assert.deepEqual(errors,[])
 console.log('Cursor visible en tres hojas, desplazamiento manual, saltos de línea y máquina de escribir.')
}finally{await browser.close()}
