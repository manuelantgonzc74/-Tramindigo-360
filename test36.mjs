// Prueba la selección y recuperación de patrones y fondos del espacio de escritura.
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
  const assert=(await import('node:assert/strict')).default
  const open=async()=>{await p.getByText('Vista',{exact:true}).first().click();await click('patterns36')}
  const image=selector=>p.locator(selector).evaluate(el=>getComputedStyle(el).backgroundImage)
  const before=await image('aside')
  await open()
  await p.click('[data-motif=script]')
  assert.notEqual(await image('aside'),before)
  await p.click('#both36')
  assert.match(await image('.scroll'),/svg/)
  assert.equal(await image('article'),'none')
  if(process.env.CAPTURE)await p.screenshot({path:'manual/patterns36.png'})
  await p.click('dialog .primary')
  await p.waitForTimeout(1300)
  assert.equal(JSON.parse(data).patterns.desk.id,'script')
  await p.reload();await p.click('#resume35',{timeout:1500}).catch(()=>{})
  assert.match(await image('aside'),/svg/)
  await open();await p.click('[data-zone=desk]')
  await p.setInputFiles('#file36','icono.png')
  await p.waitForSelector('#remove36:visible',{timeout:3000})
  assert.match(await image('.scroll'),/jpeg/)
  await p.click('#cancel36')
  await p.waitForTimeout(150)
  assert.match(await image('.scroll'),/svg/)
  await open();await p.click('[data-motif=none]');await p.click('#both36')
  await p.click('dialog .primary')
  assert.equal(await image('aside'),before)
  await p.waitForTimeout(1250)
  const library=JSON.parse(data),lists=library.books[0].lists
  lists[2]=[{title:"Ana",body:"",note:""}];lists[3]=[{title:"León",body:"",note:""}]
  lists[0][0].body="<p>Ana y Mariana en León. ANA volvió.</p>"
  data=JSON.stringify(library);await p.reload();await p.click("#resume35",{timeout:1500}).catch(()=>{})
  if(process.env.CAPTURE){await p.keyboard.press("F1");await p.locator("dialog").screenshot({path:"manual/about.png"});await p.keyboard.press("Escape")}
  await p.getByText("Novela",{exact:true}).first().click();await click("v3mentions")
  assert.equal(await p.innerText("#total36"),"Menciones: 2 · Capítulos: 1")
  await p.fill("#alias36","Mariana");await p.click("#keep37");await p.keyboard.press("Control+s");await p.waitForTimeout(300)
  assert.equal(JSON.parse(data).books[0].lists[2][0].aliases[0],"Mariana")
  await p.selectOption("#entry36",{index:1});assert.equal(await p.innerText("#total36"),"Menciones: 1 · Capítulos: 1")
  await p.fill("#alias36","[.*");assert.equal(await p.innerText("#total36"),"Menciones: 0 · Capítulos: 0")
  await p.fill("#alias36","Ana");await p.click("#hits36 button");assert.equal(await p.locator("dialog").isVisible(),false)
  console.log('Fondos 3.6 OK')
}finally{await browser.close()}
