// Aplica una sugerencia de estilo y comprueba el cambio en el texto del manuscrito.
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
const style=async()=>{await click('review');await p.click('[data-tab="3"]')}
const right=async()=>{const pt=await p.evaluate(()=>{let n=document.querySelector('#text').firstChild;while(n.nodeType!==3)n=n.firstChild;const r=new Range();r.setStart(n,1);r.setEnd(n,2);const b=r.getBoundingClientRect();return [b.x+1,b.y+5]});await p.mouse.click(...pt,{button:'right'});await p.waitForSelector('.quick32')}
await fill('De repente, llegó el tren.')
await right()
await p.locator('.quick32').getByText('De pronto',{exact:true}).click()
assert.equal(await p.innerText('#text'),'De pronto, llegó el tren.')
for(const [before,after] of [
 ['Era muy muy tarde.','Era muy tarde.'],
 ['Sintió que algo se movía.','Tuvo la impresión de que algo se movía.'],
 ['Decidió volver a repetir la frase.','Decidió repetir la frase.'],
 ['El sonido del mar tapaba el sonido del reloj.','El sonido del mar tapaba el ruido del reloj.'],
 ['A pesar del hecho de que llovía, salió.','Aunque llovía, salió.']
]){
 await fill(before);await style()
 await click('fix0');await close()
 assert.equal(await p.innerText('#text'),after)
}
await fill('La luna iluminaba el patio.');await style()
assert.equal(await p.locator('[data-a=fix0]').count(),0);await close()
const source='De repente, caminó rápidamente y volvió lentamente.'
await fill(source);await style()
await p.waitForTimeout(300);await p.locator('dialog').screenshot({path:'manual/estiloR2.png'})
await click('fix0');assert.match(await p.innerText('#text'),/^De pronto/)
await click('back32');await p.waitForSelector('.rev32');assert.equal(await p.innerText('#text'),source)
await click('fix0');await click('fix0');await close()
assert.equal(await p.innerText('#text'),'De pronto, caminó rápidamente y volvió despacio.')
await fill('Con el objetivo de escribir, cerró la puerta.');await style();await click('fix0');await close()
assert.equal(await p.innerText('#text'),'Para escribir, cerró la puerta.')
await fill('La guitarra estaba junto a otra guitarra.');await style();assert.equal(await p.locator('[data-a=fix0]').count(),0);await p.click('[data-tab="4"]');await p.waitForSelector('.context');await close()
await fill('Había un silencio sepulcral.');await style();await click('custom');await close()
assert.equal(await p.innerText('#text'),'Había un silencio profundo.')
await p.evaluate(()=>{document.querySelector('#text').innerHTML='<p>Uno</p><p><b>Dos</b></p>'})
const verify=async()=>assert.equal(await p.evaluate(()=>getSelection().toString().replace(/\s/g,'')),'UnoDos')
await click('selectChapter');await verify()
await p.click('#text');await p.keyboard.press('Control+a');await verify()
await p.click('#text',{button:'right'});await p.locator('.quick32').getByText('Seleccionar todo',{exact:true}).click();await verify()
assert.equal(errors.length,0);console.log('R2 OK')
}finally{await browser.close()}
