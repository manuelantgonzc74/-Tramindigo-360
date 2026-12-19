// Comprueba la numeración personalizada al elegir carpeta y posición y su presentación en la vista
// previa.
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
 await context(chapterNode(2),'Cambiar número…')
 await p.fill('#num401','4')
 await p.check('#print401')
 await shot('Renumerar')
 await click('dialog .primary')
 assert.match(await p.innerText(chapterNode(2)),/4\. La carta/)
 await click('[data-a=new]:visible')
 await p.fill('#new38','El último faro')
 await p.fill('#num401','12')
 await p.selectOption('#folder401','-2')
 await p.fill('#name401','Tercera parte')
 await shot('Crear')
 await click('dialog .primary')
 assert.match(await p.innerText('article section small'),/12/)
 await context(group(2),'Añadir capítulo')
 assert.equal(await p.inputValue('#folder401'),'2')
 await p.fill('#new38','El regreso')
 await p.fill('#num401','11')
 await click('dialog .primary')
 await p.waitForTimeout(1350)
 const saved=db.books[0]
 assert.deepEqual(saved.lists[0].map(c=>c.number401||0),[0,0,4,11,12])
 assert.equal(saved.lists[0][3].folder,saved.folders[2].id)
 await p.reload()
 await p.waitForSelector('#text')
 assert.match(await p.innerText('article section small'),/11/)
 await shot('Resultado')
 await p.getByText('Archivo',{exact:true}).first().click()
 await click('[data-a=export]:visible')
 const download=p.waitForEvent('download')
 await click('[data-a=epub]')
 const file=await download
 const {unzipSync,strFromU8}=await import('fflate')
 const zip=unzipSync((await import('node:fs')).readFileSync(await file.path()))
 assert.match(strFromU8(zip['nav.xhtml']),/Capítulo 11 · El regreso/)
 await context(chapterNode(3),'Cambiar número…')
 await p.fill('#num401','12')
 assert.match(await p.innerText('#preview401'),/repetirá/)
 await p.check('#next401')
 await click('dialog .primary')
 assert.match(await p.innerText(chapterNode(4)),/13\./)
 await context(chapterNode(3),'Cambiar número…')
 await p.fill('#num401','')
 await p.check('#next401')
 await click('dialog .primary')
 assert.match(await p.innerText(chapterNode(4)),/5\./)
 await context(chapterNode(4),'Cambiar número…')
 await p.fill('#at401','4')
 await click('dialog .primary')
 assert.match(await p.innerText(chapterNode(3)),/El último faro/)
 assert.deepEqual(errors,[])
 console.log('4.0.1 OK')
}finally{await browser.close()}
