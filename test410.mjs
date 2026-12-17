// Conecta el editor de prueba al núcleo indicado por CORE4 para comprobar Atlas, recursos
// lingüísticos y exportaciones.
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
 const p=await browser.newPage({viewport:{width:1350,height:860}})
 p.setDefaultTimeout(6000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',async d=>{console.log(d.message());errors.push(d.message());await d.dismiss()})
 await p.exposeFunction('plumaAPI',(_,a,v)=>a==='docPick'?call('docSelect',{path:file}):['ready','titleTheme'].includes(a)?true:call(a,v))
 await p.route('http://localhost:3000/',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))
 const c={title:'La llegada',body:'<p>El cielo oscuro ocultaba la torre.</p>',note:''}
 const lib={welcome:false,tips:false,auto373:false,id:0,books:[{index:0,title:'El viaje',goal:50000,lists:[[c],[],[{title:'Alba',body:'',note:''}],[],[]],map37:{nodes:[{id:'x',text:'Puerto',x:20,y:30}],edges:[]},snap4:[{name:'Antes',chapters:[c]}]}]}
 await call('save',{rev:0,library:lib})
 await p.goto('http://localhost:3000/')
 await p.waitForSelector('#text')
 const menu=async(a,k)=>{await p.getByText(a,{exact:true}).first().click();await p.click('[data-a="'+k+'"]:visible')}
 await menu('Herramientas','lex41')
 await p.waitForFunction(()=>document.querySelector("#manage42")?.textContent.includes("Descargar"))
 await p.click("#manage42")
 await p.waitForSelector("#motor42 [data-op=install]")
 await p.keyboard.press("Escape")
 await p.fill('#w41','oscuro');await p.click('#lex41 form button')
 await p.waitForSelector('#lexOut button')
 await p.waitForFunction(()=>document.querySelectorAll('#lexOut button').length>10)
 if(process.env.SHOTS41)await p.screenshot({path:'../lex410.png'})
 await p.click('#lex41 summary')
 await p.fill('#author41','Cetrácaris')
 await p.click('#apply41')
 await p.click('#closeLex')
 await menu('Novela','mind')
 const select=async(s,i)=>p.locator('#atlas select').nth(s).selectOption({index:i})
 assert.equal(await p.inputValue('.idea37 textarea'),'Puerto')
 await p.click('#addIdea');await p.locator('.idea37 textarea').last().fill('El faro')
 await p.locator('.idea37 button').first().click()
 await p.locator('.idea37').last().locator('button').first().click()
 assert.equal(await p.locator('.plane37 svg path').count(),1)
 // El arrastre se prueba con eventos de ratón y el tamaño se verifica tras recargar.
 const grip=p.locator('.resize43').first()
 await grip.scrollIntoViewIfNeeded()
 const corner=await grip.boundingBox()
 const first=p.locator('.idea37').first()
 const initial=await first.boundingBox()
 await p.mouse.move(corner.x+corner.width*.75,corner.y+corner.height*.75)
 await p.mouse.down()
 await p.mouse.move(corner.x+corner.width*.75+80,corner.y+corner.height*.75+100,{steps:6})
 await p.mouse.up()
 const enlarged=await first.boundingBox()
 assert.ok(enlarged.width>initial.width+70&&enlarged.height>initial.height+90)
 await p.locator('#atlas').getByText('Deshacer',{exact:true}).click()
 assert.equal((await first.boundingBox()).width,initial.width)
 await p.locator('#atlas').getByText('Rehacer',{exact:true}).click()
 assert.equal((await first.boundingBox()).height,enlarged.height)
 // El fondo se aplica solo a la cabecera, incluso después de recuperar el mapa.
 await first.locator('textarea').click()
 const design=p.locator('[aria-label="Diseño…"]')
 for(const label of ['Puntos','Cuadrícula','Ondas','Rombos','Estrellas','Sin patrón','Hojas']){
   await design.selectOption({label})
   assert.equal(await first.locator('textarea').evaluate(e=>getComputedStyle(e).backgroundImage),'none')
   assert.equal(await first.locator('div').first().evaluate(e=>e.style.backgroundImage!==''),label!=='Sin patrón')
 }
 if(process.env.SHOTS41)await p.screenshot({path:'../atlas410.png'})
 // Verifica ambos tipos de sugerencias y que no se cambie el resto de la idea.
 const note=first.locator('textarea')
 await note.fill('Habían dos barcos en el puerto. Quiero escrivir una carta.')
 await note.click({button:'right'})
 const review=p.locator('.ideaReview43[open]')
 await review.locator("strong").first().waitFor()
 assert.ok(await review.evaluate(el=>getComputedStyle(el.querySelector("strong")).color===getComputedStyle(el).color && getComputedStyle(el).color!==getComputedStyle(el).backgroundColor))
 await review.getByRole('button',{name:'escribir',exact:true}).click()
 assert.match(await note.inputValue(),/Quiero escribir una carta/)
 await note.click({button:'right'})
 await review.getByRole('button',{name:'Había',exact:true}).click()
 assert.match(await note.inputValue(),/^Había dos barcos/)
 await p.locator('#atlas').getByText('Deshacer',{exact:true}).click()
 assert.match(await note.inputValue(),/^Habían dos barcos/)
 await p.locator('#atlas').getByText('Rehacer',{exact:true}).click()
 assert.match(await note.inputValue(),/^Había dos barcos/)
 for(const i of [2,3,4,5,6,7]){
 const wait=p.waitForEvent('download')
 await select(3,i)
 const dl=await wait
 assert.equal(await dl.failure(),null)
 const bytes=readFileSync(await dl.path())
 assert(bytes.length>10)
 if(i===4)assert.match(bytes.toString(),/url\(#design5\)/)
 }
 await p.keyboard.press('Escape')
 await p.waitForTimeout(1300)
 await p.reload();await p.waitForSelector('#text')
 await menu('Novela','mind')
 assert.equal(await p.locator('.idea37').count(),2)
 assert.equal((await first.boundingBox()).width,enlarged.width)
 assert.match(await first.locator('div').first().evaluate(e=>e.style.backgroundImage),/image/)
 await p.keyboard.press('Escape')
 await menu('Herramientas','health41')
 await p.waitForSelector('dialog[open]')
 assert.deepEqual(errors,[])
 console.log('Atlas, exportaciones, recursos y diagnóstico OK')
}finally{await browser.close();core.stdin.end()}
