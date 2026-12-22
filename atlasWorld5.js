// SPDX-License-Identifier: GPL-3.0-only
// Un mapa conserva su imagen original de Tramíndigo. Las capas vectoriales usan
// fracciones de ancho y alto, por lo que cambiar el tamaño no desplaza las rutas.
import {tr} from './ui44'
const kinds=['Viaje','Comercio','Frontera','Región']
const colors=['#7146db','#13756e','#cc473d','#266fba']
const point=p=>p&&[p.x,p.y].every(n=>Number.isFinite(n)&&n>=0&&n<=1)
const shade=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x)
const range=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b
export function validLayers5(map){
  return (map.epoch5==null||typeof map.epoch5==='string') &&
    (map.width5==null||range(map.width5,.01,1e8)) &&
    (map.layers5==null||Array.isArray(map.layers5)&&map.layers5.length<=200&&map.layers5.every(l=>
      l&&(l.log53==null||typeof l.log53==='string'&&l.log53.length<=2000)&&
      (l.chapter53==null||typeof l.chapter53==='string'&&l.chapter53.length<=200)&&kinds.includes(l.kind)&&typeof l.name==='string'&&typeof l.who==='string'&&
      typeof l.visible==='boolean'&&shade(l.color)&&range(l.pace,.01,1e7)&&
      Array.isArray(l.path)&&l.path.length<=500&&l.path.every(point)))
}
const ns='http://www.w3.org/2000/svg'
const svg=(tag,props={})=>{
  const e=document.createElementNS(ns,tag)
  for(const [k,v] of Object.entries(props))e.setAttribute(k,String(v))
  return e
}
export function renderLayers5({pane,img,canvas,map,button,schedule,book,updateEpoch}){
  const controls=document.createElement('div')
  controls.className='mapControls5'
  controls.innerHTML=`<details><summary>Atlas · Rutas, regiones y escala</summary>
    <p>La escala indica cuánto mide el mapa de izquierda a derecha. Las distancias son aproximadas y suponen un plano sin relieve.</p>
    <div class="worldGrid5"><label>Época del mapa<input maxlength="120" data-epoch></label>
    <label>Ancho real en km<input type="number" min="0.01" max="100000000" step="any" placeholder="Sin escala" data-width></label></div>
    <div class="realmBar"><select aria-label="Tipo de capa"></select><button type="button" class="primary" data-create>Crear capa</button></div>
    <div data-status role="status"></div><div data-layers></div></details>
    <p data-mode></p><div data-active></div>`
  pane.insertBefore(controls,canvas)
  const q=s=>controls.querySelector(s), box=q('[data-layers]'),hint=q('[data-mode]'),active=q('[data-active]')
  const layers=map.layers5||[]
  const overlay=svg('svg',{viewBox:'0 0 1000 1000',preserveAspectRatio:'none','aria-hidden':true})
  canvas.append(overlay)
  let current=null
  const width=q('[data-width]'),epoch=q('[data-epoch]'),kind=q('select')
  kinds.forEach(k=>kind.add(new Option(k)))
  const message=s=>q('[data-status]').textContent=s
  epoch.value=map.epoch5||''
  epoch.oninput=()=>{map.epoch5=epoch.value;updateEpoch();schedule()}
  width.value=map.width5||''
  width.oninput=()=>{
    if(!width.validity.valid){message('Revisa el ancho del mapa. Se conserva la última escala válida.');return}
    if(width.value)map.width5=width.valueAsNumber
    else delete map.width5
    message('');schedule();paint()
  }
  width.onblur=()=>{if(!width.validity.valid){width.value=map.width5||'';message('')}}
  // La longitud vertical usa la relación de aspecto de la imagen decodificada,
  // no el ancho de la ventana. La primera y última esquina cierran el perímetro.
  function metrics(l){
    if(!map.width5||!img.naturalWidth||l.path.length<2)return l.path.length===1?'1 punto':l.path.length+' puntos'
    const path=l.kind==='Región'&&l.path.length>=3?[...l.path,l.path[0]]:l.path
    let sum=0
    for(let j=1;j<path.length;j++){
      const a=path[j-1],b=path[j]
      sum+=Math.hypot(b.x-a.x,(b.y-a.y)*img.naturalHeight/img.naturalWidth)*map.width5
    }
    if(l.kind==='Región'&&l.path.length<3)return 'Faltan puntos para cerrar la región.'
    return (l.kind==='Región'?'Perímetro · ':'')+sum.toLocaleString('es',{maximumFractionDigits:2})+' km'+
      (['Viaje','Comercio'].includes(l.kind)?' · '+Math.ceil(sum/l.pace)+' días de viaje':'')
  }
  function paint(){
    overlay.replaceChildren()
    const targets=box.querySelectorAll('output')
    layers.forEach((l,i)=>{
      if(targets[i])targets[i].textContent=metrics(l)
      if(!l.visible||!l.path.length)return
      const closed=l.kind==='Región'&&l.path.length>=3
      const line=svg(closed?'polygon':'polyline',{points:l.path.map(p=>p.x*1000+','+p.y*1000).join(' '),
        fill:closed?l.color:'none','fill-opacity':.28,stroke:l.color,'vector-effect':'non-scaling-stroke',
        'stroke-linejoin':'round','stroke-width':l===current?5:3,'stroke-dasharray':l.kind==='Frontera'?'8 5':'none'})
      overlay.append(line)
      if(l===current||l.path.length===1)for(const p of l.path)overlay.append(svg('circle',{cx:p.x*1000,cy:p.y*1000,r:6,stroke:'#fff','stroke-width':2,fill:l.color}))
    })
    hint.textContent=current?'Dibuja «'+current.name+'» con clics sobre el mapa. '+metrics(current)+'.':''
    canvas.classList.toggle('drawing5',!!current)
    if(current)active.firstChild.disabled=!current.path.length
  }
  function draw(){
    active.replaceChildren()
    if(current){
      button(active,'Deshacer punto',()=>{current.path.pop();schedule();paint()})
      button(active,'Terminar trazado',()=>{current=null;draw()}).className='primary'
    }
    controls.querySelector('details').ontoggle=e=>{if(!e.target.open&&current){current=null;draw()}}
    box.replaceChildren()
    layers.forEach((l,i)=>{
      const row=document.createElement('div')
      row.className='layer5'
      row.innerHTML=`<div class="realmBar"><label><input type="checkbox"> Visible</label>
        <input type="text" maxlength="120" aria-label="Nombre de capa">
        <input type="color" aria-label="Color de capa"></div>
        <div class="realmBar"><span></span><output></output></div>`
      const [eye,name,color]=row.querySelectorAll('input')
      row.querySelector('span').textContent=l.kind
      eye.checked=l.visible
      eye.onchange=()=>{l.visible=eye.checked;if(!l.visible&&l===current)current=null;schedule();draw()}
      name.value=l.name
      name.oninput=()=>{l.name=name.value.trim()||l.kind;schedule();paint()}
      color.value=l.color
      color.oninput=()=>{l.color=color.value;schedule();paint()}
      if(['Viaje','Comercio'].includes(l.kind)){
        const fields=document.createElement('div')
        fields.className='worldGrid5'
        fields.innerHTML='<label>Personaje o mercancía<input maxlength="150"></label><label>Km por día<input type="number" min="0.01" max="10000000" step="any" required></label>'
        const [who,pace]=fields.querySelectorAll('input')
        who.value=l.who
        who.oninput=()=>{l.who=who.value;schedule()}
        pace.value=l.pace
        pace.oninput=()=>{if(pace.validity.valid){l.pace=pace.valueAsNumber;schedule();paint()}}
        pace.onblur=()=>{if(!pace.validity.valid)pace.value=l.pace}
        if(l.kind==='Viaje'&&book.lists[2].length){
          // Las rutas conservan el nombre literario aunque el reparto se edite.
          const label=document.createElement('label'),cast=document.createElement('select')
          label.textContent='Copiar del reparto'
          cast.add(new Option('Elige un personaje',''))
          for(const c of book.lists[2])cast.add(new Option(c.title))
          cast.onchange=()=>{
            if(cast.selectedIndex>0){
              who.value=cast.value.slice(0,150)
              who.dispatchEvent(new Event('input'))
              cast.selectedIndex=0
            }
          }
          label.append(cast);fields.append(label)
        }
        row.append(fields)
      }
      const actions=document.createElement('div')
      actions.className='realmBar'
      // El nombre queda como referencia histórica aunque se elimine el capítulo.
      const log=document.createElement('details'),summary=document.createElement('summary')
      summary.textContent=tr('Diario de ruta')
      const ref=document.createElement('select'),memo=document.createElement('textarea')
      ref.setAttribute('aria-label',tr('Capítulo'))
      ref.add(new Option(tr('Sin capítulo'),''))
      const titles=new Set(book.lists[0].map(c=>c.title.slice(0,200)).filter(Boolean))
      if(l.chapter53)titles.add(l.chapter53)
      for(const title of titles)ref.add(new Option(title,title))
      ref.value=l.chapter53||''
      ref.onchange=()=>{l.chapter53=ref.value;schedule()}
      memo.maxLength=2000;memo.placeholder=tr('Acontecimientos');memo.value=l.log53||''
      memo.oninput=()=>{l.log53=memo.value;schedule()}
      log.append(summary,ref,memo);row.append(log)
      const edit=button(actions,'Trazar',()=>{current=l;l.visible=true;schedule();draw()})
      edit.disabled=l===current
      button(actions,'Eliminar capa',()=>{
        if(!confirm('¿Eliminar esta capa y su trazado?'))return
        if(current===l)current=null
        layers.splice(i,1);schedule();draw()
      })
      row.append(actions)
      box.append(row)
    })
    paint()
  }
  q('[data-create]').onclick=()=>{
    if(layers.length>=200)return message('Máximo de 200 capas por mapa.')
    current={name:kind.value+' '+(layers.length+1),kind:kind.value,who:'',pace:30,path:[],visible:true,color:colors[kind.selectedIndex]}
    layers.push(current);map.layers5=layers;schedule();draw()
    box.lastChild.querySelector('input[type=text]').select()
  }
  img.addEventListener('load',paint)
  draw()
  return p=>{
    if(!current)return false
    if(current.path.length>=500){hint.textContent='Has alcanzado los 500 puntos. Crea una nueva capa para continuar.';return true}
    current.path.push(p);schedule();paint();return true
  }
}
