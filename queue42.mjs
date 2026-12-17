// Simula una respuesta pendiente a la vez. Lanza revisiones simultáneas para detectar resultados
// perdidos o intercambiados.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {analyze42}=await import('data:text/javascript;base64,'+readFileSync('motor42.js').toString('base64'))
let id=0,current=null
async function request(_,q){
 if(q.op==='check'){
  assert.equal(current,null)
  current=q.lines[0]
  return {ID:++id,Busy:true}
 }
 const val=current
 current=null
 return {ID:id,Busy:false,Matches:[{line:0,offset:0,message:val}]}
}
const values=await Promise.all(['live','F7','chapter'].map(k=>analyze42(request,[k])))
assert.deepEqual(values.map(v=>v[0].message),['live','F7','chapter'])
