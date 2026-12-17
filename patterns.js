// Personalización del escritorio y la barra lateral. Aplica los patrones elegidos y adapta el
// fondo al espacio disponible.
// SPDX-License-Identifier: GPL-3.0-only
const motifs = {
  none: ['Sin fondo', ''],
  script: ['Caligrafía', '<g transform="rotate(-12 120 85)" font-family="cursive" font-style="italic" font-size="26"><text x="12" y="49">Érase una vez…</text><text x="34" y="99">tinta y papel</text><path d="M18 118 Q110 108 193 121 T165 127" fill="none" stroke="currentColor"/></g>'],
  letters: ['Tipos móviles', '<g font-family="serif"><text x="12" y="64" font-size="68">Aa</text><text x="130" y="53" font-size="35">Ñ ñ</text><text x="52" y="144" font-size="49">¿?</text><text x="144" y="139" font-size="77" font-style="italic">&amp;</text></g>'],
  flourish: ['Floritura', '<g fill="none" stroke="currentColor" stroke-width="2"><path id="f" d="M12 86 C90 -4 96 103 45 76 S123 5 120 85 C83 104 76 60 120 85"/><use href="#f" transform="rotate(180 120 85)"/><use href="#f" transform="translate(240 0) scale(-1 1)"/><use href="#f" transform="translate(0 170) scale(1 -1)"/></g>'],
  quotes: ['Comillas', '<text x="18" y="125" font-family="serif" font-size="135">“ ”</text><text x="75" y="148" font-size="44">« »</text>'],
  grid: ['Puntos', '<pattern id="p" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="2"/></pattern><rect width="240" height="170" fill="url(#p)"/>']
}
const zones = ['rail','desk']
const clamp=(v,min,max,start)=>Number.isFinite(v)?Math.min(max,Math.max(min,v)):start
function clean(v){
  const image=typeof v?.image==='string' && v.image.length<1500000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(v.image)?v.image:''
  const id=Object.hasOwn(motifs,v?.id)|| (v?.id==='photo'&&image)?v.id:'none'
  return {id,image,opacity:clamp(v?.opacity,3,35,14),scale:clamp(v?.scale,80,460,220),tile:v?.tile===true}
}
function url(id,light){
  if(id==='none')return 'none'
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 170" width="240" height="170" color="'+(light?'white':'#36234e')+'" fill="currentColor">'+motifs[id][1]+'</svg>'
  return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")'
}
export function applyPatterns(data){
  const root=document.documentElement
  for(const zone of zones){
    const v=clean(data?.[zone]),photo=v.id==='photo',cover=photo&&!v.tile
    const set=(k,val)=>root.style.setProperty('--'+zone+'36-'+k,val)
    set('image',photo?'url("'+v.image+'")':url(v.id,zone==='rail'||root.classList.contains('night')))
    set('size',cover?'cover':v.scale+'px auto')
    set('base',100-v.opacity+'%')
  }
}
export async function resize(file){
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>10000000)throw Error()
  const bitmap=await createImageBitmap(file)
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  const ratio=Math.min(1,1200/Math.max(bitmap.width,bitmap.height))
  canvas.width=Math.max(1,Math.round(bitmap.width*ratio))
  canvas.height=Math.max(1,Math.round(bitmap.height*ratio))
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close()
  const image=canvas.toDataURL('image/jpeg',0.78)
  if(image.length>=1500000)throw Error()
  return image
}
export function backgrounds(db,modal,d,schedule){
  const draft={rail:clean(db.patterns?.rail),desk:clean(db.patterns?.desk)}
  let zone='rail'
  modal('Fondos y patrones',`<div class="studio decor36">
    <div class="tabs36"><button type="button" data-zone="rail">Barra izquierda</button><button type="button" data-zone="desk">Detrás de la hoja</button></div>
    <div class="tiles36">${Object.entries(motifs).map(([id,[label]])=>'<button type="button" data-motif="'+id+'"><span></span>'+label+'</button>').join('')}</div>
    <div class="tabs36"><button type="button" id="upload36">Subir imagen</button><button type="button" id="photo36">Mi imagen</button><button type="button" id="remove36">Eliminar imagen</button></div>
    <input hidden type="file" accept="image/jpeg,image/png,image/webp" id="file36">
    <small role="status">JPG, PNG o WebP de hasta 10 MB. La copia reducida se guarda en la biblioteca y sus copias de seguridad.</small>
    <label id="tile36"><input type="checkbox"> Repetir imagen como mosaico</label>
    <label>Intensidad <output></output><input type="range" min="3" max="35" id="opacity36"></label>
    <label>Tamaño <output></output><input type="range" min="80" max="460" id="scale36"></label>
    <div class="tabs36"><button type="button" id="both36">Usar en ambos</button><button type="button" id="cancel36">Cancelar</button></div>
  </div>`,()=>{})
  const q=s=>d.querySelector(s),submit=q('.primary'),file=q('#file36')
  submit.textContent='Aplicar fondos'
  for(const b of d.querySelectorAll('[data-motif]')){
    b.firstChild.style.backgroundImage=url(b.dataset.motif,false)
    b.onclick=()=>{draft[zone].id=b.dataset.motif;preview()}
  }
  for(const b of d.querySelectorAll('[data-zone]'))b.onclick=()=>{zone=b.dataset.zone;preview()}
  function preview(){
    const v=draft[zone], photo=v.id==='photo'
    for(const b of d.querySelectorAll('[data-zone],[data-motif],#photo36'))b.setAttribute('aria-pressed',String(b.dataset.zone===zone||b.dataset.motif===v.id||(b.id==='photo36'&&photo)))
    q('#photo36').hidden=q('#remove36').hidden=!v.image
    q('#tile36').hidden=!photo
    q('#tile36 input').checked=v.tile
    for(const k of ['scale','opacity']){
      const input=q('#'+k+'36')
      input.value=v[k];input.parentNode.hidden=v.id==='none'||(k==='scale'&&photo&&!v.tile)
      input.previousElementSibling.textContent=v[k]+(k==='scale'?' px':'%')
      input.oninput=()=>{v[k]=Number(input.value);preview()}
    }
    applyPatterns(draft)
  }
  q('#tile36 input').onchange=e=>{draft[zone].tile=e.target.checked;preview()}
  q('#upload36').onclick=()=>file.click()
  file.onchange=async()=>{
    const target=draft[zone],f=file.files[0]
    if(!f)return
    submit.disabled=true
    try{
      const image=await resize(f)
      if(!d.open||!file.isConnected)return
      Object.assign(target,{image,id:'photo'});preview()
    }catch{if(file.isConnected)q('[role=status]').textContent='No se pudo leer la imagen. Prueba un JPG, PNG o WebP más pequeño.'}
    finally{submit.disabled=false;file.value=''}
  }
  q('#photo36').onclick=()=>{draft[zone].id='photo';preview()}
  q('#remove36').onclick=()=>{const v=draft[zone];v.image='';if(v.id==='photo')v.id='none';preview()}
  q('#both36').onclick=()=>{draft[zone==='rail'?'desk':'rail']={...draft[zone]};preview()}
  q('#cancel36').onclick=()=>d.close()
  d.addEventListener('close',()=>applyPatterns(db.patterns),{once:true})
  q('form').onsubmit=e=>{e.preventDefault();if(!submit.disabled){db.patterns=draft;schedule();d.close()}}
  preview()
}
