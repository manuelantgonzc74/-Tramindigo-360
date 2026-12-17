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
 if(process.env.SHOTS41)await p.screenshot({path:'../atlas410.png'})
 for(const i of [2,3,4,5,6,7]){
 const wait=p.waitForEvent('download')
 await select(3,i)
 const dl=await wait
 assert.equal(await dl.failure(),null)
 assert(readFileSync(await dl.path()).length>10)
 }
 await p.keyboard.press('Escape')
 await p.waitForTimeout(1300)
 await p.reload();await p.waitForSelector('#text')
 await menu('Novela','mind')
 assert.equal(await p.locator('.idea37').count(),2)
 await p.keyboard.press('Escape')
 await menu('Herramientas','health41')
 await p.waitForSelector('dialog[open]')
 assert.deepEqual(errors,[])
 console.log('Atlas, exportaciones, recursos y diagnóstico OK')
}finally{await browser.close();core.stdin.end()}
