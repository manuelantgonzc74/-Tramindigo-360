// SPDX-License-Identifier: GPL-3.0-only
// Prueba el editor compilado con un escritorio simulado y el reloj de Playwright.
// Las respuestas cambian en memoria. Ninguna prueba depende de la versión pública
// de GitHub ni transmite los textos del manuscrito a un servicio de actualización.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
try{
 const p=await browser.newPage({viewport:{width:1366,height:820}})
 p.setDefaultTimeout(10000)
 const errors=[],external=[],unexpected=[],requests=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',async dlg=>{errors.push(dlg.message());await dlg.dismiss()})
 const manuscript='La última luz del puerto.'
 const chapter={title:'El regreso',body:'<p>'+manuscript+'</p>',note:''}
 let db={id:0,welcome:false,tips:false,books:[{index:0,title:'Mareas',goal:80000,lists:[[chapter],[],[],[],[]]}]}
 let rev=0,auto=null,readFailure=false,saveFailure=false,reads=0,starts=0,polls=0,opens=0
 const ready=tag=>({state:'ready',tag})
 let reply=ready('v5.0.3')
 await p.clock.install()
 await p.exposeFunction('plumaAPI',(_,action,payload)=>{
  if(['stableStart501','stablePoll501','openReleases471','updatePrefs501','saveUpdatePrefs501'].includes(action))
   requests.push({action,payload})
  switch(action){
   case 'load':return {rev,content:JSON.stringify(db)}
   case 'save':db=payload.library;return {rev:++rev}
   case 'projectInfo':return {documents:true}
   case 'docRecent':return []
   case 'pending4':return false
   case 'updatePrefs501':reads++;if(readFailure)throw Error('Preferencias no disponibles');return {auto}
   case 'saveUpdatePrefs501':if(saveFailure)throw Error('Sin espacio');auto=payload.auto;return true
   case 'stableStart501':starts++;return true
   case 'stablePoll501':polls++;return reply
   case 'openReleases471':opens++;return true
   case 'updates':case 'stableInfo':case 'downloadUpdate':case 'updateStatus':case 'installUpdate':
    unexpected.push(action);throw Error('Acción ajena al canal de escritorio')
   default:return true
  }
 })
 const url='http://localhost:3000/editor'
 await p.route('**/*',route=>{
  const target=route.request().url()
  if(target===url)return route.fulfill({path:'editor.html',contentType:'text/html'})
  external.push(target);return route.abort()
 })
 const wait=async (condition,message)=>{
  for(let i=0;i<200;i++){if(condition())return;await p.waitForTimeout(30)}
  assert.fail(message)
 }
 const load=async()=>{
  const n=reads
  await p.goto(url)
  await p.waitForSelector('#text')
  await wait(()=>reads>n,'No se cargó la preferencia del equipo')
  await p.waitForSelector('#splash45',{state:'detached'})
 }
 const open=async()=>{
  await p.locator('.bar summary').filter({hasText:'Ayuda'}).click()
  await p.click('.bar [data-a=updates37]')
  await p.waitForSelector('#stable4')
 }
 const close=async()=>{await p.keyboard.press('Escape');await p.waitForSelector('#stable4',{state:'hidden'})}
 const manual=async(response,expected)=>{
  reply=response
  const n=starts
  await p.click('#stable4')
  await wait(()=>starts>n,'No se inició la consulta manual')
  await p.waitForSelector('#stable4:enabled')
  assert.equal(starts,n+1)
  assert.match(await p.innerText('#release4'),expected)
 }
 // La llamada inicial ocurre al finalizar el arranque. El aviso no altera
 // el manuscrito y no abre el navegador hasta que el escritor lo solicita.
 await load()
 assert.equal(starts,0)
 await p.locator('#text').focus()
 await p.clock.fastForward(13000)
 await p.waitForSelector('#notice501')
 assert.equal(starts,1)
 assert.ok(await p.locator('#text').evaluate(el=>el===document.activeElement))
 assert.match(await p.innerText('#notice501'),/5\.0\.3/)
 assert.equal(opens,0)
 await p.click('#later501')
 await p.waitForSelector('#notice501',{state:'hidden'})
 reply=ready('v5.10.0')
 await p.clock.fastForward(23*3600000)
 assert.equal(starts,1)
 await p.clock.fastForward(3600000+1000)
 await p.waitForSelector('#notice501')
 assert.equal(starts,2)
 assert.equal(await p.locator('#notice501').count(),1)
 assert.match(await p.innerText('#notice501'),/5\.10\.0/)
 // Un aviso sin descartar se actualiza en la siguiente comprobación,
 // manteniendo una sola notificación y el foco del escritor.
 reply=ready('v6.0.1')
 await p.locator('#text').focus()
 await p.clock.fastForward(86401000)
 await p.waitForSelector('#notice501:has-text("6.0.1")')
 assert.equal(starts,3)
 assert.equal(await p.locator('#notice501').count(),1)
 assert.ok(await p.locator('#text').evaluate(el=>el===document.activeElement))
 await p.click('#see501')
 await p.waitForSelector('#stable4')
 assert.ok(await p.isChecked('#auto501'))
 await p.uncheck('#auto501')
 await wait(()=>auto===false,'No se guardó la desactivación')
 await close()
 await load()
 const disabled=starts
 await p.clock.fastForward(13000)
 await p.clock.fastForward(86401000)
 await p.waitForTimeout(200)
 assert.equal(starts,disabled)
 await open()
 assert.equal(await p.isChecked('#auto501'),false)
 // Con las consultas de fondo desactivadas, comprobar a petición sigue
 // funcionando sin descargar ni instalar nada.
 await manual({state:'error'},/No se pudo consultar/)
 await manual(ready('v5.0.2'),/Tienes la última versión estable/)
 await manual(ready('v6.0.0'),/Disponible.*6\.0\.0/)
 await manual(ready('v8.0.1-beta'),/No se pudo consultar/)
 await p.click('#openReleases471')
 await wait(()=>opens===1,'No se abrió la página oficial')
 // Una respuesta tardía no debe reabrir un diálogo cerrado o suplantar uno nuevo.
 reply={state:'pending'}
 const before=starts,priorPoll=polls
 await p.click('#stable4')
 await wait(()=>polls>priorPoll,'Falta el sondeo de estado')
 assert.ok(await p.isDisabled('#stable4'))
 await p.locator('#stable4').evaluate(el=>el.click())
 assert.equal(starts,before+1)
 await close()
 reply=ready('v7.1.2')
 await p.clock.fastForward(3000)
 await p.waitForTimeout(350)
 assert.equal(await p.locator('dialog[open],#notice501:visible').count(),0)
 await open()
 await manual(ready('v5.0.3'),/Disponible.*5\.0\.3/)
 for(const width of [390,768,1280]){
  await p.setViewportSize({width,height:740})
  await p.waitForTimeout(180)
  assert.ok(await p.locator('#stable4').evaluate(el=>{
   const d=el.closest('dialog')
   return d.scrollWidth<=d.clientWidth+1&&d.getBoundingClientRect().right<=innerWidth+1
  }),'El diálogo desborda el ancho de '+width+' px')
 }
 // El límite temporal se prueba con un sondeo sin fin. Un reintento
 // posterior debe seguir siendo posible sin reiniciar el editor.
 reply={state:'pending'}
 const oldPoll=polls
 await p.click('#stable4')
 await wait(()=>polls>oldPoll,'No se ha iniciado la consulta para el límite de espera')
 await p.clock.fastForward(19000)
 await p.waitForSelector('#stable4:enabled')
 assert.match(await p.innerText('#release4'),/No se pudo consultar/)
 await manual(ready('v5.0.2'),/Tienes la última versión estable/)
 // Si guardar la preferencia falla, la interfaz refleja el valor anterior.
 saveFailure=true
 await p.click('#auto501')
 await p.waitForSelector('#prefStatus501:has-text("No se pudo guardar")')
 assert.equal(await p.isChecked('#auto501'),false)
 assert.equal(auto,false)
 saveFailure=false
 await p.check('#auto501')
 await wait(()=>auto===true,'No se guardó la activación')
 await close()
 await load()
 await open()
 assert.ok(await p.isChecked('#auto501'))
 await close()
 // El aviso de fondo espera mientras hay otro cuadro abierto.
 const n=starts
 reply=ready('v6.2.1')
 await p.click('.brand')
 await p.waitForSelector('dialog[open] .identity')
 await p.clock.fastForward(13000)
 await wait(()=>starts===n+1,'No se programó la consulta después de activar')
 await p.waitForTimeout(120)
 assert.equal(await p.locator('#notice501').count(),0)
 await p.keyboard.press('Escape')
 await p.waitForSelector('dialog[open]',{state:'hidden'})
 await p.clock.fastForward(2500)
 await p.waitForSelector('#notice501:has-text("6.2.1")')
 await p.click('#later501')
 // Una preferencia del escritorio aún sin definir respeta el rechazo anterior.
 db.auto373=false;auto=null
 await load()
 const previous=starts
 await p.clock.fastForward(13000)
 await p.waitForTimeout(180)
 assert.equal(starts,previous)
 await open()
 assert.equal(await p.isChecked('#auto501'),false)
 await close()
 // La imposibilidad de leer el ajuste evita iniciar conexiones en segundo plano.
 readFailure=true;db.auto373=true
 await load()
 await p.clock.fastForward(13000)
 await p.waitForTimeout(180)
 assert.equal(starts,previous)
 await open()
 await p.waitForSelector('#prefStatus501:has-text("No se pudo leer")')
 assert.equal(await p.isChecked('#auto501'),false)
 await close()
 assert.equal(await p.innerText('#text'),manuscript)
 assert.equal(opens,1)
 for(const {action,payload} of requests){
  if(action==='saveUpdatePrefs501'){assert.equal(typeof payload.auto,'boolean');assert.deepEqual(Object.keys(payload),['auto'])}
  else assert.deepEqual(payload,{},action)
 }
 assert.deepEqual(errors,[])
 assert.deepEqual(external,[])
 assert.deepEqual(unexpected,[])
 console.log('Comprobaciones de escritorio, periodicidad, avisos, preferencias y privacidad verificadas.')
}finally{await browser.close()}
