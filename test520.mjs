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
 await load()
 const open=async(name,key)=>{
  await p.getByText(name,{exact:true}).first().click()
  await p.locator('[data-a="'+key+'"]:visible').first().click()
 }
 await open('Herramientas','taller52')
 await p.fill('#w52date',new Date(Date.now()+8*86400000).toISOString().slice(0,10))
 await p.click('#w52apply')
 assert.match(await p.innerText('#w52msg'),/guardado/)
 await p.click('#w521')
 await p.fill('#w52from','faro')
 await p.fill('#w52to','puerto')
 await p.click('#w52add')
 await p.click('#w52yes0')
 await p.click('#w522')
 await p.click('#w52diff')
 assert.match(await p.innerText('#w52out'),/puerto/)
 await p.click('#w523')
 await p.fill('#w52reader','Ana')
 await p.fill('#w52feedback','<img src=x onerror=alert(1)>')
 await p.click('#w52save')
 assert.equal(await p.locator('#w52pane img').count(),0)
 for(let i=4;i<=6;i++)await p.click('#w52'+i)
 await p.keyboard.press('Escape')
 await open('Novela','matrix5')
 await p.locator('#continuity5 button').filter({hasText:'Nueva escena'}).first().click()
 await p.fill('#c5title','Refugio')
 await p.locator('#continuity5 summary').filter({hasText:'Documento de escena'}).click()
 await p.fill('#c5text52','La lámpara se apagó.')
 await p.getByText('Publicar en manuscrito',{exact:true}).click()
 await p.waitForSelector('.co5card')
 await p.keyboard.press('Escape')
 assert.match(await p.innerText('#text'),/lámpara/)
 assert.match(await p.innerText('#text'),/puerto/)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
