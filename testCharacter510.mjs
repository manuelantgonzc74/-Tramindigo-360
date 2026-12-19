// SPDX-License-Identifier: GPL-3.0-only
// Interactuar con los controles del editor compilado, sin usar una biblioteca real
// ni depender de una cuenta o de respuestas externas.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
try{
 const p=await browser.newPage({viewport:{width:1500,height:940}})
 const errors=[]
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',async d=>{errors.push(d.message());await d.dismiss()})
 const chapter={title:'La isla invisible',body:'<p>La noche en que se apagó el faro, apareció una isla.</p>',note:''}
 let db={id:0,welcome:false,tips:false,ribbon:true,books:[{title:'El faro de sal',index:0,goal:60000,lists:[[chapter,{...chapter,title:'Una carta azul'}],[],[],[],[]]}]}
 let rev=0
 await p.exposeFunction('plumaAPI',(_,a,payload)=>{
  if(a==='load')return {rev,content:JSON.stringify(db)}
  if(a==='save'){db=payload.library;return {rev:++rev}}
  if(a==='docRecent')return []
  if(a==='projectInfo')return {documents:true}
  if(a==='pending4')return false
  if(a==='updatePrefs501')return {auto:false}
  return true
 })
 const url='http://localhost:3000/editor'
 await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:'editor.html',contentType:'text/html'}):r.abort())
 const load=async()=>{await p.goto(url);await p.waitForSelector('#text');await p.evaluate(()=>document.fonts.ready)}
 const open=async key=>{await p.click('aside [data-a=page2]');await p.click('[data-a='+key+']');await p.waitForSelector('.cast510')}
 await load()
 await open('add')
 await p.click('.cast510 button')
 assert.equal(await p.locator('.names510 button').count(),6)
 await p.selectOption('.cast510 select:first-child',{label:'Fantasía'})
 await p.click('.names510 button')
 const name=await p.inputValue('dialog input:first-of-type >> nth=0')
 await p.fill('#trait5','Antes de la tormenta')
 await p.fill('#trait6','Ojos verdes')
 await p.setInputFiles('.cast510 input','icono.png')
 await p.waitForSelector('.cast510 img')
 await p.click('dialog button[type=submit]')
 // El autoguardado tiene su propio temporizador. Esperar a la escritura, no a una pausa fija.
 for(let i=0;i<100&&!db.books[0].lists[2].length;i++)await p.waitForTimeout(50)
 await p.waitForSelector('.collection img.castThumb510')
 assert.ok(name&&db.books[0].lists[2][0].title===name)
 await load()
 await open('edit0')
 assert.equal(await p.inputValue('#trait5'),'Antes de la tormenta')
 assert.equal(await p.inputValue('#trait6'),'Ojos verdes')
 assert.ok(await p.isVisible('.cast510 img'))
 await p.setViewportSize({width:830,height:620})
 assert.ok(await p.locator('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1))
 await p.setInputFiles('.cast510 input',{name:'invalida.png',mimeType:'image/png',buffer:Buffer.from('imagen inválida')})
 await p.waitForFunction(()=>document.querySelector('.cast510 [role=status]').textContent.includes('no válida'))
 assert.ok(await p.isVisible('.cast510 img'))
 await p.click('.cast510 div:last-child button')
 await p.keyboard.press('Escape')
 await p.click('.collection [data-a=edit0]')
 assert.ok(await p.isVisible('.cast510 img'))
 assert.deepEqual(errors,[])
}finally{await browser.close()}
