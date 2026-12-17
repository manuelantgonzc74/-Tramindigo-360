// Recorre las herramientas de la edición 3.1 para mapas, puntos de vista y borradores.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium'})
try{
const p=await browser.newPage();p.setDefaultTimeout(5000)
let data=JSON.stringify({books:[JSON.parse((await import('node:fs')).readFileSync('sample.json','utf8'))],id:0}),errors=[],manual=false
const demo=JSON.parse(data)
const chapters=demo.books[0].lists[0]
chapters.forEach(c=>c.scenes=[])
chapters[1].body="<p>—¿Me oyes?</p><p>—Julia, ¿eres tú?</p><p>—Mira la hora en la torre. Te espero al pie del reloj.</p><p>La llamada se cortó. En la calle no quedaba nadie.</p>"
chapters[2].body="<p>La última gota resbaló sobre el mapa. Antes de que la tinta se secara, Inés reconoció la letra inclinada de Julia en el margen y entendió por fin por qué su hermana le había pedido que guardara los planos antiguos del archivo.</p>"
data=JSON.stringify(demo)
p.on('pageerror' ,e=>{console.log(e);errors.push(e)})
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
const shot=async name=>{await p.mouse.move(1,1);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'manual/'+name+'.png'})}
await p.waitForSelector('#text')
const original=await p.locator('#text').innerHTML()
await menu('Archivo','drafts')
await p.fill('#draftName','Primera versión')
await submit()
await p.waitForSelector('#draftIndex')
await close()
await p.fill('#text','—¿Dónde está la calle de los Olmos?\nInés dobló el plano de la ciudad. La tinta le había manchado los dedos.')
await menu('Archivo','drafts')
assert(await p.locator('.different').count()>0)
await shot('drafts')
p.on('dialog',d=>d.accept())
await click('v3restoreDraft:0')
assert.equal(await p.locator('#text').innerHTML(),original)
await menu('Novela','threads')
for(const [i,t,s,v,u] of [[0,'La mancha','El mapa','Inés','Desaparece la calle.'],[1,'El mensaje','Las hermanas','Julia','Julia pide ayuda.'],[2,'La tormenta','El mapa','Inés','Se borra otra calle.']]){
 await click('v3scene:0')
 await p.fill('#sceneTitle',t);await p.fill('#strand',s);await p.fill('#pov',v);await p.fill('#turn',u)
 await p.selectOption('#chapter',String(i));await submit();await close();await menu('Novela','threads')
}
await shot('threads')
await p.selectOption('#dimension','1')
assert((await p.locator('#map31').innerText()).includes('Julia'))
await close()
await menu('Herramientas','pulse');await shot('pulse');await close()
await p.evaluate(()=>window.closePluma());await p.waitForTimeout(500);await p.reload();;await p.click('#resume35');await p.waitForSelector('#text')
assert.equal(await p.locator('#text').innerHTML(),original)
const book=JSON.parse(data).books[0]
assert.equal(book.lists[0][0].drafts.length,2)
assert.equal(book.lists[0][1].scenes.at(-1).pov,'Julia')
await click('refs');await p.selectOption('.refs select','5');assert(await p.locator('.refBody summary').count()>0)
assert.equal(errors.length,0);console.log('3.1 ok')
}finally{await browser.close()}
