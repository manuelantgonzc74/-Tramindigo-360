import {_electron} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const folder=fs.mkdtempSync('/tmp/tram-test-')
fs.mkdirSync(folder+'/Tramindigo-Pruebas')
const app=await _electron.launch({executablePath:process.cwd()+'/.electron341/linux/electron',env:{...process.env,DISPLAY:process.env.DISPLAY,XDG_CONFIG_HOME:folder},timeout:12000})
try{
const p=await app.firstWindow()
p.setDefaultTimeout(6000)
p.on('pageerror',console.error)
await p.click('#resume35')
await p.getByText('Herramientas',{exact:true}).click()
await p.click('[data-a=sounds]')
await p.check('#keySound')
await p.selectOption('#keyProfile','pc')
await p.click('.primary')
await p.evaluate(()=>{
 const fn=AudioBufferSourceNode.prototype.start
 window.strikes=0
 AudioBufferSourceNode.prototype.start=function(...args){window.strikes++;return fn.apply(this,args)}
})
await p.click('#text')
await p.keyboard.type('Hola ')
await p.keyboard.press('Backspace')
await p.keyboard.press('Enter')
assert.equal(await p.evaluate(()=>window.strikes),7)
await p.fill('#text','De repente, apareció un árbol azul.')
await p.click('footer [data-a=review]')
await p.click('[data-tab="3"]')
await p.click('[data-a=fix0]')
await p.click('dialog [data-a=close]')
assert.match(await p.innerText('#text'),/^De pronto/)
await p.click('[data-a=selectChapter]')
assert.equal(await p.evaluate(()=>getSelection().toString()),'De pronto, apareció un árbol azul.')
for(const [cmd,align] of [['Center','center'],['Left','left'],['Right','right'],['Full','justify']]){
 await p.click('#text')
 await p.click('[data-a=fmtjustify'+cmd+']')
 assert.equal(await p.locator('#text > :first-child').evaluate(n=>getComputedStyle(n).textAlign),align)
}
await p.click('[data-a=banner]')
await p.click('[data-scene="2"]')
await p.click('.primary')
await p.locator('.handle1').press('Shift+ArrowRight')
await p.click('header [data-a=notes341]')
await p.click('#addNote341')
await p.fill('#noteBody341','Guardada en Linux')
await p.waitForTimeout(1300)
const db=JSON.parse(fs.readFileSync(folder+'/Tramindigo-Pruebas/Biblioteca/Biblioteca.json','utf8'))
assert.equal(db.books[0].lists[4][0].body,'Guardada en Linux')
assert(db.books[0].lists[0][0].body.includes('azul'))
assert.equal(db.books[0].banner,2)
assert.equal(db.books[0].lists[0][0].indents[1],0.5)
assert(db.keySound);assert.equal(db.keyProfile,'pc');console.log('Linux 3.6 OK')
}finally{await app.close()}
