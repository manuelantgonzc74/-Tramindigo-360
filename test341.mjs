// Comprueba la barra lateral de notas y los controles para reiniciar y restaurar el objetivo de
// escritura.
import assert from "node:assert/strict"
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
  await set('goal',2);await set('diary',2)
  await p.fill('#text','uno dos')
  p.on('dialog',d=>d.accept())
  await menu('goal');await p.click('#resetGoal')
  assert.equal(await p.locator('.goal progress').evaluate(x=>x.value),0)
  await menu('diary');await p.click('#resetGoal')
  assert.match(await p.innerText('#today'),/0 \/ 2/)
  await click("notes341");await p.click('#addNote341');await p.fill('#noteTitle341','Una pista');await p.fill('#noteBody341','El reloj marca las seis.')
  await p.fill('#text','uno dos tres cuatro')
  await p.waitForTimeout(1100)
  assert.equal(cues.length,2)
  const active=JSON.parse(data);assert.equal(active.books[0].lists[4].at(-1).body,'El reloj marca las seis.')
  assert.equal(Object.values(active.books[0].days).at(-1),4)
  await p.reload();;await p.click('#resume35');await p.waitForSelector('#text')
  assert.equal(await p.innerText('#text'),'uno dos tres cuatro')
  assert.equal(await p.locator('.goal progress').evaluate(x=>x.value),2)
  await menu('goal');await p.click('#restoreGoal')
  assert.match(await p.innerText('#progress'),/4 \/ 2/)
  await menu('diary');await p.click('#restoreGoal')
  assert.match(await p.innerText('#today'),/4 \/ 2/)
  await click("notes341");assert.equal(await p.inputValue('#noteBody341'),'El reloj marca las seis.')
  await p.screenshot({path:'manual/notes341.png'})
  console.log('341 OK')
}finally{await browser.close()}
