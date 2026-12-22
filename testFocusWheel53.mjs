// SPDX-License-Identifier: GPL-3.0-only
// Rueda sobre un manuscrito largo y retorno con Esc. Simula la plataforma
// para recorrer las dos rutas de UI. No sustituye la prueba en Windows real.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
try{
 for(const platform of ['Win32','Linux x86_64']){
  const p=await browser.newPage({viewport:{width:1280,height:730}})
  await p.addInitScript(value=>Object.defineProperty(navigator,'platform',{get:()=>value}),platform)
  const errors=[],requests=[]
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('dialog',dlg=>dlg.dismiss())
  const c={title:'Luz',body:'<p>Una isla en el horizonte.</p>'.repeat(360),note:''}
  const db={id:0,tips:false,welcome:false,books:[{index:0,title:'Puerto',goal:40000,lists:[[c],[],[],[],[]]}]}
  let rev=0,fail=false
  await p.exposeFunction('plumaAPI',(_,a,data)=>{
   if(a==='load')return {rev,content:JSON.stringify(db)}
   if(a==='save')return {rev:++rev}
   if(a==='docRecent')return []
   if(a==='projectInfo')return {documents:true}
   if(a==='updatePrefs501')return {auto:false}
   if(a==='pending4')return false
   if(a==='fullscreen'){requests.push(data.on);return !fail}
   return true
  })
  const url='http://localhost:3000/editor'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:process.env.TEST_HTML||'editor.html',contentType:'text/html'}):r.abort())
  await p.goto(url)
  await p.waitForSelector('#text')
  await p.waitForTimeout(700)
  await p.evaluate(()=>{
   const editor=document.querySelector('#text'),n=editor.querySelector('p').firstChild
   editor.focus()
   getSelection().setBaseAndExtent(n,0,n,8)
   window.points=[]
   addEventListener('pointermove',e=>window.points.push([e.clientX,e.clientY]))
  })
  const start=await p.innerText('#text')
  const scroll=()=>p.locator('#app .scroll').evaluate(e=>e.scrollTop)
  const fire=opts=>p.locator('#text').evaluate((node,opt)=>{
    const ev=new WheelEvent('wheel',{deltaY:75,bubbles:true,cancelable:true,...opt})
    node.dispatchEvent(ev)
    return ev.defaultPrevented
  },opts)
  assert.equal(await fire({}),false)
  for(let j=0;j<2;j++){
   await p.keyboard.press('F8')
   await p.waitForSelector('#app.focus #text')
   await p.waitForTimeout(450)
   await p.mouse.move(520,333)
   const y=await scroll()
   await p.mouse.wheel(0,355)
   await p.waitForFunction(y=>document.querySelector('.scroll').scrollTop>y,y)
   await p.mouse.move(840,275,{steps:4})
   assert.deepEqual(await p.evaluate(()=>window.points.at(-1)),[840,275])
   const high=await scroll()
   await p.mouse.wheel(0,-200)
   await p.waitForFunction(y=>document.querySelector('.scroll').scrollTop<y,high)
   await p.waitForTimeout(330)
   for(const test of [{ctrlKey:true},{shiftKey:true},{metaKey:true},{altKey:true},{deltaX:10},{cancelable:false}])assert.equal(await fire(test),false)
   const expected=platform==='Win32'&&!process.env.BASELINE
   const top=await scroll()
   assert.equal(await fire({}),expected)
   assert.equal((await scroll())-top,expected?75:0)
   for(const deltaMode of [1,2])assert.equal(await fire({deltaMode,deltaY:1}),expected)
   for(let n=0;n<7;n++)await p.mouse.wheel(0,92)
   await p.mouse.move(572,420)
   assert.deepEqual(await p.evaluate(()=>window.points.at(-1)),[572,420])
   assert.equal(await p.evaluate(()=>getSelection().toString()),'Una isla')
   await p.keyboard.press('Escape')
   await p.waitForSelector('#app:not(.focus) #text')
   assert.equal(await fire({}),false)
   assert.equal(await p.innerText('#text'),start)
  }
  assert.deepEqual(requests,[true,false,true,false])
  fail=true
  await p.keyboard.press('F8');await p.waitForTimeout(300)
  assert.equal(await p.locator('#app.focus').count(),0)
  assert.equal(await fire({}),false)
  assert.deepEqual(errors,[])
  console.log(platform,'OK')
  await p.close()
 }
}finally{await browser.close()}
