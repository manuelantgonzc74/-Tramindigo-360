// SPDX-License-Identifier: GPL-3.0-only
// Calendario de la novela. El día absoluto cero es el primer día del año cero,
// como en Cronología. Cambiar los meses jamás reescribe una fecha de la saga.
const fields={
  name:'Hechizo o habilidad',school:'Escuela de magia',casters:'Personajes que la dominan',
  requires:'Requisitos',price:'Coste y límites',effects:'Consecuencias físicas',
  rules:'Reglas e incompatibilidades',notes:'Efectos y evolución'
}
const labels={
  months:'Meses · nombre y días',week:'Días de la semana · uno por línea',
  seasons:'Estaciones · nombre y primer día del año',feasts:'Festividades · nombre y día del año',
  eras:'Eras · nombre y primer año'
}
const daysByMonth=[31,28,31,30,31,30,31,31,30,31,30,31]
const defaults={
  months:daysByMonth.map((d,i)=>'Mes '+(i+1)+' = '+d).join('\n'),
  week:'Lun\nMar\nMié\nJue\nVie\nSáb\nDom',seasons:'',feasts:'',eras:'',cycle:28
}
const lines=s=>s.split('\n').map(x=>x.trim()).filter(Boolean)
const mod=(n,m)=>((n%m)+m)%m
function config(v){
  function pairs(key,min,max,limit){
    const a=lines(v[key])
    if(a.length>limit)throw Error(labels[key]+'. Máximo de '+limit+' filas.')
    const used=new Set()
    return a.map(text=>{
      const [name,number,...tail]=text.split('=').map(s=>s.trim())
      const n=Number(number)
      if(!name||name.length>80||tail.length||!number||! /^-?\d+$/.test(number)||n<min||n>max||key!=='months'&&key!=='feasts'&&used.has(n)){
        throw Error('Revisa '+labels[key]+'. Usa Nombre = número entre '+min+' y '+max+'. Evita repetir el inicio de una era o estación.')
      }
      used.add(n)
      return {name,n}
    })
  }
  const months=pairs('months',1,366,48)
  if(!months.length)throw Error('Escribe al menos un mes.')
  const days=months.reduce((a,m)=>a+m.n,0)
  const week=lines(v.week)
  if(!week.length||week.length>16||week.some(w=>w.length>32))throw Error('Usa entre 1 y 16 días por semana, con nombres de hasta 32 caracteres.')
  if(!Number.isInteger(v.cycle)||v.cycle<1||v.cycle>10000)throw Error('El ciclo lunar debe durar entre 1 y 10.000 días.')
  return {months,days,week,cycle:v.cycle,
    seasons:pairs('seasons',1,days,48).sort((a,b)=>b.n-a.n),
    feasts:pairs('feasts',1,days,400),
    eras:pairs('eras',-1000000,1000000,100).sort((a,b)=>b.n-a.n)}
}
// Cada campo de texto va al DOM mediante value o textContent.
// Se rechazan calendarios inválidos en archivos antes de construir sus cuadrículas.
export function validTools5(b){
  const calendar=b.calendar5
  if(calendar!=null){
    if(!Object.keys(labels).every(k=>typeof calendar[k]==='string'&&calendar[k].length<=18000))return false
    try{config(calendar)}catch{return false}
  }
  return b.magic5==null||Array.isArray(b.magic5)&&b.magic5.length<=2000&&b.magic5.every(x=>
    x&&Object.keys(fields).every(k=>typeof x[k]==='string'&&x[k].length<=(k==='name'?150:12000)))
}
function el(root,tag,txt,cls){
  const n=document.createElement(tag)
  if(txt)n.textContent=txt
  if(cls)n.className=cls
  root.append(n)
  return n
}
function btn(root,txt,action,cls){
  const n=el(root,'button',txt,cls)
  n.type='button';n.onclick=action
  return n
}
function magic(root,b,schedule){
  const spells=b.magic5||[]
  const row=el(root,'div','','realmBar')
  const search=el(row,'input')
  search.type='search';search.placeholder='Buscar por escuela, personaje o hechizo';search.setAttribute('aria-label',search.placeholder)
  const list=el(row,'select')
  list.setAttribute('aria-label','Hechizos')
  const add=btn(row,'＋ Nueva habilidad',()=>{
    const spell=Object.fromEntries(Object.keys(fields).map(k=>[k,'']))
    spell.name='Habilidad '+(spells.length+1)
    spells.push(spell);b.magic5=spells
    search.value='';schedule();draw(spell)
    pane.querySelector('input').select()
  },'primary')
  const pane=el(root,'div')
  const options=spell=>{
    const term=search.value.trim().toLocaleLowerCase('es')
    list.replaceChildren()
    spells.forEach((s,i)=>{
      if(s!==spell&&term&&![s.name,s.school,s.casters].some(t=>t.toLocaleLowerCase('es').includes(term)))return
      list.add(new Option(s.name||'Sin nombre',String(i),false,s===spell))
    })
    list.hidden=!list.length
    add.disabled=spells.length>=2000
  }
  function draw(spell){
    options(spell)
    pane.replaceChildren()
    if(!list.length){el(pane,'p',spells.length?'Sin coincidencias.':'Crea una habilidad para registrar sus reglas, costes y límites.');return}
    const s=spells[+list.value]
    const grid=el(pane,'div','','worldGrid5')
    for(const [key,title] of Object.entries(fields)){
      const brief=['name','school'].includes(key)
      const field=el(el(grid,'label',title),brief?'input':'textarea')
      field.maxLength=key==='name'?150:12000
      field.value=s[key]
      field.oninput=()=>{
        s[key]=field.value
        if(key==='name')list.selectedOptions[0].text=s.name||'Sin nombre'
        schedule()
      }
    }
    const row=el(pane,'div','','realmBar')
    const cast=el(row,'select')
    cast.setAttribute('aria-label','Añadir personaje')
    for(const person of b.lists[2])cast.add(new Option(person.title))
    if(cast.length)btn(row,'Añadir al reparto',()=>{
      const names=grid.querySelector('textarea')
      const next=[...new Set([...lines(names.value),cast.value])].join('\n')
      if(next.length>names.maxLength)return alert('No queda espacio. Revisa la lista de personajes.')
      names.value=next;names.dispatchEvent(new Event('input'))
    })
    else cast.hidden=true
    btn(row,'Eliminar habilidad',()=>{
      if(!confirm('¿Eliminar esta habilidad de la novela?'))return
      spells.splice(spells.indexOf(s),1);schedule();draw()
    })
  }
  list.onchange=()=>draw(spells[+list.value])
  search.oninput=()=>draw()
  draw()
}
function calendar(root,b,schedule,db){
  const world=db?.sagas4?.find(s=>s.id===b.saga4)||b.world4
  const events=(world?.events||[]).filter(e=>Number.isSafeInteger(e?.start)&&Number.isSafeInteger(e.end)).sort((a,b)=>a.start-b.start)
  let values=b.calendar5||defaults,cal=config(values)
  let year=0,month=0,day=1
  const details=el(root,'details')
  el(details,'summary','Configurar meses, festividades y eras')
  el(details,'p','Una entrada por línea. Ejemplos con el signo igual: Alba = 30 para un mes, Solsticio = 90 para un día del año, Imperio = 100 para una era. No hay años bisiestos.')
  const grid=el(details,'div','','worldGrid5'),inputs={}
  for(const [key,name] of Object.entries(labels)){
    const area=inputs[key]=el(el(grid,'label',name),'textarea')
    area.maxLength=18000;area.value=values[key]
  }
  const cycle=el(el(grid,'label','Ciclo lunar en días'),'input')
  cycle.type='number';cycle.min=1;cycle.max=10000;cycle.value=values.cycle
  btn(details,'Aplicar calendario',()=>{
    const draft=Object.fromEntries(Object.keys(labels).map(k=>[k,inputs[k].value]))
    draft.cycle=cycle.valueAsNumber
    try{cal=config(draft)}catch(e){error.textContent=e.message;return}
    values=b.calendar5=draft;schedule()
    month=0;day=1;error.textContent='';details.open=false;draw()
  },'primary')
  const error=el(details,'p')
  error.setAttribute('role','alert')
  const row=el(root,'div','','realmBar')
  const previous=btn(row,'←',()=>step(-1));previous.setAttribute('aria-label','Mes anterior')
  const select=el(row,'select');select.setAttribute('aria-label','Mes')
  select.onchange=()=>{month=select.selectedIndex;day=1;draw()}
  const yr=el(row,'input');yr.type='number';yr.min=-1000000;yr.max=1000000;yr.required=true;yr.setAttribute('aria-label','Año')
  yr.onchange=()=>{if(yr.checkValidity()){year=yr.valueAsNumber;draw()}else yr.reportValidity()}
  const next=btn(row,'→',()=>step(1));next.setAttribute('aria-label','Mes siguiente')
  function step(delta){
    month+=delta
    if(month<0||month>=cal.months.length){year+=delta;month=mod(month,cal.months.length)}
    day=1;draw()
  }
  const selected=el(root,'div','','date5')
  const info=el(root,'div','','info5')
  const matrix=el(el(root,'div','','scrollWorld5'),'div','','week5')
  const reference=el(root,'p')
  const timeline=el(root,'div','','realmBar')
  const eventList=el(timeline,'select');eventList.setAttribute('aria-label','Acontecimiento de la cronología')
  for(const e of events)eventList.add(new Option([e.book,e.name].filter(Boolean).join(' · ')))
  timeline.hidden=!events.length
  btn(timeline,'Ir a la fecha',()=>{
    const value=events[eventList.selectedIndex].start
    const candidate=Math.floor(value/cal.days)
    if(Math.abs(candidate)>1000000)return alert('Fecha fuera del intervalo de consulta de este calendario.')
    year=candidate;month=0;day=mod(value,cal.days)+1
    while(day>cal.months[month].n){day-=cal.months[month].n;month++}
    draw()
  })
  function draw(){
    const {months,days,week,feasts,eras,seasons}=cal
    const offset=months.slice(0,month).reduce((n,m)=>n+m.n,0)
    const start=year*days+offset
    const count=months[month].n
    const relevant=events.filter(e=>e.start<start+count&&e.end>=start)
    previous.disabled=month===0&&year<=-1000000
    next.disabled=month===months.length-1&&year>=1000000
    yr.value=year
    select.replaceChildren(...months.map(m=>new Option(m.name)));select.selectedIndex=month
    matrix.style.gridTemplateColumns='repeat('+week.length+', minmax(50px,1fr))'
    matrix.replaceChildren()
    for(const name of week)el(matrix,'small',name)
    const lead=mod(start,week.length)
    for(let i=0;i<lead;i++)el(matrix,'span')
    function choose(n){
      day=n
      const ordinal=offset+day,absolute=start+day-1
      const era=eras.find(x=>x.n<=year),season=seasons.find(x=>x.n<=ordinal)||seasons.at(-1)
      const phase=['Luna nueva','Luna creciente','Cuarto creciente','Gibosa creciente','Luna llena','Gibosa menguante','Cuarto menguante','Luna menguante'][Math.round(mod(absolute,cal.cycle)/cal.cycle*8)%8]
      selected.textContent=[week[mod(absolute,week.length)]+' '+day+' de '+months[month].name+', año '+year,era?.name,season?.name,phase].filter(Boolean).join(' · ')
      info.replaceChildren()
      el(info,'small','Día '+ordinal+' de '+days)
      for(const f of feasts)if(f.n===ordinal)el(info,'p',f.name)
      for(const ev of relevant)if(ev.start<=absolute&&ev.end>=absolute)el(info,'p',[ev.book,ev.name,ev.place].filter(Boolean).join(' · '))
      Array.from(matrix.querySelectorAll('button')).forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i+1===day)))
    }
    // Intervalos acumulados en vez de una búsqueda por cada día del mes.
    const marks=Array(count+1).fill(0)
    for(const ev of relevant){marks[Math.max(0,ev.start-start)]++;marks[Math.min(count,ev.end-start+1)]--}
    let active=0
    const special=new Set(feasts.map(f=>f.n))
    for(let i=1;i<=count;i++){
      active+=marks[i-1]
      const cell=btn(matrix,String(i),()=>choose(i))
      if(active||special.has(i+offset)){
        cell.className='marked5';cell.title='Festividad o acontecimiento'
      }
    }
    choose(day)
    reference.textContent='Los puntos indican festividades o acontecimientos de Cronología. Este calendario se guarda con la novela al pulsar Aplicar. Las fechas se cuentan desde el primer día del año 0.'+
      (world&&Number(world.days||365)!==days?' Atención, la cronología usa años de '+(world.days||365)+' días y aquí de '+days+'. Las fechas pueden verse distintas sin modificar los acontecimientos.':'')
  }
  draw()
}
export function worldTools5(b,modal,d,schedule,action,db){
  const isMagic=action==='magic5'
  modal(isMagic?'Sistemas de magia':'Calendario del mundo','<div class="worldTools5"></div>')
  const root=d.querySelector('.worldTools5')
  if(isMagic)magic(root,b,schedule)
  else calendar(root,b,schedule,db)
}
