// SPDX-License-Identifier: GPL-3.0-only
// Los documentos de revisión se intercambian como texto. Nunca se ejecuta
// contenido importado ni se publican capítulos en un servidor.
import {download} from './publication'
import {narrator502,included502} from './readVoice502'
import {tr} from './ui44'
import './taller52.css'

const week=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb']
const tabs=['Plan y hábitos','Cambios','Comparar','Lectores beta','Autoría','Reparto','Academia']
const btn=(id,t)=>'<button type="button" id="w52'+id+'">'+t+'</button>'
const field=(id,t,limit=160)=>'<label>'+t+'<input maxlength="'+limit+'" id="w52'+id+'"></label>'
const area=(id,t)=>'<label>'+t+'<textarea id="w52'+id+'" maxlength="5000"></textarea></label>'
export function taller52({b,c,d,modal,esc,schedule,render,clean,snapshot,chapterText,daily,count,plain,request,diffWordsWithSpace,proposal}){
 modal('Estudio de escritura','<div id="w52"><nav>'+tabs.map((t,i)=>btn(i,tr(t))).join('')+'</nav><b>'+esc(c.title)+'</b><div id="w52pane"></div><p role="status" id="w52msg"></p></div>')
 const q=id=>d.querySelector('#w52'+id),pane=q('pane'),msg=q('msg')
 const click=(id,fn)=>q(id).onclick=fn
 const val=id=>q(id).value.trim()
 const note=t=>msg.textContent=t
 const select=(id,t,items)=>'<label>'+t+'<select id="w52'+id+'">'+items.map((x,i)=>'<option value="'+i+'">'+esc(x)+'</option>').join('')+'</select></label>'
 let stop=()=>{}
 d.addEventListener('close',()=>stop(),{once:true})
 function show(i){
  stop();stop=()=>{};note('');pane.onchange=null;pane.replaceChildren()
  tabs.forEach((_,j)=>q(j).classList.toggle('primary',i===j))
  ;[plan,edit,compare,beta,certificate,cast,school][i]()
 }
 tabs.forEach((_,i)=>click(i,()=>show(i)))
 function plan(){
  const hist=Array.from({length:28},(_,i)=>Math.max(0,daily(-i)))
  const sum=a=>a.reduce((x,y)=>x+y,0),active=hist.filter(Boolean).length
  const rest=Array.isArray(b.rest52)?b.rest52:[]
  const totals=week.map((_,i)=>sum(hist.filter((x,j)=>(new Date().getDay()+28-j)%7===i)))
  pane.innerHTML='<h3>Últimos 28 días</h3><p>'+active+' días activos · '+Math.round(sum(hist)/(active||1))+' palabras por día activo · máximo diario '+Math.max(...hist)+'</p><div class="bars52">'+week.map((w,i)=>'<span>'+w+'<meter min="0" max="'+Math.max(1,...totals)+'" value="'+totals[i]+'"></meter>'+totals[i]+'</span>').join('')+'</div><p>Últimos 7 días · '+sum(hist.slice(0,7))+' palabras frente a '+sum(hist.slice(7,14))+' la semana anterior.</p><h3>Días de descanso</h3><div class="bars52">'+week.map((w,i)=>'<label>'+w+'<input type="checkbox" '+(rest.includes(i)?'checked':'')+'></label>').join('')+'</div><label>Fecha objetivo<input type="date" id="w52date"></label><p id="w52pace"></p>'+btn('apply','Aplicar plan')
  q('date').value=b.deadline||''
  const left=Math.max(0,(Number(b.goal)||0)-sum(b.lists[0].map(ch=>count(chapterText(ch)))))
  function calculate(){
   const off=Array.from(pane.querySelectorAll('[type=checkbox]'),(x,i)=>x.checked?i:-1).filter(i=>i>=0)
   const until=q('date').valueAsDate
   const now=new Date(),dt=new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))
   let days=0
   if(until&&until-dt<3660*86400000)for(;dt<=until;dt.setUTCDate(dt.getUTCDate()+1))if(!off.includes(dt.getUTCDay()))days++
   const pace=Math.ceil(left/(days||1))
   q('pace').textContent=days?left+' palabras pendientes · '+days+' jornadas desde hoy · '+pace+' por jornada':'Elige una fecha dentro de diez años y deja al menos una jornada de escritura.'
   return {days,off,pace}
  }
  pane.onchange=calculate;calculate()
  click('apply',()=>{
   const {days,off}=calculate()
   if(!days)return
   b.rest52=off;b.deadline=val('date');schedule()
   note('Plan guardado. La recomendación se recalcula al abrir esta vista. Tu meta diaria manual se conserva.')
  })
 }
 function edit(){
  const items=Array.isArray(c.edits52)?c.edits52:[]
  pane.innerHTML='<p>Propón sustituir un fragmento único de un mismo bloque de texto. Cada aceptación conserva un borrador previo.</p>'+area('from',tr('Texto exacto'))+area('to',tr('Sustitución (vacía para borrar)'))+btn('add',tr('Proponer cambio'))+'<div id="w52list"></div>'
  function locate(text){
   const root=document.createElement('div');root.innerHTML=clean(c.body)
   if(!text||root.textContent.indexOf(text)<0||root.textContent.indexOf(text)!==root.textContent.lastIndexOf(text))return
   const it=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
   while(it.nextNode())if(it.currentNode.data.includes(text))return {root,node:it.currentNode}
  }
  click('add',()=>{
   if(items.length>=100)return note('Revisa los cambios pendientes antes de proponer más.')
   if(!locate(val('from'))||val('from')===val('to'))return note('Usa un fragmento único, sin cambios de formato, y una propuesta diferente.')
   items.push({from:val('from'),to:val('to')});c.edits52=items;schedule();show(1)
  })
  items.slice(0,100).forEach((r,i)=>{
   if(typeof r?.from!=='string'||typeof r.to!=='string')return
   q('list').insertAdjacentHTML('beforeend','<p><del>'+esc(r.from)+'</del> → <ins>'+esc(r.to)+'</ins></p>'+btn('yes'+i,tr('Aceptar'))+btn('no'+i,tr('Rechazar')))
   const remove=()=>{items.splice(i,1);schedule();show(1)}
   click('no'+i,remove)
   click('yes'+i,()=>{
    const target=locate(r.from)
    if(!target)return note('El original cambió o se repite. Revisa el capítulo.')
    snapshot('Antes de aceptar cambio',c)
    target.node.data=target.node.data.replace(r.from,()=>r.to)
    c.body=clean(target.root.innerHTML);remove();render()
   })
  })
 }
 function compare(){
  const drafts=[{name:'Actual',html:c.body},...c.drafts||[]]
  const options=drafts.map(v=>v.name+' '+(v.at||''))
  pane.innerHTML=select('a','Desde',options)+select('b','Hasta',options)+btn('copy','Crear borrador')+btn('diff','Comparar')+'<div id="w52out"></div>'
  if(options.length>1)q('a').value='1'
  click('copy',()=>{snapshot('Copia',c);schedule();show(2)})
  click('diff',()=>{
   const [x,y]=['a','b'].map(id=>plain(drafts[+val(id)].html))
   const parts=x.length+y.length<250000&&diffWordsWithSpace(x,y,{timeout:350,maxEditLength:2500})
   if(!parts){q('out').replaceChildren();return note('Diferencia demasiado extensa. Compara versiones más cercanas.')}
   note(count(x)+' → '+count(y)+' palabras · solo se compara el texto')
   q('out').innerHTML=parts.map(r=>r.added?'<ins>'+esc(r.value)+'</ins>':r.removed?'<del>'+esc(r.value)+'</del>':esc(r.value)).join('')
  })
 }
 function beta(){
  pane.innerHTML='<p>Envía el TXT por tu cuenta. Contiene el capítulo completo y tres preguntas. Pega aquí la respuesta del lector.</p>'+btn('send','Exportar para lectura')+field('reader','Lector')+area('feedback','Impresiones')+btn('save','Registrar respuesta')
  const all=Array.isArray(c.beta52)?c.beta52:[]
  click('send',()=>download('Lectura-beta.txt',c.title+'\n\n'+chapterText(c)+'\n\n¿Qué te atrapó?\n¿Dónde te perdiste?\n¿Qué esperas que ocurra después?'))
  click('save',()=>{
   if(!val('reader')||!val('feedback')||all.length>=100)return note('Indica lector y respuesta. Máximo 100 por capítulo.')
   all.push({name:val('reader'),text:val('feedback')});c.beta52=all;schedule();show(3)
  })
  all.slice(0,100).forEach((r,i)=>{
   pane.insertAdjacentHTML('beforeend','<p><b>'+esc(r?.name)+'</b> · '+esc(r?.text)+'</p>'+btn('remove'+i,'Eliminar respuesta'))
   click('remove'+i,()=>{if(confirm('¿Eliminar la respuesta?')){all.splice(i,1);schedule();show(3)}})
  })
 }
 function certificate(){
  pane.innerHTML='<h3>Constancia local de autoría</h3><p>Huella SHA-256 del texto del capítulo en UTF-8, sin formato. Autor declarado y fecha del equipo. No prueba identidad, originalidad ni fecha legal.</p>'+field('author','Nombre o seudónimo')+btn('hash','Generar constancia')+'<pre id="w52proof"></pre>'+btn('export','Guardar TXT')
  q('export').disabled=true;q('author').value=b.author||''
  q('author').oninput=()=>{q('proof').textContent='';q('export').disabled=true}
  click('hash',async()=>{
   const out=q('proof'),name=val('author'),text=chapterText(c)
   if(!name||!text)return note('Indica un autor y escribe el capítulo.')
   try{
    const hash=await request('hash52',{text})
    if(!out.isConnected||val('author')!==name)return
    if(!/^[a-f0-9]{64}$/.test(hash))throw Error()
    out.textContent=['Tramíndigo · Constancia local',name,b.title,c.title,new Date().toISOString(),count(text)+' palabras','SHA-256 UTF-8 · texto plano',hash,'Declaración sin certificación externa.'].join('\n')
    q('export').disabled=false
   }catch{note('No se pudo generar la huella.')}
  })
  click('export',()=>download('Constancia.txt',q('proof').textContent))
 }
 function cast(){
  const people=b.lists[2].slice(0,100),names=['Narrador',...people.map(r=>r.title)]
  const voices=included502.map(x=>x[1])
  pane.innerHTML='<p>Escribe las intervenciones como «Nombre: texto» en líneas separadas. El narrador lee el resto. Las voces integradas cambian de idioma o acento.</p>'+btn('play','Leer capítulo')+btn('stop','Detener')+names.map((n,i)=>select('actor'+i,n,voices)).join('')
  const actors=[b,...people]
  actors.forEach((o,i)=>{
   const el=q('actor'+i)
   el.selectedIndex=Math.max(0,included502.findIndex(x=>x[0]===o.actor52))
   el.onchange=()=>{o.actor52=included502[el.selectedIndex][0];schedule()}
  })
  let player
  stop=()=>{player?.close();player=null}
  click('stop',()=>{stop();note('Lectura detenida')})
  click('play',()=>{
   stop()
   const queue=[]
   for(let line of chapterText(c).split('\n')){
    const p=line.indexOf(':'),i=p>0?names.indexOf(line.slice(0,p).trim(),1):-1
    if(i>0)line=line.slice(p+1)
    const voice=included502[+val('actor'+Math.max(0,i))][0]
    for(const part of line.trim().match(/.{1,230}(?:\s|$)|.{1,230}/gu)||[])queue.push([part,voice])
   }
   let pos=0
   const next=()=>{if(pos<queue.length)player.play(...queue[pos++],1);else{stop();note('Fin de lectura')}}
   player=narrator502(request,next,()=>note('Leyendo…'),()=>{stop();note('No se pudo reproducir la voz')});next()
  })
 }
 function school(){
  const lessons=[['Deseo','Da un objetivo concreto al personaje. Escribe la escena sin nombrar lo que desea. ¿Qué gesto lo delata?'],['Conflicto','Enfrenta dos objetivos incompatibles. Reescribe el final haciendo que ganar tenga un coste.'],['Subtexto','Redacta seis réplicas sobre una tarea cotidiana entre dos enemigos. Elimina toda explicación del conflicto.'],['Punto de vista','Narra el mismo incidente desde dos testigos. Tacha lo que cada uno no podía saber.'],['Ritmo','Lee en voz alta. Alterna una oración larga con dos breves y anota cómo cambia la tensión.'],['Continuidad','Registra una pista y su desenlace. Mueve el capítulo de la revelación y revisa los avisos de continuidad.']]
  pane.innerHTML='<p>Ejercicios de escritura creativa · cuaderno de esta novela</p>'+lessons.map(([t,x],i)=>'<details><summary>'+t+'</summary><p>'+x+'</p>'+area('ex'+i,'Tu práctica')+'</details>').join('')
  lessons.forEach((_,i)=>{
   const el=q('ex'+i);el.value=typeof b.school52?.[i]==='string'?b.school52[i]:''
   el.oninput=()=>{if(!Array.isArray(b.school52))b.school52=[];b.school52[i]=el.value;schedule()}
  })
 }
 show(proposal===undefined?0:1)
 if(proposal!==undefined&&proposal.length<=5000)q('from').value=proposal
}
