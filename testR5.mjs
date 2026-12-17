// Prueba la selección del perfil de teclado, el volumen y la preferencia de campanilla.
import { chromium } from "playwright";
let browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || undefined,
});
try {
  let p = await browser.newPage();
  p.setDefaultTimeout(4000);
  p.on("pageerror", console.error);
  p.on("console", (m) => {
    if (m.type() === "warning") console.log(m.text().slice(0, 120));
  });
  let data = null;
  let cues=[]
  await p.exposeFunction("plumaAPI",(_,a,v)=>{
    if(a==="load")return {rev:0,content:data}
    if(a==="save"){data=JSON.stringify(v.library);return {rev:v.rev+1}}
    if(a==="sound")cues.push(v)
    return true
  })
  await p.route("http://localhost:3000/test",r=>r.fulfill({path:"editor.html",contentType:"text/html"}))
  await p.goto("http://localhost:3000/test");await p.click('#resume35');
  const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click()
  const menu=async a=>{await p.getByText('Herramientas',{exact:true}).click();await click(a)}
  const set=async(a,n)=>{await menu(a);await p.fill("dialog input",String(n));await p.click(".primary")}
  await p.waitForSelector('#text')
 const assert=(await import('node:assert/strict')).default
 const watch=()=>p.evaluate(()=>{
 window.played=[]
 const fn=AudioBufferSourceNode.prototype.start
 AudioBufferSourceNode.prototype.start=function(...args){
 const samples=this.buffer.getChannelData(0)
 window.played.push([this.buffer.duration,samples.some(v=>v!==0)])
 return fn.apply(this,args)
 }
 })
 await menu("sounds");await watch()
 await p.check('#keySound');await p.fill('#keyVolume','51')
 assert.equal(await p.isChecked('#keyBell'),false)
 await p.click('#tryKeys');await p.waitForTimeout(1650)
 assert.equal(await p.evaluate(()=>played.length),7)
 assert((await p.evaluate(()=>played.at(-1)[0]))<.4)
 await p.check('#keyBell');await p.click('#tryKeys');await p.waitForTimeout(1500)
 assert((await p.evaluate(()=>played.at(-1)[0]))>.6)
 await p.uncheck('#keyBell')
 await p.mouse.move(0,0);await p.screenshot({path:'../Sonidos-R5.png'})
 await p.selectOption('#keyProfile','pc')
 assert(!await p.isVisible('#keyBell'))
 await p.click('.primary');await p.waitForTimeout(1200)
 assert.equal(JSON.parse(data).keyProfile,'pc')
 assert.equal(JSON.parse(data).keyVolume,51)
 await p.reload();await p.click('#resume35');await watch()
 await p.click('#text');await p.keyboard.type('Hola ');await p.keyboard.press('Backspace');await p.keyboard.press('Enter')
 const sounds=await p.evaluate(()=>played)
 console.log(sounds)
 assert.equal(sounds.length,7);assert(sounds.every(x=>x[1]));assert(sounds.every(x=>x[0]<.12))
 await menu('sounds');await p.fill('#keyVolume','0');await p.click('.primary')
 await p.click('#text');await p.keyboard.type('x')
 assert.equal(await p.evaluate(()=>played.length),7)
 await menu('sounds');await p.fill('#keyVolume','56');await p.uncheck('#keySound');await p.click('.primary')
 await p.click('#text');await p.keyboard.type('x')
 assert.equal(await p.evaluate(()=>played.length),7)
 console.log('R5 OK')
}finally{await browser.close()}
