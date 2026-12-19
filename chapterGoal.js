// Meta individual de palabras. Se calcula con el texto de un capítulo, independientemente del
// objetivo diario.
// El indicador y el diálogo de edición deben interpretar de la misma manera la ausencia de meta.
// SPDX-License-Identifier: GPL-3.0-only
import {tr} from './ui44.js'
export const targetWords = c => Number.isSafeInteger(c.wordGoal) && c.wordGoal>0 && c.wordGoal<=9999999 ? c.wordGoal : 0
const fmt = n => n.toLocaleString('es-ES',{useGrouping:'always'})
export function progressText(n,goal){
 if(!goal)return tr('Meta del capítulo')
 const left=goal-n
 return fmt(n)+' / '+fmt(goal)+' · '+(left>0?('Falta'+(left===1?' ':'n ')+fmt(left)):tr('✓ Meta alcanzada'))
}
export function drawGoal(el,n,goal){
 if(!el)return
 const label=progressText(n,goal)
 el.title=goal?'Objetivo de palabras · '+label+' · Editar objetivo':tr('Fijar objetivo de palabras del capítulo')
 el.setAttribute('aria-label','Objetivo del capítulo. '+label)
 el.querySelector('span').textContent=label
 const meter=el.querySelector('progress')
 meter.hidden=!goal
 meter.max=goal||1
 meter.value=Math.min(n,goal)
 el.classList.toggle('reached',goal>0&&n>=goal)
}
export function editGoal({c,n,modal,esc}){
 const goal=targetWords(c)
 modal('Objetivo del capítulo','<div class="studio"><b>'+esc(c.title)+'</b>'+
 '<label>Objetivo en palabras<input id="wordGoal" type="number" inputmode="numeric" min="1" max="9999999" step="1" required placeholder="Ej. 1500" value="'+(goal||'')+'"></label>'+
 '<p id="wordStatus" role="status"></p><p>Se cuenta todo el texto de este capítulo. Las metas diaria y de la novela no cambian.</p>'+
 (goal?'<button type="button" id="clearGoal">Quitar objetivo</button>':'')+'</div>',()=>{
   const field=document.getElementById('wordGoal')
   if(field.disabled)delete c.wordGoal
   else c.wordGoal=field.valueAsNumber
 })
 const input=document.getElementById('wordGoal')
 const preview=()=>{document.getElementById('wordStatus').textContent=input.validity.valid?progressText(n,input.valueAsNumber):fmt(n)+' palabras escritas'}
 preview()
 input.oninput=preview
 if(goal)document.getElementById('clearGoal').onclick=()=>{input.disabled=true;input.form.requestSubmit()}
 input.select()
}
