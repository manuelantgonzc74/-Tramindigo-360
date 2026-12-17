// Registra las señales de sonido solicitadas por el editor al alcanzar una meta o terminar una
// sesión.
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
  await menu('sounds')
  await p.fill("#volume","42")
  await click("hear-timer")
  await p.click(".primary")
  await set("diary",2)
  await set("goal",2)
  await p.fill("#text","uno dos")
  await p.fill("#text","uno")
  await p.fill("#text","uno dos")
  await set("goal",4)
  await p.fill("#text","uno dos tres cuatro")
  await set("timer",1)
  await click("timer");await click("pause")
  const advance=async()=>{await p.evaluate(()=>{const t=Date.now()+61000;Date.now=()=>t});await p.waitForTimeout(1200)}
  await advance()
  if(cues.length!==3)throw Error(JSON.stringify(cues))
  await click("timer");await click("pause");await advance();await p.waitForTimeout(1050)
  await menu("sounds");await p.uncheck("#sound-victory");await p.click(".primary")
  await set("goal",5);await p.fill("#text","uno dos tres cuatro cinco")
  await p.evaluate(()=>window.closePluma())
  console.log(cues)
  if(cues.map(c=>c.kind).join()!=="timer,victory,victory,timer"||cues.some(c=>c.volume!==42)||JSON.parse(data).sounds.victory!==false) throw Error("avisos")
}finally{await browser.close()}
