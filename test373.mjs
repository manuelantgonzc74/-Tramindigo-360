// Simula la ruta de actualización y ejercita los controles de grabación y de tema del editor.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
try{
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 p.setDefaultTimeout(6000)
 const errors=[],themes=[]
 p.on('pageerror',e=>{errors.push(e);console.log(e.message)})
 let db={tips:false,welcome:false,id:0,books:[{title:'Proyecto',index:0,goal:5000,lists:[[{title:'Origen',body:'',note:''}],[],[],[],[]]}]},audio,task,rev=0
 await p.exposeFunction('plumaAPI',(_,a,p)=>{
  if(a==='load')return {rev,content:JSON.stringify(db)}
  if(a==='save'){db=p.library;return {rev:++rev}}
  if(a==='titleTheme')themes.push(p.dark)
  if(a==='voiceWrite'){audio=p.audio;return 'c'.repeat(32)+'.webm'}
  if(a==='voiceRead')return audio
  if(a==='updates')task='v4.9.0'
  if(a==='downloadUpdate'&&p.tag==='v4.9.0')task='paquete.zip'
  if(a==='updateStatus')return task
  return true
 })
 await p.route('http://localhost:3000/test',r=>r.fulfill({path:'editor.html',contentType:'text/html'}))
 await p.goto('http://localhost:3000/test')
 await p.click('[data-a=theme]:visible')
 await p.waitForTimeout(100)
 assert(themes.includes(true)&&themes.includes(false))
 await p.click('[data-a=voice373]:visible')
 await p.fill('#voice373 input','Mi idea')
 await p.click('#record373')
 await p.waitForSelector('#stop373:enabled')
 await p.waitForTimeout(1200)
 await p.click('#stop373')
 await p.click('[data-play="0"]')
 await p.waitForFunction(()=>document.querySelector('#voice373 audio').currentTime>0)
 assert(audio.length>100)
 await p.keyboard.press('Escape')
 await p.waitForTimeout(1300)
 assert.equal(db.books[0].voices[0].title,'Mi idea')
 await p.getByText('Ayuda',{exact:true}).first().click()
 await p.click('[data-a=updates37]')
 assert.equal(await p.isVisible('#download373'),false)
 assert.equal(await p.isVisible('#folder373'),false)
 await p.click('#check37')
 await p.click('#download373')
 await p.waitForSelector('#folder373:visible')
 assert.equal(await p.isVisible('#download373'),false)
 assert.match(await p.innerText('#answer37'),/Descarga verificada/)
 assert.deepEqual(errors,[])
 console.log('OK 3.7.3')
}finally{await browser.close()}
