import {_electron} from 'playwright'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const folder=process.env.HOME+'/Library/Application Support/Tramindigo4/Biblioteca'
fs.mkdirSync(folder,{recursive:true})
const chapters=['La señal','El mapa de sal','Isla Bruma','La promesa','El último faro','El regreso'].map((title,i)=>({title,folder:i<4?'a':'b',number401:[1,2,3,4,11,12][i],note:['Clara ve una luz en la isla abandonada.','Una ruta oculta en el diario de su padre.','La barca cruza el estrecho.','Elías revela su secreto.','La tormenta llega a la torre.','Clara responde a la señal.'][i],body:'<p>El faro llevaba cien años apagado.</p><p>Esta noche, alguien respondió.</p><p>Clara dejó la taza en el alféizar. Tres destellos breves, una pausa y otros tres. Conocía aquel código desde niña.</p><p>—Papá —susurró.</p><p>Al otro lado del estrecho, la niebla se abrió como una cortina. Por primera vez en su vida, Clara pudo ver la isla entera.</p>'}))
const db={id:0,welcome:false,tips:false,patterns:{rail:{id:'script',opacity:18},desk:{id:'letters',opacity:12}},books:[{title:'La última luz',index:0,goal:60000,folders:[{id:'a',name:'Primera parte'},{id:'b',name:'Segunda parte'}],lists:[chapters,[],[],[],[]]}]}
fs.writeFileSync(folder+'/Biblioteca.json',JSON.stringify(db))
fs.mkdirSync('shots',{recursive:true})
const app=await _electron.launch({executablePath:process.cwd()+'/Tramindigo4.app/Contents/MacOS/Electron',timeout:35000})
try{
const p=await app.firstWindow()
p.setDefaultTimeout(9000)
p.on('pageerror',e=>console.log(e.message))
await p.waitForSelector('#text')
await app.evaluate(({BrowserWindow})=>{const w=BrowserWindow.getAllWindows()[0];w.unmaximize();w.setBounds({x:10,y:38,width:1340,height:838});w.show();w.focus()})
const shot=async key=>{
 await p.mouse.move(10,7)
 await p.waitForTimeout(1000)
 await p.screenshot({path:'shots/'+key+'-editor.png'})
 try{
 const id=execFileSync('./window',[String(app.process().pid)]).toString().trim()
 execFileSync('/usr/sbin/screencapture',['-x','-o','-l',id,'shots/'+key+'.png'],{timeout:6000})
 }catch(e){console.log(e.message)}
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
}finally{await app.close()}
