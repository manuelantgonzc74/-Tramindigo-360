// Prueba de integración de los preliminares en las tres vistas y en las exportaciones.
import {readFrontIndent} from './front472.mjs'
assert.deepEqual(readFrontIndent({rightsIndent:['1em',-1,Infinity]},'rights'),[0,0,0])
assert.deepEqual(readFrontIndent({dedicationIndent:'invalid'},'dedication'),[0,0,0])
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import {mkdtempSync,readFileSync} from 'node:fs'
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
 p.setDefaultTimeout(16000)
 const errors=[]
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 p.on('dialog',async d=>{if(d.type()==='confirm')return d.accept();console.log(d.message());errors.push(d.message());await d.dismiss()})
 let resume;const gate=new Promise(r=>resume=r);await p.exposeFunction('plumaAPI',(_,a,v)=>a==='load'?gate.then(()=>call(a,v)):a==='docPick'?call('docSelect',{path:file}):['ready','titleTheme'].includes(a)?true:call(a,v))
 await p.route('http://localhost:3000/',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))
 const c={title:'La llegada',body:'<p>Llegaba siempre con la última luz del día. Desde la cubierta, Alba buscaba el faro entre las islas.</p><p>Durante el invierno, el puerto se quedaba en silencio. Solo el viento se atrevía a cruzar la plaza.</p>',note:''}
 const lib={welcome:false,tips:false,auto373:false,id:0,books:[{index:0,title:'Las islas del Alba',goal:50000,lists:[[c,{...c,title:'La promesa',body:'<p>Una antigua promesa.</p>'}],[],['Alba','Mateo','Elena','Clara','Inés'].map(title=>({title,body:'',note:''})),[],[]],map37:{nodes:[{id:'x',text:'Puerto',x:20,y:30}],edges:[]},snap4:[{name:'Antes',chapters:[c]}]}]}
 c.body='<p style="text-align:right">Isla del Norte</p><p style="text-align:center">Octubre</p>'+c.body.replaceAll('<p>','<p style="text-align:justify">')+'<p>* * *</p><p>En el muelle, Mateo esperaba con una carta bajo el brazo. El sello de lacre azul aún estaba intacto.</p>';lib.books[0].author='Inés del Valle'
 await call('save',{rev:0,library:lib})
 await p.goto('http://localhost:3000/')
 const shot=async name=>{if(process.env.SHOTS472){await p.waitForTimeout(600);await p.screenshot({path:process.env.SHOTS472+'/'+name+'.png'})}}
 await p.waitForSelector('#splash45')
 await p.waitForFunction(()=>document.querySelector('#splash45 img')?.naturalWidth>0)

 resume()
 await p.waitForSelector('#splash45',{state:'detached'})
 await p.waitForSelector('#text')
 const menu=async(a,k)=>{await p.getByText(a,{exact:true}).first().click();await p.click('[data-a="'+k+'"]:visible')}
 const close=()=>p.click('dialog[open] [data-a=close]')
 const fields=key=>p.locator('[data-indent472="'+key+'"] input')
 const values=key=>fields(key).evaluateAll(list=>list.map(el=>Number(el.value)))
 const fill=async(key,vals)=>{for(const [i,n] of vals.entries())await fields(key).nth(i).fill(String(n))}
 const open=async a=>{await menu('Archivo',a);await p.click('.pre47 summary')}
 const ready=async()=>p.waitForSelector('#pdf38:enabled')
 const output=process.env.OUTPUT472||dir
 const take=async(selector,name)=>{
  const file=join(output,name)
  const pending=p.waitForEvent('download')
  await p.click(selector)
  await (await pending).saveAs(file)
  return readFileSync(file)
 }
 const right='© 2026 Inés del Valle. Todos los derechos reservados.\nQueda prohibida la reproducción total o parcial de esta obra sin autorización de la autora, salvo los usos permitidos por la legislación vigente.\n\nPrimera edición.'
 const dedication='A quienes todavía buscan la luz de un faro, incluso en las noches en que la niebla cubre las islas.\n\nA quienes la dejan encendida.'
 const rc=[1.25,0.5,0.75],dc=[2,0,1.5]
 await open('print38')
 assert.deepEqual(await values('rights'),[0,0,0])
 await p.fill('[data-pre47=rights]',right)
 await p.fill('[data-pre47=dedication]',dedication)
 await fill('rights',rc)
 await ready()
 assert.match(await p.innerText('#folio38'),/^2 /)
 await shot('copyright')
 await fill('dedication',dc)
 await ready()
 assert.match(await p.innerText('#folio38'),/^3 /)
 await shot('dedicatoria')
 await take('#pdf38','interior.pdf')
 await fields('rights').nth(0).fill('7')
 assert.ok(await p.isDisabled('#pdf38'))
 await fill('rights',[3,3,3])
 await p.selectOption('#size38',{index:4})
 await p.fill('#gutter38','36')
 await p.fill('#edge38','30')
 await p.waitForSelector('#hint38:has-text("Reduce las sangrías")')
 assert.ok(await p.isDisabled('#pdf38'))
 await p.click('[data-indent472=rights] button')
 assert.deepEqual(await values('rights'),[0,0,0])
 assert.deepEqual(await values('dedication'),dc)
 await fill('rights',rc)
 await close()
 await menu('Herramientas','studio4-publish')
 assert.deepEqual(await values('rights'),rc)
 assert.deepEqual(await values('dedication'),dc)
 await shot('edicion-libro')
 await p.click('[data-indent472=rights] button')
 await close()
 await menu('Herramientas','studio4-publish')
 assert.deepEqual(await values('rights'),rc)
 await fill('dedication',[1.5,0.25,1])
 await p.click('#s4keep')
 await open('ebook47')
 assert.deepEqual(await values('dedication'),[1.5,0.25,1])
 await fill('dedication',dc)
 await p.waitForFunction(()=>document.querySelector('#digital47').shadowRoot.querySelector('h1').textContent==='Dedicatoria')
 await p.click('#device47')
 await shot('ebook-sangria')
 assert.ok(await p.isHidden('#edit47'))
 await p.selectOption('#chapter47','rights')
 const preview=()=>p.evaluate(()=>document.querySelector('#digital47').shadowRoot.querySelector('p').style.textIndent)
 assert.equal(await preview(),'5%')
 await p.selectOption('#chapter47','0')
 assert.ok(await p.isVisible('#edit47'))
 assert.equal(await preview(),'')
 const {unzipSync,strFromU8}=await import('fflate')
 function checkEpub(data){
  const zip=unzipSync(data)
  const first=strFromU8(zip['c1.xhtml']),second=strFromU8(zip['c2.xhtml'])
  assert.match(first,/margin-left: 10\.4167%/)
  assert.match(first,/margin-right: 6\.25%/)
  assert.match(first,/text-indent: 5%/)
  assert.match(second,/margin-left: 16\.6667%/)
  assert.match(second,/margin-right: 12\.5%/)
  assert.ok(!strFromU8(zip['c3.xhtml']).includes('margin-left: 10.4167%'))
 }
 checkEpub(await take('#export47','kindle.epub'))
 await close()
 for(const kind of ['epub','docx']){
  await p.click('header [data-a=export]')
  const data=await take('dialog [data-a='+kind+']','original.'+kind)
  if(kind==='epub')checkEpub(data)
  else{
   const xml=strFromU8(unzipSync(data)['word/document.xml'])
   assert.ok(xml.includes('w:left="709" w:right="425" w:firstLine="283"'))
   assert.ok(xml.includes('w:left="1134" w:right="850" w:firstLine="0"'))
  }
 }
 await menu('Herramientas','lab46')
 await p.click('#tab464')
 await p.click('#as46')
 await p.waitForFunction(()=>document.title.includes('Las islas del Alba.tramindigo'))
 await menu('Archivo','file4-home')
 await p.waitForFunction(()=>document.title==='Tramíndigo')
 await menu('Archivo','file4-open')
 await p.waitForFunction(()=>document.title.includes('Las islas del Alba.tramindigo'))
 await open('ebook47')
 assert.deepEqual(await values('rights'),rc)
 assert.deepEqual(await values('dedication'),dc)
 await p.fill('[data-pre47=rights]','Una prueba de <b>texto literal</b> & derechos')
 await p.waitForFunction(()=>document.querySelector('#digital47').shadowRoot.textContent.includes('<b>texto literal</b>'))
 assert.equal(await p.locator('#digital47 b').count(),0)
 for(const width of [1024,720,390]){
  await p.setViewportSize({width,height:760})
  await p.waitForTimeout(130)
  assert.ok(await p.locator('.indent472').first().evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 }
 await close()
 await p.setViewportSize({width:1280,height:860})
 await p.click('.bar > [data-a=theme]')
 await open('print38')
 await ready()
 await fields('dedication').first().focus()
 await p.waitForSelector('#folio38:has-text("3 de")')
 await shot('tema-oscuro')
 assert.deepEqual(errors,[])
 console.log('Preliminares, PDF, Kindle, EPUB, DOCX y archivo local verificados.')
}finally{core.kill();await browser.close()}
