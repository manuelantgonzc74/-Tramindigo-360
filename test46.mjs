// Verifica el arranque, la planificación y la persistencia con el núcleo real.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import {mkdtempSync,writeFileSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const dir=mkdtempSync(join(tmpdir(),'libro-'))
const core=spawn(process.env.CORE4,[dir])
const lines=createInterface({input:core.stdout})[Symbol.asyncIterator]()
let chain=Promise.resolve(),file=join(dir,'Las islas del Alba.tramindigo')
function call(action,data={}){
 const reply=chain.then(async()=>{
  core.stdin.write(JSON.stringify({id:1,action,data})+'\n')
  const r=JSON.parse((await lines.next()).value)
  if(r.error)throw Error(r.error)
  return r.value
 })
 chain=reply.catch(()=>{})
 return reply
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
 const p=await browser.newPage({viewport:{width:1536,height:950}})
 p.setDefaultTimeout(30000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',async d=>{console.log(d.message());errors.push(d.message());await d.dismiss()})
 let resume;const gate=new Promise(r=>resume=r);await p.exposeFunction('plumaAPI',(_,a,v)=>a==='load'?gate.then(()=>call(a,v)):a==='docPick'?call('docSelect',{path:file}):['ready','titleTheme'].includes(a)?true:call(a,v))
 await p.route('http://localhost:3000/',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))
 const c={title:'La llegada',body:'<p>Llegaba siempre con la última luz del día. Desde la cubierta, Alba buscaba el faro entre las islas.</p><p>Durante el invierno, el puerto se quedaba en silencio. Solo el viento se atrevía a cruzar la plaza.</p>',note:''}
 const lib={welcome:false,tips:false,auto373:false,id:0,books:[{index:0,title:'Las islas del Alba',goal:50000,lists:[[c,{...c,title:'La promesa',body:'<p>Una antigua promesa.</p>'}],[],['Alba','Mateo','Elena','Clara','Inés'].map(title=>({title,body:'',note:''})),[],[]],map37:{nodes:[{id:'x',text:'Puerto',x:20,y:30}],edges:[]},snap4:[{name:'Antes',chapters:[c]}]}]}
 await call('save',{rev:0,library:lib})
 await p.goto('http://localhost:3000/')
 const shot=async name=>{if(process.env.SHOTS46){await p.waitForTimeout(600);await p.screenshot({path:process.env.SHOTS46+'/'+name+'.png'})}}
 await p.waitForSelector('#splash45')
 await p.waitForFunction(()=>document.querySelector('#splash45 img')?.naturalWidth>0)
 await shot('inicio')
 resume()
 await p.waitForSelector('#splash45',{state:'detached'})
 await p.waitForSelector('#text')
 const menu=async(a,k)=>{await p.getByText(a,{exact:true}).first().click();await p.click('[data-a="'+k+'"]:visible')}
 const lab=()=>menu('Herramientas','lab46')
 await lab()
 const loadSources=()=>p.setInputFiles('#csl46',{name:'Biblioteca.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify([
  {title:'Cartografía de las islas',author:[{family:'Rivera',given:'Elisa'}],issued:{'date-parts':[[2019]]},publisher:'Ediciones del Puerto'},
  {title:'La vida junto al mar',author:[{literal:'Archivo de la Costa'}],issued:{'date-parts':[[2021]]}},
  {title:'<img src=x onerror=alert(1)>'}
 ]))})
 await loadSources()
 await p.waitForSelector('#list46 strong')
 await loadSources()
 await p.waitForFunction(()=>document.querySelector('#hint46').textContent.includes('3 duplicadas'))
 assert.equal(await p.locator('#list46 img').count(),0)
 await p.fill('#find46','islas')
 await shot('zotero')
 await p.getByText('Insertar cita',{exact:true}).click()
 assert.match(await p.innerText('#text'),/Rivera, Elisa, 2019/)
 await lab()
 await p.click('#tab461')
 for(const i of ['1','2','3','4']){
  if(i==='3')await p.selectOption('#kin46',{index:1})
  await p.selectOption('#person46',i);await p.click('#link46')
 }
 await shot('arbol')
 await p.selectOption('#person46','1')
 await p.click('#link46')
 assert.match(await p.innerText('#hint46'),/ciclo/)
 await p.click('#tab462')
 await p.fill('#screen46','.EXT. ISLA DEL NORTE — AMANECER\n\n!Alba enciende el farol. En el muelle, Mateo mira hacia el horizonte.\n\n@Alba\n(en voz baja)\n¿Ves aquella luz?\n\n@Mateo\nEs el barco de mi padre.\n\n>CORTE A:')
 await p.waitForSelector('.s46Dialogue')
 await shot('guion')
 const [out]=await Promise.all([p.waitForEvent('download'),p.click('#fdx46')])
 assert.match(readFileSync(await out.path(),'utf8'),/Type="Dialogue"/)
 await p.click('#tab463')
 await p.fill('#voice46','La primera luz apareció al norte de la isla. Alba levantó la mano y el puerto quedó en silencio.')
 await shot('voz')
 await p.click('#tab464')
 await p.click('#as46')
 await p.waitForFunction(()=>document.title.includes('Las islas del Alba.tramindigo'))
 await menu('Archivo','file4-home')
 await p.waitForFunction(()=>document.title==='Tramíndigo')
 await menu('Archivo','file4-open')
 await p.waitForFunction(()=>document.title.includes('Las islas del Alba.tramindigo'))
 await lab()
 assert.equal(await p.locator('#list46 strong').count(),3)
 await p.click('#tab461')
 assert.match(await p.innerText('#branches46'),/Mateo/)
 await p.click('#tab462')
 assert.match(await p.inputValue('#screen46'),/farol/)
 await p.click('#tab463')
 assert.match(await p.inputValue('#voice46'),/puerto/)
 await p.click('#tab464')
 await p.waitForFunction(()=>document.querySelector('#state46').textContent.includes('coincide'))
 await shot('carpeta')
 writeFileSync(file,'cambio externo')
 await p.click('#check46')
 await p.waitForFunction(()=>document.querySelector('#state46').textContent.includes('cambió'))
 await p.setViewportSize({width:390,height:720})
 for(let i=0;i<5;i++){
  await p.click('#tab46'+i)
  assert.ok(await p.locator('dialog').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'ancho '+i)
 }
 assert.deepEqual(errors,[])
 console.log('Taller e intercambio OK')
}finally{await browser.close();core.stdin.end()}
