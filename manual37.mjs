// Genera ejemplos de uso para la documentación con una novela ficticia y un navegador controlado
// por Playwright.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
const chapter=(title,body)=>({title,body,note:''})
const example={welcome:false,id:0,books:[{title:'Las mareas',index:0,goal:5000,lists:[[chapter('La playa','<p style="text-align: center;">Ana mira al mar.</p>'),chapter('El faro','<p>Ana espera.</p>')],[],[],[],[]]}]}
let db=structuredClone(example),rev=0,conflict=false
const p=await browser.newPage({viewport:{width:1520,height:900}})
p.setDefaultTimeout(3500)
const errors=[]
p.on('pageerror',e=>{errors.push(e);console.log(e.message)})
p.on('dialog',dlg=>dlg.accept())
await p.exposeFunction('plumaAPI',(_,a,v)=>{
 if(a==='load')return {rev,content:JSON.stringify(db)}
 if(a==='save'){
  if(conflict||rev!==v.rev)return {conflict:true}
  db=v.library;return {rev:++rev}
 }
 if(a==='updates')return 'v3.7.0'
 return true
})
const menu=async (name,key)=>{
 await p.getByText(name,{exact:true}).first().click()
 await p.locator('[data-a="'+key+'"]:visible').first().click()
}
const save=async()=>{await p.keyboard.press('Control+s');await p.waitForTimeout(200)}
try{
const b=db.books[0]
b.title='Donde acaba la marea'
b.trash=[{item:chapter('Una carta sin abrir',''),group:0,index:4}]
db.tips=false;db.ribbon=true
b.folders=[{id:'a',name:'I · Las cartas'},{id:'b',name:'II · El regreso'}]
b.lists[0]=[
['La orilla','Ana encuentra un sobre con su nombre en una botella de cristal.','La carta llegó con la marea baja.','Ana la encontró entre dos piedras, dentro de una botella de vidrio azul. La arena aún estaba húmeda y, al otro lado de la bahía, las primeras barcas regresaban a puerto.','Reconoció la letra de su padre antes de sacar el papel. Hacía veinte años que había aprendido a escribir imitando aquella inclinación de las eses.','En el reverso, una sola fecha. Mañana.'],
['El faro','Una luz en el faro abandonado devuelve a Ana a la noche de la tormenta.','La primera vez que vio encenderse el faro, Ana tenía seis años.','Su padre le había enseñado a contar los destellos desde la ventana de la cocina. Dos breves y uno largo. Después, nueve segundos de oscuridad.','Esta noche contó hasta diez. La luz seguía allí.'],
['El cuaderno','Mateo reconoce la tinta y recuerda una promesa.','Mateo dejó el cuaderno sobre el mostrador.'],
['Una voz en la radio','Alguien transmite las coordenadas del naufragio.','La radio crujió.'],
['El banco de arena','La marea descubre los restos del barco.','El casco emergió despacio.'],
['La casa azul','Ana debe decidir si abre la puerta.','La llave seguía bajo el tiesto.'],
['La promesa','Mateo confiesa quién envió las cartas.','—Fui yo.'],
['Marea alta','Ana escribe una última carta antes de partir.','La barca salió al amanecer.']
].map(([title,synopsis,...t],i)=>({...chapter(title,t.map(x=>'<p>'+x+'</p>').join('')),synopsis,folder:i<4?'a':'b'}))
b.lists[0][0].comments=[{quote:'La carta llegó con la marea baja.',text:'Repetir esta imagen al final de la novela con la marea alta.',offset:0}]
b.map37={nodes:[['¿Quién escribió la carta?',560,210],['Ana reconoce la letra de su padre',210,65],['El faro vuelve a encenderse',910,65],['Mateo oculta el cuaderno',210,355],['La fecha de mañana',910,355],['La promesa de volver',560,445]].map(([text,x,y],i)=>({text,x,y,color:i%5,id:String(i)})),edges:['01','02','03','04','35','45'].map(x=>x.split(''))}
b.lists[4]=[chapter('Créditos de la novela','Escrita con Tramíndigo. Guardar la imagen de referencia para la presentación.')]
const click=s=>p.locator(s).first().click()
const shot=async name=>{await p.mouse.move(1,1);await p.waitForTimeout(450);await p.screenshot({path:'manual/'+name+'37.png'})}
const close=()=>p.keyboard.press('Escape')
await p.route('http://localhost:3000/test',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))
await p.goto('http://localhost:3000/test')
await click('[data-a=tab371]')
await shot('Cinta')
for(const [group,key,name] of [['Archivo','trash37','Papelera'],['Herramientas','comment37','Comentarios'],['Novela','cork','Pizarra'],['Novela','mind','Mapa'],['Vista','split37','Paralelo'],['Vista','all37','Continuo'],['Ayuda','tips','Consejos'],['Archivo','settings37','Copias'],['Novela','edit37','Unir']]){
 await menu(group,key);await shot(name);await close()
}
await click('[data-folder-edit]')
await shot('Carpetas');await close()
await menu('Herramientas','replace37')
await p.fill('#search37','Ana');await p.fill('#sub37','Julia');await p.selectOption('#scope37','1')
await shot('Reemplazar');await close()
await click('header [data-a=notes341]')
await p.setInputFiles('.pictures input','icono.png')
await p.waitForSelector('.thumb37 img')
await shot('Notas')
assert.deepEqual(errors,[])
}finally{await browser.close()}
