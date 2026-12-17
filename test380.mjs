// Prueba opciones de maquetación, navegación por páginas enfrentadas y exportación del libro
// impreso.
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
const shot=async(name)=>{if(process.env.CAPTURE)await p.screenshot({path:'manual/'+name+'.png'})}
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
 await context(chapterNode(0),'Estado y etiqueta')
 await p.selectOption('#stage38','3');await p.selectOption('#color38','3')
 await click('dialog .primary')
 await context(chapterNode(0));await shot('Menu38')
 await click('.context38:popover-open button:has-text("Duplicar")')
 assert.equal(await p.locator('.chapters [data-a^=chap]').count(),4)
 await p.keyboard.press('Escape')
 await context(chapterNode(1),'Subir capítulo')
 assert.match(await p.innerText(chapterNode(0)),/copia/)
 await context(chapterNode(0),'Enviar a la papelera')
 await click('.bin38');await click('[data-restore]')
 await context(group(0),'Enviar carpeta y capítulos a la papelera')
 await click('.bin38');await p.waitForTimeout(350);await shot('Bin38');await click('[data-bin]')
 assert.equal(await p.locator('.chapters [data-a^=chap]').count(),4)
 await p.dragAndDrop(chapterNode(0),group(1))
 assert.equal(await p.locator('[data-folder="1"] [data-a^=chap]').count(),2)
 await p.dragAndDrop(group(1),group(0))
 assert.match(await p.innerText(group(0)),/Segunda/)
 await p.dragAndDrop('.bar > [data-a=theme]','.bar > [data-a=voice373]')
 await p.dragAndDrop('.bar summary:has-text("Ayuda")','.bar summary:has-text("Vista")')
 await p.dragAndDrop('[data-a=tab371]','[data-a=tab370]')
 await p.dragAndDrop('.ribbon37 [data-a=export]','.ribbon37 [data-a=new]')
 await p.waitForTimeout(1300)
 assert(db.toolbar38?.quick&&db.toolbar38?.menus&&db.toolbar38?.tabs&&db.toolbar38?.tab370)
 await p.reload()
 await p.waitForSelector('#text')
 assert.equal(await p.locator('.bar > button').nth(1).getAttribute('data-a'),'theme')
 assert.equal(await p.locator('.ribbon37 [data-a^=tab]').first().getAttribute('data-a'),'tab371')
 assert.equal(await p.locator('.chapters .badge38').count(),2)
 await p.getByText('Archivo',{exact:true}).first().click()
 await click('[data-a=print38]')
 await p.waitForSelector('#pdf38:enabled')
 await p.fill('#writer38','Inés del Valle')
 await p.waitForSelector('#pdf38:enabled')
 await click('#pair38');await click('#next38')
 await p.waitForTimeout(400);await shot('Print38')
 const result=p.waitForEvent('download')
 await click('#pdf38')
 const file=await result
 const {PDFDocument}=await import('pdf-lib')
 await file.saveAs((process.env.TMPDIR||process.cwd())+'/book38.pdf')
 const pdf=await PDFDocument.load((await import('node:fs')).readFileSync(await file.path()))
 assert.equal(pdf.getPageCount(),9)
 assert(Math.abs(pdf.getPage(0).getWidth()-148*72/25.4)<.1)
 await p.uncheck('#right38')
 await p.uncheck('[data-include="1"]')
 await p.waitForSelector('#pdf38:enabled')
 assert.match(await p.innerText('#folio38'),/de 4/)
 await p.keyboard.press('Escape')
 await p.getByText('Vista',{exact:true}).first().click()
 await click('[data-a=reset38]')
 assert.equal(await p.locator('.bar > button').nth(1).getAttribute('data-a'),'voice373')
 await p.locator('#text').fill('El río se acercaba a la orilla. '.repeat(1800)+'Fin del manuscrito.')
 await p.getByText('Archivo',{exact:true}).first().click()
 await click('[data-a=print38]')
 await p.selectOption('#face38',{index:1})
 await p.selectOption('#size38',{index:1})
 await p.waitForSelector('#pdf38:enabled')
 const more=p.waitForEvent('download',{timeout:30000})
 await click('#pdf38')
 const output=await more
 const long=await PDFDocument.load((await import('node:fs')).readFileSync(await output.path()))
 assert(long.getPageCount()>25)
 assert(Math.abs(long.getPage(0).getWidth()-432)<0.001)
 await output.saveAs((process.env.TMPDIR||process.cwd())+'/long38.pdf')
 assert.deepEqual(errors,[])
 console.log('3.8 OK')
}finally{await browser.close()}
