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
 p.on('dialog',async d=>{if(d.type()==="confirm")await d.accept();else {errors.push(d.message());await d.dismiss()}})
 const chapter={title:'La isla invisible',body:'<p>La noche en que se apagó el faro, apareció una isla.</p>',note:''}
 let db={id:0,welcome:false,tips:false,ribbon:false,books:[{title:'El faro de sal',index:0,goal:60000,lists:[[chapter,{...chapter,title:'Una carta azul'}],[],[],[],[]]}]}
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
 chapter.continuity5=["Azul","Gris"].map(value=>({name:"Ojos",who:"Alba",value,place:"",when:"Día 1",note:"",kind:"change"}))
 chapter.drafts=[{name:"Antiguo",at:"2026-01-01",html:"<p>El puerto</p>"}]
 await load()
 const open=async(name,key)=>{
  await p.getByText(name,{exact:true}).first().click()
  await p.locator('[data-a="'+key+'"]:visible').first().click()
 }
 const click=t=>p.locator('#work53').getByText(t,{exact:true}).first().click()
 await open('Herramientas','writer53')
 assert.equal(await p.locator('#body53 progress').count(),2)
 await click('Continuidad')
 assert.match(await p.innerText('#body53'),/Azul ↔ Gris/)
 await click('Glosario')
 await p.fill('#body53 input','Setrakaris')
 await p.fill('#body53 textarea','<img src=x onerror=alert(1)>')
 await click('Guardar')
 assert.equal(await p.locator('#body53 img').count(),0)
 await click('Historial');await click('Antiguo')
 assert.match((await p.locator('#body53 del').allTextContents()).join(' '),/puerto/)
 await click('Hábitos')
 assert.equal(await p.locator('.calendar53 b').count(),56)
 await click('Revisión')
 await click('Proponer cambio')
 await p.waitForSelector('#w52from')
 await p.keyboard.press('Escape')
 await p.keyboard.press('Control+k')
 await p.fill('#body53 input','isla')
 assert.match(await p.innerText('#body53'),/invisible/)
 await click('Historial');await click('Recuperar')
 await p.waitForFunction(()=>document.querySelector('#text')?.innerText.includes('puerto'))
 await p.waitForTimeout(1600)
 assert.equal(db.books[0].gloss41[0].term,'Setrakaris')
 assert.equal(db.books[0].gloss41[0].def,'<img src=x onerror=alert(1)>')
 assert.match(db.books[0].lists[0][0].drafts[0].html,/isla/)
 for(const [i,name] of ['Diagnóstico','Insights','Diagnostic','Diagnóstico'].entries()){
  db.ui44=i;db.dark=i%2===1
  await p.setViewportSize({width:i%2?960:1366,height:740})
  await load();await p.keyboard.press('Control+k')
  await click(name)
  assert.ok(await p.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+2))
 }
 assert.deepEqual(errors,[])
 console.log('OK Taller 5.3 · edición, persistencia, idiomas, recuperación y búsqueda')
}finally{await browser.close()}
