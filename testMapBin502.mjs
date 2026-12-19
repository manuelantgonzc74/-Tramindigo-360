// SPDX-License-Identifier: GPL-3.0-only
// Prueba el mismo editor distribuido con dos novelas ficticias de una saga.
// Al volver a abrirlo solo se recuperan los datos enviados al guardado local.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const map=title=>({title,nodes:[{id:'a',text:'Puerto',x:20,y:20},{id:'b',text:'Río',x:320,y:20}],
 edges:[['a','b']],ink5:[{color:'#117733',width:2,xy:[45,245,125,255]}]})
const novel=title=>({title,index:0,saga4:'serie',goal:9000,map37:map('Costa'),
 lists:[[{title:'La carta',body:'<p>Salieron al alba.</p>',note:''}],[],[],[],[]]})
const name='Islas <b>del norte</b>'
const shared={...map('Rutas'),uid5:'ruta-1'}
let db={welcome:false,tips:false,auto373:false,id:0,books:[novel('Mar'),novel('Orilla')],
 sagas4:[{name:'El viaje',id:'serie',cards:[],events:[],words:'',days:365,maps5:[shared]}]}
db.books[0].maps41=[map(name),map('Faro')]
let rev=0,accept=false
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
try{
 const p=await browser.newPage({viewport:{width:1366,height:840}})
 p.setDefaultTimeout(6500)
 const errors=[],prompts=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',d=>{
  if(d.type()!=='confirm'){errors.push(d.message());return d.dismiss()}
  prompts.push(d.message())
  return accept?d.accept():d.dismiss()
 })
 await p.exposeFunction('plumaAPI',(_,a,v)=>{
  if(a==='load')return {rev,content:JSON.stringify(db)}
  if(a==='save'){db=v.library;return {rev:++rev}}
  if(a==='updatePrefs501')return {auto:false}
  return true
 })
 const url='http://localhost:3000/'
 await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:'editor.html',contentType:'text/html'}):r.abort())
 const load=async id=>{db.id=id;await p.goto(url);await p.waitForSelector('#text')}
 const atlas=async()=>{
  await p.click('.bar summary:has-text("Novela")')
  await p.click('.bar [data-a=mind]')
  await p.waitForSelector('#atlas')
 }
 const select=label=>p.selectOption('#atlas [aria-label="Mapas"]',{label})
 const remove=async yes=>{
  accept=yes
  const n=prompts.length
  await p.selectOption('#atlas [aria-label="Mapa…"]',{label:'Enviar a la papelera'})
  assert.equal(prompts.length,n+1)
 }
 const bin=async()=>{
  if(await p.isVisible('#atlas'))await p.keyboard.press('Escape')
  await p.click('aside .bin38')
  await p.waitForSelector('#empty381')
 }
 const save=()=>p.waitForTimeout(1300)
 const row=p.locator('.trash381').filter({has:p.locator('[data-map-bin]')})
 const restore=async()=>{await row.locator('[data-map-bin]').click();await save()}
 // Se puede cancelar, y los nombres que parecen etiquetas son texto literal.
 await load(0);await atlas();await select(name);await remove(false)
 assert.equal(await p.innerText('#atlas [aria-label="Mapas"] option:checked'),name)
 await remove(true);await bin()
 assert.equal(await p.innerText('aside .bin38 small'),'1')
 assert.ok((await row.innerText()).includes(name))
 assert.equal(await row.locator('b').count(),0)
 await save()
 assert.equal(db.books[0].mapBin502[0].map.title,name)
 await load(0);await bin();await restore()
 assert.deepEqual(db.books[0].maps41.map(m=>m.title),[name,'Faro'])
 // La recuperación del único mapa original debe respetar las ideas escritas
 // en el lienzo nuevo mientras el original estaba en la papelera.
 await load(1);await atlas();await remove(true)
 assert.equal(await p.locator('#atlas .idea37').count(),0)
 await p.click('#addIdea')
 await p.fill('#atlas .idea37 textarea','Una idea nueva')
 await bin();await restore()
 const local=[db.books[1].map37,...(db.books[1].maps41||[])]
 assert.ok(local.some(m=>m.nodes.some(n=>n.text==='Una idea nueva')))
 assert.deepEqual(local.find(m=>m.title==='Costa').edges,[['a','b']])
 // Las dos novelas deben compartir una sola copia de la misma ruta.
 const route='Saga · Rutas'
 await atlas();await select(route);await remove(true);await save()
 assert.equal(db.sagas4[0].maps5.length,0)
 assert.equal(db.sagas4[0].mapBin502[0].map.uid5,shared.uid5)
 await load(0);await bin();await restore()
 const [recovered]=db.sagas4[0].maps5
 for(const k of ['uid5','nodes','edges','ink5'])assert.deepEqual(recovered[k],shared[k])
 await atlas();await select(route)
 assert.equal(await p.locator('#atlas .plane37 .ink5').count(),1)
 await remove(true);await select(name);await remove(true);await bin()
 assert.equal(await row.count(),2)
 await row.filter({hasText:name}).locator('.more381').click()
 await p.locator('.context38:popover-open').getByText('Eliminar definitivamente',{exact:true}).click()
 assert.equal(await row.count(),1)
 accept=false;await p.click('#empty381')
 assert.match(prompts.at(-1),/saga/i)
 assert.equal(await row.count(),1)
 accept=true;await p.click('#empty381');await save()
 await load(1);await bin()
 assert.ok(await p.isDisabled('#empty381'))
 assert.equal(db.sagas4[0].mapBin502?.length||0,0)
 assert.deepEqual(db.books[0].maps41.map(m=>m.title),['Faro'])
 assert.deepEqual(errors,[])
 console.log('Papelera de mapas · cancelación, guardado, recuperación, saga y eliminación verificados.')
}finally{await browser.close()}
