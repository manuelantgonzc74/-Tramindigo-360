// Historial de capítulos. Conviven instantáneas antiguas con capítulos completos y referencias
// numéricas a pool41.
// Validar las referencias antes de expandirlas para evitar restauraciones parciales.
// Each reference points to an immutable chapter in this book's snapshot pool.
const chapter=c=>c&&['title','note','body'].every(k=>typeof c[k]==='string')
export function validHistory(b){
 const pool=b.pool41??[]
 return Array.isArray(pool)&&pool.every(chapter)&&(!b.snap4||Array.isArray(b.snap4)&&b.snap4.every(s=>s&&typeof s.name==='string'&&Array.isArray(s.chapters)&&s.chapters.length&&s.chapters.every(c=>Number.isSafeInteger(c)?c>=0&&c<pool.length:chapter(c))))
}
export const expand=(b,s)=>({...s,chapters:s.chapters.map(c=>Number.isSafeInteger(c)?b.pool41[c]:c)})
// Reconstruir el conjunto de capítulos compartidos desde las versiones vigentes.
// La clave incluye todos los campos para distinguir capítulos con el mismo texto
// pero con títulos, notas o metas diferentes.
export function compact(b){
 if(!b.snap4?.length){delete b.pool41;return}
 if(!validHistory(b))throw Error('Historial incompleto')
 const pool=[],keys=new Map(),next=b.snap4.map(s=>({...s,chapters:expand(b,s).chapters.map(c=>{
 const key=JSON.stringify(c)
 if(!keys.has(key)){keys.set(key,pool.length);pool.push(c)}
 return keys.get(key)
 })}))
 b.pool41=pool;b.snap4=next
}
