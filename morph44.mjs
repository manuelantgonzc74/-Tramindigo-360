// Solo se leen tablas Hunspell integradas en la distribución. Se invierte la
// terminación de la palabra consultada sin generar todas las flexiones en RAM.
export function morphology(aff,dic,spanish=false){
 const roots=new Map(),rules=new Map(),long=/^FLAG long/m.test(aff)
 const flag=name=>aff.match(new RegExp('^'+name+'\\s+(\\S+)','m'))?.[1]
 const forbidden=flag('FORBIDDENWORD'),needs=flag('NEEDAFFIX'),compound=flag('ONLYINCOMPOUND')
 const has=(flags,token)=>token&&flags!=null&&(long?flags.match(/../g)?.includes(token):flags.includes(token))
 for(const line of dic.split('\n')){
   if(!line||/^\d+$/.test(line))continue
   const [word,flags='']=line.split(/\s/,1)[0].split('/')
   if(word)roots.set(word,(roots.get(word)||'')+flags)
 }
 for(const line of aff.split('\n')){
   if(!line.startsWith('SFX ' )&&!line.startsWith('PFX '))continue
   const [type,id,strip,add,condition]=line.trim().split(/\s+/)
   if(!condition||spanish&&!['G','S','R','E','I','X','D'].includes(id))continue
   const suffix=type==='SFX',value=add.split('/')[0]
   if(value==='0')continue
   const key=suffix?'-'+value.at(-1):'+'+value[0]
   if(!rules.has(key))rules.set(key,[])
   rules.get(key).push({suffix,id,remove:strip==='0'?'':strip,value,
     test:new RegExp(suffix?condition+'$':'^'+condition,'u')})
 }
 function* forms(word){
   for(const key of ['-'+word.at(-1),'+'+word[0]]){
     for(const r of rules.get(key)||[]){
       if(r.suffix?!word.endsWith(r.value):!word.startsWith(r.value))continue
       const root=r.suffix?word.slice(0,-r.value.length)+r.remove:r.remove+word.slice(r.value.length)
       const flags=roots.get(root)
       if(root!==word&&has(flags,r.id)&&!has(flags,forbidden)&&r.test.test(root))yield {root,rule:r}
     }
   }
 }
 function correct(w){
   const flags=roots.get(w)
   if(has(flags,forbidden)||has(flags,compound))return false
   return flags!=null&&!has(flags,needs)||!forms(w).next().done
 }
 // Una sola edición en el diccionario de raíces. Se acota el trabajo por consulta.
 function suggest(w){
   const out=new Set(),add=v=>{if(v!==w&&roots.has(v)&&correct(v))out.add(v)}
   for(let i=0;i<=w.length;i++){
     const a=w.slice(0,i),b=w.slice(i)
     add(a+b.slice(1))
     if(b.length>1)add(a+b[1]+b[0]+b.slice(2))
     for(const c of 'abcdefghijklmnopqrstuvwxyzàáâãçéèêëíîïôóõúùûüœ'){
       add(a+c+b);add(a+c+b.slice(1))
     }
   }
   return [...out].slice(0,6)
 }
 return {forms,correct,suggest,roots}
}

const extra=new Map([
 ['durante',['en el transcurso de','a lo largo de','en el curso de']],
 ['siempre',['en todo momento','constantemente','sin excepción']],
 ['sin embargo',['no obstante','aun así','con todo']],
 ['de repente',['de pronto','de improviso','súbitamente']],
 ['a menudo',['con frecuencia','frecuentemente']],
 ['mientras',['entre tanto','al mismo tiempo que']],
 ['quizás',['tal vez','acaso','posiblemente']],
 ['entonces',['en aquel momento','por tanto','en ese caso']],
 ['todavía',['aún','hasta ahora']],['por fin',['finalmente','al fin']],
 ['a veces',['en ocasiones','de vez en cuando']],['además',['asimismo','también']],
 ['nunca',['jamás','en ningún momento']],['después',['luego','más tarde']],
 ['antes',['anteriormente','con anterioridad']],['aunque',['si bien','aun cuando']],
 ['por eso',['por ese motivo','por esa razón']],['a pesar de',['pese a','no obstante']]
])
// Solo se adapta automáticamente una forma si la termina de validar el
// diccionario. Las propuestas sin flexionar aparecen aparte para consulta.
function adapt(word,root,r,model){
 if(r.id==='G'||r.id==='S'){
   const end=r.id==='S'?(/z$/.test(word)?'ces':/[aeiouáéó]$/.test(word)?'s':'es'):r.value.endsWith('s')?'as':'a'
   const stem=r.id==='S'?word.replace(/z$/,''):word.replace(/o$/,'')
   const candidate=stem+end
   if([...model.forms(candidate)].some(x=>x.root===word&&x.rule.id===r.id))return candidate
 }
 if(!/[aei]r$/.test(word)||!/[aei]r$/.test(root))return
 const original=root.slice(0,-r.remove.length||root.length)+r.value
 const ending=original.slice(root.length-2)
 const match=/^(aba|ía)(s|mos|is|n)?$/.exec(ending)
 if(!match||['ir','ser','ver'].includes(word))return
 const suffix=word.endsWith('ar')?(match[2]==='mos'?'ába':'aba'):'ía'
 const v=word.slice(0,-2)+suffix+(match[2]||'')
 if(model.correct(v))return v
}
export function cleanTerm(s){
 return s.normalize('NFC').toLocaleLowerCase('es').replace(/^[\s\p{P}]+|[\s\p{P}]+$/gu,'').replace(/\s+/g,' ')
}
export async function lookupTerm(word,query,getModel){
 const direct=await query(word)
 const exact=[...new Set([...(direct||[]),...(extra.get(word)||[])])].filter(x=>x.toLowerCase()!==word)
 if(exact.length||!/^\p{L}{2,48}$/u.test(word))return {exact}
 const model=await getModel(),seen=new Set()
 for(const {root,rule} of model.forms(word)){
   if(seen.has(root))continue
   seen.add(root)
   const entries=await query(root)
   if(!entries?.length)continue
   const adapted=[...new Set(entries.map(x=>adapt(x,root,rule,model)).filter(x=>x&&x!==word))]
   return {root,exact:adapted,base:entries}
 }
 return {exact}
}
