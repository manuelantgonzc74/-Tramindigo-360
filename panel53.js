// SPDX-License-Identifier: GPL-3.0-only
// El panel consulta las fichas en su orden actual. No copia el manuscrito a otro almacenamiento.
import {tr} from './ui44'
import {norm5} from './continuityModel5.mjs'
import './panel53.css'
const tabs=['Diagnóstico','Continuidad','Glosario','Historial','Revisión','Buscar','Hábitos']
// Verifica la estructura antes de mostrar o aceptar propuestas de un proyecto importado.
export const valid53=b=>b.lists[0].every(c=>c.edits52==null||
 Array.isArray(c.edits52)&&c.edits52.length<=100&&c.edits52.every(x=>
 typeof x?.from==='string'&&x.from.length>0&&x.from.length<=5000&&
 typeof x.to==='string'&&x.to.length<=5000))
export function panel53({b,c,modal,d,go,chapterText,detailsFor,plain,count,daily,snapshot,schedule,restore,diffWordsWithSpace,selection,changes,initial=0}){
 modal('Taller del escritor','<div id="work53"><nav></nav><div id="body53"></div></div>')
 const root=d.querySelector('#body53'), chapters=b.lists[0]
 const node=(tag,text,parent=root)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
 const button=(parent,label,fn)=>{const el=node('button',label,parent);el.type='button';el.onclick=fn;return el}
 const field=(name,len=100,tag='input')=>{const el=node(tag,'',node('label',tr(name)));el.maxLength=len;return el}
 const jump=(parent,index)=>button(parent,chapters[index].title||'#'+(index+1),()=>{d.close();go(index)})
 const row=()=>node('section','')
 const controls=tabs.map((t,i)=>button(d.querySelector('#work53 nav'),tr(t),()=>open(i)))
 function open(i){
  controls.forEach((el,j)=>{el.classList.toggle('primary',i===j);el.setAttribute('aria-pressed',i===j)})
  root.replaceChildren();[report,inspect,gloss,history,review,search,habits][i]()
 }
 function report(){
  const unique=new Set(),freq=new Map()
  let words=0,spoken=0,sentences=0
  const stats=chapters.map(ch=>{
   const text=chapterText(ch),n=count(text)
   words+=n
   for(const line of text.split(/\n/))if(/^\s*[—–-]/.test(line))spoken+=count(line)
   sentences+=(text.match(/[.!?…]+(?=\s|$)/g)||[]).length
   for(const m of text.toLowerCase().matchAll(/[\p{L}\p{M}]+/gu)){
    unique.add(m[0])
    if(m[0].length>=5)freq.set(m[0],1+(freq.get(m[0])||0))
   }
   return n
  })
  const grid=node('div','');grid.className='metrics'
  for(const [label,val] of [['Palabras',words],['Vocabulario',unique.size],['Diálogo estimado',Math.round(100*spoken/(words||1))+'%'],['Lectura',Math.ceil(words/220)+' min'],['Palabras por frase',Math.round(words/(sentences||1))]]){
   const box=node('div',tr(label),grid);node('strong',val,box)
  }
  node('h3',tr('Términos frecuentes'))
  const top=Array.from(freq).filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]).slice(0,10)
  for(const [term,n] of top)button(root,term+' · '+n,()=>{open(5);root.querySelector('input').value=term;root.querySelector('input').oninput()})
  if(!top.length)node('p',tr('Sin resultados'))
  const max=stats.reduce((a,v)=>Math.max(a,v),1)
  stats.forEach((n,i)=>{const r=row();jump(r,i);const bar=node('progress','',r);bar.max=max;bar.value=n;node('b',n,r)})
 }
 function inspect(){
  // Las fechas son etiquetas del autor. No se infieren viajes ni edades desde la prosa.
  const seen=new Map();let total=0
  const warn=(i,j,msg)=>{if(++total>150)return;const r=row();node('span',msg,r);jump(r,j);if(i!==j)jump(r,i)}
  chapters.forEach((ch,i)=>{
   for(const e of ch.continuity5||[]){
    const day=norm5(e.when),who=norm5(e.who)
    if(!day||!who)continue
    for(const [kind,value] of [[['place'],e.place],[['change',norm5(e.name)],e.kind==='change'?e.value:'']]){
     if(!norm5(value))continue
     const key=JSON.stringify([day,who,kind]),prev=seen.get(key)
     if(prev&&norm5(prev.value)!==norm5(value))warn(i,prev.i,[e.who,e.when,kind[0]==='place'?tr('Lugar'):e.name,prev.value+' ↔ '+value].join(' · '))
     seen.set(key,{i,value})
    }
   }
  })
  node('p',tr('Posibles conflictos en la misma fecha')+' · '+total)
 }
 function gloss(){
  const items=b.gloss41||[],term=field('Término'),meaning=field('Definición',1500,'textarea')
  let active=null
  const status=node('div','');status.role='status'
  button(root,tr('Guardar'),()=>{
   const name=term.value.trim()
   if(!name||name.includes("=")||items.some(x=>x!==active&&norm5(x.term)===norm5(name))||(!active&&items.length>=2000)){
    status.textContent=tr('Revisa el término o el límite de 2000 entradas');return
   }
   const entry={term:name,def:meaning.value.trim().replace(/[\r\n]+/g,' ')}
   if(active)items[items.indexOf(active)]=entry;else items.push(entry)
   b.gloss41=items;schedule();open(2)
  })
  for(const x of items){
   const r=row();node('b',x.term,r);node('span',x.def,r)
   button(r,tr('Editar'),()=>{active=x;term.value=x.term;meaning.value=x.def;term.focus()})
   button(r,tr('Eliminar'),()=>{if(confirm(tr('Eliminar')+' «'+x.term+'»?')){items.splice(items.indexOf(x),1);schedule();open(2)}})
  }
 }
 function history(){
  node('h3',c.title)
  const name=field('Nombre')
  button(root,tr('Guardar borrador'),()=>{snapshot(name.value.trim()||new Date().toLocaleString(),c);schedule();open(3)})
  const preview=node('div','')
  for(const [i,v] of (c.drafts||[]).entries()){
   const r=row();node('time',new Date(v.at).toLocaleString(),r)
   button(r,v.name,()=>{
    preview.replaceChildren()
    const old=plain(v.html),now=chapterText(c)
    const parts=old.length+now.length<200000?diffWordsWithSpace(old,now,{timeout:250,maxEditLength:2000}):null
    if(parts)for(const p of parts)node(p.added?'ins':p.removed?'del':'span',p.value,preview)
    else node('p',old,preview)
    preview.className='preview53';preview.scrollIntoView({block:'nearest'})
   })
   button(r,tr('Recuperar'),()=>{d.close();restore(i)})
  }
 }
 function review(){
  node('h3',c.title)
  button(root,tr('Proponer cambio'),()=>{d.close();changes(selection)})
  for(const [i,ch] of chapters.entries()){
   if(!ch.comments?.length&&!ch.edits52?.length)continue
   const r=row();jump(r,i)
   for(const v of ch.comments||[])node('span',v.quote+' · '+v.text,r)
   for(const v of Array.isArray(ch.edits52)?ch.edits52:[]){if(typeof v?.from==='string'&&typeof v.to==='string'){node('del',v.from,r);node('ins',v.to,r)}}
  }
 }
 function search(){
  const input=field('Buscar',160),out=node('div','')
  input.oninput=()=>{
   out.replaceChildren()
   const q=norm5(input.value);if(!q)return
   let found=0
   for(const group of [0,2,3,4])for(const [i,item] of (b.lists[group]||[]).entries()){
    const text=[item.title,group?detailsFor(item):chapterText(item),item.note,group?null:item.synopsis].join(' ').replace(/\s+/g,' ')
    const pos=norm5(text).indexOf(q)
    if(pos<0)continue
    const line=node('section','',out)
    button(line,item.title||'#'+(i+1),()=>{d.close();go(i,group)})
    node('span',text.slice(Math.max(0,pos-36),pos+q.length+60),line)
    if(++found===100){node('p',tr('Primeros 100 resultados'),out);return}
   }
   if(!found)node('p',tr('Sin resultados'),out)
  }
  input.focus()
 }
 function habits(){
  const grid=node('div','');grid.className='calendar53'
  let sum=0,streak=0,best=0
  for(let i=-55;i<=0;i++){
   const n=Math.max(0,daily(i)),day=new Date();day.setDate(day.getDate()+i)
   sum+=n;streak=n?streak+1:0;best=Math.max(best,streak)
   const cell=node('div',day.toLocaleDateString(undefined,{month:'numeric',day:'numeric'}),grid)
   node('b',n,cell);if(n)cell.className='active53'
  }
  const left=Math.max(0,b.goal-chapters.reduce((n,ch)=>n+count(chapterText(ch)),0))
  node('p',tr('Mejor racha')+' · '+best+' / 56   ·   '+tr('Días restantes al ritmo actual')+' · '+(!left?0:sum?Math.ceil(left*56/sum):'—'))
 }
 open(initial)
}
