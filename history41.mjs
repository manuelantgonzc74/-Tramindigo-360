// Prueba de carga del historial. Comprueba que las versiones compactadas conserven los capítulos
// al expandirse.
import {compact,expand,validHistory} from './archive41.mjs'
import assert from 'node:assert/strict'
const rows=Array.from({length:500},(_,i)=>({title:String(i),note:'',body:'La noche cae sobre el río y todo está tranquilo. '.repeat(200)}))
const b={snap4:[]}
for(let i=0;i<21;i++){
 rows[0].body='Versión '+i
 b.snap4.unshift({chapters:structuredClone(rows),name:String(i)})
 compact(b)
}
assert.equal(b.pool41.length,520)
const restored=JSON.parse(JSON.stringify(b))
for(let i=0;i<21;i++)assert.equal(expand(restored,restored.snap4[i]).chapters[0].body,'Versión '+(20-i))
assert(JSON.stringify(b).length<6000000)
restored.snap4[0].chapters[0]=-1
assert(!validHistory(restored))
console.log('21 instantáneas verificadas',new Blob([JSON.stringify(b)]).size)
