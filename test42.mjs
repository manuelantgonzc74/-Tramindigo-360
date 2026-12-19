// Prueba de extremo a extremo con el motor real en un perfil aislado. Cambia preferencias del
// motor y comprueba el PDF exportado.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import {mkdtempSync,existsSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const dir=mkdtempSync(join(tmpdir(),'libro-'))
if(!process.env.LT42_TEST||!process.env.XDG_CONFIG_HOME||!process.env.LT42_TEST.startsWith(process.env.XDG_CONFIG_HOME+'/'))throw Error('Usa un perfil de prueba aislado con LT42_TEST')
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
 p.setDefaultTimeout(30000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',async d=>{console.log(d.message());errors.push(d.message());await d.dismiss()})
 await p.exposeFunction('plumaAPI',(_,a,v)=>a==='docPick'?call('docSelect',{path:file}):['ready','titleTheme'].includes(a)?true:call(a,v))
 await p.route('http://localhost:3000/',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))
 const c={title:'La llegada',body:'<p>La casa son bonito.</p>',note:''}
 const lib={welcome:false,tips:false,auto373:false,id:0,books:[{index:0,title:'El viaje',goal:50000,lists:[[c,{...c,title:'Segundo'}],[],[{title:'Alba',body:'',note:''}],[],[]],map37:{nodes:[{id:'x',text:'Puerto',x:20,y:30}],edges:[]},snap4:[{name:'Antes',chapters:[c]}]}]}
 await call('save',{rev:0,library:lib})
 await p.goto('http://localhost:3000/')
 await p.waitForSelector('#text')
 const menu=async(a,k)=>{await p.getByText(a,{exact:true}).first().click();await p.click('[data-a="'+k+'"]:visible')}
 await menu('Herramientas','motor42')
 const op=k=>p.click('[data-op="'+k+'"]')
 await p.waitForSelector('#motor42 button')
 if(await p.locator('[data-op=off]').count())await op('off')
 await op('on')
 await op('live')
 await p.waitForSelector('[data-op=on]')
 await p.keyboard.press('Escape')
 await p.waitForFunction(()=>CSS.highlights.get('lt2')?.size>0)
 // Comprobar que el panel comparte la instalación y la preferencia de revisión.
 await menu("Herramientas","lex41")
 await p.waitForSelector("#checkLex43:visible")
 assert.match(await p.innerText(".lexEngine43"),/Revisión al escribir/)
 await p.click("#manage42")
 await p.waitForSelector("[data-op=off]")
 await p.keyboard.press("Escape")
 await p.click("#checkLex43")
 await p.waitForSelector(".rev32")
 assert.match(await p.innerText(".rev32"),/LanguageTool/)
 await p.keyboard.press("Escape")
 await menu('Herramientas','motor42')
 await op('all')
 await p.waitForSelector('[data-a=next42]')
 console.log(await p.locator('.rev32').innerText())
 await p.click('[data-a=fix0]')
 assert.match(await p.innerText('#text'),/La casa es/)
 await p.click('[data-a=next42]')
 await p.waitForSelector('[data-a=end42]')
 await p.click('[data-a=end42]')
 await menu('Archivo','print38')
 const pdf=p.locator('#pdf38')
 await p.waitForSelector('#pdf38:enabled')
 const count=async()=>Number((await p.innerText('#folio38')).split(' de ')[1])
 const n=await count()
 await p.setInputFiles('#cover38',{name:'falsa.jpg',mimeType:'image/jpeg',buffer:Buffer.from('bad')})
 await p.waitForFunction(()=>document.querySelector('#hint38').textContent.includes('JPEG'))
 assert.ok(await pdf.isDisabled())
 await p.setInputFiles('#cover38',{name:'libro.png',mimeType:'image/png',buffer:await p.screenshot()})
 await p.waitForSelector('#pdf38:enabled')
 assert.equal(await count(),n+2)
 const dl=p.waitForEvent('download')
 await pdf.click()
 const {PDFDocument}=await import('pdf-lib')
 const doc=await PDFDocument.load(readFileSync(await (await dl).path()))
 assert.equal(doc.getPageCount(),n+2)
 await p.click('#clear38')
 await p.waitForSelector('#pdf38:enabled')
 assert.equal(await count(),n)
 assert.deepEqual(errors,[])
 console.log('OK LanguageTool y portada PDF')
}finally{await browser.close();core.stdin.end()}
