// SPDX-License-Identifier: GPL-3.0-only
// La paginación es una vista. El editor sigue siendo un único contenteditable,
// sin insertar etiquetas ni espacios en el HTML que se guarda, copia o exporta.
import {indents,applyIndents} from './ruler'
import {tr} from './ui44'

const sheetHeight=960, gap=92
const cache=new WeakMap()
let fontEpoch=0
document.fonts.addEventListener('loadingdone',()=>{fontEpoch++})

// Los WebView antiguos conservan el desplazamiento continuo y las marcas
// marginales. Solo se pinta un corte si el motor reserva el hueco entre hojas.
const wrap=CSS.supports('column-wrap','wrap')&&CSS.supports('column-height','960px')
const step=sheetHeight+(wrap?gap:0)
const count=el=>Math.max(1,Math.ceil((el.offsetHeight-1)/step))

export function labelSheets(enabled){
 return tr(enabled?'Ocultar números de hoja':'Numerar hojas del manuscrito')
}
export function mountSheets(editor,book,clean){
 const paper=editor.closest('article')
 const layer=document.createElement('div')
 layer.className='folios471'
 layer.setAttribute('aria-hidden','true')
 layer.inert=true
 paper.classList.add('numbered471')
 paper.style.setProperty('--height471',sheetHeight+'px')
 paper.style.setProperty('--gap471',gap+'px')
 paper.append(layer)
 let frame=0,pending=0,disposed=false,key='',start=null,active=null
 let n=0
 function folios(){
  for(let i=0;i<n;i++){
   const marker=layer.children[i]
   marker.dataset.folio=start===null?'…':String(start+i)
  }
 }
 const scroller=editor.closest('.scroll')
 const ruler=paper.querySelector('.measureR3')
 let before=null,follow=false
 // Al cruzar una columna, WebView2 puede hacer visible el primer fragmento
 // del párrafo en vez del cursor. Conserva la posición que eligió el lector
 // antes de que el motor haga ese desplazamiento nativo.
 function remember(){
  before??=scroller.scrollTop
  queue()
 }
 function caretRect(s){
  const node=s.focusNode,offset=s.focusOffset
  const caret=document.createRange()
  caret.setStart(node,offset)
  caret.collapse(true)
  const rect=caret.getBoundingClientRect()
  if(rect.height)return rect
  // Intro y Mayús+Intro pueden dejar un rango vacío delante de un <br>.
  // Medirlo no añade marcas al texto ni modifica la selección o el historial.
  if(node.nodeType===1){
   const next=node.childNodes[offset]
   if(next?.nodeName==='BR'){
    const br=next.getBoundingClientRect()
    // En un párrafo partido, Chromium mide el <br> en coordenadas de
    // la primera columna. El carácter anterior sí sabe en qué hoja está.
    if(wrap){
     let prev=next.previousSibling
     while(prev?.nodeName==='BR')prev=prev.previousSibling
     if(prev){
      caret.selectNodeContents(prev)
      const last=caret.getClientRects()
      const ref=last[last.length-1]
      if(ref&&ref.top>br.bottom){
       const sheets=Math.ceil((ref.top-br.bottom)/step)
       return new DOMRect(br.x,br.y+sheets*step,br.width,br.height)
      }
     }
    }
    return br
   }
   if(node!==editor&&!node.textContent)return node.getBoundingClientRect()
  }
  return null
 }
 function onInput(e){
  // Al teclear, el motor puede volver a desplazar la vista DESPUÉS de input.
  // Las inserciones del mismo fotograma comparten su posición de partida.
  if(e.inputType)follow=true
  queue()
 }
 function reveal(rect,origin){
  const current=scroller.scrollTop
  const top=rect.top-scroller.getBoundingClientRect().top+current
  // Mover solo lo imprescindible. La regla fija y sus tiradores cubren
  // parte del borde superior incluso si el cursor está dentro de la ventana.
  const min=top+rect.height+10-scroller.clientHeight
  const max=top-(ruler?.offsetHeight||0)-10
  const target=Math.max(min,Math.min(origin??current,max))
  if(Math.abs(target-current)>.5)scroller.scrollTop=target
 }
 function highlight(origin){
  const s=getSelection()
  if(!s.rangeCount||!editor.contains(s.focusNode))return
  const rect=caretRect(s)
  if(!rect?.height)return
  // Mide la hoja y el cursor con el mismo desplazamiento antes de mover la vista.
  const mid=rect.top+rect.height/2
  const i=Math.max(0,Math.min(n-1,Math.floor((mid-editor.getBoundingClientRect().top)/step)))
  if(origin!==undefined&&s.isCollapsed&&document.activeElement===editor){
   // El centrado inicial de input también puede perderse al pulsar una tecla física.
   if(document.documentElement.classList.contains('typewriter')){
    scroller.scrollTop+=rect.top-scroller.getBoundingClientRect().top-scroller.clientHeight/2
   }else reveal(rect,origin)
  }
  const current=layer.children[i]
  if(current===active)return
  active?.classList.remove('writing471')
  active=current
  active?.classList.add('writing471')
 }
 // Mide en lotes solo los capítulos anteriores. Reutiliza los recuentos si
 // el texto, la tipografía, el ancho y las sangrías siguen siendo los mismos.
 function previous(width){
  clearTimeout(pending)
  let i=0,total=1
  start=null
  const chapters=book.lists[0]
  function batch(){
   if(disposed||!editor.isConnected)return
   const until=performance.now()+7
   let box
   try{
    while(i<book.index){
     const chapter=chapters[i++],values=indents(chapter)
     let entry=cache.get(chapter)
     const signature=key+'|'+values.join(',')
     if(entry?.signature!==signature||entry.body!==chapter.body){
      if(!box){
       box=document.createElement('div')
       box.className='probeBox471'
       box.inert=true
       box.setAttribute('aria-hidden','true')
       box.style.width=width+'px'
       paper.append(box)
      }
      const probe=editor.cloneNode(false)
      probe.removeAttribute('id')
      probe.removeAttribute('contenteditable')
      probe.classList.add('probe471')
      applyIndents(probe,values,width)
      probe.innerHTML=clean(chapter.body)
      box.replaceChildren(probe)
      entry={signature,body:chapter.body,n:count(probe)}
      cache.set(chapter,entry)
     }
     total+=entry.n
     if(performance.now()>=until&&i<book.index){
      pending=setTimeout(batch,12)
      return
     }
    }
    start=total
    folios()
   }finally{box?.remove()}
  }
  batch()
 }
 const selectionChanged=()=>highlight()
 function layout(){
  frame=0
  const origin=follow?before:undefined
  before=null
  follow=false
  if(disposed||!editor.isConnected)return
  const style=getComputedStyle(paper)
  const css=getComputedStyle(editor)
  const width=parseFloat(css.width)+parseFloat(css.marginLeft)+parseFloat(css.marginRight)
  if(width<=0)return
  const signature=[width,css.fontFamily,css.fontSize,css.lineHeight,css.tabSize,editor.className,editor.lang,
   css.getPropertyValue('--before4'),css.getPropertyValue('--after4'),fontEpoch].join('|')
  layer.style.top=editor.offsetTop+'px'
  layer.style.setProperty('--side471',style.paddingRight)
  if(!wrap)layer.style.height=editor.offsetHeight+'px'
  const pages=count(editor)
  if(n!==pages){
   n=pages
   while(layer.childElementCount>n)layer.lastChild.remove()
   while(layer.childElementCount<n){
    const sheet=document.createElement('div')
    sheet.className='sheet471'
    sheet.style.top=layer.childElementCount*step+'px'
    layer.append(sheet)
   }
   folios()
  }
  if(signature!==key){
   key=signature
   previous(width)
   if(start===null)folios()
  }
  highlight(origin)
 }
 function queue(){if(!frame&&!disposed)frame=requestAnimationFrame(layout)}
 const resize=new ResizeObserver(queue)
 for(const el of [editor,paper,paper.querySelector('h1'),paper.querySelector('section')])resize.observe(el)
 const attrs=new MutationObserver(queue)
 attrs.observe(editor,{attributes:true,attributeFilter:['class','style','lang']})
 document.fonts.addEventListener('loadingdone',queue)
 document.addEventListener('selectionchange',selectionChanged)
 editor.addEventListener('beforeinput',remember,true)
 editor.addEventListener('input',onInput)
 layout()
 return ()=>{
  disposed=true
  clearTimeout(pending)
  cancelAnimationFrame(frame)
  resize.disconnect()
  attrs.disconnect()
  document.fonts.removeEventListener('loadingdone',queue)
  document.removeEventListener('selectionchange',selectionChanged)
  editor.removeEventListener('beforeinput',remember,true)
  editor.removeEventListener('input',onInput)
  layer.remove()
  paper.classList.remove('numbered471')
  paper.style.removeProperty('--height471')
  paper.style.removeProperty('--gap471')
 }
}
