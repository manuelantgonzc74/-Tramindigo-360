// Ejercita el menú contextual del editor y las propuestas de estilo con un manuscrito de prueba.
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
const right=async()=>{const pt=await p.evaluate(()=>{let n=document.querySelector('#text').firstChild;while(n.nodeType!==3)n=n.firstChild;const r=new Range();r.setStart(n,1);r.setEnd(n,2);const b=r.getBoundingClientRect();return [b.x+1,b.y+5]});await p.mouse.click(...pt,{button:'right'});await p.waitForSelector('.quick32')}
await fill('Escrivir un libro es un viaje.')
await right()
await p.locator('.quick32').getByText('Escribir',{exact:true}).waitFor()
await p.screenshot({path:'manual/context32.png'})
await p.locator('.quick32').getByText('Escribir',{exact:true}).click()
assert.equal(await p.innerText('#text'),'Escribir un libro es un viaje.')
await fill('Las puertas estaba cerradas. De repente, una sombra pasó rápidamente y desapareció silenciosamente. Quiso escrivir una carta.')
await click('review');await p.waitForSelector('.rev32')
console.log(await p.innerText('.tabs32'))
await p.click('[data-tab="3"]');await p.waitForSelector('.context')
await p.screenshot({path:'manual/style32.png'})
await p.click('[data-tab="2"]');await click('fix0');assert((await p.innerText('#text')).includes('estaban'));await close()
await p.evaluate(()=>{const e=document.querySelector('#text');e.innerHTML='<p>Ella <i>tienen</i> una carta.</p>';e.dispatchEvent(new Event('input'))})
await p.keyboard.press('F7');await p.click('[data-tab="2"]');await click('fix0')
assert.equal(await p.innerText('#text i'),'tiene')
await click('back32');await p.waitForSelector('.rev32');assert.equal(await p.innerText('#text i'),'tienen');await close()
await fill('Te vistes de azul. Para ellos es tarde. Él ha hecho su trabajo. Me alegro de que estés aquí.')
await click('review');await p.waitForSelector('.rev32');console.log(await p.innerText('.tabs32'));assert.equal(await p.innerText('[data-tab="2"]'),'Gramática · 0');await close()
await fill('Escrivir algo. Otro herror.')
await p.evaluate(()=>{let r=new Range();let n=document.querySelector('#text').firstChild;while(n.nodeType!==3)n=n.firstChild;r.setStart(n,0);r.setEnd(n,8);getSelection().removeAllRanges();getSelection().addRange(r)})
await right();await p.getByText('Revisar selección',{exact:true}).click();await p.waitForSelector('.rev32')
assert.equal(await p.innerText('[data-tab="1"]'),'Ortografía · 1')
await click('learn');await close();await click('review');await p.waitForSelector('.rev32');assert.equal(await p.innerText('[data-tab="1"]'),'Ortografía · 1')
assert.equal(errors.length,0);console.log('3.2 OK')
}finally{await browser.close()}
