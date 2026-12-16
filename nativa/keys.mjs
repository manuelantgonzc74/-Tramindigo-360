import {sample} from '../typewriter.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
mkdirSync('nativa/keys',{recursive:true})
for(const profile of ['classic','pc'])for(const kind of ['key','space','erase','return'])for(let i=0;i<3;i++){
 const pcm=sample(kind,44100,i,profile,false)
 const b=Buffer.alloc(44+pcm.length*2)
 b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(44100,24);b.writeUInt32LE(88200,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(b.length-44,40)
 pcm.forEach((v,j)=>b.writeInt16LE(Math.round(v*16384),44+j*2))
 writeFileSync('nativa/keys/'+profile+'-'+kind+'-'+i+'.wav',b)
}
