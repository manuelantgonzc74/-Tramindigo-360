// SPDX-License-Identifier: GPL-3.0-only
// Verifica con el núcleo real que recuperar un capítulo o una copia conserva el original.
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
let chain=Promise.resolve(),file=join(dir,'El faro.tramindigo')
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
 p.on('dialog',async d=>{if(d.type()==='confirm')return d.accept();errors.push(d.message());await d.dismiss()})
 await p.exposeFunction('plumaAPI',(_,a,v)=>a==='docPick'?call('docSelect',{path:file}):['ready','titleTheme'].includes(a)?true:call(a,v))
 await p.route('http://localhost:3000/',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))

 const c={title:'La bahía',note:'Una nota',body:'<p>Las luces del faro se apagaron poco después de las diez. Quedaba un solo barco en la bahía. [^1]</p>'}
 const lib={welcome:false,tips:false,auto373:false,resume402:false,id:0,books:[{title:'El faro',index:0,goal:800,lists:[[c],[],[],[],[]]}]}
 await call('docSelect',{path:file})
 await call('docAs',{library:lib})
 const first=readFileSync(file)
 c.body='<p>Aquella tarde, al pasar por el muelle, reconoció el velero de su hermano.</p>'
 await call('docWrite',{library:lib})
 await call('docClose')
 await call('save',{rev:0,library:lib})
 const src=file, original=readFileSync(file)
 file=join(dir,'Copia.tramindigo')
 await p.goto('http://localhost:3000/')
 await p.waitForSelector('#text')
 await p.getByText('Archivo',{exact:true}).first().click()
 await p.click('[data-a=recovery5]:visible')
 await p.click('#verify5')
 await p.waitForSelector('#copy5:enabled')
 assert.match(await p.innerText('#sample5'),/Las luces del faro/)
 if(process.env.SHOTS_RECOVERY5){
  await p.waitForTimeout(350)
  await p.screenshot({path:join(process.env.SHOTS_RECOVERY5,'recuperacion.png')})
 }
 await p.click('#copy5')
 await p.waitForSelector('#status5:has-text("Copia guardada")')
 assert.deepEqual(readFileSync(file),first)
 await p.click('#add5')
 await p.waitForSelector('dialog[open]',{state:'detached'})
 await p.waitForTimeout(1500)
 const chapters=JSON.parse((await call('load')).content).books[0].lists[0]
 assert.equal(chapters.length,2)
 assert.match(chapters[0].body,/velero/)
 assert.match(chapters[1].body,/Las luces del faro/)
 assert.match(chapters[1].body,/〔Nota 1〕/)
 assert.match(chapters[1].title,/recuperado/)
 assert.equal(chapters[1].note,c.note)
 assert.deepEqual(readFileSync(src),original)
 assert.deepEqual(errors,[])
 console.log('Recuperación completa y selectiva correctas')
}finally{await browser.close();await chain;core.stdin.end()}
