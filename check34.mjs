// Prueba la configuración de ambientes, la carga de audio y los controles del mezclador en
// Chromium.
import fs from "node:fs";let custom
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium'})
try{
const p=await browser.newPage();p.setDefaultTimeout(5000)
let data=null,errors=[],manual=false
const modes=[]
p.on('pageerror',e=>{console.log(e);errors.push(e)})
await p.exposeFunction('plumaAPI',(_,a,v)=>{
if(a==='getAudio')return v.key.startsWith('user-')?custom:fs.readFileSync('ambient/'+v.key+'.ogg').toString('base64');if(a==='addAudio'){custom=v.data;return 'user-'+'a'.repeat(64)}
if(a==='fullscreen')modes.push(v.on)
 if(a==='load')return {rev:0,content:data}
 if(a==='save'){data=JSON.stringify(v.library);return {rev:v.rev+1}}
 if(a==='manual')manual=true
 return true
})
await p.route('http://localhost:3000/test',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))
await p.addInitScript(()=>{window.srcs=[];const create=AudioContext.prototype.createBufferSource;AudioContext.prototype.createBufferSource=function(){const s=create.call(this);window.srcs.push(s);return s}})
await p.goto('http://localhost:3000/test');await p.click('#resume35');
const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click()
const menu=async(t,a)=>{await p.getByText(t,{exact:true}).first().click();await click('v3'+a)}
const submit=()=>p.click('.primary')
const close=()=>p.click('dialog [data-a=close]')
await p.waitForSelector('#text')
await click('ambience')
await p.selectOption('#preset34','p0')
await p.waitForFunction(()=>srcs.length>=3)
assert(await p.evaluate(()=>srcs.every(s=>s.loop&&s.context.state==='running'&&s.buffer.duration>10&&s.buffer.getChannelData(0).some(v=>Math.abs(v)>.05))))
await p.waitForTimeout(400)
await p.mouse.move(0,0);await p.screenshot({path:'manual/mix34.png'})
await p.fill('#name34','Mi café');await p.click('#save34')
await p.click('#clear34');await p.selectOption('#preset34','f0')
assert.equal(await p.inputValue('[data-level="rain"]'),'65')
await p.setInputFiles('#file34','ambient/train.ogg')
await p.waitForSelector('[data-delete]')
await p.fill('#minutes34','1');await p.click('#sleep34')
await p.evaluate(()=>{const now=Date.now();Date.now=()=>now+61000})
await p.waitForFunction(()=>document.querySelector('#play34').innerText==='Reproducir')
await p.check('#sync34');await close()
await click('timer');await p.click('dialog .primary')
await p.waitForSelector('.bar > .live34')
await p.keyboard.press('F8');await p.keyboard.press('Control+Shift+M')
await p.waitForSelector('#mix34');await close();await p.keyboard.press('Escape')
await click('timer');await click('pause')
await p.waitForFunction(()=>!document.querySelector('.bar > .live34'))
await click('timer');await click('pause');await p.waitForSelector('.bar > .live34');await click('timer');await click('stopTimer');await p.waitForFunction(()=>!document.querySelector('.bar > .live34'));await p.waitForTimeout(1150);await p.reload();;await p.click('#resume35');await click('ambience')
assert.equal(await p.locator('#preset34 [value=f0]').count(),1)
await p.evaluate(async()=>{const ctx=new AudioContext();for(const x of document.querySelectorAll('.tracks34 input')){const b=await window.plumaAPI('', 'getAudio',{key:x.dataset.level});const audio=await ctx.decodeAudioData(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer);if(!audio.getChannelData(0).some(v=>Math.abs(v)>.02))throw Error('vacío '+x.dataset.level)}await ctx.close()})
assert.equal(errors.length,0)
console.log('3.4 OK')
}finally{await browser.close()}
