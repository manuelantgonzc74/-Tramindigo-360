// SPDX-License-Identifier: GPL-3.0-only
// Validación aislada de las reglas y del panel con el CSS de la aplicación.
// La compilación de prueba solo existe en memoria y no escribe en dist.
import {strict as assert} from 'node:assert'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {build} from 'vite'
import {chromium} from 'playwright'
import {ledger5,validContinuity5,volumes5,grid5,move5} from './continuityModel5.mjs'

const record=(kind,name,who='',value='')=>({kind,name,who,value,note:'',place:'',when:''})
const novel=(title,n)=>({title,index:0,saga4:'saga',lists:[Array.from({length:n},(_,i)=>({title:'Viaje '+(i+1),body:'<p>Capítulo</p>',note:''})),[],[{title:'Alba'}],[],[]]})
const first=novel('El faro',4),last=novel('La brújula',1)
const c=first.lists[0]
first.volume5=1;last.volume5=2
assert.deepEqual(volumes5({books:[last,first,novel('Otro',1)]},first).slice(0,2),[first,last])
c[0].continuity5=[record('setup','La llave'),record('change','Título','Alba','Marinera'),record('create','Mapa','Alba')]
c[1].continuity5=[record('use','Herencia','Alba'),record('learn','Herencia','ALBA'),record('move','mapa','Ana')]
c[2].continuity5=[record('use',' herencia ','Alba'),record('destroy','Mapa'),record('change','Título','Alba','Capitana')]
c[3].continuity5=[record('resolve','La llave'),record('move','Mapa','Alba')]
last.lists[0][0].continuity5=[record('use','Herencia','Alba'),record('restore','Mapa','Alba')]
const report=(i)=>ledger5([first,last],first,i)
assert.equal(report(0).pending.length,1)
assert.equal(report(1).warnings.length,1)
assert.equal(report(1).current.find(r=>r.group==='Personajes').e.value,'Marinera')
assert.equal(report(2).current.find(r=>r.group==='Personajes').e.value,'Capitana')
assert.equal(report(2).current.find(r=>r.group==='Objetos').current.who,'Ana')
assert.equal(report(2).warnings.length,1)
assert.equal(report(3).pending.length,0)
assert.match(report(3).warnings[1].reason,/destruido/)
assert.equal(ledger5([first,last],last,0).warnings.filter(w=>w.group==='Secretos').length,1)
assert.equal(ledger5([last],last,0).warnings.length,2)
assert.equal(validContinuity5(JSON.parse(JSON.stringify(first))),true)
const bad=structuredClone(first)
bad.lists[0][1].continuity5[0].kind='constructor'
assert.equal(validContinuity5(bad),false)
const large=novel('Archipiélago',1000)
const scene=(title,strand)=>({title,strand,body:'Mar',note:'',stage:0,date:'',turn:'',pov:'Alba'})
large.lists[0][0].scenes=[scene('Inicio','La torre')]
large.lists[0].at(-1).scenes=[scene('Regreso','La torre')]
const mat=grid5(large)
assert.equal(mat.lines[0].gaps[0].length,998)
assert.equal(move5(large,mat.cards[0],999,'Nueva trama'),true)
assert.equal(large.lists[0][999].scenes.length,2)
assert.equal(move5(large,mat.cards[0],0,'Trama'),false)

const output=(await build({configFile:false,logLevel:'error',build:{write:false,lib:{entry:resolve('continuity5.js'),name:'Narrativa',formats:['iife']}}}))[0].output
const script=output.find(e=>e.type==='chunk').code
const css=output.find(e=>e.fileName.endsWith('.css')).source
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
try{
 const p=await browser.newPage({viewport:{width:1366,height:850}})
 p.setDefaultTimeout(5000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',d=>d.accept())
 await p.setContent('<dialog></dialog>')
 await p.addStyleTag({content:await readFile('style.css','utf8')})
 await p.addStyleTag({content:css})
 await p.addScriptTag({content:script})
 const testBook=novel('Las islas del Alba',6)
 testBook.lists[0][0].scenes=[scene('Salida','El viaje')]
 await p.evaluate(([one,two])=>{
  const d=document.querySelector('dialog')
  window.db={books:[one,two]};window.writes=0
  window.show=tab=>Narrativa.openContinuity5({
   db:window.db,b:window.db.books[1],tab,go:i=>{window.index=i},
   schedule:()=>window.writes++,
   esc:s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),
   modal:(title,html)=>{d.innerHTML='<h2>'+title+'</h2><form>'+html+'</form>';d.showModal()}
  })
  window.show('story')
 },[first,testBook])
 const click=text=>p.getByRole('button',{name:text,exact:true}).first().click()
 const shot=async name=>{if(process.env.SHOTS5)await p.screenshot({path:process.env.SHOTS5+'/'+name+'.png'})}
 await p.click('#c5add')
 await p.fill('#c5who','Alba')
 await p.fill('#c5name','Lealtad')
 await p.fill('#c5value','La Casa de la Torre')
 await p.click('#c5save')
 await p.waitForSelector('article:has-text("La Casa de la Torre")')
 await shot('continuidad')
 await p.click('#c5add')
 await p.selectOption('#c5kind','4')
 await p.fill('#c5name','<b>Texto literal</b>')
 await p.click('#c5save')
 assert.equal(await p.locator('article b b').count(),0)
 assert.ok((await p.locator('.co5log').innerText()).includes('<b>Texto literal</b>'))
 await click('Matriz de tramas')
 await p.click('#c5newthread')
 await p.fill('#c5thread','La herencia')
 await click('Guardar trama')
 await p.locator('[data-card="0"]').dragTo(p.locator('td[data-at="1"][data-row="0"]'))
 assert.equal(await p.evaluate(()=>db.books[1].lists[0][1].scenes[0].title),'Salida')
 await p.locator('td[data-at="4"][data-row="1"] .co5plus').click()
 await p.fill('#c5title','Llegada al puerto')
 await click('Guardar escena')
 await p.waitForSelector('.co5card:has-text("Llegada al puerto")')
 await shot('tramas')
 assert.equal(await p.evaluate(()=>window.writes),5)
 const result=await p.evaluate(()=>window.db.books[1])
 assert.equal(result.lists[0][4].scenes[0].strand,'El viaje')
 assert.equal(validContinuity5(result),true)
 await p.evaluate(()=>{window.db=JSON.parse(JSON.stringify(window.db));window.show('matrix')})
 await p.waitForSelector('.co5card:has-text("Salida")')
 for(const width of [1024,620,390]){
  await p.setViewportSize({width,height:720})
  for(const tab of ['matrix','story']){
   await p.evaluate(t=>window.show(t),tab)
   assert.ok(await p.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'desborde '+width+' '+tab)
  }
 }
 assert.deepEqual(errors,[])
 console.log('Continuidad, saga, matriz, guardado, arrastre y anchos de pantalla verificados.')
}finally{await browser.close()}
