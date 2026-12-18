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
 p.setDefaultTimeout(7000)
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
 const shot=async name=>{if(process.env.SHOTS47){await p.waitForTimeout(600);await p.screenshot({path:process.env.SHOTS47+'/'+name+'.png'})}}
 await p.waitForSelector('#splash45')
 await p.waitForFunction(()=>document.querySelector('#splash45 img')?.naturalWidth>0)

 resume()
 await p.waitForSelector('#splash45',{state:'detached'})
 await p.waitForSelector('#text')
 const menu=async(a,k)=>{await p.getByText(a,{exact:true}).first().click();await p.click('[data-a="'+k+'"]:visible')}
 const close=()=>p.click('dialog[open] [data-a=close]')
 const ready=async()=>{await p.waitForTimeout(500);console.log(await p.innerText('#hint38'));await p.waitForSelector('#pdf38:enabled')}
 await menu('Vista','guide47')
 await p.selectOption('#density47','250')
 await p.click('dialog[open] button[type=submit]')
 assert.match(await p.innerText('#guide47'),/1 \/ 2/)
 await p.locator('#text').evaluate(el=>{el.focus();getSelection().collapse(el.lastChild,el.lastChild.childNodes.length)})
 await menu('Novela','foot47')
 await p.fill('#fn47','El sello azul identificaba a los mensajeros del archipiélago.')
 await shot('notas')
 await p.click('dialog[open] button[type=submit]')
 assert.match(await p.innerText('#text'),/\[\^1\]/)
 await shot('guia')
 await menu('Archivo','print38')
 await ready()
 await p.click('.pre47 summary')
 await p.fill('[data-pre47=rights]','© Inés del Valle. Todos los derechos reservados.')
 await p.fill('[data-pre47=dedication]','A quienes aún buscan la luz de un faro.')
 await ready()
 await p.click('#next38')
 await shot('preliminares')
 await p.click('.pre47 summary')
 await p.selectOption('#size38',{index:1})
 await ready()
 await shot('formatos')
 assert.ok(await p.locator('#size38 option').count()>20)
 for(let index=2;index<8;index++){await p.selectOption('#face38',{index});await ready()}
 await p.selectOption('#face38',{index:2})
 await p.selectOption('#headMode38',{index:4})
 await p.selectOption('#ornament38',{index:3})
 await ready()
 await p.click('#persist38')
 await p.locator('#headMode38').scrollIntoViewIfNeeded()
 await ready()
 while(!await p.isDisabled('#next38')&&!/^5 /.test(await p.innerText('#folio38')))await p.click('#next38')
 await shot('impreso')
 const take=async(sel,path)=>{
  const dl=p.waitForEvent('download');await p.click(sel)
  await (await dl).saveAs(path)
 }
 await take('#pdf38',join(dir,'book.pdf'))
 if(process.env.SHOTS47)writeFileSync(join(process.env.SHOTS47,'../book47.pdf'),readFileSync(join(dir,'book.pdf')))
 await close()
 await menu('Archivo','ebook47')
 await p.selectOption('#em47',{index:3})
 await p.check('#ed47')
 await p.check('#er47')
 await shot('ebook')
 await p.click('#device47')
 await p.click('#edit47')
 await p.fill('#ct47','La llegada al puerto')
 await shot('edicion')
 const path=process.env.EPUB47||join(dir,'book.epub')
 await take('#export47',path)
 const {unzipSync,strFromU8}=await import('fflate')
 const files=unzipSync(readFileSync(path))
 const content=Object.keys(files).filter(k=>k.endsWith('xhtml')).map(k=>strFromU8(files[k])).join('')
 for(const term of ['La llegada al puerto','Todos los derechos','A quienes','mensajeros','noteref'])assert.ok(content.includes(term),term)
 await close()
 assert.ok(!await p.locator('#text').innerText().then(t=>t.includes('mensajeros')))
 await menu('Herramientas','lab46')
 await p.click('#tab464')
 await p.click('#as46')
 await p.waitForFunction(()=>document.title.includes('Las islas del Alba.tramindigo'))
 await menu('Archivo','file4-home')
 await p.waitForFunction(()=>document.title==='Tramíndigo')
 await menu('Archivo','file4-open')
 await p.waitForFunction(()=>document.title.includes('Las islas del Alba.tramindigo'))
 await menu('Archivo','ebook47')
 await p.waitForSelector('#restore47:enabled')
 await p.click('#restore47')
 await close()
 await menu('Archivo','print38')
 await ready()
 assert.equal(await p.locator('#face38').evaluate(e=>e.selectedIndex),2)
 await p.setInputFiles('#ttf38',{name:'prueba.ttf',mimeType:'font/ttf',buffer:Buffer.from('invalido')})
 await p.waitForTimeout(600)
 assert.ok(await p.isDisabled('#pdf38'))
 await close()
 await p.click('#guide47')
 await p.selectOption('#density47','0')
 await p.click('dialog[open] button[type=submit]')
 assert.ok(await p.isHidden('#guide47'))
 assert.deepEqual(errors,[])
}finally{core.kill();await browser.close()}
