// Prueba histórica del asistente de proyecto y la planificación de personajes y escenas.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium'})
try{
const p=await browser.newPage();p.setDefaultTimeout(5000)
let data=null,errors=[],manual=false
p.on('pageerror',e=>{console.log(e);errors.push(e)})
await p.exposeFunction('plumaAPI',(_,a,v)=>{
 if(a==='load')return {rev:0,content:data}
 if(a==='save'){data=JSON.stringify(v.library);return {rev:v.rev+1}}
 if(a==='manual')manual=true
 return true
})
await p.route('http://localhost:3000/test',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))
await p.goto('http://localhost:3000/test');await p.click('#resume35');
const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click()
const menu=async(t,a)=>{await p.getByText(t,{exact:true}).first().click();await click('v3'+a)}
const submit=()=>p.click('.primary')
const close=()=>p.click('dialog [data-a=close]')
await menu('Archivo','wizard')
await p.fill('#project','Prueba & ejemplo');await p.fill('#hero','Julia');await p.fill('#rival','Mateo');await submit()
assert.equal(await p.locator('.chapters button').count(),3)
await click('page2');await click('edit0');await p.click('.profile summary');await p.fill('#trait2','El mapa');await submit()
await menu('Novela','relations');await p.fill('#linkText','Aliados');await submit();await p.waitForSelector('.network line',{state:'attached'});await close()
await menu('Novela','board');await click('v3scene:0');await p.fill('#sceneTitle','Amanecer');await submit();await click('v3scene:0:0');await p.selectOption('#chapter','1');await submit();await click('v3open:1')
await p.fill('#text','Ejemplo único');await p.evaluate(()=>window.closePluma());await p.reload();;await p.click('#resume35');await p.waitForSelector('#text')
const book=JSON.parse(data).books[1]
assert.equal(book.lists[0][1].scenes[0].title,'Amanecer')
assert.equal(book.lists[2][0].traits[2],'El mapa')
assert.equal(book.relations.length,1)
await menu('Ayuda','manual');await p.waitForTimeout(100);assert(manual)
for(const k of ['terms','privacy','changes','school','feedback']){await menu('Ayuda',k);await close()}
assert.equal(errors.length,0)
console.log('3.0 ok')
}finally{await browser.close()}
