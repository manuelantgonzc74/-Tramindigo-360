// Recorre las plantillas y las combinaciones de apariencia para detectar pérdidas de
// configuración.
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
await p.goto('http://localhost:3000/test')
const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click()
const menu=async(t,a)=>{await p.getByText(t,{exact:true}).first().click();await click('v3'+a)}
const submit=()=>p.click('.primary')
const close=()=>p.click('dialog [data-a=close]')
const shot=async n=>{await p.mouse.move(2,3);await p.waitForTimeout(350);await p.screenshot({path:'manual/'+n+'.png'})}
const select=async i=>p.click('[data-plan="'+i+'"]')
const open=async(t,a)=>{await p.getByText(t,{exact:true}).first().click();await click(a)}
await p.waitForSelector('#resume35')
assert.equal(await p.locator('[data-plan]').count(),15)
await select(5)
await p.fill('#project','El mapa de la lluvia')
await shot('welcome35')
await submit()
assert.equal(await p.locator('.chapters button').count(),5)
await p.fill('#text','Al amanecer, Inés abrió el mapa. Faltaba una calle.')
await open('Vista','colors35')
for(const tone of ['day','night','warm','black']){
 await p.click('[data-tone35="'+tone+'"]')
 for(const key of ['indigo','ocean','forest','rose','amber','slate']){
 await p.click('[data-color35="'+key+'"]')
 assert.equal(await p.getAttribute('html','data-palette'),key)
 assert.equal(await p.getAttribute('html','data-tone'),tone)
 }
}
await p.keyboard.press('Escape')
await p.waitForTimeout(100)
assert.equal(await p.getAttribute('html','data-tone'),'day')
await open('Vista','colors35')
await p.click('[data-tone35=night]');await p.click('[data-color35=forest]')
await shot('palette35')
await submit()
await p.waitForTimeout(1150)
assert.equal(JSON.parse(data).books.length,1)
await p.reload();await p.click('#resume35')
assert.equal(await p.getAttribute('html','data-palette'),'forest')
assert.match(await p.innerText('#text'),/Inés/)
await shot('forest35')
await open('Archivo','create');await p.keyboard.press('Escape')
assert.match(await p.innerText('#text'),/Inés/)
for(let i=0;i<15;i++){
 await open('Archivo','create')
 await select(i)
 await p.fill('#project','Proyecto '+i)
 const n=parseInt(await p.innerText('#plan'))
 if(i===14)await p.uncheck('#welcome35')
 await submit()
 assert.equal(await p.locator('.chapters button').count(),n)
}
await p.waitForTimeout(1200)
assert.equal(JSON.parse(data).books.length,16)
await p.reload();await p.waitForSelector('#text');assert.equal(await p.locator('dialog[open]').count(),0)
assert.equal(errors.length,0);console.log('15 templates and 24 combinations OK')
}finally{await browser.close()}
