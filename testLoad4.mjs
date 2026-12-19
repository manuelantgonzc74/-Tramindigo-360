// Mide la respuesta del editor con mil capítulos y verifica que al guardar se conserven la edición
// y el resto de capítulos.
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
await p.route('http://localhost:3000/test',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))
p.setDefaultTimeout(60000)
for(const total of [40000,100000,250000,500000,1500000]){
const b=db.books[0]
b.lists[0]=Array.from({length:1000},(_,i)=>chapter('Capítulo '+i,'<p>'+'casa '.repeat(total/1000)+'</p>'))
for(const [id,n] of [[2,2000],[3,500]])b.lists[id]=Array.from({length:n},(_,i)=>chapter('Ficha '+i,'Descripción'))
const start=Date.now()
await p.goto('http://localhost:3000/test')
await p.locator('[contenteditable=true]:visible').last().click()
await p.keyboard.type('prueba')
const old=rev
await save()
for(let i=0;i<100&&old===rev;i++)await p.waitForTimeout(200)
assert.ok(rev>old)
assert.ok(db.books[0].lists[0][0].body.includes('prueba'))
assert.equal(db.books[0].lists[0].length,1000)
console.log(total,Date.now()-start)
}
assert.deepEqual(errors,[])
}finally{await browser.close()}
