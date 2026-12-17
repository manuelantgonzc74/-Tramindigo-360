// Comprueba que una corrección y la alineación del párrafo persistan después de recargar el
// editor.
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
await fill('De repente, caminó rápidamente y volvió lentamente.')
await click('review');await p.click('[data-tab="3"]');await click('custom')
assert.match(await p.innerText('#text'),/^De pronto,/)
assert.equal(await p.inputValue('.rev32 input'),'despacio')
await p.fill('.rev32 input','sin prisa');await click('custom');await close()
assert.match(await p.innerText('#text'),/volvió sin prisa/)
for(const [cmd,value] of [['Center','center'],['Right','right'],['Left','left'],['Full','justify']]){
await p.click('#text');await click('fmtjustify'+cmd)
console.log(await p.innerHTML('#text'))
assert.equal(await p.evaluate(()=>getComputedStyle(document.querySelector('#text').firstElementChild||document.querySelector('#text')).textAlign),value)
}
await p.waitForTimeout(1350);await p.reload();await p.click('#resume35')
assert.match(await p.innerHTML('#text'),/justify/);assert.match(await p.innerText('#text'),/sin prisa/)
assert.equal(errors.length,0);console.log('OK')
}finally{await browser.close()}
