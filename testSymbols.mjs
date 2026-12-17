// Comprueba inserción, cancelación y contenido no fiable en el editor real.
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
  let status = {},
    legacy = "",
    prompt = "";
  await p.exposeFunction("plumaAPI", (_, a, v) => {
    if (a === "load") return { rev: 0, content: data };
    if (a === "legacy") return legacy;
    if (a === "save") {
      data = JSON.stringify(v.library);
      return { rev: v.rev + 1 };
    }
    if (a === "aiModels") status = { models: ["prueba"] };
    if (a === "aiChat") {
      prompt = v.prompt;
      status = { text: "Capítulo nuevo <b>texto</b>" };
    }
    if (a === "aiStatus") return status;
    return true;
  });
  await p.route("http://localhost:3000/test", (r) =>
    r.fulfill({ path: "editor.html", contentType: "text/html" }),
  );
  await p.goto("http://localhost:3000/test");;await p.click('#resume35');
  await p.waitForSelector("#text");
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const open=()=>p.click('[data-a=symbols]')
  const text=p.locator('#text')
  await text.click()
  await p.keyboard.type('abc')
  await p.keyboard.press('ArrowLeft')
  await open()
  const input=p.locator('.symbolFilters input')
  await input.fill('<img src=x onerror=alert(1)>')
  assert.ok(await p.isDisabled('.symbolPicker .primary'))
  await input.fill('U+2014')
  await input.press('Enter')
  assert.equal(await text.innerText(),'ab—c')
  await p.keyboard.press('Control+z')
  assert.equal(await text.innerText(),'abc')
  await text.press('End')
  await p.keyboard.press('Shift+ArrowLeft')
  await open()
  await p.selectOption('.symbolFilters select',{label:'Recientes'})
  assert.equal(await p.textContent('.symbolGrid'),'—')
  await p.keyboard.press('Escape')
  await p.waitForFunction(()=>getSelection().toString()==='c')
  await open()
  await input.fill('musica')
  await p.click('.symbolPicker .primary')
  assert.equal(await text.innerText(),'ab♫')
  for(const width of [1024,1366,800]){
    await p.setViewportSize({width,height:600})
    await open()
    assert.ok(await p.locator('.symbolPicker').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    await p.click('.symbolGrid button:nth-child(4)')
    await p.click('.symbolPicker .primary')
  }
  assert.equal(await text.innerText(),'ab♫………')
  // Las fichas deben sobrevivir a un ciclo completo de guardado y recarga.
  async function openRealms(){
    await p.getByText('Novela',{exact:true}).first().click()
    await p.click('details[open] [data-a=realms]')
  }
  await p.setViewportSize({width:1250,height:810})
  await openRealms()
  await p.click('.realmBar .primary')
  await p.fill('.realmSheet label input','Cetrácaris <b>test</b>')
  await p.fill('.realmFields textarea >> nth=1','Cordillera norte')
  await p.setInputFiles('.realm43 input[type=file]','icono.png')
  await p.click('.realmCanvas img')
  await p.fill('[aria-label="Lugar 1"]','Río de plata')
  assert.equal(await p.locator(".realmCanvas button").evaluate(el=>getComputedStyle(el).color),"rgb(255, 255, 255)")
  await p.keyboard.press('Escape')
  await p.waitForTimeout(1700)
  assert.ok(data.includes('Río de plata'))
  await p.reload()
  await p.click('#resume35')
  assert.equal(await text.innerText(),'ab♫………')
  await openRealms()
  assert.equal(await p.inputValue('[aria-label="Lugar 1"]'),'Río de plata')
  assert.equal(await p.inputValue('.realmFields textarea >> nth=1'),'Cordillera norte')
  assert.equal(await p.locator('.realm43 b').count(),0)
  assert.equal(await p.locator('.realmCanvas img').evaluate(el=>el.naturalWidth>0),true)
  console.log('Reinos y mapas OK')
  assert.deepEqual(errors,[])
  console.log('Símbolos OK')
}finally{await browser.close()}
