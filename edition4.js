import {readFrontIndent} from './front472.mjs'
// Herramientas de edición compartidas por la exportación y la impresión.
// extras4 organiza los preliminares y las páginas finales. roman4 da formato a los números de
// página.
// SPDX-License-Identifier: GPL-3.0-only
export function extras4(book){
 const m=book.edition4||{}
 const rights=[m.rights,m.publisher,m.isbn&&'ISBN '+m.isbn].filter(Boolean).join('\n')
 const sections=entries=>entries.filter(([,s])=>typeof s==='string'&&s.trim()).map(([title,text,key])=>key?
  {title,text,key,indents:readFrontIndent(m,key)}:{title,text})
 return {front:sections([['Créditos',rights,'rights'],['Dedicatoria',m.dedication,'dedication'],['Prólogo',m.foreword]]),back:sections([['Epílogo',m.ending],['Agradecimientos',m.thanks],['Sobre el autor',m.bio]])}
}
export const clearMarks=s=>String(s).replace(/\[\[([^\]\n]+)\]\]/g,(_,word)=>word==='SALTO'?'\n':word).replaceAll('⁂','* * *')
export function roman4(n){
 let value=''
 for(const [count,letter] of [[1000,'m'],[900,'cm'],[500,'d'],[400,'cd'],[100,'c'],[90,'xc'],[50,'l'],[40,'xl'],[10,'x'],[9,'ix'],[5,'v'],[4,'iv'],[1,'i']]){
  while(n>=count){value+=letter;n-=count}
 }
 return value
}
