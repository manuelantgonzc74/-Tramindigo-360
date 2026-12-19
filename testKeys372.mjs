// Compara perfiles, variaciones, niveles y campanilla en las muestras de sonido del teclado.
import assert from 'node:assert/strict'
import {sample} from './typewriter.mjs'
for(const rate of [44100,48000,96000]){
 for(const kind of ['key','space','erase','return']){
  const classic=sample(kind,rate),pc=sample(kind,rate,0,'pc')
  assert.notDeepEqual(classic,pc)
  assert.deepEqual(pc,sample(kind,rate,0,'pc',true))
  if(kind!=='return')assert.deepEqual(classic,sample(kind,rate,0,'classic',true))
  for(const profile of ['classic','pc']){
   const variants=new Set()
   for(let i=0;i<(kind==='key'?12:3);i++){
    const data=sample(kind,rate,i,profile,true)
    assert(data.every(x=>Math.abs(x)<=.801))
    assert(data.some(x=>Math.abs(x)>.15))
    assert(Math.abs(data.at(-1))<1e-6)
    variants.add(data[Math.round(rate*.003)])
   }
   assert.equal(variants.size,kind==='key'?12:3)
  }
 }
}
console.log('Perfiles, variantes, niveles y campanilla correctos')
