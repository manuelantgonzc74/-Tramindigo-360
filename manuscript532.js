// SPDX-License-Identifier: GPL-3.0-only
// Los límites del recuento siguen los bloques de plain(). Un cambio de negrita
// en mitad de una palabra no introduce un separador en el manuscrito.
const block=/^(P|DIV|BR|LI|H2|H3|BLOCKQUOTE)$/
const cache=new WeakMap()
const startWord=/^[\p{L}\p{N}]/u,endWord=/[\p{L}\p{N}]$/u

// Se consulta el DOM vivo solo para el contador. La apertura, el guardado
// y las exportaciones siguen sus rutas habituales de validación del HTML.
export function liveCount(editor,count){
 const nodes=document.createTreeWalker(editor,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT)
 let n=0,joined=false,node
 while((node=nodes.nextNode())){
  if(node.nodeType===1){
   if(block.test(node.nodeName))joined=false
   continue
  }
  const text=node.data
  if(!text)continue
  let part=cache.get(node)
  if(part?.text!==text){
   part={text,n:count(text),first:startWord.test(text),last:endWord.test(text)}
   cache.set(node,part)
  }
  n+=part.n-(joined&&part.first?1:0)
  joined=part.last
 }
 return n
}

// Comprobar los vecinos originales antes de modificar un tramo. Un límite de
// etiqueta no equivale al final de la palabra. Los saltos sí la separan.
export function replaceRuns(root,re,sub,whole){
 let hits=0
 const runs=[]
 function apply(){
  const data=runs.map(node=>node.data)
  runs.forEach((node,i)=>{
   node.data=data[i].replace(re,(match,pos)=>{
    if(whole&&(
     (pos===0&&i>0&&/[\p{L}\p{M}\p{N}_]$/u.test(data[i-1]))||
     (pos+match.length===data[i].length&&i+1<data.length&&/^[\p{L}\p{M}\p{N}_]/u.test(data[i+1]))
    ))return match
    hits++
    return sub
   })
  })
  runs.length=0
 }
 function walk(el){
  for(const node of el.childNodes){
   if(node.nodeType===3){if(node.data)runs.push(node);continue}
   const boundary=block.test(node.nodeName)
   if(boundary&&runs.length)apply()
   walk(node)
   if(boundary&&runs.length)apply()
  }
 }
 walk(root)
 apply()
 return hits
}
