// SPDX-License-Identifier: GPL-3.0-only
// Las anotaciones viven dentro del capítulo para acompañarlo al moverlo,
// restaurarlo o cambiarle la numeración. Su orden es el orden de lectura.
export const labels5={
 change:'Evolución del personaje',learn:'Descubre un secreto',use:'Utiliza un secreto',
 forget:'Olvida un secreto',create:'Aparece un objeto',move:'Cambia de manos o lugar',
 destroy:'Se destruye un objeto',restore:'Se recupera un objeto',
 setup:'Introduce una pista',resolve:'Resuelve una pista'
}
export const group5={change:'Personajes',learn:'Secretos',use:'Secretos',forget:'Secretos',
 create:'Objetos',move:'Objetos',destroy:'Objetos',restore:'Objetos',setup:'Pistas',resolve:'Pistas'}
export const norm5=v=>String(v??'').trim().normalize('NFC').replace(/\s+/g,' ').toLocaleLowerCase('es')
const names=['name','who','value','note','when','place']
export function validRecord5(e){
 return !!e&&typeof e.kind==='string'&&Object.hasOwn(labels5,e.kind)&&
 names.every(key=>typeof e[key]==='string'&&e[key].length<=(key==='note'?3000:180))&&
 !!e.name.trim()&&(!['Personajes','Secretos'].includes(group5[e.kind])||!!e.who.trim())&&
 (e.kind!=='change'||!!e.value.trim())
}
export const validContinuity5=b=>
 (b.volume5==null||Number.isSafeInteger(b.volume5)&&b.volume5>0)&&
 (b.threads5==null||Array.isArray(b.threads5)&&b.threads5.every(t=>typeof t?.name==='string'&&
   !!t.name.trim()&&t.name.length<=80&&Number.isInteger(t.tone)&&t.tone>=0&&t.tone<8))&&
 b.lists[0].every(c=>c.continuity5==null||Array.isArray(c.continuity5)&&c.continuity5.every(validRecord5))
export function volumes5(db,b){
 return b.saga4?db.books.filter(n=>n.saga4===b.saga4).sort((x,y)=>(x.volume5??Infinity)-(y.volume5??Infinity)):[b]
}
// Se reconstruye el estado solo hasta el capítulo seleccionado, sin
// adelantar descubrimientos o desenlaces de los libros posteriores.
export function ledger5(books,last,index){
 const state=new Map(),events=[],warnings=[]
 for(const book of books){
  const limit=book===last?index:book.lists[0].length-1
  for(let i=0;i<=limit;i++){
   const chapter=book.lists[0][i]
   const list=chapter.continuity5??[]
   for(const [pos,e] of list.entries()){
    const {kind,name,who}=e,group=group5[kind]
    // Un nombre repetido no mezcla una pista con un objeto. Los pares
    // personaje y atributo se codifican sin depender de un separador.
    const key=JSON.stringify([group,norm5(name),['Personajes','Secretos'].includes(group)?norm5(who):''])
    const previous=state.get(key)
    const row={book,i,pos,e,group,chapter}
    const warn=reason=>warnings.push({...row,reason})
    events.push(row)
    if(kind==='use'){
     if(previous?.e.kind!=='learn')warn(who+' usa «'+name+'» sin conocer el secreto en este punto.')
     continue
    }
    if(kind==='forget'&&previous?.e.kind!=='learn')warn('Falta el descubrimiento anterior de «'+name+'» por '+who+'.')
    if(kind==='setup'&&previous?.e.kind==='setup')warn('Ya hay una pista abierta con el nombre «'+name+'».')
    if(kind==='resolve'&&previous?.e.kind!=='setup')warn('La pista «'+name+'» se resuelve sin una introducción pendiente.')
    if(group==='Objetos'){
     if(kind==='create'&&previous)warn('El objeto «'+name+'» ya había aparecido.')
     if(kind!=='create'&&!previous)warn('Falta la primera aparición de «'+name+'».')
     if(previous?.e.kind==='destroy'&&kind!=='restore')warn('«'+name+'» había sido destruido. Comprueba su recuperación.')
     if(kind==='restore'&&previous&&previous.e.kind!=='destroy')warn('No consta la destrucción de «'+name+'».')
     // Una actualización parcial conserva los datos anteriores del objeto.
     row.current={...e,who:e.who||previous?.current.who||'',place:e.place||previous?.current.place||'',
      value:e.value||previous?.current.value||''}
    }
    state.set(key,row)
   }
  }
  if(book===last)break
 }
 const current=[...state.values()]
 return {events,current,warnings,pending:current.filter(r=>r.e.kind==='setup')}
}
// Índice disperso para que el coste no dependa de tramas × capítulos.
export function grid5(b){
 const lines=new Map(),cards=[],counts=new Map()
 function line(name,tone){
  const k=norm5(name)
  if(!lines.has(k))lines.set(k,{name:name?.trim()||'',tone:tone??lines.size%8,cells:new Map(),gaps:[]})
  return lines.get(k)
 }
 for(const t of b.threads5||[])line(t.name,t.tone)
 b.lists[0].forEach((chapter,i)=>{
  for(const scene of chapter.scenes||[]){
   const row=line(scene.strand)
   if(!row.cells.has(i)){
    if(row.last!=null&&i-row.last>=4)row.gaps.push({at:row.last+1,length:i-row.last-1})
    row.last=i
    row.cells.set(i,[])
   }
   row.cells.get(i).push(cards.length)
   cards.push({scene,i})
   const pov=scene.pov?.trim()||'Sin narrador'
   counts.set(pov,(counts.get(pov)||0)+1)
  }
 })
 for(const row of lines.values()){
  if(row.last!=null&&b.lists[0].length-1-row.last>=3)
   row.gaps.push({at:row.last+1,length:b.lists[0].length-row.last-1})
 }
 if(!lines.size)line('')
 return {lines:[...lines.values()],cards,counts}
}
// No se tocan los párrafos del manuscrito. La tarjeta es la escena del
// tablero original, con sus fechas, estado y detalles adicionales.
export function move5(b,card,target,strand){
 const from=b.lists[0][card.i],to=b.lists[0][target]
 const pos=from?.scenes?.indexOf(card.scene)??-1
 if(!to||pos<0||typeof strand!=='string')return false
 // Una trama heredada del tablero puede no tener configuración propia.
 // Al mover su última tarjeta, consérvala como fila vacía con el mismo color.
 const old=card.scene.strand?.trim()
 if(old&&old.length<=80&&norm5(old)!==norm5(strand)&&!b.threads5?.some(t=>norm5(t.name)===norm5(old))){
  const prior=grid5(b).lines.find(t=>norm5(t.name)===norm5(old))
  ;(b.threads5??=[]).push({name:old,tone:prior.tone})
 }
 if(from!==to){
  from.scenes.splice(pos,1)
  ;(to.scenes??=[]).push(card.scene)
 }
 card.scene.strand=strand
 return true
}
