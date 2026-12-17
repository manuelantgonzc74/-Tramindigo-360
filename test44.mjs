// Pruebas locales de idioma, conservación del manuscrito y consulta morfológica.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import {mkdtempSync,existsSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const dir=mkdtempSync(join(tmpdir(),'libro-'))
const core=spawn(process.env.CORE4,[dir])
const lines=createInterface({input:core.stdout})[Symbol.asyncIterator]()
let chain=Promise.resolve(),file=join(dir,'Cetrácaris.tramindigo')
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
 const p=await browser.newPage({viewport:{width:1350,height:860}})
 p.setDefaultTimeout(15000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',async d=>{errors.push(d.message());await d.dismiss()})
 await p.exposeFunction('plumaAPI',(_,a,v)=>a==='docPick'?call('docSelect',{path:file}):['ready','titleTheme'].includes(a)?true:call(a,v))
 const external=[];await p.route("**/*",r=>{external.push(r.request().url());return r.abort()})
 await p.route('http://localhost:3000/',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))
 await p.goto('http://localhost:3000/')
 const shot=async name=>{if(process.env.SHOTS44)await p.waitForTimeout(600);if(process.env.SHOTS44)await p.screenshot({path:join(process.env.SHOTS44,name+'.png')})}
 const menu=async action=>{
   const group=p.locator('.bar details').filter({has:p.locator('[data-a="'+action+'"]')})
   await group.locator('summary').click()
   await group.locator('[data-a="'+action+'"]').click()
 }
 await p.selectOption('#startLanguage44',{index:1})
 assert.match(await p.innerText('#resume35'),/Open editor/)
 await p.click('#resume35')
 const key=p.locator('#text')
 await key.fill('Llegaba siempre durante el invierno. Archivo Novela Papelera')
 await menu('lex41')
 const lookup=async (w,needle)=>{
   await p.fill('#w41',w)
   await p.click('#lex41 form button')
   await p.waitForFunction(term=>document.querySelector('#lexOut')?.innerText.includes(term),needle)
 }
 await lookup('Durante,','a lo largo de')
 await lookup('siempre','constantemente')
 await lookup('hermosas','hermoso')
 await lookup('oscuros','oscuro')
 await lookup('caminaban','caminar')
 await lookup('llegaba','llegar')
 await lookup('corría','correr')
 await lookup('sin embargo','no obstante')
 await lookup('llegaba','arribaba')
 await shot('lemas')
 await p.click('#closeLex')
 const text=await key.innerText()
 for(const [i,lang,label,word] of [[1,'en-US','File','house'],[2,'fr','Fichier','maison'],[3,'pt-BR','Arquivo','livro'],[0,'es','Archivo','casa']]){
   await menu('language44')
   await p.selectOption('#ui44',{index:i})
   await p.selectOption('#dict44',{index:i?i+7:0})
   if(i===2)await shot('idiomas')
   await p.click('dialog[open] button[type=submit]')
   assert.equal(await key.getAttribute('lang'),lang)
   assert.equal((await p.innerText('.bar summary')).trim(),label)
   assert.equal(await key.innerText(),text)
   if(i===1)await shot("ingles")
   if(i===3)await shot("portugues")
   await key.fill(word+' zzzxxqq')
   await p.keyboard.press('F7')
   await p.waitForSelector('.rev32')
   const body=await p.innerText('.rev32')
   assert.match(body,/zzzxxqq/)
   if(i)assert.doesNotMatch(body,/LanguageTool/)
   await p.keyboard.press('Escape')
   await key.fill(text)
   if(i===2){
     await p.waitForTimeout(1500)
     await p.reload()
     await p.click('#resume35')
     assert.equal(await key.getAttribute('lang'),lang)
     assert.equal((await p.innerText('.bar summary')).trim(),label)
     assert.equal(await key.innerText(),text)
     await shot('frances')
   }
 }
 assert.deepEqual(external,[])
 assert.deepEqual(errors,[])
 console.log('Idiomas, tesauro, recarga y red OK')
}finally{await browser.close();await chain;core.stdin.end()}
