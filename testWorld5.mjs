// SPDX-License-Identifier: GPL-3.0-only
// Prueba de la interfaz compilada, incluida la lectura de una biblioteca 4.x,
// guardado y reapertura. No abre ni modifica el perfil local del escritor.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
try{
 const p=await browser.newPage({viewport:{width:1360,height:880}})
 p.setDefaultTimeout(10000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',async d=>{errors.push(d.message());await d.dismiss()})
 const book={title:'El reino de las islas',index:0,goal:80000,
   lists:[[{title:'Isla del norte',body:'<p>Una señal.</p>',note:''}],[],
     ['Alba','Mateo','Eva <b>Reina</b>'].map(title=>({title,body:'',note:''})),[],[]],
   world4:{id:'w',name:'Islas',cards:[],events:[{id:'e',name:'El eclipse',start:5,end:7}],days:365,era:'Año'}}
 let rev=0,content=JSON.stringify({id:0,books:[book],welcome:false,tips:false,auto373:false})
 await p.exposeFunction('plumaAPI',(_,a,v)=>{
   if(a==='load')return {rev,content}
   if(a==='save'){content=JSON.stringify(v.library);return {rev:++rev}}
   if(a==='legacy')return ''
   return true
 })
 await p.route('http://localhost:3000/',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))
 await p.goto('http://localhost:3000/')
 await p.waitForSelector('#text')
 const menu=async(a,k)=>{await p.getByText(a,{exact:true}).first().click();await p.click('[data-a="'+k+'"]:visible')}
 const open=k=>menu('Novela',k)
 const lab=async()=>{await menu('Herramientas','lab46');await p.click('#tab461')}
 const close=()=>p.click('dialog[open] [data-a=close]')
 const button=name=>p.getByRole('button',{name,exact:true}).click()
 const shot=async name=>{if(process.env.SHOTS5)await p.screenshot({path:process.env.SHOTS5+'/'+name+'.png'})}
 const cal='.worldTools5'
 const panes=p.locator(cal+' textarea')
 await open('calendar5')
 await p.click(cal+' summary')
 await panes.nth(0).fill('Luz = 0')
 await button('Aplicar calendario')
 assert.match(await p.innerText(cal+' [role=alert]'),/Revisa/)
 await panes.nth(0).fill('Hielo = 5\nSol = 12')
 await panes.nth(1).fill('Uno\nDos\nTres')
 await panes.nth(2).fill('Invierno = 1\nVerano = 6')
 await panes.nth(3).fill('Alba <b>norte</b> = 6')
 await panes.nth(4).fill('Imperio = 0')
 await button('Aplicar calendario')
 await button('Ir a la fecha')
 assert.match(await p.innerText('.date5'),/1 de Sol, año 0 · Imperio · Verano/)
 assert.match(await p.innerText('.info5'),/El eclipse/)
 assert.equal(await p.locator('.info5 b').count(),0)
 await shot('calendario')
 await button('Mes anterior');await button('Mes anterior')
 assert.match(await p.innerText('.date5'),/Sol, año -1/)
 await close()
 await open('magic5')
 await button('＋ Nueva habilidad')
 await p.fill(cal+' .worldGrid5 input','Canto del faro')
 await button('Añadir al reparto')
 assert.equal(await panes.first().inputValue(),'Alba')
 await close()
 await open('realms')
 await p.click('.realmBar .primary')
 await p.setInputFiles('.realm43 input[type=file]','icono.png')
 await p.click('.mapControls5 summary')
 await p.fill('[data-width]','100')
 await p.fill('[data-epoch]','Edad del Sol')
 await button('Crear capa')
 await p.selectOption('.layer5 select',{index:1})
 const map=p.locator('.realmCanvas img')
 await map.scrollIntoViewIfNeeded()
 const {width,height}=await map.boundingBox()
 for(const x of [.25,.75])await map.click({position:{x:x*width,y:height/2}})
 const distance=p.locator('.mapControls5 output')
 assert.match(await distance.innerText(),/^(49,\d+|50(,\d+)?) km · 2 días/)
 await button('Deshacer punto')
 assert.equal(await distance.innerText(),'1 punto')
 await map.click({position:{x:.75*width,y:height/2}})
 await button('Terminar trazado')
 const eye=p.locator('.mapControls5 input[type=checkbox]')
 await eye.uncheck()
 assert.equal(await p.locator('.realmCanvas polyline').count(),0)
 await eye.check()
 await p.click('.layer5 details summary')
 await p.selectOption('.layer5 details select',{index:1})
 await p.fill('.layer5 textarea','Alba llega al puerto')
 await p.waitForTimeout(1600)
 assert.ok(content.includes('Alba llega al puerto'))
 assert.ok(content.includes('"chapter53":"Isla del norte"'))
 await close()
 await lab()
 const link=async(kind,person)=>{
   await p.selectOption('#kin46',{index:kind})
   await p.selectOption('#person46',String(person))
   await p.click('#link46')
 }
 await link(3,1)
 await link(1,1)
 assert.match(await p.innerText('#hint46'),/ciclo/)
 await link(5,2)
 await p.click('details:has(#house5) summary')
 await p.fill('#house5','Casa del Sol')
 for(const type of ['SVG','PNG','PDF']){
   const [dl]=await Promise.all([p.waitForEvent('download'),button('Exportar '+type)])
   const file=readFileSync(await dl.path())
   assert.ok(file.length>300)
   if(type==='SVG')assert.ok(file.toString().includes('&lt;b&gt;Reina&lt;/b&gt;'))
   if(type==='PDF')assert.equal(file.subarray(0,4).toString(),'%PDF')
 }
 await close()
 await p.waitForTimeout(1750)
 const saved=JSON.parse(content).books[0]
 assert.equal(saved.lists[2][0].house5,'Casa del Sol')
 assert.equal(saved.world4.events[0].start,5)
 assert.equal(saved.realms43[0].maps[0].layers5[0].who,'Alba')
 assert.equal(saved.realms43[0].maps[0].layers5[0].path.length,2)
 await p.reload()
 await p.waitForSelector('#text')
 await p.setViewportSize({width:390,height:750})
 const fits=async()=>assert.ok(await p.evaluate(()=>{const d=document.querySelector('dialog');return d.scrollWidth<=d.clientWidth+2}))
 await open('calendar5')
 await button('Ir a la fecha')
 assert.match(await p.innerText('.info5'),/Alba <b>norte<\/b>/)
 await fits();await close()
 await open('magic5')
 assert.equal(await p.inputValue(cal+' .worldGrid5 input'),'Canto del faro')
 await fits();await close()
 await open('realms');await p.click('.mapControls5 summary')
 await p.waitForSelector('.realmCanvas polyline',{state:'attached'})
 await fits();await close()
 await lab()
 assert.match(await p.innerText('#branches46'),/Adoptivos|adoptivos/)
 assert.equal(await p.inputValue('#house5'),'Casa del Sol')
 await fits();await close()
 assert.deepEqual(errors,[])
 console.log('Calendario, hechizos, capas del atlas, parentescos y recarga verificados.')
}finally{await browser.close()}
