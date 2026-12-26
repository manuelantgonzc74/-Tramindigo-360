// SPDX-License-Identifier: GPL-3.0-only
// El perfil y los dos archivos son de prueba. La apertura externa se simula en
// el mismo puente que usan Windows y Electron, sin tocar una novela del autor.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
 const page=await browser.newPage({viewport:{width:1280,height:820}})
 const errors=[],fail=[]
 const check=(ok,label)=>{if(!ok)fail.push(label)}
 page.setDefaultTimeout(10000)
 page.on('pageerror',err=>errors.push(err.message))
 page.on('dialog',async dlg=>{if(dlg.type()==='confirm')return dlg.accept();errors.push(dlg.message());await dlg.dismiss()})
 const item=(title,body)=>({title,body,note:''})
 const ch={...item('Uno','<p><b>Sol</b>ana caminó. <i>Sol</i> salió. El para<b>sol</b>.</p>'),number401:7,synopsis:'La llave de bronce'}
 const actor={...item('Ana','Cartógrafa'),traits:['','','','','','Creció en Terranova']}
 const novel={title:'Mareas',goal:100000,index:0,lists:[[ch,item('Dos','<p>Alba</p>')],[],[actor],[],[]]}
 let db={id:0,welcome:false,tips:false,ribbon:false,dark:false,books:[novel],seconds4:25}
 let rev=0,as=0,pending=false,opened=0
 // Retener una escritura permite reproducir una segunda edición durante
 // el guardado sin depender de la velocidad del disco de cada equipo.
 let hold=false,started,release
 const startedWriting=new Promise(resolve=>started=resolve)
 const resumeWriting=new Promise(resolve=>release=resolve)
 const writes=[]
 const files=[]
 await page.exposeFunction('plumaAPI',(_,a,v)=>{
  if(a==='load')return {rev,content:JSON.stringify(db)}
  if(a==='save'){db=v.library;return {rev:++rev}}
  if(a==='docRecent')return []
  if(a==='projectInfo')return {documents:true}
  if(a==='pending4'){const value=pending;pending=false;return value}
  if(a==='docChoose'){opened++;return {path:'externo.tramindigo'}}
  if(a==='docRead')return {hash:'prueba',library:{id:0,books:[novel]}}
  if(a==='docAs'){files[++as]=v.library;return {path:as+'.tramindigo'}}
  if(a==='docWrite'){
   files[as]=v.library
   if(hold){
    writes.push(v.library.books[0].lists[0][0].body)
    started()
    return resumeWriting
   }
   return true
  }
  if(a==='updatePrefs501')return {auto:false}
  return true
 })
 await page.route('**/*',r=>r.fulfill({path:process.env.EDITOR_HTML||'editor.html',contentType:'text/html'}))
 await page.goto('http://localhost:3000/')
 await page.waitForSelector('#text')
 const menu=async(name,key)=>{
  await page.locator('.bar summary').filter({hasText:name}).click()
  await page.locator('.bar [data-a="'+key+'"]:visible').first().click()
 }
 const saveAs=async i=>{
  await page.keyboard.press('Control+Shift+s')
  await page.waitForFunction(i=>document.title.startsWith(i+'.tramindigo')&&!document.querySelector('#app').inert,i)
 }
 await saveAs(1)
 await page.locator('.bar [data-a=theme]:visible').first().click()
 assert(await page.locator('html.night').count())
 await saveAs(2)
 check(await page.locator('html.night').count()&&db.dark,'Guardar como perdió el tema')
 for(const [term,name] of [['Terranova','Ana'],['bronce','Uno']]){
  await page.keyboard.press('Control+k')
  await page.fill('#body53 input',term)
  check((await page.innerText('#body53')).includes(name),'Búsqueda omitió '+term)
  await page.keyboard.press('Escape')
 }
 await menu('Herramientas','replace37')
 await page.fill('#search37','Sol')
 await page.fill('#sub37','Luz')
 await page.check('#whole37')
 await page.click('dialog .primary')
 check((await page.innerHTML('#text'))===ch.body.replace('<i>Sol','<i>Luz'),'Reemplazo dentro de palabra con formato')
 await menu('Vista','split37')
 check((await page.innerText('.panes37 select:first-of-type >> nth=0')).startsWith('7 ·'),'Número incorrecto en paralelo')
 pending=true
 await page.waitForTimeout(1950)
 check(!opened,'Cambio externo con el editor paralelo activo')
 await page.locator('.sheet37 [contenteditable]').first().fill('Edición en paralelo')
 await page.click('.top37 button')
 await page.waitForFunction(()=>document.title.startsWith('externo.'))
 check(files[2].books[0].lists[0][0].body.includes('Edición en paralelo'),'Edición en paralelo perdida al cambiar de archivo')
 hold=true
 await page.fill('#text','Primera edición')
 const firstHTML=await page.innerHTML('#text')
 await page.keyboard.press('F5')
 await Promise.race([startedWriting,page.waitForTimeout(3000)])
 assert.equal(writes.length,1)
 await page.fill('#text','Segunda edición')
 const secondHTML=await page.innerHTML('#text')
 release(true)
 // La segunda edición ya tiene un temporizador de 25 segundos. Programar
 // otro de 150 ms adelantaría el guardado y dejaría activo el primero.
 await page.waitForTimeout(600)
 check(writes.length===1,'Temporizador duplicado de autoguardado')
 await page.keyboard.press('Control+s')
 await page.waitForFunction(()=>!document.querySelector('#app').inert&&document.querySelector('#sync').textContent.includes('.tramindigo'))
 assert.deepEqual(writes,[firstHTML,secondHTML])
 assert.deepEqual(errors,[])
 assert.deepEqual(fail,[])
 console.log('OK guardado, búsqueda, sustitución y edición en paralelo')
}finally{await browser.close()}
