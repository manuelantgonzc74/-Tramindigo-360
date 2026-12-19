import {validSagaAtlas} from './atlas'
import {bindIndents,indentFields} from './front472.mjs'
// Herramientas de saga y universo narrativo. Combina los datos de la novela con la biblioteca que
// contiene sus relaciones.
// validWorld comprueba la estructura al recuperar datos de proyectos.
import {validHistory,expand,compact} from './archive41.mjs'
// SPDX-License-Identifier: GPL-3.0-only
import {diffWordsWithSpace} from 'diff'
import {download} from './publication'
const uid=()=>Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
const split=s=>String(s||'').split(/[,;\n]/).map(t=>t.trim()).filter(Boolean)
const norm=s=>String(s||'').trim().toLocaleLowerCase('es')
const types=['Personaje','Reino','Ciudad','Lugar','Religión','Cultura','Criatura','Magia','Objeto','Idioma','Organización','Acontecimiento','Glosario','Documento']
const prompts={
 Personaje:'Nombre, aspecto, personalidad, motivaciones, secretos, miedos, objetivo, habilidades, afiliaciones, parentesco, evolución, estado y arco narrativo',
 Reino:'Gobierno, historia, economía y habitantes', Ciudad:'Ubicación, población y acontecimientos',Religión:'Deidades, creencias y rituales',Cultura:'Costumbres, tradiciones y sociedad',Criatura:'Especie, hábitat y características',Magia:'Reglas, límites y consecuencias',Objeto:'Propietario, historia y características',Idioma:'Vocabulario, gramática y expresiones',Organización:'Jerarquías, miembros y objetivos'}
export function universe(db,b){
 return (db.sagas4||[]).find(s=>s.id===b.saga4)||b.world4
}
export function validWorld(db){
 const array=(a,f)=>Array.isArray(a)&&a.every(f)
 const str=x=>typeof x==='string'
 const world=w=>w&&validSagaAtlas(w)&&str(w.id)&&str(w.name)&&array(w.cards,c=>c&&str(c.name)&&str(c.type)&&str(c.id)&&str(c.text))&&array(w.events,e=>e&&str(e.name)&&str(e.id)&&Number.isFinite(e.start)&&Number.isFinite(e.end))
 return (db.sagas4==null||array(db.sagas4,world))&&db.books.every(b=>(b.world4==null||world(b.world4))&&validHistory(b)&&(b.tasks4==null||array(b.tasks4,t=>t&&str(t.text))))
}
const world=name=>({id:uid(),name,cards:[],events:[],words:'',era:'Año',days:365})
function picture(file){
 return new Promise((resolve,reject)=>{
  if(!file||file.size>6000000||!/^image\/(png|jpeg|webp)$/.test(file.type))return reject(Error())
  const img=new Image(),url=URL.createObjectURL(file)
  img.onload=()=>{
   URL.revokeObjectURL(url)
   const c=document.createElement('canvas'),scale=Math.min(1,720/Math.max(img.width,img.height))
   c.width=img.width*scale;c.height=img.height*scale
   c.getContext('2d').drawImage(img,0,0,c.width,c.height)
   resolve(c.toDataURL('image/jpeg',.83))
  }
  img.onerror=()=>{URL.revokeObjectURL(url);reject(Error())};img.src=url
 })
}
export function studio({db,b,modal,d,esc,request,save,schedule,render,clean,validCollection,chapterText,openBook,flush,canSave}){
 const q=id=>d.querySelector('#s4'+id),val=id=>q(id).value.trim()
 const field=(id,title,v='',type='text',extra='')=>'<label>'+title+'<input id="s4'+id+'" type="'+type+'" value="'+esc(v)+'" '+extra+'></label>'
 const area=(id,title,v='')=>'<label>'+title+'<textarea id="s4'+id+'">'+esc(v)+'</textarea></label>'
 const select=(id,title,names,i=0)=>'<label>'+title+'<select id="s4'+id+'">'+names.map((n,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>'
 const btn=(id,text,primary=false)=>'<button type="button" id="s4'+id+'" '+(primary?'class="primary"':'')+'>'+esc(text)+'</button>'
 const bind=(id,fn)=>q(id).onclick=async()=>{try{await fn()}catch{if(q('msg'))q('msg').textContent='No se completó la acción. Revisa los datos y el espacio disponible.'}}
 const current=()=>b.lists[0][b.index]
 const panel=(name,body)=>{
  modal(name,'<div class="studio4"><div class="nav4">'+[['projects','Proyectos'],['series','Sagas'],['world','Universo'],['time','Cronología'],['history','Versiones'],['review','Revisión'],['writing','Escritura'],['publish','Edición']].map(([id,title])=>btn('tab'+id,title)).join('')+'</div><div id="s4msg" role="status"></div>'+body+'</div>')
  q('msg').setAttribute('aria-live','polite')
  d.querySelector('.nav4').setAttribute('role','navigation')
  d.querySelector('.nav4').setAttribute('aria-label','Herramientas del manuscrito')
  for(const [id,handler] of Object.entries(tabs))bind('tab'+id,handler)
 }
 const active=()=>universe(db,b)||(b.world4??=world(b.title))
 const members=()=>b.saga4?db.books.filter(n=>n.saga4===b.saga4):[b]
 const list=(rows,fn)=>'<div class="list4">'+(rows.map(fn).join('')||'<p>Aún no hay elementos.</p>')+'</div>'
 const act=(rows,prefix,fn)=>rows.forEach((r,i)=>bind(prefix+i,()=>fn(r,i)))
 async function projects(startup=false){
  const info=await request('projectInfo')
  panel('Proyectos y protección','<div class="cols4"><div><h3>Archivo .tramindigo</h3><p>Incluye imágenes y notas de voz. Elige una contraseña de 10 caracteres o más para cifrar solo este archivo. Sin ella no podrás recuperar la copia cifrada.</p>'+
   select('scope','Contenido',['Novela actual','Saga completa','Biblioteca completa'])+field('key','Contraseña opcional','','password','autocomplete="new-password"')+field('again','Repite la contraseña al crear','','password','autocomplete="new-password"')+
   btn('pack','Crear proyecto',true)+'<hr>'+ (startup===true?'<p>Proyecto abierto desde el sistema.</p>':'<label>Abrir archivo<input id="s4file" type="file" accept=".tramindigo"></label>')+btn('check','Verificar')+btn('open','Importar como copia')+
   '<p>Máximo 256 MiB por archivo y 96 MiB de datos de texto e imágenes. El historial de la biblioteca queda fuera. Las instantáneas de novela viajan con el libro.</p></div><div><h3>Protección local</h3>'+
   field('seconds','Autoguardado en segundos',db.seconds4||1,'number','min="1" max="30"')+field('dir','Carpeta existente para proyectos y copias',info.dir||'')+
   '<label><input id="s4auto" type="checkbox" '+(db.portable4?'checked':'')+'> Copias automáticas independientes</label><p>Se crean al guardar según el intervalo de Copias de seguridad. Ocupan espacio y se conservan hasta que las retires. La biblioteca y las copias automáticas se guardan sin cifrar.</p>'+btn('prefs','Aplicar ajustes')+
   '<p>Si la sesión se interrumpe, consulta Archivo › Historial de versiones antes de reemplazar datos. Los cambios posteriores al último guardado pueden perderse.</p>'+btn('diag','Descargar diagnóstico sin textos')+'</div></div>')
  bind('prefs',async()=>{
   if(!q('seconds').checkValidity()||!val('seconds'))return
   await request('projectDestination',{dir:val('dir')})
   db.seconds4=+val('seconds');db.portable4=q('auto').checked;schedule();q('msg').textContent='Preferencias guardadas.'
  })
  bind('diag',()=>download('diagnostico-tramindigo.json',JSON.stringify({version:'5.0.2',books:db.books.length,chapters:b.lists[0].length,voices:b.voices?.length||0,unclean:!!info.unclean,auto:!!db.portable4})))
  bind('pack',async()=>{
   const key=val('key')
   if((key&&key.length<10)||key!==val('again'))return q('msg').textContent='Comprueba la longitud y las dos contraseñas.'
   const group=val('scope')==='0'?[b]:val('scope')==='1'?members():db.books
   const library={books:group,id:group.indexOf(b),sagas4:(db.sagas4||[]).filter(s=>group.some(n=>n.saga4===s.id))}
   const status=q('msg');status.textContent='Verificando archivos…'
   const path=await request('projectPack',{library,pass:key})
   status.textContent='Proyecto verificado y guardado en '+path
  })
  async function read(check){
   const status=q('msg'),args={startup:startup===true,pass:val('key')}
   if(!args.startup){
    const file=q('file').files[0]
    if(!file||file.size>256*1024*1024)return status.textContent='Selecciona un archivo de hasta 256 MiB.'
    args.data=await new Promise((ok,fail)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=fail;r.readAsDataURL(file)})
   }
   if(!check&&!confirm('¿Importar como copia independiente? Se conservarán las novelas actuales.'))return
   status.textContent='Verificando…'
   try{
    const data=await request(check?'projectCheck':'projectOpen',args)
    if(!status.isConnected)return
    if(check){status.textContent='Integridad del paquete comprobada.';return}
    if(!validCollection(data))throw Error()
    const remap=new Map()
    for(const s of data.sagas4||[]){const id=uid();remap.set(s.id,id);s.id=id;s.name+=' (copia)'}
    for(const book of data.books){
     book.saga4=remap.get(book.saga4);book.title+=' (copia)'
     for(const c of book.lists[0])c.body=clean(c.body)
    }
    await flush()
    if(!canSave()||!status.isConnected)throw Error()
    const next={...db,id:db.books.length+data.id,books:db.books.concat(data.books),sagas4:(db.sagas4||[]).concat(data.sagas4||[])}
    if(!validCollection(next))throw Error()
    db.sagas4=next.sagas4;db.books=next.books
    openBook(next.id)
   }catch{status.textContent='No se pudo abrir el proyecto. Comprueba la clave, los datos y el guardado.'}
  }
  bind('check',()=>read(true));bind('open',()=>read(false))
 }
 function series(){
  const sagas=db.sagas4||[],index=sagas.findIndex(s=>s.id===b.saga4)
  panel('Sagas literarias',field('name','Nombre de la nueva saga')+btn('create','Crear saga con esta novela',true)+select('saga','Asignar «'+esc(b.title)+'» a',['Sin saga',...sagas.map(s=>s.name)],index+1)+btn('move','Aplicar asignación')+
   '<p>Las novelas de una saga comparten fichas, cronología y diccionario. Las fichas privadas permanecen en la novela cuando la desvinculas.</p>'+
   list(db.books,(n,i)=>'<section>'+btn('book'+i,n.title,n===b)+'<span>'+esc(sagas.find(s=>s.id===n.saga4)?.name||'Independiente')+'</span></section>'))
  bind('create',()=>{
   if(!val('name'))return
   const s=world(val('name'));if(!b.saga4&&b.world4)Object.assign(s,structuredClone(b.world4),{name:s.name,id:s.id})
   ;(db.sagas4??=[]).push(s);b.saga4=s.id;schedule();series()
  })
  bind('move',()=>{b.saga4=sagas[+val('saga')-1]?.id;schedule();series()})
  act(db.books,'book',(_,i)=>openBook(i))
 }
 function occurrences(name){
  const rows=[]
  for(const n of members())n.lists[0].forEach((c,i)=>{if(norm(chapterText(c)).includes(norm(name)))rows.push({n,i,title:n.title+' · '+c.title})})
  return rows
 }
 function cards(){
  const w=active(),known=new Set(w.cards.map(c=>norm(c.name))),missing=new Set()
  for(const n of members())for(const c of n.lists[0])for(const hit of chapterText(c).matchAll(/\[\[([^\]\n]+)\]\]/g))if(!known.has(norm(hit[1])))missing.add(hit[1])
  panel('Universo · '+esc(w.name),'<div class="cols4"><div>'+btn('new','Nueva ficha',true)+field('filter','Filtrar por nombre o categoría')+
   list(w.cards,(c,i)=>'<section>'+btn('card'+i,c.name)+'<small>'+esc(c.type)+'</small></section>')+
   '</div><div><h3>Referencias</h3><p>Escribe [[Nombre]] en el manuscrito. Usa Ctrl + clic sobre el nombre para abrir su ficha.</p>'+
   '<p>Sin ficha: '+esc([...missing].join(', ')||'ninguna referencia pendiente')+'</p>'+area('words','Diccionario compartido (una palabra por línea)',w.words)+btn('wordsSave','Guardar diccionario')+'</div></div>')
  q('filter').oninput=()=>d.querySelectorAll('.list4 section').forEach(el=>el.hidden=!norm(el.textContent).includes(norm(val('filter'))))
  bind('new',()=>card());act(w.cards,'card',c=>card(c))
  bind('wordsSave',()=>{w.words=val('words');schedule();q('msg').textContent='Diccionario guardado.'})
 }
 function card(old){
  const w=active(),c=old||{type:'Personaje',id:uid(),name:''}
  const results=old?occurrences(c.name):[]
  panel('Ficha del universo','<div class="cols4"><div>'+field('name','Nombre',c.name)+field('type','Categoría editable',c.type,'text','list="categories4"')+'<datalist id="categories4">'+types.map(s=>'<option>'+s+'</option>').join('')+'</datalist>'+field('aliases','Alias',c.aliases)+
   field('birth','Año de nacimiento',c.birth,'number')+field('death','Año de fallecimiento',c.death,'number')+field('family','Familia y vínculos',c.family)+
   '<label>Retrato o mapa<input id="s4photo" type="file" accept="image/png,image/jpeg,image/webp"></label>'+
   (/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(c.photo)?'<img style="max-height:120px" src="'+c.photo+'">':'')+'</div><div>'+
   area('text','Descripción y evolución',c.text)+area('custom','Campos propios · uno por línea',c.custom)+btn('keep','Guardar ficha',true)+btn('back','Volver')+
   '<h3>Apariciones · '+results.length+'</h3>'+list(results,(r,i)=>btn('see'+i,r.title))+'</div></div>')
  q('type').oninput=()=>q('text').placeholder=prompts[val('type')]||'Escribe tu documentación…'
  q('type').oninput()
  bind('back',cards);act(results,'see',r=>openBook(db.books.indexOf(r.n),r.i))
  bind('keep',async()=>{
   const name=val('name')
   if(!name||!val('type')||w.cards.some(v=>v!==old&&norm(v.name)===norm(name)))return q('msg').textContent='Comprueba el nombre y la categoría.'
   const values=Object.fromEntries(['name','type','aliases','birth','death','family','text','custom'].map(k=>[k,val(k)]))
   const file=q('photo').files[0]
   if(file)values.photo=await picture(file)
   if(old&&name!==c.name&&confirm('¿Renombrar los enlaces explícitos [['+c.name+']] en todos los libros de esta saga?')){
    for(const n of members())for(const ch of n.lists[0]){
     const box=document.createElement('div');box.innerHTML=clean(ch.body)
     const walk=document.createTreeWalker(box,NodeFilter.SHOW_TEXT);let node,changed=false
     while((node=walk.nextNode()))if(node.data.includes('[['+c.name+']]')){node.data=node.data.replaceAll('[['+c.name+']]',()=> '[['+name+']]');changed=true}
     if(changed)ch.body=box.innerHTML
    }
    for(const e of w.events)for(const k of ['who','object','holder'])if(e[k]===c.name)e[k]=name
   }
   Object.assign(c,values);if(!old)w.cards.push(c)
   render();schedule();cards()
  })
 }
 function time(){
  const w=active(),days=w.days||365,events=[...w.events].sort((a,b)=>a.start-b.start)
  const notes=[],date=v=>(w.era||'Año')+' '+Math.floor(v/days)+' · día '+(v-Math.floor(v/days)*days+1)
  const named=new Map()
  for(const person of w.cards){
   for(const name of [person.name,...split(person.aliases)])named.set(norm(name),person)
   if(person.birth&&person.death&&+person.birth>+person.death)notes.push(person.name+' · fallecimiento anterior al nacimiento')
  }
  const identity=name=>named.get(norm(name))?.id||norm(name)
  const last=new Map()
  const rows=events.map((e,i)=>{
   const person=named.get(norm(e.who)),year=Math.floor(e.start/days),age=person?.birth?year-Number(person.birth):null
   if(age!==null&&(age<0||(e.age&&+e.age!==age)))notes.push(e.name+' · revisa la edad de '+e.who)
   if(person?.death&&year>+person.death)notes.push(e.name+' · '+e.who+' ya había fallecido')
   if(e.who&&e.place){
    const prev=last.get(identity(e.who))
    if(prev&&prev.end<e.start&&identity(prev.place)!==identity(e.place)&&e.start-prev.end<Number(e.travel))notes.push(e.name+' · tiempo de viaje insuficiente desde '+prev.place)
    if(!prev||prev.end<=e.end)last.set(identity(e.who),e)
   }
   const book=members().find(n=>n.title===e.book)
   if(book&&e.chapter&&!book.lists[0].some(c=>c.title===e.chapter))notes.push(e.name+' · capítulo no encontrado en '+book.title)
   for(const earlier of events.slice(0,i)){
    if(earlier.end<e.start)continue
    if(e.who&&identity(e.who)===identity(earlier.who)&&e.place&&earlier.place&&identity(e.place)!==identity(earlier.place))notes.push(e.name+' y '+earlier.name+' · ubicaciones simultáneas de '+e.who)
    if(e.object&&e.object===earlier.object&&e.holder&&earlier.holder&&e.holder!==earlier.holder)notes.push(e.name+' · posesión simultánea de '+e.object)
   }
   return {...e,when:date(e.start)+' → '+date(e.end),ageText:age===null?'':age+' años'}
  })
  panel('Cronología · '+esc(w.name),'<div class="cols4"><div>'+btn('new','Nuevo acontecimiento',true)+field('era','Era',w.era)+field('days','Días por año',days,'number','min="1" max="1000"')+btn('calendar','Aplicar calendario')+'<p>Se mantienen los días absolutos. El orden del relato es independiente.</p><h3>Continuidad</h3>'+esc(notes.join(' · ')||'Sin contradicciones en los datos registrados.')+'</div><div>'+list(rows,(e,i)=>'<article class="event4">'+btn('evt'+i,e.name)+'<p>'+esc(e.when)+'</p>'+esc([e.book,e.chapter,e.who,e.ageText,e.place,e.flash?'Retrospectiva':''].filter(Boolean).join(' · '))+'</article>')+'</div></div>')
  bind('new',()=>event());bind('calendar',()=>{if(val('days')&&q('days').checkValidity()){w.days=+val('days');w.era=val('era');schedule();time()}})
  act(events,'evt',e=>event(e))
 }
 function event(old){
  const w=active(),days=w.days||365,e=old||{start:0,end:0,id:uid(),book:b.title,chapter:current().title},year=Math.floor(e.start/days)
  panel('Acontecimiento','<div class="cols4"><div>'+field('name','Acontecimiento',e.name)+field('year','Año',year,'number')+field('day','Día del año',e.start-year*days+1,'number')+field('length','Duración en días',e.end-e.start+1,'number')+field('book','Libro',e.book)+field('chapter','Capítulo',e.chapter)+'<label><input type="checkbox" id="s4flash" '+(e.flash?'checked':'')+'> Retrospectiva</label></div><div>'+
   field('who','Personaje',e.who)+field('age','Edad indicada',e.age,'number')+field('place','Lugar',e.place)+field('travel','Días mínimos desde el lugar anterior',e.travel,'number','min=0')+field('object','Objeto',e.object)+field('holder','Poseedor',e.holder)+area('text','Consecuencias',e.text)+btn('keep','Guardar',true)+(old?btn('drop','Eliminar'):'')+'</div></div>')
  if(old)bind('drop',()=>{if(confirm('¿Eliminar este acontecimiento?')){w.events.splice(w.events.indexOf(old),1);schedule();time()}})
  bind('keep',()=>{
   if(!val('name')||!['year','day','length'].every(k=>val(k)&&Number.isSafeInteger(+val(k)))||+val('day')<1||+val('day')>days||+val('length')<1||Math.abs(+val('year'))>1000000)return q('msg').textContent='Revisa el nombre, año, día y duración.'
   for(const k of ['name','book','chapter','who','age','place','travel','object','holder','text'])e[k]=val(k)
   e.start=+val('year')*days+(+val('day')-1);e.end=e.start+(+val('length')-1);e.flash=q('flash').checked
   if(!old)w.events.push(e)
   schedule();time()
  })
 }
 function history(){
  const snapshots=b.snap4||[],tasks=b.tasks4||[]
  panel('Revisiones y tareas','<div class="cols4"><div>'+field('version','Nombre de la instantánea','Borrador '+(snapshots.length+1))+btn('create','Guardar manuscrito completo',true)+list(snapshots,(s,i)=>'<section>'+btn('compare'+i,s.name)+btn('dropSnap'+i,'Eliminar')+'<small>'+esc(s.date)+'</small></section>')+'</div><div>'+field('task','Nueva tarea editorial')+btn('add','Añadir tarea')+list(tasks,(t,i)=>'<section>'+btn('task'+i,(t.done?'✓ ':'○ ')+t.text)+'</section>')+btn('beta','Exportar lectura beta')+'</div></div>')
  bind('create',()=>{
   if(!val('version'))return
   for(const c of b.lists[0])c.id4??=uid()
   ;(b.snap4??=[]).unshift({name:val('version'),date:new Date().toLocaleString(),chapters:structuredClone(b.lists[0]),folders:structuredClone(b.folders||[])})
   compact(b);schedule();history()
  })
  bind('add',()=>{if(val('task')){(b.tasks4??=[]).push({text:val('task'),done:false});schedule();history()}})
  bind('beta',()=>download(b.title+' - lectura.txt',b.lists[0].map(c=>c.title+'\n\n'+unmark(chapterText(c))).join('\n\n\n')))
  act(tasks,'task',t=>{t.done=!t.done;schedule();history()})
  act(snapshots,'compare',s=>snapshot(expand(b,s)))
  act(snapshots,'dropSnap',s=>{
   if(!confirm('¿Eliminar esta instantánea? El manuscrito actual se conserva.'))return
   snapshots.splice(snapshots.indexOf(s),1);compact(b);schedule();history()
  })
 }
 function snapshot(s){
  const match=s.chapters.findIndex(c=>c.id4&&c.id4===current().id4)
  panel('Comparar · '+esc(s.name),select('before','Capítulo guardado',s.chapters.map(c=>c.title),Math.max(0,match))+select('after','Capítulo actual',b.lists[0].map(c=>c.title),b.index)+'<p>Rojo: texto anterior. Verde: texto añadido. Selecciona un fragmento para copiarlo.</p><div id="s4changes"></div><div id="s4decisions"></div>'+btn('copy','Copiar fragmento')+btn('recover','Recuperar capítulo como copia')+btn('all','Recuperar manuscrito como nueva novela'))
  const show=()=>{
   const a=chapterText(s.chapters[+val('before')]),z=chapterText(b.lists[0][+val('after')])
   const diff=diffWordsWithSpace(a,z,{timeout:800,maxEditLength:4000})||[{removed:true,value:a},{added:true,value:z}]
   const chunks=[]
   for(const part of diff){
    const changed=!!(part.added||part.removed)
    if(chunks.at(-1)?.changed!==changed)chunks.push({changed,old:'',now:'',choice:''})
    if(!part.added)chunks.at(-1).old+=part.value
    if(!part.removed)chunks.at(-1).now+=part.value
   }
   const edits=chunks.filter(c=>c.changed)
   let idx=0
   function draw(){
    const c=edits[idx]
    q('changes').innerHTML=chunks.map(v=>!v.changed?esc(v.now):'<span '+(v===c?'id="s4target" style="outline:2px solid currentColor"':'')+'>'+(v.choice?esc(v[v.choice])||'∅':'<del>'+esc(v.old)+'</del><ins>'+esc(v.now)+'</ins>')+'</span>').join('')
    q('decisions').innerHTML=c?'<p role="status">Cambio '+(idx+1)+' de '+edits.length+' · '+({now:'aceptado',old:'rechazado'}[c.choice]||'pendiente')+'</p>'+btn('prev','Anterior')+btn('yes','Aceptar')+btn('no','Rechazar')+btn('next','Siguiente')+btn('merge','Crear copia revisada',true)+'<p>La copia es texto sin formato. Los cambios pendientes conservan el texto actual. Cambiar de capítulo descarta las decisiones.</p>':'Sin cambios de texto.'
    if(!c)return
    q('target').scrollIntoView({block:'nearest'})
    for(const [k,step] of [['prev',-1],['next',1],['yes',1],['no',1]])bind(k,()=>{
     if(k==='yes'||k==='no')c.choice=k==='yes'?'now':'old'
     idx=Math.max(0,Math.min(idx+step,edits.length-1));draw();q(k).focus({preventScroll:true})
    })
    bind('merge',()=>{
     const text=chunks.map(v=>v[v.choice||'now']).join('')
     const chapter={id4:uid(),title:b.lists[0][+val('after')].title+' (revisión)',body:text.split('\n').map(t=>'<p>'+(esc(t)||'<br>')+'</p>').join(''),note:''}
     b.index=b.lists[0].push(chapter)-1;openBook(db.id)
    })
   }
   draw()
  }
  q('before').onchange=q('after').onchange=show;show()
  bind('copy',()=>{if(!getSelection().isCollapsed&&q('changes').contains(getSelection().anchorNode))document.execCommand('copy')})
  bind('recover',()=>{
   const c=structuredClone(s.chapters[+val('before')]);c.title+=' (recuperado)';c.id4=uid();delete c.folder
   b.index=b.lists[0].push(c)-1;openBook(db.id)
  })
  bind('all',()=>{
   const copy=structuredClone(b);copy.lists[0]=structuredClone(s.chapters);copy.folders=structuredClone(s.folders||[]);copy.title+=' · '+s.name;copy.index=0;copy.snap4=[];delete copy.pool41;copy.voices=[]
   openBook(db.books.push(copy)-1)
  })
 }
 function review(){
  const c=current(),text=chapterText(c),words=text.match(/[\p{L}]+/gu)||[],n=words.length||1
  const sentences=text.split(/[.?!…]+|\n/).filter(x=>x.trim())
  const syllables=words.reduce((sum,w)=>sum+(w.match(/[aeiouüáéíóú]+/ig)?.length||1),0)
  const dialogue=text.split('\n').filter(l=>/^\s*—/.test(l)).join(' ').match(/\p{L}+/gu)?.length||0
  const score=206.84-60*syllables/n-1.02*n/(sentences.length||1)
  const freq=new Map()
  for(const w of words.map(norm))if(w.length>4)freq.set(w,(freq.get(w)||0)+1)
  const repeated=[...freq].filter(([,v])=>v>=3).sort((a,b)=>b[1]-a[1]).slice(0,12)
  const signals=[['Muletillas',/\b(realmente|obviamente|simplemente|quizás|digamos)\b/gi],['Adverbios',/\p{L}+mente\b/giu],['Redundancias',/\b(subir arriba|bajar abajo|volver a repetir|salir afuera)\b/gi],['Posible pasiva',/\b(fue|era|será|fueron)\s+\p{L}+(?:ad|id)[oa]s?\b/giu],['Verbos generales',/\b(hacer|hizo|tenía|había|poner|puso)\b/gi],['Clichés',/en un abrir y cerrar de ojos|silencio sepulcral|frío como el hielo/gi],['Diálogos con guion',/^\s*[-–].+$/gm]]
  const issues=signals.map(([name,re])=>[name,[...new Set(text.match(re)||[])]])
  const comments=c.comments||[]
  panel('Informe editorial · '+esc(c.title),'<div class="cols4"><div><h3>Ritmo del capítulo</h3><p>'+words.length+' palabras · '+sentences.length+' frases · '+(words.length/(sentences.length||1)).toFixed(1)+' palabras por frase</p><p>'+Math.round(100*dialogue/n)+' % en párrafos de diálogo · Fernández-Huerta aproximado: '+(words.length?score.toFixed(1):'—')+'</p><p>Estimación basada en grupos vocálicos. Revisa cada sugerencia en contexto.</p><h3>Repeticiones</h3>'+esc(repeated.map(([k,v])=>k+' × '+v).join(' · ')||'Sin repeticiones frecuentes')+'<h3>Frases de más de 35 palabras</h3>'+list(sentences.filter(s=>s.trim().split(/\s+/).length>35),(v)=>'<p>'+esc(v)+'</p>')+'</div><div>'+issues.map(([k,v])=>'<p><b>'+k+'</b> · '+esc(v.slice(0,10).join(', ')||'—')+'</p>').join('')+'<h3>Comentarios del capítulo</h3>'+list(comments,(t,i)=>'<div><p>'+esc(t.quote)+' · '+esc(t.text)+'</p>'+esc((Array.isArray(t.replies)?t.replies:[]).join(' · '))+field('reply'+i,'Respuesta')+btn('respond'+i,'Responder')+btn('resolve'+i,t.resolved?'Reabrir':'Resolver')+'</div>')+'</div></div>')
  act(comments,'respond',(t,i)=>{if(val('reply'+i)){(t.replies??=[]).push(val('reply'+i));schedule();review()}})
  act(comments,'resolve',t=>{t.resolved=!t.resolved;schedule();review()})
 }
 function writing(){
  const s=b.style4||{}
  panel('Estilo del manuscrito','<div class="cols4"><div>'+field('style','Nombre del estilo',s.name||'Narrativa')+field('line','Interlineado',s.line||1.7,'number','min="1" max="3" step=".05"')+field('before','Espacio anterior en puntos',s.before||0,'number','min="0" max="60"')+field('after','Espacio posterior en puntos',s.after||0,'number','min="0" max="60"')+field('tab','Tabulación en espacios',s.tab||4,'number','min="1" max="12"')+btn('apply','Aplicar estilo',true)+'</div><div>'+select('locale','Variante de referencia',['Español general','Español dominicano','Español de España','Español mexicano','Argentina','Uruguay','Cuba','Puerto Rico','English (US)','Français','Português (Brasil)'],s.locale||0)+
   [['dashes','Convertir guion inicial en raya'],['quotes','Comillas latinas al escribir'],['marks','Mostrar marcas de párrafo']].map(([id,title])=>'<p><label><input id="s4'+id+'" type="checkbox" '+(s[id]?'checked':'')+'>'+title+'</label></p>').join('')+'<p>La variante configura el idioma del editor. El corrector local utiliza el diccionario general y tus excepciones.</p>'+btn('break','Añadir separador de escena')+btn('jump','Añadir salto de página')+'</div></div>')
  bind('apply',()=>{
   const next={name:val('style'),locale:+val('locale')}
   for(const k of ['line','before','after','tab']){if(!val(k)||!q(k).reportValidity())return;next[k]=+val(k)}
   for(const k of ['dashes','quotes','marks'])next[k]=q(k).checked
   b.style4=next;d.close();render();schedule()
  })
  for(const [k,v] of [['break','⁂'],['jump','[[SALTO]]']])bind(k,()=>{current().body+='<p>'+v+'</p>';d.close();render();save()})
 }
 function publish(){
  const p=b.edition4||{}
  panel('Edición del libro','<div class="cols4"><div>'+field('author','Autor',b.author)+field('isbn','ISBN',p.isbn)+field('publisher','Editorial',p.publisher)+area('rights','Derechos de autor',p.rights)+indentFields(p,'rights')+area('dedication','Dedicatoria',p.dedication)+indentFields(p,'dedication')+area('foreword','Prólogo',p.foreword)+'</div><div>'+area('ending','Epílogo',p.ending)+area('thanks','Agradecimientos',p.thanks)+area('bio','Biografía',p.bio)+area('notes','Notas finales del capítulo actual',current().notes4)+
   '<label>Portada EPUB (JPEG)<input id="s4cover" type="file" accept="image/jpeg"></label>'+btn('keep','Guardar edición',true)+'<p>Verifica el ISBN y tus derechos sobre la imagen. Para exportar, abre Archivo.</p></div></div>')
  const indentation={}
  bindIndents(d,(key,v)=>indentation[key+'Indent']=v)
  bind('keep',async()=>{
   if(!d.querySelector('form').reportValidity())return
   const next={...p,...indentation}
   for(const k of ['isbn','publisher','rights','dedication','foreword','ending','thanks','bio'])next[k]=val(k)
   if(q('cover').files[0])next.cover=await picture(q('cover').files[0])
   b.author=val('author');current().notes4=val('notes');b.edition4=next;save();d.close()
  })
 }
 const tabs={projects,series,world:cards,time,history,review,writing,publish}
 return {...tabs,card}
}
export const unmark=s=>String(s).replace(/\[\[([^\]\n]+)\]\]/g,(_,word)=>word==='SALTO'?'\n':word)
export function writingMode(editor,db,b,show){
 const s=b.style4||{}
 editor.lang=['es','es-DO','es-ES','es-MX','es-AR','es-UY','es-CU','es-PR','en-US','fr','pt-BR'][s.locale]||'es'
 if(s.line){
  editor.style.lineHeight=String(Number(s.line))
  editor.style.tabSize=String(Number(s.tab))
  editor.style.setProperty('--before4',Number(s.before)+'pt')
  editor.style.setProperty('--after4',Number(s.after)+'pt')
  editor.classList.add('styled4')
 }
 editor.classList.toggle('mark4',!!s.marks)
 // Only intercept Tab inside an unfinished [[reference with one match.
 editor.addEventListener('keydown',e=>{
  if(e.key!=='Tab'||e.shiftKey||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return
  const sel=getSelection(),node=sel?.anchorNode
  if(!sel?.isCollapsed||node?.nodeType!==3||!editor.contains(node))return
  const pos=sel.anchorOffset
  const hit=node.data.slice(0,pos).match(/\[\[([^\[\]\n]{1,100})$/)
  if(!hit||!hit[1].trim())return
  const matches=universe(db,b)?.cards.filter(c=>norm(c.name).startsWith(norm(hit[1])))
  if(matches?.length!==1)return
  e.preventDefault()
  e.stopPropagation()
  sel.setBaseAndExtent(node,pos-hit[1].length,node,pos+(node.data.slice(pos).startsWith(']]')?2:0))
  document.execCommand('insertText',false,matches[0].name+']]')
 })
 editor.addEventListener('beforeinput',e=>{
  if(e.inputType!=='insertText'||e.isComposing||!getSelection().isCollapsed)return
  const sel=getSelection(),node=sel.anchorNode
  if(!node)return
  const prefix=node.nodeType===3?node.data.slice(0,sel.anchorOffset):''
  if(s.dashes&&e.data==='-'&&!prefix.trim()){e.preventDefault();document.execCommand('insertText',false,'—')}
  if(s.quotes&&e.data==='"'){e.preventDefault();document.execCommand('insertText',false,!prefix||/\s$/.test(prefix)?'«':'»')}
 })
 editor.addEventListener('click',e=>{
  if(!e.ctrlKey&&!e.metaKey)return
  const r=document.caretRangeFromPoint(e.clientX,e.clientY)
  if(!r||r.startContainer.nodeType!==3)return
  for(const hit of r.startContainer.data.matchAll(/\[\[([^\]\n]+)\]\]/g)){
   if(hit.index<=r.startOffset&&r.startOffset<=hit.index+hit[0].length){
    const c=universe(db,b)?.cards.find(x=>norm(x.name)===norm(hit[1]))
    if(c)show(c);else alert('No hay ficha para '+hit[1])
   }
  }
 })
}
