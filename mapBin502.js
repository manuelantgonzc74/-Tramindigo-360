// SPDX-License-Identifier: GPL-3.0-only
// Los mapas de saga se guardan una sola vez. Así, cualquier tomo vinculado
// puede devolver el mapa a su lugar sin crear copias en los demás libros.
export const sagaFor=(db,book)=>db.sagas4?.find(s=>s.id===book.saga4)
export function mapBinCount(db,book){
 return (book.mapBin502?.length||0)+(sagaFor(db,book)?.mapBin502?.length||0)
}

// La novela siempre ofrece un lienzo de trabajo, incluso tras retirar su
// último mapa. Solo se sustituye el lienzo provisional si sigue sin utilizar.
function placeholder(){
 return {title:'Mapa general',nodes:[],edges:[],temporary502:true}
}
function unused(m){
 return m.temporary502===true&&m.title==='Mapa general'&&!m.atlasId&&!m.nodes.length&&
   !m.edges.length&&!m.ink5?.length&&!m.styles?.length&&!m.collapsed5?.length
}
export function moveMapToBin(db,book,map,shared){
 const saga=sagaFor(db,book)
 const owner=shared?saga:book
 const maps=shared?saga?.maps5:[book.map37,...book.maps41]
 const index=maps?.indexOf(map)
 if(index==null||index<0)return false
 ;(owner.mapBin502??=[]).unshift({index,map})
 maps.splice(index,1)
 if(shared){
   for(const other of db.books){
     if(other.saga4===saga.id&&other.sagaMap5===map.uid5)delete other.sagaMap5
   }
 }else{
   book.map37=maps.shift()||placeholder()
   book.maps41.splice(0,book.maps41.length,...maps)
 }
 return true
}

export function restoreMap(db,book,owner,entry){
 const bin=owner.mapBin502
 const i=bin.indexOf(entry)
 if(i<0)return false
 const {map,index}=entry
 if(owner!==book){
   if(owner!==sagaFor(db,book))return false
   const maps=owner.maps5??=[]
   if(maps.some(m=>m.uid5===map.uid5))return false
   maps.splice(index,0,map)
   book.sagaMap5=map.uid5
 }else{
   const maps=book.map37?[book.map37,...(book.maps41||[])]:[...(book.maps41||[])]
   if(maps.length&&unused(maps[0]))maps.shift()
   book.mapIndex41=Math.min(index,maps.length)
   maps.splice(book.mapIndex41,0,map)
   book.map37=maps.shift()
   book.maps41=maps
   delete book.sagaMap5
 }
 bin.splice(i,1)
 return true
}
