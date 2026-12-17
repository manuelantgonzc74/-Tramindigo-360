// Mezcla pulsaciones y retornos de ambos perfiles en archivos WAV para comparar el sonido y la
// campanilla.
import {sample} from './typewriter.mjs'
import fs from 'node:fs'
for(const profile of ['classic','pc']){
const rate=44100,pcm=new Float32Array(rate*7)
let t=.1,i=0
for(const ch of 'Una noche de lluvia…\nEl cielo se abrió.\n'){
 const kind=ch===' '?'space':ch==='\n'?'return':'key'
 const a=sample(kind,rate,kind==='key'?i%12:i%3,profile,true)
 a.forEach((v,j)=>pcm[Math.round(rate*t)+j]+=v*.45)
 t+=kind==='return'?.56:.078+[.03,.01,.07,0,.04][i++%5]
}
const b=Buffer.alloc(44+pcm.length*2)
b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(b.length-44,40)
pcm.forEach((v,j)=>b.writeInt16LE(Math.round(v*32767),44+j*2))
fs.writeFileSync(profile==='pc'?'../Teclado-mecanico-372.wav':'../Maquina-antigua-372.wav',b)

}
