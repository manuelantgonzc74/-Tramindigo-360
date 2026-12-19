// Abre un núcleo independiente en un directorio temporal para probar archivos .tramindigo desde la
// interfaz.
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
 p.on('dialog',async d=>{errors.push(d.message());await d.dismiss()})
 await p.exposeFunction('plumaAPI',(_,a,v)=>a==='docPick'?call('docSelect',{path:file}):['ready','titleTheme'].includes(a)?true:call(a,v))
 await p.route('http://localhost:3000/',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))
 await p.goto('http://localhost:3000/')
 await p.click('#resume35')
 const menu=async key=>{await p.getByText('Archivo',{exact:true}).first().click();await p.click('[data-a=file4-'+key+']:visible')}
 await p.fill('#text','Primer borrador')
 await p.keyboard.press('Control+Shift+s')
 await p.waitForFunction(()=>document.title.includes('Cetrácaris'))
 assert(existsSync(file))
 await p.fill('#text','Texto revisado')
 await p.click('#chapterGoal');await p.fill('#wordGoal','600');await p.click('dialog .primary')
 await p.keyboard.press('Control+s')
 await p.waitForFunction(()=>document.querySelector('#sync').textContent.includes('.tramindigo')&&!document.querySelector('#app').inert)
 const saved=readFileSync(file)
 file=join(dir,'Segundo.tramindigo')
 await menu('as')
 await p.waitForFunction(()=>document.title.includes('Segundo'))
 await p.fill('#text','Otra versión')
 await p.waitForTimeout(1600)
 await menu('home')
 await p.waitForFunction(()=>document.title==='Tramíndigo')
 assert.match(await p.innerText('#text'),/Primer borrador/)
 await menu('recent')
 await p.click('[data-file="1"]')
 await p.waitForFunction(()=>document.title.includes('Cetrácaris'))
 assert.match(await p.innerText('#text'),/Texto revisado/)
 assert.match(await p.innerText('#chapterGoal'),/600/)
 assert.deepEqual(readFileSync(join(dir,'Cetrácaris.tramindigo')),saved)
 await menu('open')
 await p.waitForFunction(()=>document.title.includes('Segundo'))
 assert.match(await p.innerText('#text'),/Otra versión/)
 if(process.env.SHOTS4){await p.getByText('Archivo',{exact:true}).first().click();await p.waitForTimeout(350);await p.screenshot({path:process.env.SHOTS4+'/archivos.png'})}
 assert.deepEqual(errors,[])
 console.log('Archivos correctos')
}finally{await browser.close();await chain;core.stdin.end()}
