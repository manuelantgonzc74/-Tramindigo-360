// Verifica herramientas del estudio narrativo, incluidas las referencias y las alertas sobre
// tiempos de viaje.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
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
 if(a==='updates')return 'v3.6.0'
 return true
})
const menu=async (name,key)=>{
 await p.getByText(name,{exact:true}).first().click()
 await p.locator('[data-a="'+key+'"]:visible').first().click()
}
const save=async()=>{await p.keyboard.press('Control+s');await p.waitForTimeout(200)}
try{
const click=s=>p.locator(s).first().click()
const shot=async name=>{if(process.env.SHOTS4){await p.waitForTimeout(350);await p.screenshot({path:process.env.SHOTS4+"/"+name+".png"})}}
await p.route('http://localhost:3000/test',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))
await p.goto('http://localhost:3000/test')
await menu('Novela','studio4-series')
await p.fill('#s4name','Las islas')
await click('#s4create')
await click('#s4tabworld')
await click('#s4new')
await p.fill('#s4name','Ana')
await click('#s4keep')
await shot("universo")
await click('#s4tabhistory')
await click('#s4create')
await click('#s4compare0')
await p.waitForSelector('#s4changes')
await click('#s4tabpublish')
await p.fill('#s4author','García')
await click('#s4keep')
await save()
assert.equal(db.books[0].author,'García')
assert.equal(db.sagas4[0].cards[0].name,'Ana')
assert.equal(db.books[0].snap4[0].chapters.length,2)
await p.click("#text")
await p.keyboard.press("Control+End")
await p.keyboard.type(" [[An")
await p.keyboard.press("Tab")
assert.ok((await p.innerText("#text")).includes("[[Ana]]"))
await menu('Novela','studio4-history')
await click('#s4compare0')
await p.waitForSelector('#s4no')
await shot('revision')
await click('#s4no')
await click('#s4merge')
await save()
assert.equal(db.books[0].lists[0].length,3)
assert.ok(db.books[0].lists[0][0].body.includes('[[Ana]]'))
assert.ok(!db.books[0].lists[0][2].body.includes('[[Ana]]'))
await menu('Archivo','studio4-projects')
await shot('proyecto')
await click('#s4tabtime')
for(const [day,place] of [[1,'Puerto'],[2,'Montaña']]){
 await click('#s4new')
 for(const [id,value] of Object.entries({name:'En '+place,who:'Ana',day,place,travel:3}))await p.fill('#s4'+id,String(value))
 await click('#s4keep')
}
assert.match(await p.innerText('dialog'),/viaje insuficiente/)
await shot('tiempo')
await click('#s4tabpublish')
await shot('edicion')
await p.keyboard.press('Escape')
await menu('Archivo','export')
const got=p.waitForEvent('download')
await click('[data-a=epub]')
await (await got).saveAs(process.env.EPUB4||'prueba4.epub')
assert.deepEqual(errors,[])
console.log('OK estudio 4')
}finally{await browser.close()}
