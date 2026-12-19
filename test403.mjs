// Comprueba los objetivos individuales de escritura y su relación con los capítulos del proyecto.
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
db.tips=false;db.ribbon=true;db.auto373=false
const book=db.books[0]
book.folders=[{id:'f1',name:'Primera parte'},{id:'f2',name:'Segunda parte'}]
book.lists[0][0].folder='f1'
book.lists[0][1].folder='f2'
book.lists[0][0].body='<p>«Hoy es miércoles», dijo Inés. ¿Cuándo llegará el barco?</p><p>El cielo amaneció despejado. La brisa trajo consigo el rumor de las olas.</p>'
book.lists[0].push(chapter('La carta','<p>El último mensaje.</p>'))
const shot=async(name)=>{await p.waitForTimeout(420);if(process.env.CAPTURE)await p.screenshot({path:'manual/'+name+'.png'})}
const click=s=>p.locator(s).first().click()
const chapterNode=i=>'.chapters [data-a=chap'+i+']'
const group=i=>'.chapters [data-folder="'+i+'"] summary'
const context=async(sel,name)=>{
 await p.click(sel,{button:'right'})
 if(name)await p.locator('.context38:popover-open').getByText(name,{exact:true}).click()
}
p.setDefaultTimeout(9000)
try{
 await p.route('http://localhost:3000/test',r=>r.fulfill({path:process.env.WIN38||'editor.html',contentType:'text/html'}))
 await p.goto('http://localhost:3000/test')
 await p.waitForSelector('#text')
 const label=()=>p.innerText('#chapterGoal')
 assert.equal(await label(),'Meta del capítulo')
 await click('#chapterGoal')
 for(const n of ['0','-1','2.5','10000000']){
   await p.fill('#wordGoal',n)
   assert.equal(await p.locator('#wordGoal').evaluate(x=>x.checkValidity()),false)
 }
 await p.fill('#wordGoal','1500')
 await click('dialog .primary')
 assert.match(await label(),/Faltan/)
 await p.fill('#text','Una noche de verano')
 assert.match(await label(),/1.496/)
 await p.waitForTimeout(600)
 if(process.env.CAPTURE)await p.screenshot({path:'/workspace/Objetivo-capitulo.png'})
 await context(chapterNode(1),'Objetivo del capítulo…')
 await p.fill('#wordGoal','2')
 await click('dialog .primary')
 assert.match(await label(),/1.496/)
 await click(chapterNode(1))
 assert.match(await label(),/alcanzada/)
 await p.fill('#text','Una')
 assert.match(await label(),/Falta 1$/)
 await p.getByText('Vista',{exact:true}).first().click()
 await click('[data-a=split37]:visible')
 assert.match(await p.locator('.sheet37 small').first().innerText(),/Falta 1/i)
 await p.locator('.sheet37 [contenteditable]').first().fill('Dos palabras')
 assert.match(await p.locator('.sheet37 small').first().innerText(),/alcanzada/i)
 await p.click('.top37 button')
 await click('[data-a=new]:visible')
 await p.fill('#new38','El regreso')
 await p.fill('#target401','300')
 await click('dialog .primary')
 assert.match(await label(),/300/)
 await p.keyboard.press('Control+s')
 await p.waitForTimeout(1200)
 assert.equal(db.books[0].goal,5000)
 assert.equal(db.books[0].lists[0].find(x=>x.title==='El regreso').wordGoal,300)
 await p.reload()
 await p.waitForSelector('#chapterGoal')
 assert.match(await label(),/300/)
 await context('.chapters .current','Subir capítulo')
 assert.equal(await label().then(s=>s.includes('300')),true)
 await p.setViewportSize({width:960,height:660})
 await p.getByText('Novela',{exact:true}).first().click()
 await click('[data-a=goalChapter]:visible')
 await click('#clearGoal')
 assert.equal(await label(),'Meta del capítulo')
 assert.deepEqual(errors,[])
 console.log('Metas por capítulo OK')
}finally{await browser.close()}
