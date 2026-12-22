// SPDX-License-Identifier: GPL-3.0-only
// Prueba desechable de la ventana WebView2 compilada en un runner Windows.
// El puerto de prueba solo se habilita aquí y nunca en los archivos publicados.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {chromium} from 'playwright'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {setTimeout as sleep} from 'node:timers/promises'
assert.equal(process.platform,'win32')
assert.equal(process.env.RUNNER_ENVIRONMENT,'github-hosted')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'Tramindigo-Test-'))
const app=spawn(path.resolve('Tramindigo.exe'),[],{env:{...process.env,LOCALAPPDATA:dir,WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS:'--remote-debugging-address=127.0.0.1 --remote-debugging-port=0'}})
let browser
try{
 let port
 for(let i=0;i<160&&!port;i++){
  await sleep(250)
  const file=fs.readdirSync(dir,{recursive:true}).find(k=>path.basename(k)==='DevToolsActivePort')
  if(file)port=Number(fs.readFileSync(path.join(dir,file),'utf8').split('\n')[0])
 }
 assert.ok(Number.isInteger(port)&&port>0&&port<65536,'WebView2 no inició el canal temporal')
 browser=await chromium.connectOverCDP('http://127.0.0.1:'+port,{timeout:20000})
 const c=browser.contexts()[0],p=c.pages()[0]||await c.waitForEvent('page',{timeout:10000})
 p.setDefaultTimeout(12000)
 await p.waitForSelector('#text')
 await p.waitForSelector('#splash45',{state:'detached'})
 if(await p.isVisible('#resume35'))await p.click('#resume35')
 assert.equal(await p.evaluate(()=>navigator.platform),'Win32')
 await p.locator('#text').fill('La luz de la isla. '.repeat(1200))
 await p.waitForTimeout(1400)
 await p.evaluate(()=>{
  const e=document.querySelector('#text')
  e.focus()
  const n=document.createTreeWalker(e,NodeFilter.SHOW_TEXT).nextNode()
  getSelection().setBaseAndExtent(n,0,n,6)
  e.closest('.scroll').scrollTop=0
  window.coords53=[]
  document.addEventListener('pointermove',ev=>{window.coords53=[ev.clientX,ev.clientY]})
  document.addEventListener('wheel',ev=>{window.wheel53=ev.defaultPrevented})
 })
 const text=await p.innerText('#text')
 const get=()=>p.locator('#app .scroll').evaluate(e=>e.scrollTop)
 for(let i=0;i<3;i++){
  await p.keyboard.press('F8')
  await p.waitForSelector('#app.focus #text')
  await p.waitForTimeout(700)
  const dimensions=await p.evaluate(()=>[innerWidth,innerHeight])
  const x=Math.floor(dimensions[0]/2),y=Math.floor(dimensions[1]/2)
  await p.mouse.move(x,y)
  const y0=await get()
  await p.mouse.wheel(0,480)
  await p.waitForFunction(y=>document.querySelector('#app .scroll').scrollTop>y,y0)
  assert.equal(await p.evaluate(()=>window.wheel53),true)
  const far=await get()
  await p.mouse.wheel(0,-240)
  await p.waitForFunction(y=>document.querySelector('#app .scroll').scrollTop<y,far)
  for(let j=0;j<10;j++)await p.mouse.wheel(0,80)
  await p.mouse.move(x+131,y+54,{steps:6})
  await p.waitForFunction(([a,b])=>Math.abs(window.coords53[0]-a)<2&&Math.abs(window.coords53[1]-b)<2,[x+131,y+54])
  await p.mouse.move(x,24,{steps:5})
  await p.waitForSelector('#exitFocus.shown')
  assert.equal(await p.evaluate(()=>getSelection().toString()),'La luz')
  const end=await get()
  await p.keyboard.press('Escape')
  await p.waitForSelector('#app:not(.focus) #text')
  assert.equal(await p.innerText('#text'),text)
  console.log('WebView2 OK, F8, rueda, movimiento, selección y Esc',i+1,dimensions,y0,far,end)
 }
}finally{
 if(browser)await browser.close()
 app.kill()
}
