// Prueba la papelera y la instalación de una actualización con respuestas simuladas del núcleo.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
try{
const p=await browser.newPage({viewport:{width:1400,height:860}})
p.setDefaultTimeout(4500)
let accept=false,rev=0,task,launched=0,fail=false
const item=title=>({title,note:'',body:'Texto'})
const novel=title=>({title,index:0,goal:400,lists:[[item('En uso')],[],[],[],[]],trash:[{group:0,index:1,item:item('Borrado')}],folderBin:[{index:0,folder:{id:'id',name:'Parte I'},records:[{index:1,item:item('Capítulo de prueba')}]}]})
let db={books:[novel('Libro A'),novel('Libro B')],welcome:false,tips:false,auto373:false,id:0}
const errors=[]
p.on('dialog',v=>accept?v.accept():v.dismiss())
p.on('pageerror',e=>errors.push(e))
await p.exposeFunction('plumaAPI',(_,a,v)=>{
 if(a==='load')return {rev,content:JSON.stringify(db)}
 if(a==='save'){if(fail)return {conflict:true};db=v.library;return {rev:++rev}}
 if(a==='voiceBackend')return 'windows'
 if(a==='updates')task='v4.9.9'
 if(a==='downloadUpdate')task='Tramindigo-4.9.9-Windows.zip'
 if(a==='updateStatus')return task
 if(a==='installVerified')launched++
 return true
})
await p.route('http://localhost:3000/test',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))
await p.goto('http://localhost:3000/test')
const context=async(sel,name)=>{
 await p.click(sel,{button:'right'})
 await p.locator('.context38:popover-open').getByText(name,{exact:true}).click()
}
await context('.bin38','Vaciar papelera')
assert.equal(await p.innerText('.bin38 small'),'2')
await p.click('.bin38')
await context('.trash381:first-child','Eliminar definitivamente')
assert.equal(await p.locator('.trash381').count(),2)
accept=true
await context('.trash381:first-child','Eliminar definitivamente')
assert.equal(await p.locator('.trash381').count(),1)
await p.keyboard.press('Escape')
await context('.bin38','Vaciar papelera')
await p.waitForTimeout(1250)
assert.equal(db.books[0].trash.length+db.books[0].folderBin.length,0)
assert.equal(db.books[1].trash.length+db.books[1].folderBin.length,2)
assert.equal(db.books[0].lists[0][0].body,'Texto')
await p.reload()
await p.click('.bin38')
assert(await p.isDisabled('#empty381'))
await p.keyboard.press('Escape')
async function updates(){
 await p.getByText('Ayuda',{exact:true}).first().click()
 await p.click('[data-a=updates37]')
 await p.click('#check37')
 await p.waitForSelector('#install381:visible')
}
await updates()
accept=false
await p.click('#install381')
assert.equal(launched,0)
accept=true
await p.click('#install381')
await p.waitForTimeout(850)
assert.equal(launched,1)
await p.reload()
await updates()
fail=true
await p.check('#auto373')
await p.click('#install381')
await p.waitForSelector('#answer37:has-text("No se inició")')
assert.equal(launched,1)
assert.deepEqual(errors,[])
console.log('OK 3.8.1')
}finally{await browser.close()}
