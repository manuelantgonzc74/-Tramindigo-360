// Regla del editor. Convierte las posiciones de los controles en sangrías y vuelve a medirlas al
// cambiar la vista.
const unit=96/2.54
export const indents=chapter=>[0,1,2].map(i=>{
 const n=chapter.indents?.[i]
 return typeof n==='number'&&Number.isFinite(n)?Math.max(0,Math.min(12,n)):0
})
export function layout(chapter,body){
 const [l,f,r]=indents(chapter)
 return l+f+r?'<div style="margin-left:'+l+'cm;margin-right:'+r+'cm;text-indent:'+f+'cm">'+body+'</div>':body
}
export function mountRuler(editor,chapter,db,save){
 const host=document.createElement('div')
 host.className='measureR3'
 editor.parentElement.prepend(host)
 host.innerHTML='<div class="scaleR3"><div class="ticksR3"></div><output></output></div><button title="Restablecer sangrías del capítulo" aria-label="Restablecer sangrías del capítulo">↺</button>'
 const track=host.firstChild,ticks=track.firstChild,out=track.lastChild
 const titles=['Sangría izquierda','Primera línea','Sangría derecha']
 const handles=titles.map((label,i)=>{
  const h=document.createElement('button')
  h.type='button';h.title=label+' · Todo el capítulo';h.setAttribute('aria-label',label)
  h.setAttribute('role','slider');h.setAttribute('aria-valuemin','0')
  h.className='handleR3 handle'+i;track.append(h)
  h.onpointerdown=e=>{e.preventDefault();h.setPointerCapture(e.pointerId)}
  h.onpointermove=e=>{
   if(!h.hasPointerCapture(e.pointerId))return
   const rect=track.getBoundingClientRect(),x=(e.clientX-rect.left)/unit
   adjust(i,i===2?rect.width/unit-x:i===1?x-values[0]:x)
  }
  h.onlostpointercapture=()=>{out.hidden=true;save()}
  h.onkeydown=e=>{
   const step=e.shiftKey?.5:.1,dir=i===2?-1:1
   const next={ArrowLeft:values[i]-step*dir,ArrowRight:values[i]+step*dir,Home:0,End:12}
   if(!Object.hasOwn(next,e.key))return
   e.preventDefault();adjust(i,next[e.key]);save()
  }
  h.onblur=()=>out.hidden=true
  return h
 })
 let values=indents(chapter)
 function adjust(i,n){
  values[i]=Math.max(0,Math.min(limit(i),Math.round(n*10)/10))
  chapter.indents=values.slice()
  draw()
  out.hidden=false;out.textContent=titles[i]+' · '+values[i].toLocaleString('es')+' cm'
 }
 const limit=i=>Math.min(12,Math.max(0,Math.floor(((editor.parentElement.clientWidth-parseFloat(getComputedStyle(editor.parentElement).paddingLeft)-parseFloat(getComputedStyle(editor.parentElement).paddingRight))/unit-3-values.reduce((n,v,j)=>n+(j===i?0:v),0))*10)/10))
 function draw(){
  const width=host.clientWidth||editor.parentElement.getBoundingClientRect().width-2*parseFloat(getComputedStyle(editor.parentElement).paddingLeft)-2
  const [l,f,r]=applyIndents(editor,values,width)
  track.style.setProperty('--l',l+'px');track.style.setProperty('--r',r+'px')
  handles.forEach((h,i)=>{
   h.style.left=[l,l+f,width-r][i]+'px'
   h.setAttribute('aria-valuenow',values[i]);h.setAttribute('aria-valuemax',Math.max(values[i],limit(i)))
   h.setAttribute('aria-valuetext',values[i]+' cm')
  })
  ticks.innerHTML=Array.from({length:Math.max(0,Math.floor(width/unit)+1)},(_,n)=>'<span style="left:'+n*unit+'px">'+n+'</span>').join('')
 }
 host.lastChild.onclick=()=>{chapter.indents=values=[0,0,0];draw();save()}
 host.hidden=db.ruler===false;out.hidden=true
 const observer=new ResizeObserver(draw);observer.observe(editor.parentElement)
 draw()
 return ()=>observer.disconnect()
}

// Usa exactamente la misma reducción de sangrías para la regla y las hojas.
export function applyIndents(editor,values,width){
  const factor=Math.min(1,Math.max(0,width/unit-3)/(values.reduce((n,v)=>n+v,0)||1))
  const [l,f,r]=values.map(v=>v*factor*unit)
  editor.style.marginLeft=l+'px';editor.style.marginRight=r+'px';editor.style.textIndent=f+'px'
  return [l,f,r]
}
