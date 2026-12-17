// Catálogo local del manuscrito. Solo se insertan caracteres de esta lista.
// El historial de la sesión guarda símbolos, nunca fragmentos del capítulo.
import {tr} from './ui44'
const groups = {
  'Puntuación': '—raya –semirraya ‑guion_inseparable …puntos_suspensivos «comillas_latinas »comillas_latinas “comillas_dobles ”comillas_dobles ‘comilla_simple ’apóstrofo „comillas_bajas ‹comilla_angular ›comilla_angular ¿interrogación ¡exclamación ·punto_medio •viñeta §sección ¶párrafo †daga ‡doble_daga ′prima ″doble_prima',
  'Adornos': '⁂asterismo ❦flor ❧hoja ✦estrella ✧estrella ★estrella ☆estrella ✶estrella ✳asterisco ◆rombo ◇rombo ●círculo ○círculo ■cuadrado □cuadrado ♥corazón ♠pica ♦diamante ♣trébol ☀sol ☾luna ♫música ♪nota',
  'Monedas y marcas': '€euro $dólar £libra ¥yen ₩won ¢centavo ₹rupia ©copyright ®marca_registrada ™marca_comercial №número °grado ªordinal_femenino ºordinal_masculino',
  'Matemáticas': '±más_menos ×multiplicación ÷división −menos ≈aproximado ≠distinto ≤menor_igual ≥mayor_igual ∞infinito √raíz ∑suma ∫integral ∆incremento ‰por_mil ½medio ¼cuarto ¾tres_cuartos ⅓tercio ⅔dos_tercios ¹superíndice ²cuadrado ³cubo',
  'Flechas': '←izquierda →derecha ↑arriba ↓abajo ↔horizontal ↕vertical ↖noroeste ↗noreste ↘sureste ↙suroeste ⇒implica ⇔equivalencia ↵retorno',
  'Letras latinas': 'ÆæŒœØøÅåÐðÞþßÇçÄäËëÏïÖöÜüŸÿÀàÈèÌìÒòÙùÂâÊêÎîÔôÛûÃãÕõÑñ'.split('').join(' '),
  'Griego': 'αalfa βbeta γgamma δdelta εépsilon ζzeta ηeta θtheta ιiota κkappa λlambda μmu νnu ξxi οómicron πpi ρrho σsigma τtau υípsilon φfi χji ψpsi ωomega'.split(' ').flatMap(s=>[s,s[0].toUpperCase()+s.slice(1)]).join(' ')
}
const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const catalog = Object.entries(groups).flatMap(([group,list]) => list.split(' ').map(s=>{
  const char=s[0], code='U+'+char.codePointAt(0).toString(16).toUpperCase().padStart(4,'0')
  const name=s.slice(1).replaceAll('_',' ')||'letra '+char
  return {char,group,code,name,key:fold(group+' '+name+' '+code)}
}))
let recent=[]

// El diálogo toma el foco. Restituir el rango original antes de insertText
// conserva el formato, el evento input de guardado y el historial de deshacer.
export function symbols(editor,range,modal,dialog){
  if(!editor || dialog.open)return
  if(!range){
    range=document.createRange()
    range.selectNodeContents(editor)
    range.collapse(false)
  }
  modal('Insertar símbolo',`<div class="symbolPicker">
    <div class="symbolFilters"><input type="search" maxlength="60" aria-label="Buscar símbolo" placeholder="Buscar nombre, símbolo o U+2014">
    <select aria-label="Categoría"><option>Todos</option><option>Recientes</option></select></div>
    <div class="symbolGrid"></div><output aria-live="polite"></output>
    <button type="submit" class="primary">Insertar</button></div>`)
  const root=dialog.querySelector('.symbolPicker')
  const search=root.querySelector('input'), category=root.querySelector('select')
  const grid=root.querySelector('.symbolGrid'), info=root.querySelector('output')
  const insert=root.querySelector('.primary')
  for(const group of Object.keys(groups))category.add(new Option(tr(group),group))
  for(const option of category.options)option.text=tr(option.text)
  let chosen
  function draw(){
    const query=search.value.trim(), term=fold(query)
    const pool=category.selectedIndex===1?recent:catalog
    grid.replaceChildren()
    chosen=null
    for(const item of pool){
      if(category.selectedIndex>1 && item.group!==category.value)continue
      if(query && item.char!==query && !item.key.includes(term)&&!fold(tr(item.group)).includes(term))continue
      const button=document.createElement('button')
      button.type='button'
      button.textContent=item.char
      button.title=item.char+' · '+item.name+' · '+item.code
      button.setAttribute('aria-label',button.title)
      button.onclick=()=>{
        grid.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false')
        button.setAttribute('aria-pressed','true')
        chosen=item
        info.textContent=button.title
      }
      grid.append(button)
    }
    grid.scrollTop=0
    insert.disabled=!grid.children.length
    if(insert.disabled)info.textContent=category.selectedIndex===1&&!recent.length?'Aún no has insertado símbolos en esta sesión.':'Sin resultados. Prueba otra categoría.'
    else grid.firstChild.click()
  }
  search.oninput=category.onchange=draw
  function restore(){
    if(!editor.isConnected || !editor.contains(range.commonAncestorContainer))return false
    editor.focus()
    const selection=getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    return true
  }
  function cancel(){if(!dialog.open)restore()}
  dialog.addEventListener('close',cancel,{once:true})
  root.closest('form').onsubmit=e=>{
    e.preventDefault()
    if(!chosen)return
    dialog.removeEventListener('close',cancel)
    dialog.close()
    if(!restore()||!document.execCommand('insertText',false,chosen.char)){
      alert('No se pudo insertar el símbolo. Vuelve a colocar el cursor en el manuscrito.')
      return
    }
    recent=[chosen,...recent.filter(x=>x!==chosen)].slice(0,16)
  }
  draw()
  search.focus()
}
