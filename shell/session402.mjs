// Prueba de reapertura de Electron para comprobar que los datos de la sesión anterior sigan
// disponibles.
import {_electron} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'session402-'))
const file=path.join(dir,'Una novela.tramindigo')
const errors=[]
async function run(task){
 const app=await _electron.launch({executablePath:process.cwd()+'/.electron341/linux/electron',env:{...process.env,XDG_CONFIG_HOME:dir}})
 const p=await app.firstWindow()
 p.setDefaultTimeout(10000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',async d=>{errors.push(d.message());await d.dismiss()})
 try{
  await p.waitForSelector('#resume35')
  await task(p,app)
  await p.waitForFunction(()=>!document.querySelector('#app').inert)
  await app.evaluate(({BrowserWindow})=>{BrowserWindow.getAllWindows()[0].close()})
  if(!p.isClosed())await p.waitForEvent('close',{timeout:6000})
 }finally{await app.close().catch(()=>{})}
 assert.deepEqual(errors,[])
}
await run(async(p,app)=>{
 await p.click('#resume35')
 await p.fill('#text','Borrador en biblioteca')
 await app.evaluate(({dialog},file)=>{dialog.showSaveDialog=async()=>({canceled:false,filePath:file})},file)
 await p.keyboard.press('Control+Shift+s')
 await p.waitForFunction(()=>document.title.includes('Una novela')&&!document.querySelector('#app').inert)
 await p.fill('#text','Texto exclusivo del archivo')
 await p.click('.bar > [data-a=theme]:visible')
 await p.getByText('Vista',{exact:true}).first().click()
 await p.click('[data-a=patterns36]:visible')
 await p.click('[data-motif=script]')
 await p.click('#both36')
 await p.click('dialog .primary')
})
const check=async p=>{
 assert(await p.evaluate(()=>document.documentElement.classList.contains('night')))
 for(const s of ['aside','.scroll'])assert.match(await p.locator(s).evaluate(x=>getComputedStyle(x).backgroundImage),/svg/)
}
await run(async p=>{
 await check(p)
 await p.click('#resume35')
 await p.waitForFunction(()=>document.title.includes('Una novela')&&!document.querySelector('#app').inert)
 assert.match(await p.innerText('#text'),/Texto exclusivo/)
 await check(p)
 await p.getByText('Archivo',{exact:true}).first().click()
 await p.click('[data-a=file4-home]:visible')
 await p.waitForFunction(()=>document.title==='Tramíndigo')
 assert.match(await p.innerText('#text'),/Borrador en biblioteca/)
})
await run(async p=>{
 await p.click('#resume35')
 assert.match(await p.innerText('#text'),/Borrador en biblioteca/)
 await check(p)
})
console.log('Ubuntu: tres inicios, reanudación, tema, ambos patrones y biblioteca independientes')
