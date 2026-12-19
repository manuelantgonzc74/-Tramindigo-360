// Ejercita la selección de la imagen lateral y el retorno al fondo original de la novela.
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
await p.waitForSelector('#text')
const fill=t=>p.fill('#text',t)
await fill('La tarde en que desapareció el sol.')
const open=()=>click('banner')
const scene=i=>p.click('[data-scene="'+i+'"]')
const snapshot=()=>p.locator('.cover canvas').evaluate(c=>c.toDataURL())
const first=await snapshot()
await open()
await scene(2)
await p.mouse.move(1,1);await p.waitForTimeout(400);await p.screenshot({path:'../Imagenes-R3.png'})
await submit()
for(const n of [0,1,2])await p.locator('.handle'+n).press(n===2?'Shift+ArrowLeft':'Shift+ArrowRight')
await p.waitForTimeout(1150)
await p.reload();await p.click('#resume35')
for(const n of [0,1,2])assert.equal(await p.getAttribute('.handle'+n,'aria-valuenow'),'0.5')
for(const fmt of ['docx','epub','html']){
 await click('export')
 const file=p.waitForEvent('download')
 await click(fmt)
 await (await file).saveAs('/tmp/ReglaR3.'+fmt)
 if(await p.locator('dialog').isVisible())await close()
}
const lighthouse=await snapshot();assert.notEqual(first,lighthouse)
await open();await scene(1);await close();assert.equal(await snapshot(),lighthouse)
await click('books');await click('create');await p.fill('#project','Rumbo al sur');await submit()
assert.equal(await snapshot(),first)
assert.equal(await p.getAttribute('.handle0','aria-valuenow'),'0')
await open()
await p.setInputFiles('.banners input','manual/forest35.png')
await p.waitForSelector('[data-scene="6"][aria-pressed=true]')
await submit();await p.waitForTimeout(1200)
const custom=await snapshot();assert.notEqual(custom,first)
await p.reload();await p.click('#resume35');await p.waitForTimeout(400)
assert.equal(await snapshot(),custom)
await open();await p.click('#originalBanner');await submit();assert.equal(await snapshot(),first)
await click('books');await click('book0');assert.equal(await snapshot(),lighthouse)
assert.match(await p.innerText('#text'),/desapareció/)
assert.equal(errors.length,0);console.log('R3 OK')
}finally{await browser.close()}
