import {_electron,chromium} from 'playwright'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {spawn} from 'node:child_process'
const win=process.platform==='win32'
const dir=win?'Windows':'Ubuntu'
const folder=(win?process.env.LOCALAPPDATA:process.env.HOME+'/.config')+'/Tramindigo4/Biblioteca'
fs.mkdirSync(folder,{recursive:true})
const chapters=['La señal','El mapa de sal','Isla Bruma','La promesa','El último faro','El regreso'].map((title,i)=>({title,folder:i<4?'a':'b',number401:[1,2,3,4,11,12][i],note:['Clara ve una luz en la isla abandonada.','Una ruta oculta en el diario de su padre.','La barca cruza el estrecho.','Elías revela su secreto.','La tormenta llega a la torre.','Clara responde a la señal.'][i],body:'<p>El faro llevaba cien años apagado.</p><p>Esta noche, alguien respondió.</p><p>Clara dejó la taza en el alféizar. Tres destellos breves, una pausa y otros tres. Conocía aquel código desde niña.</p><p>—Papá —susurró.</p><p>Al otro lado del estrecho, la niebla se abrió como una cortina. Por primera vez en su vida, Clara pudo ver la isla entera.</p>'}))
const db={id:0,welcome:false,tips:false,patterns:{rail:{id:'script',opacity:18},desk:{id:'letters',opacity:12}},books:[{title:'La última luz',index:0,goal:60000,folders:[{id:'a',name:'Primera parte'},{id:'b',name:'Segunda parte'}],lists:[chapters,[],[],[],[]]}]}
fs.writeFileSync(folder+'/Biblioteca.json',JSON.stringify(db))
fs.mkdirSync(dir,{recursive:true})
let app,p,child
try{
if(win){
 child=spawn(process.cwd()+'/bin/Tramindigo.exe',[],{env:{...process.env,WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS:'--remote-debugging-port=9222 --remote-debugging-address=127.0.0.1'}})
 iwin: for(let i=0;i<50;i++){
 await new Promise(r=>setTimeout(r,500))
 try{if((await fetch('http://127.0.0.1:9222/json/list').then(r=>r.json())).some(x=>x.type==='page'))break}catch{}
 }
 console.log("status",child.exitCode);execFileSync("powershell",["-Command","Get-Process Tramindigo,msedgewebview2 -ErrorAction SilentlyContinue | Select ProcessName,MainWindowTitle;exit 0"],{stdio:"inherit"})
 app=await chromium.connectOverCDP('http://127.0.0.1:9222')
 p=app.contexts()[0].pages()[0]
 await p.setViewportSize({width:1340,height:838})
}else{
 app=await _electron.launch({executablePath:process.cwd()+'/bin/opt/tramindigo4/electron',timeout:35000})
 p=await app.firstWindow()
}
p.setDefaultTimeout(9000)
p.on('pageerror',e=>console.log(e.message))
await p.waitForSelector('#text')
if(!win)await app.evaluate(({BrowserWindow})=>{const w=BrowserWindow.getAllWindows()[0];w.unmaximize();w.setBounds({x:10,y:38,width:1340,height:838});w.show();w.focus()})
const shot=async key=>{
 await p.mouse.move(10,7)
 await p.waitForTimeout(1000)
 await p.screenshot({path:dir+'/'+dir+'-'+key+'.png'})
}
await shot('01-Claro')
await p.locator('.bar > [data-a=theme]').click()
await shot('02-Oscuro')
await p.click('.chapters [data-a=chap5]')
await p.getByText('Novela',{exact:true}).first().click()
await p.click('[data-a=number401]')
await shot('03-Numeracion')
await p.keyboard.press('Escape')
await p.getByText('Novela',{exact:true}).first().click()
await p.click('[data-a=cork]:visible')
await shot('04-Pizarra')
await p.keyboard.press('Escape')
await p.click('.chapters [data-a=chap0]')
await p.getByText('Archivo',{exact:true}).first().click()
await shot('05-Archivo')
await p.keyboard.press('Escape')
await p.locator('[data-a=new]:visible').first().click()
await p.fill('#new38','La isla perdida')
await p.fill('#num401','10')
await p.selectOption('#folder401','1')
await shot('06-Nuevo')
}finally{if(child)child.kill();else if(app)await app.close()}
