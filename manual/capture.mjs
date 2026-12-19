// Automatiza Chromium en español y captura vistas del editor para ilustrar el manual.
import {chromium} from 'playwright'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium'})
const p=await browser.newPage({viewport:{width:1180,height:710},deviceScaleFactor:1.6,locale:'es-ES'})
p.setDefaultTimeout(8000)
p.on('pageerror',console.error)
let entry=(title,body='',note='')=>({title,body,note})
let book={title:'El mapa de la lluvia',goal:45000,index:0,plot:'Una cartógrafa descubre que cada tormenta borra del mapa una calle de su ciudad. Tiene una noche para encontrar la casa de su hermana.',days:{},lists:[
[entry('La calle que faltaba','<p>El martes por la mañana, Inés abrió el plano de la ciudad y descubrió que faltaba la calle de los Olmos.</p><p>Dejó la taza de café junto a la ventana. Por encima de los tejados se veía la torre del reloj y, un poco más allá, la casa azul de su hermana. Todo seguía en su sitio.</p><p>Volvió al mapa. Entre la plaza y el río apenas quedaba una línea de tinta húmeda.</p><p>—Otra vez no —dijo.</p>','Inés descubre que el mapa ha cambiado. Terminar con la primera llamada de Julia.'),entry('La torre del reloj','','Una pista en el archivo municipal lleva a Inés hasta la torre.'),entry('La tinta azul','','Julia reconoce la letra de su madre en el margen del plano.'),entry('Antes de la tormenta','','Las hermanas vuelven a la calle de los Olmos.')],[],
[entry('Inés Rivas','Cartógrafa, 32 años. Dibuja con la mano izquierda. Quiere encontrar a Julia antes de que vuelva a llover.'),entry('Julia Rivas','Hermana menor de Inés. Vive en la casa azul de la calle de los Olmos.')],
[entry('Archivo municipal','Ocupa la planta baja de la torre. Cierra a las seis.')],[entry('Regla del mapa','La tinta tarda una noche en secarse.')]]}
for(let [i,v] of [0,287,551,430,195,612,314].entries()){let dt=new Date();dt.setDate(dt.getDate()+i-6);book.days[[dt.getFullYear(),dt.getMonth()+1,dt.getDate()].join('-')]=v}
let db=null
await p.exposeFunction('plumaAPI',(_,a,v)=>a==='load'?{rev:0,content:db&&JSON.stringify(db)}:a==='legacy'?'':a==='save'?{rev:v.rev+1}:true)
await p.route('http://localhost:3000/manual',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))
const shot=async(n,s)=>{await p.mouse.move(1,1);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(160);let opt={path:'manual/'+n+'.png'};if(s)await p.locator(s).first().screenshot(opt);else await p.screenshot(opt);console.log(n)}
const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click()
const menu=async(t,a)=>{await p.getByText(t,{exact:true}).first().click();if(a)await click(a)}
const close=()=>p.click('dialog [data-a=close]')
try{
await p.goto('http://localhost:3000/manual');await p.click('#resume35');
await p.waitForSelector('#text');await p.waitForTimeout(1150);await shot('blank')
db={books:[book],id:0}
await p.reload();;await p.click('#resume35');await p.waitForSelector('#text');await shot('main')
await menu('Archivo');await shot('file','.bar details[open] div');await p.keyboard.press('Escape')
await click('page1');await shot('structure')
await click('page2');await click('edit0');await shot('character','dialog');await close()
await click('page0');await click('refs');await p.selectOption('.refs select','2');await p.click('.refBody summary');await shot('refs')
await click('refs');await click('theme');await shot('dark');await click('focus');await p.waitForTimeout(2750);await shot('focus');await p.keyboard.press('Escape');await click('theme')
await click('find');await p.fill('dialog input','Olmos');await shot('find','dialog');await close()
await menu('Archivo','v3wizard');await p.fill('#project','El mapa de la lluvia');await p.fill('#hero','Inés Rivas');await p.fill('#world','Una ciudad junto al río');await shot('wizard','dialog');await close()
await menu('Novela','v3board')
for(const [i,title,detail,time] of [[0,'La mancha','Inés descubre un hueco en el mapa.','2030-05-07T09:00'],[1,'La llamada','Julia llama a su hermana antes de la tormenta.','2030-05-07T11:30'],[2,'El archivo','La madre de Inés esconde el plano.','2000-06-12T16:45']]){
await click('v3scene:0');await p.fill('#sceneTitle',title);await p.selectOption('#chapter',String(i));await p.selectOption('#stage',String(2-i));await p.fill('#when',time);await p.fill('dialog textarea',detail);await p.click('.primary')
}
await shot('board','dialog');await click('v3timeline');await shot('timeline','dialog');await close()
await menu('Novela','v3relations');await p.fill('#linkText','Hermana mayor');await p.click('.primary');await shot('network','dialog');await close()
await menu('Herramientas','v3analytics');await shot('stats','dialog');await close()
await menu('Ayuda','v3school');await p.click('dialog summary');await shot('school','dialog');await close()
await menu('Ayuda','v3feedback');await shot('feedback','dialog');await close()
await menu('Vista','v3appearance');await shot('appearance','dialog');await close()
for(const type of ['docx','epub','json']){
 await click('export');let downloaded=p.waitForEvent('download');await click(type);await (await downloaded).saveAs('/tmp/sample.'+type)
}
await click('diary');await shot('daily','dialog');await close()
await click('timer');await shot('timer','dialog');await p.click('.primary');await click('timer');await shot('running','dialog');await close()
await p.locator('.bar summary').nth(3).click();await click('sounds');await shot('sounds','dialog');await close()
await click('export');await shot('export','dialog');await close()
await click('books');await shot('books','dialog');await close()
await click('assistant');await p.selectOption('#task','2');await p.selectOption('#context','2');await p.fill('#instruction','Señala dónde podría aumentar la tensión sin cambiar la voz de Inés.');await shot('ia','dialog');await close()
await p.fill('#text','Inés decidió escrivir una carta a su hermana.');await click('review');await p.waitForSelector('.context');await shot('review','dialog');await close()
await p.keyboard.press('F1');await shot('about','dialog')
}finally{await browser.close()}
