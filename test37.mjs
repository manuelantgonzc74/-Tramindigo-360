// Recorre la búsqueda, la división y unión de capítulos y la configuración de copias de seguridad.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {unzipSync,strFromU8} from 'fflate'
import fs from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
const chapter=(title,body)=>({title,body,note:''})
const example={welcome:false,id:0,books:[{title:'Las mareas',index:0,goal:5000,lists:[[chapter('La playa','<p style="text-align: center;">Ana mira al mar.</p>'),chapter('El faro','<p>Ana espera.</p>')],[],[],[],[]]}]}
let db=structuredClone(example),rev=0,conflict=false
const p=await browser.newPage({viewport:{width:1420,height:850}})
p.setDefaultTimeout(3500)
const errors=[]
p.on('pageerror',e=>{errors.push(e);console.log(e.message)})
p.on('dialog',dlg=>dlg.accept())
await p.exposeFunction('plumaAPI',(_,a,v)=>{
 if(a==='load')return {rev,content:JSON.stringify(db)}
 if(a==='save'){
  if(conflict||rev!==v.rev)return {conflict:true}
  db=v.library;return {rev:++rev}
 }
 if(a==='updates')return 'v3.8.1'
 return true
})
const menu=async (name,key)=>{
 await p.getByText(name,{exact:true}).first().click()
 await p.locator('[data-a="'+key+'"]:visible').first().click()
}
const save=async()=>{await p.keyboard.press('Control+s');await p.waitForTimeout(200)}
const range=async(start,end)=>p.evaluate(([a,b])=>{
 const editor=document.querySelector('#text'),n=document.createTreeWalker(editor,NodeFilter.SHOW_TEXT).nextNode()
 editor.focus();getSelection().setBaseAndExtent(n,a,n,b)
},[start,end])
try{
await p.route('http://localhost:3000/test',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))
await p.goto('http://localhost:3000/test')
await p.waitForSelector('#text')
await menu('Archivo','export')
const got=p.waitForEvent('download');await p.click('[data-a=epub]')
const zip=unzipSync(fs.readFileSync(await (await got).path()))
assert.match(strFromU8(zip['c1.xhtml']),/text-align: center/)
await menu('Vista','split37')
const docs=p.locator('.sheet37 [contenteditable]')
assert.equal(await docs.count(),2)
await p.waitForTimeout(400)
if(process.env.CAPTURE)await p.screenshot({path:'/workspace/Paralelo37.png'})
await docs.nth(0).fill('Ana camina al mar.')
await docs.nth(1).fill('Ana espera en el faro.')
await save()
assert.match(db.books[0].lists[0][1].body,/faro/)
await p.keyboard.press('Escape')
await menu('Vista','all37')
assert.equal(await docs.count(),2)
await docs.nth(1).fill('Ana espera en la playa.')
await p.click('.top37 button')
await save()
assert.match(db.books[0].lists[0][1].body,/playa/)
await range(0,3)
await menu('Herramientas','comment37')
await p.fill('dialog textarea','Revisar nombre')
await p.click('dialog .primary')
await menu('Herramientas','comment37')
await p.click('[data-locate]')
assert.equal(await p.evaluate(()=>getSelection().toString()),'Ana')
await menu('Herramientas','replace37')
await p.fill('#search37','Ana')
await p.fill('#sub37','Julia')
await p.selectOption('#scope37','1')
await p.click('dialog .primary')
await save()
assert(db.books[0].lists[0].every(c=>c.body.includes('Julia')))
await menu('Archivo','v3drafts')
assert.equal(await p.innerText('.compare37 ins'),'Julia')
await p.keyboard.press('Escape')
await p.locator('.handle1').press('Shift+ArrowRight')
await menu('Archivo','v3drafts')
await p.fill('#draftName','Sangría de prueba')
await p.click('dialog .primary')
await p.keyboard.press('Escape')
await p.locator('.handle1').press('Home')
await menu('Archivo','v3drafts')
await p.click('[data-a="v3restoreDraft:0"]')
await save()
assert.equal(db.books[0].lists[0][0].indents[1],0.5)
await range(6,6)
await menu('Novela','edit37')
await p.click('#divide37')
await save()
assert.equal(db.books[0].lists[0].length,3)
await menu('Novela','cork')
await p.locator('.index37 textarea').nth(1).fill('La carta')
await p.locator('.index37 textarea').nth(2).fill('El regreso')
await p.keyboard.press('Escape')
await menu('Novela','edit37')
await p.click('#join37')
await save()
assert.equal(db.books[0].lists[0][1].synopsis,'La carta\nEl regreso')
await save()
assert.equal(db.books[0].lists[0].length,2)
await menu('Archivo','trash37')
await p.click('[data-restore]')
await save()
assert.equal(db.books[0].lists[0].length,3)
await menu('Archivo','settings37')
await p.fill('#minutes37','5');await p.click('dialog .primary')
await save();assert.equal(db.backupMinutes,5)
await menu('Ayuda','updates37')
await p.click('#check37');await p.waitForSelector('#answer37:has-text("v3.8.1")');assert.match(await p.innerText('#answer37'),/No se detectó/);await p.keyboard.press('Escape')
const chooser=p.waitForEvent('filechooser')
await menu('Archivo','restore37')
await (await chooser).setFiles({name:'copia.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...example,palette:'forest'}))})
await p.waitForSelector('html[data-palette=forest]')
assert.equal(db.books[0].lists[0].length,2)
conflict=true
await p.fill('#text','Nueva línea');await save()
await p.waitForSelector('#sync.warning')
conflict=false
await p.click('#sync');await p.click('[data-a=retry]')
await save();assert.equal(db.books.length,2)
assert.match(db.books[1].lists[0][0].body,/Nueva/)
assert.deepEqual(errors,[])
console.log('Pruebas 3.7 correctas')
}finally{await browser.close()}
