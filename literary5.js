// SPDX-License-Identifier: GPL-3.0-only
// Revisión de narrativa en español. No sustituye texto, no usa servicios y no
// escribe resultados en la novela. La ficha solo conserva preferencias explícitas.
import './literary5.css'

const rules5={
 repeat:'Palabras cercanas', adverb:'Adverbios en -mente', filler:'Muletillas',
 speaker:'Verbos de habla', tense:'Tiempo narrativo', name:'Nombres propios',
 dash:'Raya de diálogo', quote:'Comillas', sentence:'Oraciones extensas', para:'Párrafos extensos'
}
const profiles5=[
 {name:'Equilibrado',sentence:35,para:140,gap:45},
 {name:'Prosa breve',sentence:24,para:90,gap:60},
 {name:'Prosa extensa',sentence:55,para:210,gap:28}
]
const norm=s=>s.normalize('NFC').toLowerCase()
const fold=s=>norm(s).replace(/[áéíóúü]/g,c=>'aeiouu'['áéíóúü'.indexOf(c)])
const common=new Set('aunque antes ahora siempre todos todas alguien cuando donde mientras desde hasta entonces sobre porque estaba había después todavía aquel aquella también fueron tenía entre tanto nunca hacía hacia durante había quizá nosotros tiempo como mucho mismo misma aquella quien fuera otras otros tiene puede estaba hacer'.split(' '))
const speech=new Set('dijo preguntó respondió exclamó gritó susurró murmuró contestó replicó añadió explicó afirmó dice pregunta responde exclama grita susurra murmura contesta replica añade explica afirma'.split(' '))
const past=new Set('estaba tenía caminó avanzó miró vio oyó escuchó regresó abrió cerró entró salió corrió pensó volvió sintió observó buscó caminaba miraba veía oía sentía buscaba'.split(' '))
const present=new Set('está tiene camina avanza mira ve oye escucha regresa abre cierra entra sale corre piensa vuelve siente observa busca'.split(' '))
const defaultFill='de repente, en realidad, sin duda, de pronto, por así decirlo'
const MAX_PER_RULE=100
const fmt=n=>n.toLocaleString('es-ES')

// Los alias declarados y el diccionario compartido evitan que un nombre
// legítimo se marque como variante. Solo sugerimos cambios de una letra o tilde.
function names5(db,b){
 const world=db.sagas4?.find?.(s=>s?.id===b.saga4)||b.world4
 const names=new Map(),exclude=new Set()
 const add=(s,onlyExclude=false)=>{
  if(typeof s!=='string')return
  for(const w of s.slice(0,4000).match(/[\p{L}\p{M}]+/gu)||[]){
   if(w.length<4||w.length>32)continue
   exclude.add(norm(w))
   if(onlyExclude||!/^\p{Lu}/u.test(w)||names.size>=8000)continue
   const key=fold(w)
   if(names.has(key)&&names.get(key)!==w)names.set(key,null)
   else names.set(key,w)
  }
 }
 for(const line of String(world?.words||'').slice(0,60000).split('\n'))add(line,true)
 for(const item of [...b.lists[2],...b.lists[3]]){
  add(item.title)
  if(Array.isArray(item.aliases))for(const alias of item.aliases)add(alias,true)
 }
 for(const w of b.protected41||[])add(w,true)
 for(const item of world?.cards||[]){add(item.name);add(item.aliases,true)}
 const masks=new Map()
 for(const [key,canonical] of names){
  if(key.length<6||!canonical)continue
  for(let i=1;i<key.length;i++){
   const masked=key.slice(0,i)+'*'+key.slice(i+1)
   masks.set(masked,masks.has(masked)?null:canonical)
  }
 }
 return w=>{
  if(!/^\p{Lu}/u.test(w)||w.length>32||exclude.has(norm(w)))return
  const k=fold(w)
  if(names.has(k))return names.get(k)
  if(k.length<6)return
  let candidate
  for(let i=1;i<k.length;i++){
   const key=k.slice(0,i)+'*'+k.slice(i+1)
   if(!masks.has(key))continue
   if(!masks.get(key)||candidate&&candidate!==masks.get(key))return
   candidate=masks.get(key)
  }
  return candidate
 }
}

// Mismo recorrido para el HTML limpio y el editor visible. Los saltos virtuales
// separan párrafos y no desplazan la selección entre nodos con formato en línea.
function flatten5(root,track=false){
 const runs=[],pieces=[]
 let length=0
 const block=/^(P|DIV|BR|LI|H2|H3|BLOCKQUOTE|UL|OL)$/
 const br=()=>{if(pieces.length&&pieces.at(-1)!=='\n'){pieces.push('\n');length++}}
 let node=root.firstChild
 while(node){
  if(node.nodeType===3){
   if(track)runs.push({node,at:length})
   pieces.push(node.data);length+=node.length
  }else if(block.test(node.nodeName))br()
  if(node.firstChild){node=node.firstChild;continue}
  while(node!==root&&!node.nextSibling){
   if(block.test(node.nodeName))br()
   node=node.parentNode
  }
  if(node===root)break
  if(block.test(node.nodeName))br()
  node=node.nextSibling
 }
 return {text:pieces.join(''),runs}
}
function locate5(hit){
 const editor=document.querySelector('#text')
 if(!editor)return false
 const {text,runs}=flatten5(editor,true)
 const start=hit.at,end=start+hit.part.length
 if(!text.startsWith(hit.part,start))return false
 const a=runs.find(r=>r.at<=start&&r.at+r.node.length>start)
 const b=runs.find(r=>r.at<end&&r.at+r.node.length>=end)
 if(!a||!b)return false
 const span=document.createRange()
 span.setStart(a.node,start-a.at);span.setEnd(b.node,end-b.at)
 editor.focus({preventScroll:true})
 const sel=getSelection();sel.removeAllRanges();sel.addRange(span)
 const scroll=editor.closest('.scroll')
 if(scroll)scroll.scrollTop+=span.getBoundingClientRect().top-scroll.getBoundingClientRect().top-scroll.clientHeight/2
 else a.node.parentElement.scrollIntoView({block:'center'})
 return true
}
const blank5=()=>({words:0,dialogue:0,sentences:0,paras:0,hits:Object.fromEntries(Object.keys(rules5).map(k=>[k,{total:0,rows:[]}]))})
// Analiza capítulos por turnos. Las palabras recientes, las muestras de avisos
// y las muletillas tienen límites independientes del tamaño de la biblioteca.
function* scan5(text,idx,out,profile,fill,names){
 const words=[],last=new Map(),motifs=new Map(),verbs=new Map()
 let count=0,para=0,sentence=0,begin=0,sentBegin=0,dialogue=false,line=true,incise=false
 let previous='',tense='',run=0,checked=0,lastQuote='',quotes=[],straight=false
 const add=(rule,at,size,why)=>{
  const group=out.hits[rule]
  group.total++
  if(group.rows.length>=MAX_PER_RULE)return
  size=Math.min(size,80)
  group.rows.push({idx,at,part:text.slice(at,at+size),left:text.slice(Math.max(0,at-42),at),
   right:text.slice(at+size,at+size+49),why})
 }
 function finishSentence(){
  if(!sentence)return
  if(sentence>profile.sentence)add('sentence',sentBegin,Math.min(38,lastEnd-sentBegin),sentence+' palabras. Busca un punto de descanso para el lector.')
  out.sentences++;sentence=0
 }
 function endPara(){
  finishSentence()
  if(para){
   out.paras++
   if(para>profile.para)add('para',begin,Math.min(38,lastEnd-begin),para+' palabras. ¿Cambia el foco o la acción dentro del párrafo?')
  }
  para=0;dialogue=false;line=true;incise=false;previous='';words.length=0
 }
 let lastEnd=0
 for(const m of text.matchAll(/[\p{L}\p{M}]+|[«»“”‘’"—–\-…!?.,;:\n]/gu)){
  if(++checked%1024===0)yield
  const raw=m[0],at=m.index,end=at+raw.length,after=text[end]
  if(raw==='\n'){endPara();continue}
  if(line){
   line=false
   if(raw==='—'||raw==='–'||raw==='-'){
    dialogue=true;incise=true
    if(raw!=='—')add('dash',at,1,'Si es un diálogo, prueba con la raya (—) en lugar de guion.')
    else if(after===' ')add('dash',at,2,'La raya inicial va unida a la primera palabra.')
    continue
   }
  }
  if(raw==='—'&&incise){
   if(dialogue){
    if(!/\s/.test(text[at-1])||after===' ')add('dash',at,1,'Separa la intervención de la acotación y une la raya al inciso.')
   }else if(/\s/.test(text[at-1])||after&&/\p{L}/u.test(after)){
    add('dash',at,1,'Revisa los espacios de la raya que cierra el inciso.')
   }
   dialogue=!dialogue;continue
  }
  if('«“‘'.includes(raw)){
   if(quotes.length<100)quotes.push({end:'»”’'['«“‘'.indexOf(raw)],at})
   continue
  }
  if('»”’'.includes(raw)){
   if(quotes.at(-1)?.end===raw)quotes.pop()
   else if(raw!=='’')add('quote',at,1,'Verifica el signo de apertura que corresponde a este cierre.')
   continue
  }
  if(raw==='"'){
   if(!straight){add('quote',at,1,'Considera las comillas angulares « » en texto español.');lastQuote=at}
   straight=!straight;continue
  }
  if('…!?.'.includes(raw)){
   if(raw==='.'&&/^(sr|sra|dr|dra|etc|pág|ud|uds|núm)$/.test(previous))continue
   finishSentence();words.length=0;previous='';continue
  }
  if(!/^\p{L}/u.test(raw))continue
  const key=raw.length<=80?norm(raw):''
  out.words++;count++;lastEnd=end
  if(!para++)begin=at
  if(!sentence++)sentBegin=at
  if(dialogue)out.dialogue++
  if(!key)continue
  if(key.length>=5&&!common.has(key)&&!speech.has(key)&&!key.endsWith('mente')){
   const prev=last.get(key)
   if(prev&&count-prev<=profile.gap)add('repeat',at,raw.length,'Aparece otra vez a '+(count-prev)+' palabras. Considera omitirla si no buscas énfasis.')
   if(last.size>=1024)last.clear()
   last.set(key,count)
  }
  if(key.length>=7&&key.endsWith('mente')){
   const prev=last.get('-mente')
   if(prev&&count-prev<=70)add('adverb',at,raw.length,'Dos terminaciones en -mente muy próximas. ¿Un verbo preciso expresaría la misma idea?')
   last.set('-mente',count)
  }
  if(incise&&!dialogue&&speech.has(key)){
   if(count-(verbs.get(key)??-200)<=110)add('speaker',at,raw.length,'Se repite este verbo de habla. Si el turno es claro, prueba a omitir la acotación.')
   verbs.set(key,count)
  }
  if(!incise&&!quotes.length&&!straight){
   const marker=past.has(key)?'pasado':present.has(key)?'presente':''
   if(marker){
    if(tense&&marker!==tense&&run>=2)add('tense',at,raw.length,'Posible cambio de '+tense+' a '+marker+'. Comprueba si es deliberado.')
    run=marker===tense?run+1:1;tense=marker
   }
  }
  const name=names(raw)
  if(name)add('name',at,raw.length,'¿Querías escribir «'+name+'»? Revisa la ficha y sus alias.')
  words.push({key,at});if(words.length>5)words.shift()
  const possibles=fill.get(key)
  if(possibles)for(const phrase of possibles){
   const first=words.at(-phrase.length)
   if(!first||!phrase.every((w,j)=>words[words.length-phrase.length+j].key===w))continue
   const token=phrase.join(' ')
   if(count-(motifs.get(token)??-400)<=300)add('filler',first.at,end-first.at,'Giro repetido en 300 palabras. Valora si puedes suprimirlo.')
   motifs.set(token,count)
  }
  previous=key
 }
 endPara()
 if(straight)add('quote',lastQuote,1,'Comillas rectas sin pareja en este capítulo.')
 for(const q of quotes)add('quote',q.at,1,'No se encontró el cierre '+q.end+' en este capítulo.')
}

export function openLiterary5({b,db,esc,modal,clean,schedule,go}){
 const chapters=b.lists[0]
 const pref=b.literary5
 const saved=Number.isInteger(pref?.profile)&&profiles5[pref.profile]?pref.profile:0
 const list=typeof pref?.list==='string'?pref.list.slice(0,400):defaultFill
 modal('Revisión literaria','<div id="literary5">'+
  '<div class="filters5"><label>Texto<select id="scopeL5"><option value="here">Capítulo actual</option><option value="all">Toda la novela</option></select></label>'+
  '<label>Perfil<select id="modeL5">'+profiles5.map((p,i)=>'<option value="'+i+'">'+p.name+'</option>').join('')+'</select></label>'+
  '<button type="button" id="runL5" class="primary">Analizar</button></div>'+
  '<details><summary>Personalizar la revisión</summary><p id="limitsL5"></p>'+
  '<label>Muletillas separadas por comas (hasta cinco palabras por giro)<textarea id="listL5" maxlength="400" rows="2"></textarea></label>'+
  '<button id="saveL5" type="button">Guardar perfil en la novela</button> <span id="savedL5" role="status"></span></details>'+
  '<div id="progressL5" role="status"></div><div id="summaryL5"></div>'+
  '<div class="filters5" id="legendL5" hidden><label>Mostrar<select id="pickL5"></select></label><span id="numberL5"></span></div>'+
  '<div id="resultsL5"></div><small>Lectura local en español. Los avisos son orientativos. El diálogo se estima por rayas de intervención. Se muestran hasta 100 ejemplos por tipo y el texto no se modifica.</small></div>')
 const root=document.querySelector('#literary5'),d=root.closest('dialog')
 const q=id=>root.querySelector('#'+id+'L5')
 const active=()=>root.isConnected&&d.open
 const mode=q('mode'),scope=q('scope'),pick=q('pick'),items=q('results'),run=q('run')
 mode.selectedIndex=saved
 q('list').value=list
 let running=false,stop=false,report
 const profile=()=>profiles5[mode.selectedIndex]
 function limits(){
  const p=profile()
  q('limits').textContent='Avisos a partir de '+(p.sentence+1)+' palabras por oración o '+(p.para+1)+' por párrafo. Repeticiones en '+p.gap+' palabras.'
 }
 limits()
 function changed(){
  limits();q('saved').textContent=''
  if(report)q('progress').textContent='Cambiaste los ajustes. Pulsa Analizar para actualizar el informe.'
 }
 mode.onchange=scope.onchange=q('list').oninput=changed
 q('save').onclick=()=>{
  b.literary5={profile:mode.selectedIndex,list:q('list').value.slice(0,400)}
  schedule();q('saved').textContent='Perfil guardado'
 }
 function results(){
  if(!report)return
  const hits=pick.value?[report.hits[pick.value]]:Object.values(report.hits)
  const rows=hits.flatMap(g=>g.rows).sort((a,b)=>a.idx-b.idx||a.at-b.at)
  const total=hits.reduce((n,g)=>n+g.total,0)
  q('number').textContent=fmt(total)+' avisos'+(total>rows.length?' · '+fmt(rows.length)+' ejemplos':'')
  items.replaceChildren()
  if(!rows.length){items.textContent='Sin avisos para estos criterios.';return}
  let offset=0
  const more=document.createElement('button')
  more.type='button';more.textContent='Mostrar más'
  more.onclick=()=>{
   more.remove()
   for(const row of rows.slice(offset,offset+25)){
    const article=document.createElement('div')
    article.className='hitL5'
    article.innerHTML='<div><strong>'+esc(chapters[row.idx].title.slice(0,120))+' · '+esc(rules5[row.type])+'</strong>'+
     '<p>'+esc(row.left)+'<mark>'+esc(row.part)+'</mark>'+esc(row.right)+'</p><small>'+esc(row.why)+'</small></div><button type="button">Ir al texto</button>'
    article.querySelector('button').onclick=()=>{
     d.close();go(row.idx)
     if(!locate5(row))alert('El texto ha cambiado. Vuelve a analizarlo para localizar el fragmento.')
    }
    items.append(article)
   }
   offset+=25
   if(offset<rows.length)items.append(more)
  }
  more.onclick()
 }
 pick.onchange=results
 function show(out){
  const stats=[
   [fmt(out.words),'Palabras'],[fmt(out.paras),'Párrafos'],[fmt(out.sentences),'Oraciones'],
   [out.sentences?(out.words/out.sentences).toLocaleString('es-ES',{maximumFractionDigits:1}):'0','Palabras por oración'],
   [Math.round(100*out.dialogue/(out.words||1))+' %','Diálogo estimado']
  ]
  q('summary').innerHTML=stats.map(([value,label])=>'<div><b>'+value+'</b>'+label+'</div>').join('')
  q('legend').hidden=false
  pick.replaceChildren(new Option('Todos los avisos',''))
  for(const [id,group] of Object.entries(out.hits)){
   for(const r of group.rows)r.type=id
   pick.add(new Option(rules5[id]+' · '+fmt(group.total),id))
  }
  report=out;results()
 }
 async function analyze(){
  if(running){stop=true;return}
  const fill=new Map()
  for(const phrase of q('list').value.slice(0,400).split(/[,;\n]+/)){
   const tokens=norm(phrase).match(/[\p{L}\p{M}]+/gu)||[]
   if(!tokens.length)continue
   if(tokens.length>5){q('progress').textContent='Usa hasta cinco palabras por muletilla.';return}
   const key=tokens.at(-1)
   if(!fill.has(key))fill.set(key,[])
   if(!fill.get(key).some(a=>a.join(' ')===tokens.join(' ')))fill.get(key).push(tokens)
  }
  running=true;stop=false;run.textContent='Detener'
  mode.disabled=scope.disabled=q('list').disabled=true
  report=null;q('summary').replaceChildren();items.replaceChildren();q('legend').hidden=true
  const out=blank5(),all=scope.value==='all',total=all?chapters.length:1
  const pause=()=>new Promise(resolve=>setTimeout(resolve,0))
  q('progress').textContent='Preparando la revisión…'
  try{
   await pause()
   if(!active())return
   if(stop){q('progress').textContent='Análisis detenido.';return}
   const names=names5(db,b)
   let then=performance.now()
   for(let n=0;n<total;n++){
    const idx=all?n:b.index
    const node=document.createElement('template')
    node.innerHTML=clean(chapters[idx].body)
    const scan=scan5(flatten5(node.content).text,idx,out,profile(),fill,names)
    let step
    do{
     step=scan.next()
     if(performance.now()-then>20){
      q('progress').textContent='Capítulo '+(n+1)+' de '+total+' · '+fmt(out.words)+' palabras'
      await pause()
      if(!active())return
      if(stop){q('progress').textContent='Análisis detenido.';return}
      then=performance.now()
     }
    }while(!step.done)
   }
   q('progress').textContent=out.words?profile().name+' · '+(all?total+' capítulos':'Capítulo actual'):'No hay texto para revisar.'
   show(out)
  }catch{
   q('progress').textContent='No se pudo completar la revisión. Prueba con un solo capítulo.'
  }finally{
   running=false;run.textContent='Analizar';mode.disabled=scope.disabled=q('list').disabled=false
  }
 }
 run.onclick=analyze
 analyze()
}
