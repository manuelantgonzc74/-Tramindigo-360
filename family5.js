// SPDX-License-Identifier: GPL-3.0-only
// Parentescos y alianzas sobre los mismos pares de identificadores que usa
// el mapa de relaciones. Los parientes indirectos se calculan, no se duplican.
import {download} from './publication'
import {resize} from './patterns'
import {PDFDocument} from 'pdf-lib'
const parentLabels=['Progenitor','Adopción']
const unionLabels=['Pareja','Matrimonio','Divorcio','Relación secreta']
const siblingLabels=['Hermandad','Medio hermano']
const types=[
  ['Añadir progenitor','Progenitor'],['Añadir hijo o hija','Progenitor',true],
  ['Añadir pareja','Pareja'],['Adoptó al personaje central','Adopción'],
  ['Hijo o hija por adopción','Adopción',true],['Matrimonio','Matrimonio'],
  ['Divorcio','Divorcio'],['Hermano o hermana','Hermandad'],
  ['Medio hermano o hermana','Medio hermano'],['Relación secreta','Relación secreta']
]
const str=(s,n)=>s==null||typeof s==='string'&&s.length<=n
export function validHouses5(b){
  return Array.isArray(b?.lists?.[2])&&b.lists[2].every(p=>p&&str(p.house5,150)&&str(p.succession5,1000)&&
    (p.crest5==null||typeof p.crest5==='string'&&p.crest5.length<1500000&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+={0,2}$/.test(p.crest5)))
}
function action(parent,title,fn){
  const button=document.createElement('button')
  button.type='button';button.textContent=title;button.onclick=fn;parent.append(button)
  return button
}
// Índice de padres e hijos para evitar escanear todos los vínculos al visitar
// cada antepasado. Se limita la expansión a dos generaciones en la vista.
function family(cast,links){
  const people=new Map(cast.map(x=>[x.uid,x]))
  const parents=new Map(),children=new Map()
  function put(index,key,value){
    if(!index.has(key))index.set(key,new Set())
    index.get(key).add(value)
  }
  for(const l of links)if(parentLabels.includes(l.label)&&people.has(l.a)&&people.has(l.z)){
    put(parents,l.z,l.a);put(children,l.a,l.z)
  }
  function cycle(a,z){
    const stack=[z],seen=new Set()
    while(stack.length){
      const key=stack.pop()
      if(key===a)return true
      if(seen.has(key))continue
      seen.add(key)
      for(const child of children.get(key)||[])stack.push(child)
    }
    return false
  }
  function view(x){
    const rows=[]
    function add(title,group){
      if(group.length)rows.push([title,group])
    }
    const indirect=(map,skip=[])=>{
      const ids=new Set()
      for(const id of map.get(x)||[])for(const key of map.get(id)||[])if(key!==x&&!skip.includes(key))ids.add(key)
      return [...ids].map(id=>({id}))
    }
    const direct=links.filter(l=>(l.a===x||l.z===x)&&people.has(l.a)&&people.has(l.z))
    const by=(name,fn)=>add(name,direct.filter(fn).map(link=>({id:link.a===x?link.z:link.a,link})))
    add('Abuelos',indirect(parents))
    by('Progenitores',l=>l.label==='Progenitor'&&l.z===x)
    by('Progenitores adoptivos',l=>l.label==='Adopción'&&l.z===x)
    add('Personaje central',[{id:x}])
    for(const name of unionLabels)by(name,l=>l.label===name)
    for(const name of siblingLabels)by(name,l=>l.label===name)
    // Un único progenitor en común no prueba que los demás sean distintos.
    const explicit=new Set(direct.filter(l=>siblingLabels.includes(l.label)).map(l=>l.a===x?l.z:l.a))
    const derived=new Set()
    for(const parent of parents.get(x)||[])for(const id of children.get(parent)||[]){
      if(id!==x&&!explicit.has(id))derived.add(id)
    }
    add('Hermanos por progenitor común',[...derived].map(id=>({id})))
    by('Hijos',l=>l.label==='Progenitor'&&l.a===x)
    by('Hijos por adopción',l=>l.label==='Adopción'&&l.a===x)
    add('Nietos',indirect(children))
    return rows.map(([title,group])=>[title,group.map(item=>({...item,p:people.get(item.id)}))])
  }
  return {cycle,view}
}
// El SVG se genera solo con nodos conocidos. No se copian fragmentos de HTML
// ni imágenes del manuscrito al archivo compartido. PNG y PDF usan la misma vista.
async function share(kind,rows){
  let height=72
  for(const [,group] of rows)height+=58+Math.ceil(group.length/3)*57
  if(height>7600)throw Error('Demasiados parientes para una sola lámina. Selecciona otra rama.')
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg')
  svg.setAttribute('width','990');svg.setAttribute('height',height)
  function shape(tag,props,title){
    const el=document.createElementNS(ns,tag)
    for(const [k,v] of Object.entries(props))el.setAttribute(k,v)
    if(title)el.textContent=title
    svg.append(el)
  }
  const title=(x,y,text,size,color)=>shape('text',{x,y,'font-family':'sans-serif','text-anchor':'middle','font-size':size,fill:color},text)
  shape('rect',{width:990,height,fill:'#fbf9ff'})
  title(495,47,'Árbol familiar',28,'#332354')
  let y=72
  for(const [label,group] of rows){
    title(495,y+20,label,18,'#46387a')
    y+=32
    group.forEach(({p},i)=>{
      const cols=Math.min(3,group.length-3*Math.floor(i/3))
      const x=495+(i%3-(cols-1)/2)*310
      const base=y+Math.floor(i/3)*57
      const name=Array.from(p.title||'Sin nombre')
      const short=name.length>26?name.slice(0,25).join('')+'…':name.join('')
      const primary=label==='Personaje central'
      shape('rect',{x:x-148,y:base,width:296,height:44,rx:12,fill:primary?'#503596':'#eae5fa'})
      title(x,base+28,short,name.length>19?13:16,primary?'white':'#332354')
    })
    y+=26+Math.ceil(group.length/3)*57
  }
  const data=new XMLSerializer().serializeToString(svg),mime='image/svg+xml'
  if(kind==='SVG')return download('Arbol.svg',data,mime)
  const img=new Image(),url=URL.createObjectURL(new Blob([data],{type:mime}))
  const canvas=document.createElement('canvas')
  try{
    img.src=url;await img.decode()
    canvas.width=990;canvas.height=height
    canvas.getContext('2d').drawImage(img,0,0)
  }finally{URL.revokeObjectURL(url)}
  const png=await new Promise(resolve=>canvas.toBlob(resolve))
  if(!png)throw Error('No se pudo generar el árbol.')
  if(kind==='PNG')return download('Arbol.png',png,'image/png')
  const doc=await PDFDocument.create(),picture=await doc.embedPng(await png.arrayBuffer())
  doc.addPage([990,height]).drawImage(picture,{x:0,y:0,width:990,height})
  download('Arbol.pdf',await doc.save(),'application/pdf')
}
export function familyTree5(slot,b,schedule,note){
  const cast=b.lists[2],links=b.relations||[]
  if(!cast.length){slot.textContent='Crea fichas en Personajes para iniciar el árbol familiar.';return}
  const uid=()=>Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
  for(const p of cast)if(!p.uid){p.uid=uid();schedule()}
  slot.innerHTML=`<h3>Árbol familiar</h3><label>Personaje central<select id="center46"></select></label>
  <div id="branches46"></div>
  <div class="row46"><select id="kin46" aria-label="Parentesco"></select>
  <select id="person46" aria-label="Familiar"></select><button id="link46" type="button">Vincular</button></div>
  <p>Selecciona un familiar para ver su rama. Los vínculos también aparecen en el mapa de relaciones.</p>
  <details><summary>Casa, sucesión y escudo</summary>
  <div class="worldGrid5"><label>Casa o dinastía<input id="house5" maxlength="150"></label>
  <label>Línea de sucesión<input id="succession5" maxlength="1000"></label></div>
  <div class="row46"><img id="crest5" width="86" height="86" alt="Escudo">
  <label>Escudo del personaje · hasta 10 MB<input type="file" accept="image/png,image/jpeg,image/webp" id="shield5"></label>
  <button type="button" id="removeShield5">Quitar escudo</button></div></details>
  <p>Al exportar se incluyen los nombres y los vínculos de esta rama, también los secretos. Los nombres largos se abrevian.</p>
  <div class="row46" id="exportTree5"></div>`
  const q=s=>slot.querySelector('#'+s)
  for(const [i,p] of cast.entries())for(const id of ['center46','person46'])q(id).add(new Option(p.title,String(i)))
  for(const [name] of types)q('kin46').add(new Option(name))
  const center=()=>cast[q('center46').selectedIndex]
  const selectPerson=p=>{q('center46').selectedIndex=cast.indexOf(p);draw()}
  let rows=[],tree
  function draw(){
    note('');tree=family(cast,links)
    const person=center()
    rows=tree.view(person.uid)
    const root=q('branches46');root.replaceChildren()
    for(const [label,group] of rows){
      const row=document.createElement('div');row.className='branch46'
      const head=document.createElement('small');head.textContent=label;row.append(head)
      for(const {p,link} of group){
        const node=document.createElement('span');row.append(node)
        const el=action(node,p.title||'Sin nombre',()=>selectPerson(p))
        if(p===person)el.className='primary'
        if(link){
          const remove=action(node,'×',()=>{
            const i=links.indexOf(link)
            if(i>=0&&confirm('¿Eliminar este vínculo?')){links.splice(i,1);schedule();draw()}
          })
          remove.title='Desvincular '+p.title
        }
      }
      root.append(row)
    }
    for(const key of ['house5','succession5']){
      const input=q(key)
      input.value=person[key]||''
      input.oninput=()=>{person[key]=input.value;schedule()}
    }
    const crest=q('crest5')
    crest.hidden=q('removeShield5').hidden=!person.crest5
    if(person.crest5)crest.src=person.crest5
    else crest.removeAttribute('src')
  }
  q('center46').onchange=draw
  q('removeShield5').onclick=()=>{delete center().crest5;schedule();draw()}
  const upload=q('shield5')
  upload.onchange=async()=>{
    const person=center(),file=upload.files[0]
    if(!file)return
    upload.disabled=true
    try{
      const src=await resize(file)
      if(!upload.isConnected||!upload.closest('dialog')?.open||!cast.includes(person))return
      person.crest5=src;schedule()
      if(center()===person)draw()
    }catch{if(upload.isConnected)note('Usa una imagen válida de hasta 10 MB.')}
    finally{upload.value='';upload.disabled=false}
  }
  if(cast.length>1)q('person46').selectedIndex=1
  q('link46').onclick=()=>{
    const [,label,reverse]=types[q('kin46').selectedIndex]
    let a=cast[q('person46').selectedIndex].uid,z=center().uid
    if(reverse)[a,z]=[z,a]
    const parent=parentLabels.includes(label)
    if(a===z||links.some(r=>r.label===label&&(r.a===a&&r.z===z||!parent&&r.a===z&&r.z===a)))return note('Elige otra relación.')
    if(parent&&tree.cycle(a,z))return note('Ese vínculo crearía un ciclo de ascendencia.')
    links.push({a,z,label});b.relations=links;schedule();draw()
  }
  for(const kind of ['SVG','PNG','PDF']){
    const save=action(q('exportTree5'),'Exportar '+kind,async()=>{
      save.disabled=true
      try{await share(kind,rows)}catch{if(save.isConnected)note('No se pudo exportar. Prueba con una rama más pequeña.')}
      finally{save.disabled=false}
    })
  }
  draw()
}
