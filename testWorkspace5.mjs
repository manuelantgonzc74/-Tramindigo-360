// Prueba de navegación y selección múltiple sobre el editor distribuido.
// SHOTS5 permite regenerar capturas de ejemplo sin acceder a bibliotecas reales.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
try{
 const p=await browser.newPage({viewport:{width:1600,height:1000}})
 p.setDefaultTimeout(6000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const item=(title,body='',folder)=>({title,body,note:'',folder})
 const first='<p>La mañana en que se apagó el faro, las gaviotas volvieron a dormir sobre los tejados. Desde la ventana de su taller, Inés contó siete barcos detenidos a la entrada del puerto.</p><p>Había pasado media vida dibujando aquellas aguas. Conocía la sombra de cada arrecife y el color que tomaba la bahía cuando se acercaba una tormenta. Sin embargo, la isla que acababa de aparecer en el horizonte no figuraba en ninguno de sus mapas.</p><p>—¿También la ves? —preguntó su hermano desde la escalera.</p><p>Inés dobló la carta de navegación y la guardó en el bolsillo de su abrigo. Antes de salir, trazó una pequeña cruz en el cristal empañado.</p>'
 const second='<p>En el muelle, Elías aguardaba con un sobre en la mano. El sello de cera azul llevaba la misma estrella de ocho puntas que adornaba la puerta del faro.</p><p>—La dejaron anoche en la capitanía. Preguntaron por la cartógrafa.</p><p>Inés reconoció la letra de su padre. El papel olía a sal y a madera de cedro, como el camarote del que se había despedido doce inviernos atrás.</p>'
 const titles=['La isla invisible','Una carta azul','La travesía','Las luces del sur','El regreso']
 const ch=titles.map((t,i)=>item(t,[first,second,'<p>El viento cambió al amanecer.</p>'][i],i<3?'a':'b'))
 const book={title:'El mapa de la marea',index:0,goal:60000,lists:[ch,[],[item('Inés Valdés')],[],[item('Cartografía')]],folders:[{id:'a',name:'I · El archipiélago'},{id:'b',name:'II · Mar abierto'}]}
 let db={welcome:false,id:0,books:[book],dark:true,tone:'night',tips:false,auto373:false},rev=0
 await p.exposeFunction('plumaAPI',(_,a,v)=>{
  if(a==='load')return {rev,content:JSON.stringify(db)}
  if(a==='save'){assert.equal(v.rev,rev);db=v.library;return {rev:++rev}}
  if(a==='updates')return 'v5.0.0'
  return true
 })
 const shot=async name=>{
  if(!process.env.SHOTS5)return
  await p.mouse.move(1,1);await p.waitForTimeout(480)
  await p.screenshot({path:process.env.SHOTS5+'/'+name+'.png'})
 }
 const click=s=>p.locator(s).first().click()
 const menu=async(name,key)=>{
  await p.locator('.bar summary').filter({hasText:name}).click()
  await click('.bar [data-a="'+key+'"]')
 }
 await p.route('http://localhost:3000/test',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))
 await p.goto('http://localhost:3000/test');await p.waitForSelector('#text')
 await click('.planTools [data-a=folderAdd]')
 await p.fill('#folderName','El puerto');await p.selectOption('#parent5','0')
 await click('dialog .primary')
 await p.waitForSelector('.chapters details details')
 await p.click('.chapters [data-a=chap0]',{modifiers:['Control']})
 await p.click('.chapters [data-a=chap1]',{modifiers:['Shift']})
 await click('.batchBar5 button')
 assert.equal(await p.innerText('#count5'),'2 seleccionados')
 await p.fill('#custom5','Lectura beta')
 await p.selectOption('#to5','2')
 await shot('organizar');await click('#apply5')
 assert.equal(await p.locator('.chapters details details [data-a^=chap]').count(),2)
 await menu('Novela','batch5');await click('#all5');await click('#open5')
 assert.equal(await p.locator('.tabsBook5 div').count(),5)
 await menu('Vista','tabs5');await p.fill('#query5','isla');await click('.rows5 button')
 await click('#star5');assert.equal(await p.locator('.rows5 div').count(),1)
 await click('.rows5 button:nth-child(2)')
 await shot('escritorio')
 await click('.tabsBook5 button:has-text("Una carta")')
 assert.match(await p.innerText('#text'),/Elías/)
 await click('.tabsBook5 button:has-text("isla")')
 await menu('Vista','split37')
 await click('.top37 button:has-text("Apilar")')
 await p.locator('.top37 input[type=range]').press('ArrowRight')
 assert.equal(await p.locator('.panes37').evaluate(el=>el.style.flexDirection),'column')
 await shot('paralelo');await p.keyboard.press('Escape')
 await menu('Vista','tabs5');await p.fill('#query5','Inés');await click('.rows5 button:nth-child(2)')
 await p.waitForSelector('dialog[open] input');await p.keyboard.press('Escape')
 await click('.tabsBook5 button:has-text("isla")')
 await p.waitForTimeout(1300);await p.reload();await p.waitForSelector('#text')
 assert.deepEqual(db.books[0].lists[0].map(c=>c.title),titles)
 assert.ok(db.books[0].lists[0][0].star5)
 assert.equal(db.books[0].size5,51)
 assert.equal(db.books[0].lists[0][1].stage5,'Lectura beta')
 assert.equal(await p.locator('.tabsBook5 div').count(),6)
 assert.equal(await p.locator('.chapters details details [data-a^=chap]').count(),2)
 for(const width of [390,800,1366]){
  await p.setViewportSize({width,height:768})
  await p.waitForTimeout(200)
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Desbordamiento a '+width)
 }
 assert.deepEqual(errors,[])
 console.log('Carpetas, organización, pestañas, favoritos y división verificados.')
}finally{await browser.close()}
