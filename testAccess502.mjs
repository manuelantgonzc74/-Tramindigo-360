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
 const shot=async name=>{if(process.env.SHOTS502){await p.waitForTimeout(360);await p.screenshot({path:process.env.SHOTS502+'/'+name+'.png'})}}
 const side='aside nav',ribbon='.ribbon37>div:nth-child(2)'
 const list=sel=>p.locator(sel+' button[data-a]').evaluateAll(nodes=>nodes.map(n=>n.dataset.a))
 const check=id=>p.locator('#catalog502 input[value="'+id+'"]')
 const dest=id=>p.click('#destination502 [data-dest="'+id+'"]')
 const open=()=>p.click('aside [data-a=sideAccess502]')
 await load()
 const original=await list(side)
 assert.deepEqual(original,['page0','page1','page2','page3','page4'])
 const anchor=await p.locator('#text').elementHandle()
 await open()
 assert.ok(await p.locator('#catalog502 input').count()>65)
 await p.fill('#find502','numerar hojas')
 await check('sheets471').check()
 await p.fill('#find502','')
 await check('mind').check()
 await check('page3').uncheck()
 await p.click('#selected502 [data-id=mind] [data-step="-1"]')
 await p.fill('#find502','mapa')
 await shot('accesos502')
 await p.fill('#find502','')
 await dest('tab370')
 await check('print38').check()
 await check('sheets471').check()
 await check('export').uncheck()
 await dest('tab371')
 await check('calendar5').check()
 await dest('tab372')
 await check('literary5').check()
 await dest('tab373')
 await check('ambience').uncheck()
 await p.click('#save502')
 assert.equal(await anchor.evaluate(e=>e===document.querySelector('#text')),true)
 const changes=['page0','page1','page2','page4','mind','sheets471']
 assert.deepEqual(await list(side),changes)
 assert.ok((await list(ribbon)).includes('print38'))
 assert.ok(!(await list(ribbon)).includes('export'))
 await p.click('aside nav [data-a=sheets471]')
 await p.waitForSelector('.sheet471')
 assert.match(await p.innerText(ribbon+' [data-a=sheets471]'),/Ocultar/)
 await shot('barras502')
 await p.click(ribbon+' [data-a=sheets471]')
 assert.equal(await p.locator('.sheet471').count(),0)
 await p.click('[data-a=tab371]')
 assert.ok((await list(ribbon)).includes('calendar5'))
 await p.click('.ribbon37 [data-a=ribbonAccess502]')
 assert.equal(await p.inputValue('#target502'),'tab371')
 await p.click('#reset502')
 await p.keyboard.press('Escape')
 assert.ok((await list(ribbon)).includes('calendar5'))
 await p.click('[data-a=tab372]')
 assert.ok((await list(ribbon)).includes('literary5'))
 await p.click('[data-a=tab373]')
 assert.ok(!(await list(ribbon)).includes('ambience'))
 await p.waitForTimeout(1200)
 assert.deepEqual(db.access502.side,changes)
 assert.equal(db.books[0].lists[0][0].body,chapter.body)
 await load()
 assert.deepEqual(await list(side),changes)
 await p.click(side+' [data-a=page4]')
 assert.ok(!(await list(side)).includes('sheets471'))
 await p.click(side+' [data-a=page0]')
 await p.click('.bar summary:has-text("Vista")')
 await p.click('.bar [data-a=access502]')
 await p.click('#reset502')
 await p.click('#save502')
 assert.deepEqual(await list(side),original)
 await p.click('[data-a=tab370]')
 assert.ok((await list(ribbon)).includes('print38'))
 // Un perfil inválido no puede crear comandos, cargar HTML ni duplicar accesos.
 await p.waitForTimeout(1200)
 db.access502={side:['page0','page0','__proto__','<img src=x>','not-an-action','page4'],tab370:[]}
 await load()
 assert.deepEqual(await list(side),['page0','page4'])
 assert.equal(await p.locator('aside nav img').count(),0)
 await p.click('[data-a=tab370]')
 await p.click(ribbon+' [data-a=ribbonAccess502]')
 for(const width of [1024,700,390,320]){
  await p.setViewportSize({width,height:600})
  const fits=await p.locator('#access502').evaluate(el=>{
   const d=el.closest('dialog'),b=document.querySelector('#save502').getBoundingClientRect()
   return d.scrollWidth<=d.clientWidth+1&&b.right<=innerWidth&&b.bottom<=innerHeight
  })
  assert.ok(fits,'Desbordamiento en '+width)
 }
 await p.click('#cancel502')
 assert.deepEqual(errors,[])
 console.log('Accesos de la barra lateral y la cinta, búsqueda, orden, persistencia y ventanas estrechas verificados.')
}finally{await browser.close()}
