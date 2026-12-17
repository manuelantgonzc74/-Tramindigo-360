// Comprueba la interacción entre la interfaz, la preferencia de movimiento y la salida del modo de
// concentración.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium'})
try{
const p=await browser.newPage();p.setDefaultTimeout(5000)
let data=null,errors=[],manual=false
const modes=[]
p.on('pageerror',e=>{console.log(e);errors.push(e)})
await p.exposeFunction('plumaAPI',(_,a,v)=>{
if(a==='fullscreen')modes.push(v.on)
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
await p.fill('#text','El faro encendido.')
await p.keyboard.press('End');await p.keyboard.press('F8')
await p.waitForSelector('#app.focus')
for(const el of ['aside','header b','.bar','.tools','footer','#slot','article>section'])assert(!await p.locator(el).first().isVisible(),el)
await p.keyboard.type(' Otra noche.')
assert.equal(await p.innerText('#text'),'El faro encendido. Otra noche.')
await p.keyboard.press('F7');await p.waitForSelector('dialog[open]');await p.keyboard.press('Escape');assert(await p.locator('#app.focus').count())
await p.keyboard.press('Escape');await p.waitForSelector('#app:not(.focus)')
await click('focus')
await p.waitForTimeout(2700)
assert.equal(await p.locator('#exitFocus').evaluate(el=>getComputedStyle(el).opacity),'0')
await p.mouse.move(200,10)
await p.click('#exitFocus')
await menu('Vista','appearance');await p.check('#noMotion');await submit()
assert.equal(await p.locator('article').evaluate(el=>getComputedStyle(el).animationName),'none')
await p.keyboard.press('F8');await p.keyboard.press('F8')
await p.waitForTimeout(100)
assert.deepEqual(modes,[true,false,true,false,true,false])
assert.equal(errors.length,0)
console.log('3.3 ok')
}finally{await browser.close()}
