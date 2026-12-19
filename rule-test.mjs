// Prueba visual de la regla. Registra los estilos del editor después de manipular sus controles.
import {chromium} from 'playwright'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium'})
const p=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1.5,locale:'es-ES'})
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
const shot=async(n,s)=>{await p.mouse.move(1,1);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(160);let opt={path:'../CanvaR2/'+n+'.png'};if(s)await p.locator(s).first().screenshot(opt);else await p.screenshot(opt);console.log(n)}
const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click()
const menu=async(t,a)=>{await p.getByText(t,{exact:true}).first().click();if(a)await click(a)}
const close=()=>p.click('dialog [data-a=close]')
try{
book.lists[0][0].body='<p>De repente, la lluvia cesó. Inés abrió el mapa con el propósito de comprobar una sospecha. La calle de los Olmos había desaparecido.</p><p>Dejó la taza de café junto a la ventana. Por encima de los tejados se veía la torre del reloj y, un poco más allá, la casa azul de su hermana. Todo seguía en su sitio.</p><p>Volvió al mapa. Entre la plaza y el río apenas quedaba una línea de tinta húmeda.</p><p>—Otra vez no —dijo.</p><p>La tinta le manchaba los dedos. Inés buscó una segunda copia en el cajón y desplegó el papel sobre la mesa. En el margen reconoció la letra de Julia.</p><p><i>Si alguna vez olvidas el camino, sigue el agua.</i></p>'
db={books:[book],id:0}
await p.goto('http://localhost:3000/manual');await p.click('#resume35');await p.waitForTimeout(1200)
await click('banner');await p.click('[data-scene="2"]');await p.click('.primary')
const drag=async(i,dx)=>{
 const b=await p.locator('.handle'+i).boundingBox()
 await p.mouse.move(b.x+9,b.y+8);await p.mouse.down();await p.mouse.move(b.x+9+dx,b.y+8,{steps:10});await p.mouse.up()
}
await drag(0,38);await drag(1,38);await drag(2,-38)
await click('plus')
await p.mouse.move(2,2);await p.waitForTimeout(1100)
console.log(await p.locator('#text').getAttribute('style'))
await p.screenshot({path:'../Regla-R3.png'})
await menu('Vista','ruler');await p.waitForSelector('.measureR3',{state:'hidden'})
await menu('Vista','ruler');await p.waitForSelector('.measureR3')
await p.locator('.measureR3>button').click()
console.log(await p.locator('#text').getAttribute('style'))
}finally{await browser.close()}
