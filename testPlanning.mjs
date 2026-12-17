// Recorre la planificación desde la interfaz, con carpetas, notas y tarjetas de ideas.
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
db.welcome=true
const click=s=>p.locator(s).first().click()
const close=()=>click('dialog [data-a=close]')
const shot=async name=>{
 if(process.env.CAPTURE){await p.waitForTimeout(400);await p.screenshot({path:'/workspace/'+name+'37.png'})}
}
await p.route('http://localhost:3000/test',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))
await p.goto('http://localhost:3000/test')
await click('.tip37 button')
await click('.tip37 input')
await click('#resume35')
await menu('Vista','ribbon37')
await click('[data-a=tab371]')
await click('.ribbon37 [data-a=folderAdd]')
await p.fill('#folderName','Primera parte')
await click('.folderList input')
await click('dialog button.primary')
await p.waitForSelector('.chapters details')
await p.fill('h1','La orilla')
assert.equal(await p.innerText('.chapters .current span'),'1. La orilla')
await shot('Cinta')
await click('.ribbon37 [data-a=cork]')
await p.locator('.index37 textarea').first().fill('Ana encuentra una carta entre las rocas.')
await click('.index37 [title=Retrasar]')
await p.locator('.index37 textarea').first().fill('La luz se apaga antes de medianoche.')
await shot('Pizarra')
await close()
await click('.ribbon37 [data-a=mind]')
for(const [i,t] of ['La carta','El secreto del farero'].entries()){
 await click('#addIdea')
 await p.locator('.idea37 textarea').nth(i).fill(t)
}
await p.locator('.idea37 b').last().dragTo(p.locator('.plane37'),{targetPosition:{x:470,y:245}})
for(const el of await p.locator('.idea37 button:first-of-type').all())await el.click()
await shot('Mapa')
await close()
await click('header [data-a=notes341]')
async function checkPanel(){
 for(const [width,height] of [[1915,1008],[1366,768],[1024,720],[820,650]]){
  await p.setViewportSize({width,height})
  await p.waitForTimeout(350)
  const layout=await p.evaluate(()=>{
   const rect=s=>document.querySelector(s).getBoundingClientRect()
   const panel=rect('.refs')
   return [panel.top,rect('.scroll').top,panel.bottom,rect('footer').top,...['#sync','header [data-a=export]'].map(s=>{
    const el=document.querySelector(s),r=rect(s)
    return el.contains(document.elementFromPoint(r.x+r.width/2,r.bottom-4))
   })]
  })


  const [top,start,bottom,end,save,exp]=layout
  assert(Math.abs(top-start)<1&&Math.abs(bottom-end)<1&&save&&exp)
 }
 await p.click('header [data-a=export]')
 await p.waitForSelector('dialog [data-a=docx]')
 await close()
 await p.setViewportSize({width:1420,height:850})
}
await checkPanel()
await click('#addNote341')
await p.setInputFiles('.pictures input','icono.png')
await p.waitForSelector('.thumb37 img')
await save()
const book=db.books[0]
assert.equal(book.map37.edges.length,1)
assert.ok(book.map37.nodes[1].x>200)
assert.equal(book.lists[0][1].synopsis,'Ana encuentra una carta entre las rocas.')
assert.equal(book.index,1)
assert.equal(book.folders[0].name,'Primera parte')
await p.reload()
await click('#resume35')
assert.equal(await p.locator('.tip37').count(),0)
await click('.ribbon37 [data-a=page4]')
await click('.thumb37 button')
await p.waitForSelector('.photo37')
await close()
await click('.ribbon37 [data-a=ribbon37]')
await save()
assert.equal(db.ribbon,false)
await menu('Novela','page0')
if(!await p.locator('.refs').count())await click('header [data-a=notes341]')
await checkPanel()
assert.deepEqual(errors,[])
console.log('Planificación OK')
}finally{await browser.close()}
