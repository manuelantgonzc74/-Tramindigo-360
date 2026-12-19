// SPDX-License-Identifier: GPL-3.0-only
// Centímetros en el proyecto, en el orden de los tiradores de la regla.
// Los documentos anteriores y valores ajenos al intervalo se leen sin sangría.
export function readFrontIndent(edition,key){
 const v=edition?.[key+'Indent']
 return [0,1,2].map(i=>Array.isArray(v)&&Number.isFinite(v[i])&&v[i]>=0&&v[i]<=3?Math.round(v[i]*100)/100:0)
}

export function indentFields(edition,key){
 const values=readFrontIndent(edition,key)
 const label=key==='rights'?'copyright':'dedicatoria'
 return `<fieldset class="indent472" data-indent472="${key}" aria-label="Sangría de ${label} en centímetros">
  <legend>Sangría · 0 a 3 cm</legend>
  <div>${['Izquierda','1.ª línea','Derecha'].map((name,i)=>`<label>${name}<input type="number" inputmode="decimal" aria-label="${name} de ${label} en centímetros" min="0" max="3" step="0.01" value="${values[i]}"></label>`).join('')}</div>
  <button type="button" aria-label="Restablecer sangría de ${label}">Restablecer</button>
  <small role="status"></small>
 </fieldset>`
}

// En la ficha de edición se trabaja sobre un borrador. Los dos compiladores
// actualizan la novela al instante y reciben la misma señal al restablecer.
export function bindIndents(root,onChange){
 for(const box of root.querySelectorAll('[data-indent472]')){
  const inputs=[...box.querySelectorAll('input')]
  const status=box.querySelector('small')
  const key=box.dataset.indent472
  const update=()=>{
   const invalid=inputs.some(el=>!el.validity.valid)
   status.textContent=invalid?'Usa de 0 a 3 cm, con un máximo de dos decimales.':''
   if(!invalid)onChange(key,inputs.map(el=>Number(el.value)))
  }
  for(const el of inputs){
   el.oninput=update
   el.onblur=()=>{if(!el.value&&!el.validity.badInput)el.value='0'}
  }
  box.querySelector('button').onclick=()=>{
   inputs.forEach(el=>el.value='0')
   inputs[0].dispatchEvent(new Event('input',{bubbles:true}))
  }
 }
}

// Un EPUB se adapta a la pantalla. Se conserva la proporción de una caja
// de texto de 12 cm sin imponer dimensiones físicas a los lectores móviles.
export function styleFront(root,[left,first,right]){
 if(!left&&!first&&!right)return
 const percent=(n,base)=>Number((100*n/base).toFixed(4))+'%'
 root.style.marginLeft=percent(left,12)
 root.style.marginRight=percent(right,12)
 for(const paragraph of root.querySelectorAll('p')){
  paragraph.style.margin='0'
  paragraph.style.textIndent=percent(first,12-left-right)
 }
}

// Las líneas introducidas con Intro son párrafos independientes. Se usa texto
// plano incluso si alguien pega marcado en los créditos de un archivo importado.
export function frontText(root,text,indented){
 const lines=text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').split(/\r?\n/)
 if(!indented){
  const p=document.createElement('p')
  lines.forEach((line,i)=>{if(i)p.append(document.createElement('br'));p.append(line)})
  root.append(p)
  return
 }
 for(const line of lines){
  const p=document.createElement('p')
  p.textContent=line||'\u00a0'
  root.append(p)
 }
}
