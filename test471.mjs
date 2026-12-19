// Paginación visual sobre el editor real y el núcleo de almacenamiento.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import {mkdtempSync,writeFileSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const dir=mkdtempSync(join(tmpdir(),'libro-'))
const core=spawn(process.env.CORE4,[dir])
const lines=createInterface({input:core.stdout})[Symbol.asyncIterator]()
let chain=Promise.resolve(),file=join(dir,'Las islas del Alba.tramindigo')
function call(action,data={}){
 const reply=chain.then(async()=>{
  core.stdin.write(JSON.stringify({id:1,action,data})+'\n')
  const r=JSON.parse((await lines.next()).value)
  if(r.error)throw Error(r.error)
  return r.value
 })
 chain=reply.catch(()=>{})
 return reply
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
 const p=await browser.newPage({viewport:{width:1536,height:950}})
 p.setDefaultTimeout(20000)
 const errors=[]
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 p.on('dialog',async d=>{if(d.type()==='confirm')return d.accept();console.log(d.message());errors.push(d.message());await d.dismiss()})
 let opens=0
 async function openReleases(payload){
  assert.deepEqual(payload,{})
  if(++opens===1)throw Error('Sin navegador')
  return true
 }
 let resume;const gate=new Promise(r=>resume=r);await p.exposeFunction('plumaAPI',(_,a,v)=>a==='openReleases471'?openReleases(v):a==='stableStart501'?Promise.reject(Error('Sin conexión')):a==='load'?gate.then(()=>call(a,v)):a==='docPick'?call('docSelect',{path:file}):['ready','titleTheme'].includes(a)?true:call(a,v))
 await p.route('http://localhost:3000/',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))
 const c={title:'La llegada',body:'<p>Llegaba siempre con la última luz del día. Desde la cubierta, Alba buscaba el faro entre las islas.</p><p>Durante el invierno, el puerto se quedaba en silencio. Solo el viento se atrevía a cruzar la plaza.</p>',note:''}
 const lib={welcome:false,tips:false,auto373:false,id:0,books:[{index:0,title:'Las islas del Alba',goal:50000,lists:[[c,{...c,title:'La promesa',body:'<p>Una antigua promesa.</p>'}],[],['Alba','Mateo','Elena','Clara','Inés'].map(title=>({title,body:'',note:''})),[],[]],map37:{nodes:[{id:'x',text:'Puerto',x:20,y:30}],edges:[]},snap4:[{name:'Antes',chapters:[c]}]}]}
 c.body='<p style="text-align:right">Isla del Norte</p><p style="text-align:center">Octubre</p>'+c.body.replaceAll('<p>','<p style="text-align:justify">')+'<p>* * *</p><p>En el muelle, Mateo esperaba con una carta bajo el brazo. El sello de lacre azul aún estaba intacto.</p>';lib.books[0].author='Inés del Valle'
// Texto ficticio para medir saltos y generar capturas.
 const ms=[
 'Llegaba siempre con la última luz del día. Desde la cubierta, Alba buscaba el faro entre las islas. Aquella tarde, por primera vez en veinte años, la torre estaba a oscuras.',
 'En el muelle la esperaba Mateo, con una carta bajo el brazo y los zapatos empapados. Reconoció el sello de lacre azul antes de que él pudiera decirle una palabra.',
 '—¿Cuándo llegó?',
 '—El martes. La dejaron en la puerta de la casa.',
 'La letra de su padre seguía siendo la misma. Una inclinación leve hacia la derecha, como los pinos que crecían frente al mar. Alba pasó el pulgar por la fecha.',
 'Hacía tres inviernos que lo habían enterrado.',
 'Mateo soltó la amarra y la barca se apartó un poco del muelle. Al otro lado de la bahía, el viento levantaba pequeñas crestas blancas.',
 '—Hay algo más —dijo él.',
 'Del bolsillo de su abrigo sacó una llave. Alba la reconoció por la muesca del extremo. De niña había tenido que ponerse de puntillas para alcanzar con ella la cerradura del faro.',
 '—Pensé que la habías perdido.',
 '—Y yo. Hasta esta mañana.',
 'Se quedaron allí un rato, mirando cómo la niebla se deslizaba entre las islas. Cuando el barco de regreso dio el primer aviso, Alba guardó la carta y tomó la llave.',
 'El sendero que subía al faro estaba cubierto de hojas de almendro. A medio camino, entre dos piedras, encontró una de las pequeñas figuras de madera que su padre tallaba durante las guardias.',
 'Era un pájaro con las alas abiertas.',
 'De pronto se encendió una luz en la torre. Dio una vuelta completa, se apagó y volvió a encenderse. Dos destellos cortos. Una pausa. Otro destello.',
 'La señal que habían inventado para llamarla a cenar.'
 ]
 c.body=ms.map(t=>'<p>'+t+'</p>').join('')
 lib.books[0].lists[0][1].body=c.body.repeat(3)
 await call('save',{rev:0,library:lib})
 await p.goto('http://localhost:3000/')
 const shot=async name=>{if(process.env.SHOTS471){await p.waitForTimeout(600);await p.screenshot({path:process.env.SHOTS471+'/'+name+'.png'})}}
 await p.waitForSelector('#splash45')
 await p.waitForFunction(()=>document.querySelector('#splash45 img')?.naturalWidth>0)

 resume()
 await p.waitForSelector('#splash45',{state:'detached'})
 await p.waitForSelector('#text')
 const menu=async(a,k)=>{await p.getByText(a,{exact:true}).first().click();await p.click('[data-a="'+k+'"]:visible')}
 const toggle=()=>menu('Vista','sheets471')
 const pages=()=>p.locator('.sheet471').evaluateAll(nodes=>nodes.map(n=>n.dataset.folio))
 const body=()=>p.locator('#text').innerHTML()
 const text=await body()
 await p.locator('#text').evaluate(e=>{e.focus();getSelection().setBaseAndExtent(e.children[2].firstChild,7,e.children[2].firstChild,1)})
 const selection=()=>p.evaluate(()=>getSelection().toString())
 const selected=await selection()
 assert.ok(selected)
 await toggle()
 await p.waitForSelector('.sheet471')
 assert.equal(await p.evaluate(()=>getSelection().focusOffset),1)
 assert.equal(await selection(),selected)
 assert.equal(await body(),text)
 await toggle()
 assert.equal(await selection(),selected)
 assert.equal(await body(),text)
 assert.deepEqual(await pages(),[])
 await menu('Vista','guide47')
 await p.selectOption('#density47','250')
 await p.click('dialog[open] button[type=submit]')
 await toggle()
 await p.waitForSelector('.sheet471')
 await p.locator('#text').evaluate(e=>{e.focus();getSelection().collapse(e.firstChild.firstChild,1)})
 await shot('hojas')
 await p.locator('#text').evaluate(e=>{getSelection().collapse(e.children[12].firstChild,2);e.closest('.scroll').scrollTop=e.offsetTop+785})
 await shot('salto')
 await p.waitForSelector('.writing471[data-folio="2"]')
 const before=await p.evaluate(()=>getSelection().getRangeAt(0).getBoundingClientRect().top)
 await toggle()
 assert.equal(await body(),text)
 await toggle()
 assert.ok(Math.abs(await p.evaluate(()=>getSelection().getRangeAt(0).getBoundingClientRect().top)-before)<3)
 assert.ok(await p.isVisible('#guide47'))
 const total=(await pages()).length
 assert.ok(total>1)
 await p.click('[data-a=chap1]')
 await p.waitForFunction(n=>document.querySelector('.sheet471')?.dataset.folio===String(n+1),total)
 assert.equal((await pages())[0],String(total+1))
 await p.locator('#text').evaluate(e=>{e.focus();getSelection().collapse(e.lastChild.firstChild,0)})
 await p.keyboard.insertText('Prueba de edición. ')
 await toggle()
 await p.keyboard.press('Control+z')
 assert.equal(await body(),text.repeat(3))
 await toggle()
 await p.click('[data-a=chap0]')
 assert.equal(await body(),text)
 await p.locator('#text').evaluate(e=>{e.focus();getSelection().collapse(e.lastChild.firstChild,e.lastChild.textContent.length)})
 await p.keyboard.insertText(' El viento soplaba desde el mar.'.repeat(100))
 await p.waitForFunction(n=>document.querySelectorAll('.sheet471').length>n,total)
 await p.waitForFunction(()=>document.querySelector('.sheet471:last-child')?.classList.contains('writing471'))
 await p.keyboard.press('Control+z')
 await p.waitForFunction(n=>document.querySelectorAll('.sheet471').length===n,total)
 assert.equal(await body(),text)
 await p.setViewportSize({width:1100,height:720})
 await p.click('footer [data-a=plus]')
 await p.selectOption('#fontChoice','Liberation Mono')
 await p.evaluate(()=>document.fonts.ready)
 await p.waitForTimeout(420)
 const resized=(await pages()).length
 assert.ok(resized>=total)
 await p.click('[data-a=chap1]')
 await p.waitForFunction(n=>document.querySelector('.sheet471')?.dataset.folio===String(n+1),resized)
 await p.setViewportSize({width:1536,height:950})
 await p.click('[data-a=chap0]')
 await menu('Herramientas','lab46')
 await p.click('#tab464')
 await p.click('#as46')
 await p.waitForFunction(()=>document.title.includes('Las islas del Alba.tramindigo'))
 await menu('Archivo','file4-home')
 await p.waitForFunction(()=>document.title==='Tramíndigo')
 await menu('Archivo','file4-open')
 await p.waitForFunction(()=>document.title.includes('Las islas del Alba.tramindigo'))
 await p.waitForSelector('.sheet471')
 assert.equal(await body(),text)
 assert.equal(await p.locator('#text .sheet471').count(),0)
 await toggle()
 assert.deepEqual(await pages(),[])
 assert.ok(await p.isVisible('#guide47'))
 await menu('Ayuda','updates37')
 await shot('descargas')
 await p.click('#stable4')
 await p.waitForSelector('#release4:has-text("No se pudo consultar")')
 await p.click('#openReleases471 span')
 await p.waitForSelector('dialog span:has-text("Copia esta dirección")')
 assert.equal(await p.inputValue('#openReleases471 + input'),'https://github.com/manuelantgonzc74/-Tramindigo-360/releases/latest')
 await p.click('#openReleases471 span')
 await p.waitForSelector('#openReleases471:enabled')
 assert.equal(opens,2)
 assert.equal(p.url(),'http://localhost:3000/')
 assert.deepEqual(errors,[])
 console.log('Numeración, selección, deshacer, cambios de formato y reapertura verificados.')
}finally{core.kill();await browser.close()}
