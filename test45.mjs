// Verifica el arranque, la planificación y la persistencia con el núcleo real.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import {mkdtempSync,existsSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const dir=mkdtempSync(join(tmpdir(),'libro-'))
const core=spawn(process.env.CORE4,[dir])
const lines=createInterface({input:core.stdout})[Symbol.asyncIterator]()
let chain=Promise.resolve(),file=join(dir,'Cetrácaris.tramindigo')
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
 const lib={welcome:false,tips:false,auto373:false,id:0,books:[{index:0,title:'Las islas del Alba',goal:50000,lists:[[c,{...c,title:'La promesa',body:'<p>Una antigua promesa.</p>'}],[],[{title:'Alba',body:'',note:''}],[],[]],map37:{nodes:[{id:'x',text:'Puerto',x:20,y:30}],edges:[]},snap4:[{name:'Antes',chapters:[c]}]}]}
 await call('save',{rev:0,library:lib})
 await p.goto('http://localhost:3000/')
 const shot=async name=>{if(process.env.SHOTS45){await p.waitForTimeout(600);await p.screenshot({path:process.env.SHOTS45+'/'+name+'.png'})}}
 await p.waitForSelector('#splash45')
 await p.waitForFunction(()=>document.querySelector('#splash45 img')?.naturalWidth>0)
 await shot('inicio')
 resume()
 await p.waitForSelector('#splash45',{state:'detached'})
 await p.waitForSelector('#text')
 const menu=async(a,k)=>{await p.getByText(a,{exact:true}).first().click();await p.click('[data-a="'+k+'"]:visible')}
 const desk=()=>menu('Herramientas','desk45')
 await desk()
 await p.click('#edit45-0')
 for(const [key,value] of Object.entries({pov:'Alba',kind:'Recuerdo',place:'Isla del Norte',cast:'Alba, Simón',tags:'El faro',collection:'Secretos del puerto'}))await p.fill('#m45'+key,value)
 await shot('ficha')
 await p.click('#keep45')
 await p.fill('#m45query','faro')
 await p.fill('#name45','El misterio del faro')
 await p.click('#add45')
 assert.equal(await p.locator('#rows45 article').count(),1)
 await p.click('#clear45')
 await shot('esquema')
 await p.click('#export45 summary')
 for(const format of ['odt','tex','fountain','fdx']){
  await p.selectOption('#format45',format)
  const [out]=await Promise.all([p.waitForEvent('download'),p.click('#download45')])
  assert.equal(out.suggestedFilename(),'Manuscrito.'+format)
  const bytes=readFileSync(await out.path())
  if(format==='odt'){
   const {unzipSync}=await import('fflate')
   assert.match(Buffer.from(unzipSync(bytes)['content.xml']).toString(),/La promesa/)
  }else assert.match(bytes.toString(),/La promesa/)
 }
 await shot('exportar')
 await p.click('#world45')
 await p.fill('#title45','La Orden del Faro')
 await p.selectOption('#type45','1')
 await p.fill('#body45','Los guardianes de las islas se reúnen en el puerto al caer la noche.\n\nJuramento\nNingún barco cruzará el estrecho sin una luz que lo guíe.')
 await p.click('#store45')
 await shot('mundo')
 await p.click('#new45')
 await p.fill('#title45','<img src=x onerror=alert(1)>')
 await p.click('#store45')
 assert.equal(await p.locator('#desk45 img').count(),0)
 await p.setViewportSize({width:390,height:720})
 assert.ok(await p.locator('dialog').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
 await p.click('#index45')
 assert.ok(await p.locator('dialog').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
 await p.setViewportSize({width:1366,height:768})
 await p.keyboard.press('Escape')
 await p.keyboard.press('Control+Shift+s')
 await p.waitForFunction(()=>document.title.includes('Cetrácaris'))
 await menu('Archivo','file4-home')
 await p.waitForFunction(()=>document.title==='Tramíndigo')
 await menu('Archivo','file4-open')
 await p.waitForFunction(()=>document.title.includes('Cetrácaris'))
 await desk()
 await p.selectOption('#preset45','0')
 assert.equal(await p.locator('#rows45 article').count(),1)
 assert.match(await p.innerText('#rows45'),/Secretos del puerto/)
 await p.click('#world45')
 assert.equal(await p.inputValue('#title45'),'La Orden del Faro')
 await p.click('#index45')
 await p.click('#clear45')
 await p.click('#open45-1')
 assert.match(await p.innerText('#text'),/promesa/)
 assert.deepEqual(errors,[])
 console.log('Mesa e inicio OK')
}finally{await browser.close();core.stdin.end()}
