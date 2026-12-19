// Cada novela conserva sus reinos. Las imágenes pasan por el mismo normalizador
// que las notas y el contenedor .tramindigo las separa del índice automáticamente.
import {renderLayers5,validLayers5} from './atlasWorld5'
import {validTools5} from './worldTools5'
export {worldTools5} from './worldTools5'
import './world5.css'
import {tr} from './ui44'
import {resize} from './patterns'
const fields={
  capital:'Capital y ciudades',land:'Geografía, relieve y costas',water:'Ríos, mares y clima',
  borders:'Fronteras y rutas',rule:'Gobierno y alianzas',people:'Pueblos, cultura y magia',
  resources:'Recursos y comercio',history:'Historia y conflictos',
  houses5:'Casas nobles y dinastías',treaties5:'Diplomacia, guerras y tratados',
  money5:'Moneda, economía e impuestos',army5:'Fuerzas militares',
  faith5:'Religiones y organizaciones',law5:'Leyes y costumbres'
}
const pinColors=['#382676','#84233f','#175f58','#324c83','#8f4d13']
const validPoint=p=>Number.isFinite(p)&&p>=0&&p<=1
export function validRealms(book,imageOK){
  return validTools5(book)&&(book.realms43==null || (Array.isArray(book.realms43)&&book.realms43.every(r=>
    typeof r?.name==='string' && Object.keys(fields).every(k=>r[k]==null||typeof r[k]==='string') &&
    Array.isArray(r.maps)&&r.maps.every(m=>m&&validLayers5(m)&&imageOK(m.src)&&typeof m.name==='string'&&
      Array.isArray(m.pins)&&m.pins.every(p=>typeof p?.name==='string'&&(p.shade5==null||pinColors.includes(p.shade5))&&validPoint(p.x)&&validPoint(p.y))))))
}

export function realms(book,modal,dialog,schedule){
  const list=book.realms43||[]
  modal('Reinos de fantasía',`<div class="realm43">
    <div class="realmBar"><select aria-label="Reino"></select><button type="button" class="primary">＋ ${tr("Nuevo reino")}</button></div>
    <p>Crea una ficha para explorar la geografía y la historia de tu mundo.</p>
    <div class="realmSheet" hidden>
      <label>Nombre del reino<input maxlength="150" required></label>
      <div class="realmBar"><select aria-label="Mapa"></select><button type="button">＋ Mapa</button>
      <input type="file" hidden accept="image/png,image/jpeg,image/webp"></div>
      <div class="realmMap"></div>
      <div class="realmFields"></div>
      <button type="button" class="removeRealm">Eliminar reino</button>
    </div></div>`)
  const root=dialog.querySelector('.realm43')
  root.closest('form').onsubmit=e=>e.preventDefault()
  const [kingdom,maps]=root.querySelectorAll('select')
  const [add,upload,remove]=root.querySelectorAll('button')
  const [title,file]=root.querySelectorAll('input')
  const pane=root.querySelector('.realmMap')
  let realm
  // Los nombres y textos del proyecto son datos, incluso si contienen etiquetas.
  function button(parent,label,act){
    const el=document.createElement('button')
    el.type='button'
    el.textContent=tr(label)
    el.onclick=act
    parent.append(el)
    return el
  }
  function showMap(i){
    pane.replaceChildren()
    maps.replaceChildren(...realm.maps.map(m=>new Option(m.name+(m.epoch5?' · '+m.epoch5:''))))
    maps.hidden=!realm.maps.length
    maps.selectedIndex=i
    const map=realm.maps[i]
    if(!map){
      pane.textContent='Añade un mapa JPG, PNG o WebP de hasta 10 MB. Se guardará una copia reducida.'
      return
    }
    const canvas=document.createElement('div'),img=new Image()
    canvas.className='realmCanvas'
    img.alt=map.name
    img.src=map.src
    canvas.append(img)
    const hint=document.createElement('small')
    hint.textContent='Pulsa el mapa para situar un lugar. Edita su nombre en la leyenda.'
    pane.append(canvas,hint)
    // Coordenadas relativas para mantener los lugares al cambiar de ventana.
    const trace=renderLayers5({pane,img,canvas,map,button,schedule,book,updateEpoch:()=>{maps.options[i].text=map.name+(map.epoch5?' · '+map.epoch5:'')}})
    img.onclick=e=>{
      const rect=img.getBoundingClientRect()
      const unit=n=>Math.min(1,Math.max(0,n))
      if(!rect.width||!rect.height)return
      const p={x:unit((e.clientX-rect.left)/rect.width),y:unit((e.clientY-rect.top)/rect.height)}
      if(trace(p))return
      map.pins.push({...p,name:'Lugar '+(map.pins.length+1)})
      schedule()
      showMap(i)
      pane.querySelector('[aria-label="Lugar '+map.pins.length+'"]').select()
    }
    map.pins.forEach((pin,j)=>{
      const row=document.createElement('div'),name=document.createElement('input')
      row.className='realmBar'
      name.value=pin.name
      name.maxLength=150
      name.setAttribute('aria-label','Lugar '+(j+1))
      const dot=button(canvas,String(j+1),()=>name.select())
      dot.style.left=(100*pin.x)+'%'
      dot.style.top=(100*pin.y)+'%'
      dot.title=pin.name
      name.oninput=()=>{dot.title=pin.name=name.value;schedule()}
      const shade=document.createElement('select')
      shade.setAttribute('aria-label','Color del lugar '+(j+1))
      for(const [k,text] of ['Índigo','Carmesí','Bosque','Azul','Tierra'].entries())shade.add(new Option(text,pinColors[k]))
      dot.style.background=shade.value=pin.shade5||pinColors[0]
      shade.onchange=()=>{dot.style.background=pin.shade5=shade.value;schedule()}
      row.append(String(j+1),name,shade)
      button(row,'Quitar',()=>{
        if(confirm('¿Quitar este marcador?')){map.pins.splice(j,1);schedule();showMap(i)}
      })
      pane.append(row)
    })
    button(pane,'Eliminar mapa',()=>{
      if(confirm('¿Eliminar el mapa, sus trazados y todos sus marcadores?')){realm.maps.splice(i,1);schedule();showMap(0)}
    })
  }
  function show(i){
    realm=list[i]
    kingdom.hidden=!realm
    root.querySelector('p').hidden=!!realm
    root.querySelector('.realmSheet').hidden=!realm
    kingdom.replaceChildren(...list.map(r=>new Option(r.name)))
    if(!realm)return
    kingdom.selectedIndex=i
    title.value=realm.name
    const panel=root.querySelector('.realmFields')
    panel.replaceChildren()
    for(const [key,label] of Object.entries(fields)){
      const field=document.createElement('label'),text=document.createElement('textarea')
      text.value=realm[key]||''
      text.oninput=()=>{realm[key]=text.value;schedule()}
      field.append(tr(label),text)
      panel.append(field)
    }
    showMap(0)
  }
  kingdom.onchange=()=>show(kingdom.selectedIndex)
  maps.onchange=()=>showMap(maps.selectedIndex)
  title.oninput=()=>{
    kingdom.selectedOptions[0].text=realm.name=title.value.trim()||'Sin nombre'
    schedule()
  }
  add.onclick=()=>{
    book.realms43=list
    list.push({name:'Reino '+(list.length+1),maps:[]})
    schedule()
    show(list.length-1)
    title.select()
  }
  remove.onclick=()=>{
    if(confirm('¿Eliminar este reino con sus mapas y lugares? No se puede deshacer.')){
      list.splice(list.indexOf(realm),1)
      schedule()
      show(0)
    }
  }
  upload.onclick=()=>file.click()
  file.onchange=async()=>{
    const target=realm,f=file.files[0]
    if(!f)return
    upload.disabled=true
    try{
      const src=await resize(f)
      // La conversión puede terminar tras cambiar de reino o cerrar la ficha.
      if(!root.isConnected||!dialog.open||!list.includes(target))return
      target.maps.push({name:f.name,src,pins:[]})
      schedule()
      if(target===realm)showMap(target.maps.length-1)
    }catch{alert('Usa una imagen JPG, PNG o WebP válida de hasta 10 MB.')}
    finally{file.value='';upload.disabled=false}
  }
  show(0)
}
