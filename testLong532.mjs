// SPDX-License-Identifier: GPL-3.0-only
// Prueba de extremo a extremo en un perfil desechable. Dos procesos Go y dos
// páginas independientes evitan confundir la copia en memoria con el archivo real.
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'

const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const sentence='La noche que llegó Inés los barcos dejaron el puerto. '
const url='http://localhost:3000/'
async function session(dir,file,first,run){
 const core=spawn(process.env.CORE4,first?[dir]:[dir,file])
 const closed=new Promise(resolve=>core.once('close',resolve))
 const lines=createInterface({input:core.stdout})[Symbol.asyncIterator]()
 let chain=Promise.resolve()
 const call=(action,data={})=>{
  const result=chain.then(async()=>{
   core.stdin.write(JSON.stringify({id:1,action,data})+'\n')
   const r=JSON.parse((await lines.next()).value)
   if(r.error)throw Error(r.error)
   return r.value
  })
  chain=result.catch(()=>{})
  return result
 }
 const p=await browser.newPage({viewport:{width:1366,height:768}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',async d=>{errors.push(d.message());await d.dismiss()})
 p.setDefaultTimeout(60000)
 try{
  if(first){
   const stub={...first.books[0],lists:[[{title:'Biblioteca',body:'',note:''}],[],[],[],[]]}
   await call('save',{rev:0,library:{welcome:false,tips:false,auto373:false,resume402:true,id:0,books:[stub]}})
   await call('docSelect',{path:file})
   await call('docAs',{library:first})
   await call('docClose')
  }
  await p.exposeFunction('plumaAPI',(_,a,v)=>['ready','titleTheme','pending4','exit'].includes(a)?a!=='pending4':call(a,v))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:process.env.EDITOR_HTML||'editor.html',contentType:'text/html'}):r.abort())
  await p.goto(url)
  await p.waitForFunction(()=>document.title.includes('.tramindigo')&&!document.querySelector('#app').inert)
  await run(p,call)
  assert.deepEqual(errors,[])
 }finally{
  await p.close()
  await chain
  core.stdin.end('{"id":0,"action":"sessionEnd"}\n')
  await closed
 }
}
async function test(total,n){
 const dir=mkdtempSync(join(tmpdir(),'tram-532-'))
 const file=join(dir,'El puerto.tramindigo')
 const part='<p>'+sentence.repeat(9)+'<em>'+sentence.trim()+'</em></p>'
 const chapters=Array.from({length:n},(_,i)=>({title:'Puerto '+i,body:part.repeat(total/n/100),note:'Nota '+i}))
 const book={title:'El puerto',index:0,sheets471:true,goal:total*2,lists:[chapters,[],[],[],[]]}
 const start=Date.now(),times=[]
 try{
  await session(dir,file,{id:0,books:[book]},async p=>{
   const loaded=Date.now()-start
   for(const i of new Set([0,Math.floor(n/2),n-1])){
    if(i)await p.click('.chapters [data-a=chap'+i+']')
    await p.waitForFunction(i=>document.querySelector('h1').textContent==='Puerto '+i,i)
    await p.locator('#text').evaluate(el=>{
     el.focus()
     const end=el.lastChild.lastChild.firstChild
     getSelection().collapse(end,end.length)
     window.samples=[]
     let start
     el.addEventListener('input',()=>{start=performance.now()},{capture:true})
     el.addEventListener('input',()=>window.samples.push(performance.now()-start))
    })
    await p.keyboard.type(' Texto final.')
    times.push(...await p.evaluate(()=>window.samples))
    chapters[i].body=chapters[i].body.replace(/<\/em><\/p>$/,' Texto final.</em></p>')
    assert.equal(await p.innerHTML('#text')===chapters[i].body,true,'Texto o formato durante la edición '+i)
    assert.equal(parseInt(await p.innerText('#words')),total/n+2)
   }
   await p.keyboard.press('Control+s')
   await p.waitForFunction(()=>document.querySelector('#sync').textContent.includes('.tramindigo')&&!document.querySelector('#app').inert)
   times.sort((a,b)=>a-b)
   console.log({total,n,loaded,medianInput:times[Math.floor(times.length/2)],maxInput:times.at(-1)})
  })
  await session(dir,file,null,async(p,call)=>{
   assert.equal(await p.innerHTML('#text')===chapters.at(-1).body,true,'Reapertura del último capítulo')
   await call('docChoose',{startup:true})
   const saved=(await call('docRead')).library.books[0]
   assert.equal(saved.lists[0].length,n)
   for(const [i,c] of saved.lists[0].entries()){
    assert.equal(c.title,chapters[i].title)
    assert.equal(c.note,chapters[i].note)
    assert.equal(c.body===chapters[i].body,true,'Relectura completa '+i)
   }
   console.log('OK guardado y reapertura',total,n,Date.now()-start)
  })
 }finally{rmSync(dir,{recursive:true,force:true})}
}
try{
 for(const [total,n] of [[100000,1],[100000,40],[250000,50],[500000,100]])await test(total,n)
}finally{await browser.close()}
