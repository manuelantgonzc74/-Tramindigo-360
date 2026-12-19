// SPDX-License-Identifier: GPL-3.0-only
// Comprueba el motor de líneas, el diálogo y las cajas de corte reales, no solo la miniatura.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {PDFDocument} from 'pdf-lib'
import {readFileSync} from 'node:fs'
import {fit5,lines5,templates5} from './printFlow5.mjs'

assert.equal(fit5(4,3,false,true),2)
assert.equal(fit5(4,1,false,true),0)
assert.equal(fit5(3,2,false,true),0)
assert.equal(fit5(3,2,true,true),2)
assert.equal(fit5(3,2,false,false),2)
assert.deepEqual(lines5('una iluminación hermosa',8,0,s=>s.length,true),['una ilu-','minación','hermosa'])
assert.deepEqual(lines5('un pie[^1]',7,0,s=>s.length,false),['un','pie[^1]'])
assert.deepEqual(lines5('ocho flores',8,0,s=>s.length,false),['ocho','flores'])
assert.equal(templates5.length,11)

const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
try {
 const p=await browser.newPage({viewport:{width:1440,height:910}})
 const errors=[]
 p.setDefaultTimeout(16000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',async d=>{errors.push(d.message());await d.dismiss()})
 const prose='En el muelle, Mateo esperaba con una carta bajo el brazo. El sello de lacre azul aún estaba intacto. '
 const c={title:'La llegada',body:'<h2>Isla del Norte</h2><blockquote>El viento soplaba de poniente.</blockquote><p>'+prose.repeat(12)+'La última luz.[^1]</p><p>'+prose.repeat(40)+'</p>',note:''}
 let db={welcome:false,id:0,tips:false,auto373:false,books:[{title:'Las islas del Alba',author:'Inés del Valle',index:0,goal:50000,foot47:{'1':'Una nota en la misma página.'},lists:[[c,{...c,title:'La promesa'}],[],[],[],[]]}]}
 let rev=0
 await p.exposeFunction('plumaAPI',(_,a,v)=>{
  if(a==='load')return {rev,content:JSON.stringify(db)}
  if(a==='save'){db=v.library;return {rev:++rev}}
  return true
 })
 await p.route('http://localhost:3000/test',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))
 await p.goto('http://localhost:3000/test')
 await p.waitForSelector('#text')
 const ready=()=>p.waitForSelector('#pdf38:enabled')
 async function open(){
  await p.getByText('Archivo',{exact:true}).first().click()
  await p.click('[data-a=print38]:visible')
  await ready()
 }
 await open()
 await p.selectOption('#preset38','1')
 await p.locator('.press5 summary').first().click()
 await p.check('#hyph38')
 await p.check('#justify38')
 await p.check('#styles38')
 await p.selectOption('#paper38',{index:1})
 await p.locator('.press5 summary').nth(1).click()
 await p.check('#bleed38')
 await ready()
 await p.click('#pair38')
 await p.click('#next38')
 assert.equal(await p.locator('#spread38 canvas').count(),2)
 assert.match(await p.innerText('#sheetInfo38'),/151\.175 × 216\.350/)
 assert.equal(await p.inputValue('#titleSize38'),'22')
 await p.locator('.press5 summary').nth(2).click()
 await p.selectOption('#section38','1')
 await p.fill('[data-part5=inside]','50')
 await p.waitForSelector('#hint38:has-text("sección")')
 assert.ok(await p.isDisabled('#pdf38'))
 await p.fill('[data-part5=inside]','26')
 await p.fill('[data-part5=number]','15')
 await p.fill('[data-part5=header]','La promesa del alba')
 await p.setInputFiles('#picture38',{name:'falso.png',mimeType:'image/png',buffer:Buffer.from('inválida')})
 await p.waitForSelector('#hint38:has-text("ilustración")')
 assert.ok(await p.isDisabled('#pdf38'))
 await p.setInputFiles('#picture38','icono.png')
 await ready()
 assert.equal(await p.innerText('#pictureName38'),'icono.png')
 await ready()
 if(process.env.SHOTS5)await p.screenshot({path:process.env.SHOTS5+'/imprenta.png'})
 await p.click('#persist38')
 const wait=p.waitForEvent('download')
 await p.click('#pdf38')
 const download=await wait
 if(process.env.PRINT5)await download.saveAs(process.env.PRINT5)
 const pdf=await PDFDocument.load(readFileSync(await download.path()))
 assert.ok(pdf.getPageCount()>6)
 for(const [i,page] of pdf.getPages().entries()){
  const trim=page.getTrimBox(),bleed=page.getBleedBox()
  assert.equal(trim.x,i%2?9:0)
  assert.equal(trim.y,9)
  assert.ok(Math.abs(trim.width-148*72/25.4)<0.01)
  assert.ok(Math.abs(bleed.width-trim.width-9)<0.01)
  assert.ok(Math.abs(bleed.height-trim.height-18)<0.01)
 }
 await p.keyboard.press('Escape')
 await open()
 await p.locator('.press5 summary').nth(2).click()
 await p.selectOption('#section38','1')
 await ready()
 assert.equal(await p.innerText('#pictureName38'),'Sin ilustración')
 assert.equal(await p.inputValue('[data-part5=inside]'),'26')
 assert.equal(await p.inputValue('[data-part5=number]'),'15')
 assert.ok(await p.isChecked('#hyph38'))
 await p.click('#clearSection38')
 await ready()
 assert.equal(await p.inputValue('[data-part5=inside]'),'')
 for(const width of [870,630,390]){
  await p.setViewportSize({width,height:820})
  await p.waitForTimeout(150)
  assert.ok(await p.locator('#print38').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 }
 assert.deepEqual(errors,[])
 console.log('Imprenta 5 · perfiles, separación, secciones, márgenes, corte y PDF verificados.')
}finally{await browser.close()}
