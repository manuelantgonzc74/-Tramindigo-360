// Biblioteca ficticia, solo en el perfil desechable de GitHub Actions.
import fs from 'node:fs'
import {_electron} from 'playwright'
import {execFileSync} from 'node:child_process'
const mac=process.platform==='darwin',win=process.platform==='win32'
const dir=(mac?process.env.HOME+'/Library/Application Support':win?process.env.LOCALAPPDATA:process.env.HOME+'/.config')+'/Tramindigo4/Biblioteca'
if(process.env.RUNNER_ENVIRONMENT!=='github-hosted')throw Error('Se requiere un ejecutor de prueba')
fs.mkdirSync(dir,{recursive:true})
fs.mkdirSync('shots',{recursive:true})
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

const chapters=['La llegada','Una señal en la niebla','La promesa','El mapa de sal','El último faro','El regreso'].map((title,i)=>({title,folder:i<4?'a':'b',note:'',body:i===0?ms.map(t=>'<p>'+t+'</p>').join(''):'<p>El faro guardaba otro secreto.</p>'}))
const db={id:0,welcome:false,tips:false,auto373:false,dark:process.env.MODE==='Oscuro',patterns:{rail:{id:'script',opacity:18},desk:{id:'letters',opacity:12}},books:[{title:'Las islas del Alba',sheets471:true,index:0,goal:60000,folders:[{id:'a',name:'Primera parte'},{id:'b',name:'Segunda parte'}],lists:[chapters,[],[],[],[]]}]}
fs.writeFileSync(dir+'/Biblioteca.json',JSON.stringify(db))
if(win)process.exit(0)
const app=await _electron.launch({executablePath:process.cwd()+(mac?'/.electron341/mac-arm64/Tramindigo.app/Contents/MacOS/Electron':'/.electron341/linux/electron'),timeout:45000})
try{
 const p=await app.firstWindow()
 await p.waitForSelector('#text',{timeout:18000})
 await p.waitForSelector('.sheet471',{timeout:8000})
 await app.evaluate(({BrowserWindow})=>{const w=BrowserWindow.getAllWindows()[0];w.unmaximize();w.setBounds({x:30,y:40,width:1340,height:838});w.show();w.focus()})
 const shot=async mode=>{
  const name='shots/'+(mac?'macOS':'Ubuntu')+'-'+mode
  await p.mouse.move(8,6)
  await p.waitForTimeout(1200)
  await p.screenshot({path:name+'-editor.png'})
  if(mac){
   try{
    const id=execFileSync('./window',[String(app.process().pid)]).toString().trim()
    execFileSync('/usr/sbin/screencapture',['-x','-o','-l',id,name+'.png'],{timeout:7000})
   }catch(e){console.log(e.message)}
  }else{
   const id=await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].getNativeWindowHandle().readUInt32LE(0))
   execFileSync('import',['-frame','-window',String(id),name+'.png'])
   execFileSync('import',['-window','root',name+'-desktop.png'])
  }
 }
 await shot('Claro')
 await p.locator('.bar > [data-a=theme]').click()
 await shot('Oscuro')
 // Prueba del enlace sin abrir un navegador en la máquina de pruebas.
 await app.evaluate(({shell})=>{shell.openExternal=async u=>{globalThis.link471=u}})
 await p.getByText('Ayuda',{exact:true}).first().click()
 await p.click('[data-a=updates37]:visible')
 await p.click('#openReleases471')
 await p.waitForSelector('#openReleases471:enabled')
 if(await app.evaluate(()=>globalThis.link471)!=='https://github.com/manuelantgonzc74/-Tramindigo-360/releases/latest')throw Error('Destino de descarga inesperado')
 console.log('Apertura externa verificada')
}finally{await app.close()}
