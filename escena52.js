// SPDX-License-Identifier: GPL-3.0-only
// Una escena guarda su propio borrador. El vínculo se comprueba antes de
// tocar el HTML, para que mover tarjetas nunca sustituya prosa por accidente.
export function block52(chapters,text,clean){
 const hits=[]
 if(!text)return null
 const lines=text.split('\n')
 for(const c of chapters){
  const el=document.createElement('div')
  el.innerHTML=clean(c.body)
  const nodes=Array.from(el.childNodes)
  const words=nodes.map(n=>n.nodeType===1&&['P','DIV'].includes(n.tagName)&&!n.querySelector('div,p,ul,ol,br')?n.textContent:null)
  for(let i=0;i<words.length;i++){
   if(words[i]!==lines[0]||!lines.every((l,j)=>words[i+j]===l))continue
   hits.push({c,el,nodes:nodes.slice(i,i+lines.length)})
   if(hits.length>1)return null
  }
 }
 return hits[0]||null
}
export function publish52({s,chapters,dest,clean,snapshot}){
 const next=s.text52
 if(typeof next!=='string'||!next.trim()||next.length>100000||next.includes('\n\n'))return 'Usa un salto por párrafo y hasta 100 000 caracteres.'
 const old=s.link52
 if(old!=null&&typeof old!=='string')return 'Vínculo no válido.'
 const hit=block52(chapters,old,clean)
 if(old&&!hit)return 'El texto ha cambiado o se repite. Revisa el original antes de volver a vincular.'
 if(hit&&hit.c===dest&&next===old)return 'La escena ya está actualizada.'
 const to=hit?.c===dest?hit.el:document.createElement('div')
 if(to!==hit?.el)to.innerHTML=clean(dest.body)
 const fragment=document.createDocumentFragment()
 if(hit&&old===next){
  // Mover los nodos completos conserva sus estilos.
  for(const n of hit.nodes)fragment.append(n)
 }else{
  if(hit&&hit.nodes.some(n=>n.children.length))return 'La escena contiene formato interno. Actualiza el texto desde el capítulo y vuelve a vincular.'
  next.split('\n').forEach((line,i)=>{
   const p=hit?.nodes[i]?.cloneNode(false)||document.createElement('p')
   p.textContent=line;fragment.append(p)
  })
  if(hit?.c===dest)hit.nodes[0].before(fragment)
  hit?.nodes.forEach(n=>n.remove())
 }
 to.append(fragment)
 const changes=new Map([[dest,clean(to.innerHTML)]])
 if(hit&&hit.c!==dest)changes.set(hit.c,clean(hit.el.innerHTML))
 const copies=chapters.map(c=>({body:changes.get(c)??c.body}))
 if(!block52(copies,next,clean))return 'El fragmento no sería único. Usa un texto distinto o vincula el existente.'
 for(const c of changes.keys())snapshot('Antes de publicar escena',c)
 for(const [c,html] of changes)c.body=html
 s.link52=next
 return 'Manuscrito actualizado. Revisa el capítulo y sus notas.'
}
