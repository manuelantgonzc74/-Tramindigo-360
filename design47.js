// SPDX-License-Identifier: GPL-3.0-only
// Opciones compartidas por la edición impresa, el manuscrito y la edición digital.
export const bundled47=['Crimson Text','Cardo','Gentium Book Plus','Liberation Serif','Liberation Sans','Liberation Mono']
export const system47=['Georgia','Times New Roman','Cambria','Palatino Linotype','Arial','Calibri','Segoe UI','Verdana','Courier New','Consolas']
export const leading47=[1,1.05,1.1,1.15,1.2,1.25,1.3,1.35,1.4,1.45,1.5,1.55,1.6,1.65,1.7,1.75,1.8,1.9,2,2.25,2.5,3]
export const marks47=['','* * *','— * —','· · ·','—  •  —','~ ~ ~','+  +  +','— — —']
export const choices47=(values,active)=>values.map((v,i)=>'<option value="'+v+'"'+(active===v?' selected':'')+'>'+(v||'Sin adorno')+'</option>').join('')
const loaded=new Map()
export async function getFont47(name,request){
 if(!loaded.has(name)){
  const raw=await request('typeface47',name)
  if(!raw||typeof raw!=='string')throw Error('Fuente no disponible')
  const data=single47(Uint8Array.from(atob(raw),c=>c.charCodeAt(0)))
  if(bundled47.includes(name))document.fonts.add(await new FontFace(name,data).load())
  loaded.set(name,data)
 }
 return loaded.get(name)
}
// Una colección TTC de Windows puede incluir Cambria y Cambria Math.
// Extrae exclusivamente la primera cara y comprueba el permiso de incrustación.
export function single47(bytes){
 const src=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const ttc=src.getUint32(0)===0x74746366
 const base=ttc?src.getUint32(12):0
 if(src.getUint32(base)!==65536)throw Error('Se requiere TrueType estática.')
 const n=src.getUint16(base+4),head=12+16*n
 if(!n||n>200||head+base>bytes.length)throw Error('Fuente inválida.')
 let size=head,allowed=false
 const tables=[]
 for(let i=12;i<head;i+=16){
  const tag=src.getUint32(base+i),off=src.getUint32(base+i+8),len=src.getUint32(base+i+12)
  if(off+len>bytes.length||size+len>16*1024*1024||tag===0x66766172)throw Error('Fuente inválida o variable.')
  if(tag===0x4f532f32&&len>=10)allowed=!(src.getUint16(off+8)&0x202)
  tables.push({i,off,len,start:size,tag})
  size+=Math.ceil(len/4)*4
 }
 if(!allowed)throw Error('La fuente no permite incrustación para imprimir.')
 if(!ttc)return bytes
 const out=new Uint8Array(size),view=new DataView(out.buffer)
 out.set(bytes.subarray(base,base+head))
 let checksumAt=0
 for(const t of tables){
  out.set(bytes.subarray(t.off,t.off+t.len),t.start)
  view.setUint32(t.i+8,t.start)
  if(t.tag===0x68656164)checksumAt=t.start+8
 }
 if(!checksumAt)throw Error('Colección inválida')
 view.setUint32(checksumAt,0)
 let sum=0
 for(let i=0;i<size;i+=4)sum=(sum+view.getUint32(i))>>>0
 view.setUint32(checksumAt,(0xb1b0afba-sum)>>>0)
 return out
}
// Valores en pulgadas. Referencia KDP, impresión sin sangrado, tinta negra y papel blanco.
const formats=[[6,9],[5.5,8.5],[5,8],[5.06,7.81],[5.25,8],[6.14,9.21],[6.69,9.61],[7,10],[7.44,9.69],[7.5,9.25],[8,10],[8.25,6,800],[8.25,8.25,800],[8.5,8.5,590],[8.5,11,590],[8.27,11.69,780]]
const hard=[[5.5,8.5],[6,9],[6.14,9.21],[7,10],[8.25,11]]
function trim([w,h,max=828],rigid=false){
 return {w:w*25.4,h:h*25.4,label:'KDP · '+(rigid?'Dura':'Blanda')+' · '+w+' × '+h+' in',min:rigid?75:24,max:rigid?550:max}
}
export const trims47=[{label:'A5 · 148 × 210 mm',w:148,h:210},trim(formats[0]),trim(formats[1]),{label:'A4 · 210 × 297 mm',w:210,h:297},...formats.slice(2).map(v=>trim(v)),...hard.map(v=>trim(v,true))]
export function check47(trim,n,gutter,cover,bleed=false,paper=null){
 if(!trim.min)return ''
 const min=n<=150?9.6:n<=300?12.7:n<=500?15.9:n<=700?19.1:22.3
 const messages=['KDP · '+(bleed?'con sangrado':'sin sangrado')+' · '+trim.min+'–'+trim.max+' páginas en negro sobre blanco.']
 if(paper)messages.push('Revisa los requisitos de impresión a color.')
 if(n<trim.min||n>trim.max)messages.push('Revisa la cantidad de páginas.')
 if(gutter<min)messages.push('Interior mínimo '+min+' mm.')
 if(cover)messages.push('Para KDP quita la portada del interior y súbela por separado.')
 return messages.join(' ')
}
export function guide47(book,words){
 const el=document.getElementById('guide47')
 if(!el)return
 const density=book.density47
 el.hidden=![200,250,275,300,350,400].includes(density)
 if(el.hidden)return
 const pages=words.map(n=>Math.ceil(n/density))
 const first=1+pages.slice(0,book.index).reduce((a,b)=>a+b,0),last=first+pages[book.index]-1
 const total=pages.reduce((a,b)=>a+b,0)
 el.textContent='≈ '+(last<first?'0 pág.':first===last?'Pág. '+first:'Págs. '+first+'–'+last)+' / '+total
 el.title='Capítulo actual / total estimado · '+density+' palabras por página. Pulsa para configurar.'
}
