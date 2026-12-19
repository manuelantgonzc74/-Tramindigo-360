// SPDX-License-Identifier: GPL-3.0-only
// Recorre el editor compilado con una biblioteca temporal de dos novelas.
// Los gestos se miden en pantalla y las comprobaciones en unidades del mapa.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

function novel(title){
 return {title,index:0,saga4:'serie',goal:9000,
   lists:[[{title:'La carta',scenes:[{title:'Cartas',body:'El secreto',date:'',stage:0}],body:'<p>El día amaneció gris.</p>',note:''}],[],[{title:'Alba',body:'',note:''}],[],[]],
   map37:{nodes:[{id:'a',text:'Puerto',x:30,y:25},{id:'b',text:'Torre',x:340,y:25}],edges:[['a','b']]}}
}
let db={welcome:false,auto373:false,tips:false,id:0,books:[novel('El mar'),novel('La orilla')],
 sagas4:[{name:'La costa',id:'serie',cards:[],events:[],words:'',days:365}]},rev=0
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
try{
 const p=await browser.newPage({viewport:{width:1376,height:850}})
 p.setDefaultTimeout(7000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',async d=>{
   if(d.type()==='prompt')return d.accept('Ruta compartida')
   if(d.type()==='confirm')return d.accept()
   if(!/Archivo no válido/.test(d.message()))errors.push(d.message())
   await d.dismiss()
 })
 await p.exposeFunction('plumaAPI',(_,k,v)=>{
   if(k==='load')return {rev,content:JSON.stringify(db)}
   if(k==='save'){db=v.library;return {rev:++rev}}
   return true
 })
 await p.route('http://localhost:3000/',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))
 async function enter(){
   await p.goto('http://localhost:3000/')
   await p.waitForSelector('#text')
   await p.getByText('Novela',{exact:true}).first().click()
   await p.click('[data-a="mind"]:visible')
   await p.waitForSelector('#atlas')
 }
 await enter()
 const l=s=>p.locator('#atlas '+s)
 const press=name=>p.locator('#atlas').getByRole('button',{name,exact:true}).first().click()
 const pick=(group,label)=>l('select[aria-label="'+group+'"]').selectOption({label})
 const organize=label=>pick('Organizar…',label)
 const count=()=>l('.idea37:visible').count()
 const trace=async(x,y,a,z)=>{
   const r=await l('.plane37').boundingBox()
   await p.mouse.move(r.x+x,r.y+y);await p.mouse.down()
   await p.mouse.move(r.x+a,r.y+z,{steps:9});await p.mouse.up()
 }
 const download=async label=>{
   const event=p.waitForEvent('download');await pick('Archivo…',label)
   const file=await event
   return readFileSync(await file.path(),'utf8')
 }
 // Marco, plegado y esquemas de grupo. Una copia conserva sus aristas internas.
 await press('Marco');await trace(7,6,572,223)
 assert.equal(await l('.picked').count(),2)
 await organize('Agrupar');await organize('Plegar / desplegar grupo')
 assert.equal(await count(),1)
 await press('Desplegar grupo');assert.equal(await count(),2)
 await organize('Seleccionar todo')
 await organize('Duplicar selección')
 assert.equal(await count(),4)
 assert.equal(await l('.plane37 path').count(),2)
 await organize('Seleccionar todo');await organize('Cuadrícula automática')
 await l('input[type=search]').fill('Torre');await press('Siguiente')
 assert.equal(await l('.picked textarea').inputValue(),'Torre')
 await press('Centrar')
 // Un trazo SVG se oculta al borrar, se recupera al deshacer y se exporta.
 await press('100 %');await press('Lápiz')
 await trace(660,80,868,211)
 assert.equal(await l('.plane37 .ink5').count(),1)
 await press('Borrar trazo')
 await l('.plane37 .ink5').first().click({force:true})
 assert.equal(await l('.plane37 .ink5').count(),0)
 await press('Deshacer')
 assert.equal(await l('.plane37 .ink5').count(),1)
 assert.match(await download('SVG'),/<polyline /)
 await press('Borrar trazo')
 await pick('Forma del lápiz','Elipse');await trace(700,90,850,184)
 assert.equal(JSON.parse(await download('Guardar JSON')).ink5.at(-1).xy.length,130)
 await press('Deshacer');await press('Lápiz')
 await pick('Lienzo…','Mostrar / ocultar minimapa');assert.ok(await l('.atMini').isHidden())
 await pick('Lienzo…','Mostrar / ocultar minimapa');assert.ok(await l('.atMini').isVisible())
 await l('.idea37 textarea').first().click()
 await l('.extras5 input[type=checkbox]').check()
 await pick('Vincular al mapa','Escena · Cartas')
 await l('.atTitle').first().click()
 assert.equal(await l('.atlasRef5 p').innerText(),'El secreto')
 await press('Volver al mapa')
 await pick('Vincular al mapa','Personaje · Alba')
 assert.equal(await count(),4)
 assert.equal(await l('.atTitle').first().innerText(),'Alba')
 await pick('Mapa…','Copiar a la saga')
 assert.match(await l('select[aria-label="Mapas"] option:checked').innerText(),/^Saga/)
 const map=JSON.parse(await download('Guardar JSON'))
 assert.equal(map.nodes.length,4)
 assert.equal(map.ink5.length,1)
 assert.ok(map.nodes[0].link.book5)
 // La importación descarta coordenadas no válidas o colores externos.
 const invalid={...map,ink5:[{color:'url(#x)',width:2,xy:[-4,0,1,2]}]}
 const wait=p.waitForEvent('filechooser'),notice=p.waitForEvent('dialog')
 await pick('Archivo…','Importar JSON')
 await (await wait).setFiles({name:'mapa.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(invalid))})
 assert.match((await notice).message(),/Archivo no válido/)
 assert.equal(await l('select[aria-label="Mapas"] option').count(),2)
 for(const width of [1024,620,390]){
   await p.setViewportSize({width,height:730})
   assert.ok(await l('.atView').evaluate(el=>el.clientHeight>120&&el.getBoundingClientRect().right<=innerWidth))
 }
 await p.keyboard.press('Escape');await p.waitForTimeout(1300)
 assert.equal(db.sagas4[0].maps5[0].ink5.length,1)
 db.id=1
 await p.setViewportSize({width:1350,height:860});await enter()
 await pick('Mapas','Saga · Ruta compartida')
 assert.equal(await l('.atTitle').first().innerText(),'Alba')
 assert.equal(await count(),4)
 assert.equal(await l('.plane37 .ink5').count(),1)
 assert.deepEqual(errors,[])
 console.log('Atlas 5 · mapas de saga, selección, vínculos, dibujo, reapertura y exportación verificados.')
}finally{await browser.close()}
