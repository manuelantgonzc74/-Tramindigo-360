import {styleFront,frontText} from './front472.mjs'
import {extras4} from './edition4'
import {front47,bind47} from './notes47'
// SPDX-License-Identifier: GPL-3.0-only
// Las variantes digitales se asocian al capítulo y se mueven con él.
// Solo se aceptan valores conocidos para el CSS incluido en el EPUB.
import {heading} from './numbering'
import {choices47,marks47,leading47} from './design47'
import {publish} from './publication'
export function settings47(book){
 const saved=book.ebook47||{}
 return {
  title:typeof saved.title==='string'?saved.title.slice(0,200):'',
  author:typeof saved.author==='string'?saved.author.slice(0,200):'',
  lang:['es','en','fr','pt','it','de'].includes(saved.lang)?saved.lang:'es',
  mark:marks47.includes(saved.mark)?saved.mark:'',
  scene:marks47.includes(saved.scene)&&saved.scene?saved.scene:'* * *',
  leading:leading47.includes(saved.leading)?saved.leading:0,
  centered:saved.centered!==false,indent:saved.indent!==false,
  rules:saved.rules===true,drop:saved.drop===true
 }
}
export function css47(s){
 return 'h1{text-align:'+(s.centered?'center':'left')+';margin:1.4em 0 .7em;'+(s.rules?'border-bottom:1px solid;padding-bottom:.45em;':'')+'}'+
 'p,div{'+(s.leading?'line-height:'+s.leading+';':'')+'}p+p{'+(s.indent?'text-indent:1.3em;':'')+'}'+
 '.orn47,.scene47{text-align:center!important;text-indent:0!important;margin:1em auto;}'+
 (s.drop?'.body47>p:first-child:first-letter{font-size:1.8em;font-weight:bold;}':'')
}
// Preparar una copia evita modificar los nodos del editor o importar CSS externo.
export function digitalBody47(root,s){
 root.className='body47'
 for(const el of root.querySelectorAll('p,div')){
  if(!el.querySelector('div,p')&&el.textContent.trim()==='* * *'){
   el.textContent=s.scene;el.className='scene47'
  }
 }
}
export function ebook47({b,modal,esc,schedule,chapterText,clean}){
 const chapters=b.lists[0],s=settings47(b)
 modal('Edición de eBook · Kindle',`<div id="ebook47">
 <div class="options47">${front47(b,esc)}
 <label>Título digital<input id="et47" maxlength="200" placeholder="${esc(b.title)}" value="${esc(s.title)}"></label>
 <label>Autor<input id="ea47" maxlength="200" value="${esc(s.author)}" placeholder="${esc(b.author||'Autor de la novela')}"></label>
 <label>Idioma del libro<select id="el47">${['Español','Inglés','Francés','Portugués','Italiano','Alemán'].map((v,i)=>'<option value="'+['es','en','fr','pt','it','de'][i]+'">'+v+'</option>').join('')}</select></label>
 <label>Interlineado<select id="eh47"><option value="0">Del lector</option>${choices47(leading47,s.leading)}</select></label>
 <label>Adorno de capítulo<select id="em47">${choices47(marks47,s.mark)}</select></label>
 <label>Separador de escena<select id="es47">${choices47(marks47.slice(1),s.scene)}</select></label>
 <label><input type="checkbox" id="ec47"> Centrar títulos</label>
 <label><input type="checkbox" id="er47"> Línea bajo el título</label>
 <label><input type="checkbox" id="ei47"> Sangrar párrafos</label>
 <label><input type="checkbox" id="ed47"> Inicial destacada</label>
 <p>Portada, créditos y preliminares en Herramientas → Edición del libro.</p>
 <p>El lector puede cambiar letra e interlineado. Revisa el EPUB en Kindle Previewer antes de publicar.</p>
 </div><div class="work47"><select id="chapter47" aria-label="Capítulo del eBook"></select>
 <div class="actions47"><button type="button" id="edit47">Editar copia digital</button><button type="button" id="restore47">Volver al original</button><button type="button" id="device47">Vista móvil</button></div>
 <div id="source47"></div><div id="digital47"></div>
 <div class="actions47"><button type="button" class="primary" id="export47">Exportar EPUB para Kindle</button><span role="status" id="msg47"></span></div></div></div>`)
 const root=document.querySelector('#ebook47'),q=id=>root.querySelector('#'+id+'47')
 const chooser=q('chapter'),view=q('digital').attachShadow({mode:'open'})
 const fields={et:'title',ea:'author',el:'lang',eh:'leading',em:'mark',es:'scene',ec:'centered',er:'rules',ei:'indent',ed:'drop'}
 let i=b.index,timer,editing=false,preKey=''
 bind47(root,b,schedule,key=>{
  chooser.value=key
  if(preKey!==key)choose()
  else{clearTimeout(timer);timer=setTimeout(preview,120)}
 })
 const current=()=>chapters[i]
 const custom=()=>typeof current().digital47?.text==='string'
 const label=k=>heading(b,chapters[k],k)+(typeof chapters[k].digital47?.text==='string'?' · copia digital':'')
 chapters.forEach((c,k)=>chooser.add(new Option(label(k),String(k))))
 chooser.add(new Option('Créditos · Copyright','rights'))
 chooser.add(new Option('Dedicatoria','dedication'))
 chooser.selectedIndex=i
 function preview(){
  const c=current()
  view.innerHTML='<style>:host{display:block}'+css47(s)+'</style><h1></h1>'
  const section=preKey&&extras4(b).front.find(x=>x.key===preKey)
  if(preKey&&!section){
   view.querySelector('h1').textContent=chooser.selectedOptions[0].text
   view.append('Se omitirá esta página mientras esté vacía.')
   return
  }
  view.querySelector('h1').textContent=section?section.title:custom()?c.digital47.title:heading(b,c,i)
  if(s.mark){const mark=document.createElement('p');mark.className='orn47';mark.textContent=s.mark;view.append(mark)}
  const body=document.createElement('div')
  if(section){
   frontText(body,clearMarks(section.text),section.indents.some(Boolean))
   styleFront(body,section.indents)
  }else fill47(body,custom()?c.digital47:null,c.body,clean)
  digitalBody47(body,s)
  view.append(body)
 }
 function save(){
  b.ebook47={...s};schedule()
  q('msg').textContent=preKey?'Vista de preliminares · sangría proporcional':custom()?'Copia digital independiente':'Vinculado al manuscrito'
  clearTimeout(timer);timer=setTimeout(preview,180)
 }
 for(const [key,name] of Object.entries(fields)){
  const el=q(key),check=el.type==='checkbox'
  if(check)el.checked=s[name];else el.value=s[name]
  el.oninput=()=>{s[name]=check?el.checked:key==='eh'?Number(el.value):el.value;save()}
 }
 function draw(){
  clearTimeout(timer)
  const c=current(),box=q('source')
  box.replaceChildren()
  q('edit').hidden=q('restore').hidden=!!preKey
  q('edit').textContent=editing?'Ver capítulo':custom()?'Editar copia':'Editar copia digital'
  q('restore').disabled=!custom()
  q('msg').textContent=preKey?'Vista de preliminares · sangría proporcional':custom()?'Copia independiente · no se actualiza con el manuscrito':'Vinculado al manuscrito'
  chooser.options[i].textContent=label(i)
  if(editing){
   box.innerHTML='<label>Título del eBook para este capítulo<input maxlength="300" id="ct47"></label><label>Texto independiente · sin formato enriquecido<textarea id="cb47"></textarea></label>'
   q('ct').value=c.digital47.title;q('cb').value=c.digital47.text
   box.oninput=()=>{c.digital47={title:q('ct').value,text:q('cb').value};save()}
  }
  q('digital').scrollTop=0;preview()
 }
 function choose(){
  preKey=chooser.selectedIndex>=chapters.length?chooser.value:''
  if(!preKey)i=chooser.selectedIndex
  editing=false;draw()
 }
 chooser.onchange=choose
 q('edit').onclick=()=>{
  if(!custom()){
   if(!confirm('¿Crear una copia digital en texto plano? El original se conserva. Los cambios posteriores del manuscrito no se copiarán a este capítulo.'))return
   current().digital47={title:heading(b,current(),i),text:chapterText(current())};save()
  }
  editing=!editing;draw()
 }
 q('restore').onclick=()=>{
  if(confirm('¿Eliminar la copia digital de este capítulo y volver al manuscrito?')){
   delete current().digital47;editing=false;save();draw()
  }
 }
 q('device').onclick=()=>{q('device').textContent=q('digital').classList.toggle('phone47')?'Vista amplia':'Vista móvil'}
 q('export').onclick=()=>{
  const invalid=root.querySelector('.indent472 input:invalid')
  if(invalid){invalid.closest('details').open=true;invalid.reportValidity();return}
  try{
   if(chapters.some(c=>c.digital47&&!c.digital47.title.trim()))throw Error('Escribe un título para cada copia digital.')
   publish(b,'epub',clean,'',true)
   q('msg').textContent='EPUB generado. Revisa el archivo antes de subirlo a KDP.'
  }catch(e){q('msg').textContent=e.message||'No se pudo exportar el libro.'}
 }
 root.closest('dialog').addEventListener('close',()=>clearTimeout(timer),{once:true})
 draw()
}
import {clearMarks} from './edition4'
export function fill47(root,variant,html,clean){
 if(variant){
  for(const line of variant.text.split(/\r?\n/)){
   const p=document.createElement('p');p.textContent=line;root.append(p)
  }
 }else root.innerHTML=clean(html)
 for(const el of root.querySelectorAll('*')){
  const align=el.style.textAlign
  el.removeAttribute('style')
  if(['left','right','center','justify'].includes(align))el.style.textAlign=align
 }
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 let n;while((n=walker.nextNode()))n.data=clearMarks(n.data)
}
