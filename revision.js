import {tr} from './ui44'
// Revisión del manuscrito. Relaciona reglas locales, diccionarios y sugerencias externas con
// rangos editables.
// El texto que se propone corregir debe seguir coincidiendo con la selección cuando se aplica un
// cambio.
import {status42,analyze42} from './motor42'
import {extraTerms} from './words41'
import nspell from "nspell";
import packed from "./es.txt?raw";
import {morphology} from './morph44.mjs'
const foreign=book=>[8,9,10].includes(book.style4?.locale)
let cached,loaded
// La clave pertenece a la novela, independientemente del idioma de los menús.
// Compartir la promesa evita mezclar diccionarios si cambian las preferencias.
async function spanish(book,request) {
 const selected=[1,2,3,4,5,6,7,8,9,10].includes(book.style4?.locale)?book.style4.locale:0
 if(!cached||loaded!==selected){
   loaded=selected
   cached=(async()=>{
     const raw=Uint8Array.from(atob(selected?await request("regional4",{locale:selected}):packed),c=>c.charCodeAt(0))
     const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))
     const data=JSON.parse(await new Response(stream).text())
     if(selected<8)return nspell(...data)
     const model=morphology(...data)
     model.locale=selected
     return model
   })()
 }
 const current=cached
 try{return await current}catch(e){if(cached===current)cached=null;throw e}
}
const lower = (s) => s.toLocaleLowerCase("es");
const caps = (word, fix) =>
  word === word.toUpperCase()
    ? fix.toUpperCase()
    : word[0] !== lower(word[0])
      ? fix[0].toUpperCase() + fix.slice(1)
      : fix;
const common = {
  havia: "había",
  habia: "había",
  habian: "habían",
  arbol: "árbol",
  tambien: "también",
  escrivir: "escribir",
  dia: "día",
  ortografia: "ortografía",
  gramatica: "gramática",
  despues: "después",
  corazon: "corazón",
  dificil: "difícil",
  rapido: "rápido",
  haci: "así",
  escribio: "escribió",

  cancion: "canción",
  habeces: "a veces",
  iva: "iba",
};
const rules = [
  [/(?<!\p{L})(?:pienso|creo|opino|resulta|considero|dijo|dice)\s+(de que)(?!\p{L})/giu,'Revisa el posible dequeísmo. Con este verbo suele bastar «que».',()=> 'que'],
  [/(?<!\p{L})(?:me|se|te)\s+(?:di|dio|doy|das|diste|da)\s+cuenta\s+(que)(?!\p{L})/giu,'La expresión darse cuenta suele ir seguida de «de que».',()=> 'de que'],
  [/(?<!\p{L})(?:subir arriba|bajar abajo|entrar dentro|salir fuera|volver a repetir)(?!\p{L})/giu,'Posible redundancia. Conserva la expresión si buscas énfasis.',w=>w==='volver a repetir'?'repetir':w.split(' ')[0]],
  [/(?<!\p{L})(?:fuistes|dijistes|vinistes|escribistes|llegastes|hicistes|pensastes)(?!\p{L})/giu,'Revisa la terminación de la segunda persona del pretérito.',w=>w.slice(0,-1)],
  [/(?<!\p{L})(?:en base a)(?!\p{L})/giu,'Alternativa de estilo para expresar el fundamento de una idea.',()=> 'con base en'],
  [/(?<!\p{L})(?:a el|de el)(?=\s+(?:libro|niño|coche|mapa|lugar|parque|mercado|puerto|río|cine|colegio|hospital)(?!\p{L}))/giu,'Comprueba la contracción del artículo.',w=>w==='a el'?'al':'del'],
  [/(?<!\p{L})(?:haber si)(?!\p{L})/giu,'Para expresar expectativa suele escribirse «a ver si».',()=> 'a ver si'],
  [
    /¿(que|como|cuando|donde|quien|quienes|cual|cuales|cuanto|cuanta|cuantos|cuantas)(?=\s)/giu,
    "En una pregunta directa, revisa si el interrogativo lleva tilde.",
    (w) =>
      w
        .replace(/^que/, "qué")
        .replace(/^como/, "cómo")
        .replace(/^cuando/, "cuándo")
        .replace(/^donde/, "dónde")
        .replace(/^quien/, "quién")
        .replace(/^cua/, "cuá"),
  ],
  [
    /(?<!\p{L})(?:yo)\s+(tienes|tenemos|somos|estamos|puedes|pueden|quieres|quieren)(?!\p{L})/giu,
    "Revisa la concordancia con la primera persona.",
    (w) =>
      ({
        tienes: "tengo",
        tenemos: "tengo",
        somos: "soy",
        estamos: "estoy",
        puedes: "puedo",
        pueden: "puedo",
        quieres: "quiero",
        quieren: "quiero",
      })[w],
  ],
  [
    /(?<!\p{L})(?:nosotros|nosotras)\s+(tiene|tienen|soy|es|son|está|están|puede|pueden|quiere|quieren)(?!\p{L})/giu,
    "Revisa la concordancia con la primera persona del plural.",
    (w) =>
      ({
        tiene: "tenemos",
        tienen: "tenemos",
        soy: "somos",
        es: "somos",
        son: "somos",
        está: "estamos",
        están: "estamos",
        puede: "podemos",
        pueden: "podemos",
        quiere: "queremos",
        quieren: "queremos",
      })[w],
  ],
  [
    /(?<!\p{L})(habían|hubieron|habrán|habrían|hayan|hubieran)(?=\s+(?:much[oa]s|poc[oa]s|vari[oa]s|tant[oa]s|dos|tres|cuatro|cinco|personas|problemas|cosas|niños|casas|libros|luces|dudas|flores|razones)(?!\p{L}))/giu,
    "El verbo haber con sentido de existencia va en singular.",
    (w) =>
      ({
        habían: "había",
        hubieron: "hubo",
        habrán: "habrá",
        habrían: "habría",
        hayan: "haya",
        hubieran: "hubiera",
      })[w],
  ],
  [
    /(?<!\p{L})(hacen|hacían|hicieron|harán)(?=\s+(?:muchos|varios|dos|tres|cuatro|cinco|\d+)\s+(?:años|días|meses|siglos|minutos|segundos)\b)/giu,
    "Para indicar tiempo transcurrido se usa hacer en singular.",
    (w) =>
      ({ hacen: "hace", hacían: "hacía", hicieron: "hizo", harán: "hará" })[w],
  ],
  [
    /(?<!\p{L})(?:él|ella|usted|quién|alguien|nadie|ya|nunca|siempre)\s+(a)(?=\s+(?:sido|estado|llegado|venido|vuelto|visto|hecho|dicho|escrito|ido|terminado|pasado)(?!\p{L}))/giu,
    "Revisa el auxiliar del participio.",
    () => "ha",
  ],
  [
    /(?<!\p{L})(?:ellos|ellas|ustedes)\s+(es|está|tiene|va|era|estaba|fue|había|quiere|puede|viene)(?!\p{L})/giu,
    "El sujeto plural suele pedir un verbo en plural.",
    (w) =>
      ({
        es: "son",
        está: "están",
        tiene: "tienen",
        va: "van",
        era: "eran",
        estaba: "estaban",
        fue: "fueron",
        había: "habían",
        quiere: "quieren",
        puede: "pueden",
        viene: "vienen",
      })[w],
  ],
  [
    /(?<!\p{L})(?:él|ella|usted)\s+(son|están|tienen|van|eran|estaban|fueron|quieren|pueden|vienen)(?!\p{L})/giu,
    "Revisa la concordancia con el sujeto singular.",
    (w) =>
      ({
        son: "es",
        están: "está",
        tienen: "tiene",
        van: "va",
        eran: "era",
        estaban: "estaba",
        fueron: "fue",
        quieren: "quiere",
        pueden: "puede",
        vienen: "viene",
      })[w],
  ],
  [
    /(?<!\p{L})(los|las|la|el)(?=\s+(?:casa|mesa|puerta|ventana|niña|mujer(?:es)?|calle|noche|carta|libro|niño|hombre|perro|gato|día)s?(?!\p{L}))/giu,
    "Revisa el género y el número del artículo.",
    (w, tail) => {
      const noun = lower(tail.trim().split(/[^\p{L}]/u)[0]);
      return /^(libro|niño|hombre|perro|gato|día)/.test(noun)
        ? noun.endsWith("s")
          ? "los"
          : "el"
        : noun.endsWith("s")
          ? "las"
          : "la";
    },
  ],
  [
    /(?<!\p{L})(\p{L}+)\s+\1(?!\p{L})/giu,
    "Posible repetición involuntaria.",
    (w) => w,
    true,
  ],
  [/ +(?=[,;:!?])/gu, "Sobra un espacio antes del signo.", () => ""],
  [/ {2,}/gu, "Espacios consecutivos.", () => " "],
  [/[,;](?=\p{L})/gu, "Falta un espacio después del signo.", (w) => w + " "],
];
rules.push(
 [/(?<!\p{L})a pesar que(?!\p{L})/giu,"La locución concesiva se construye con «de».",()=>"a pesar de que"],
 [/(?<!\p{L})de acuerdo a la opinión(?!\p{L})/giu,"Con personas y opiniones se recomienda «de acuerdo con».",()=>"de acuerdo con la opinión"],
 [/(?<!\p{L})me alegro que(?!\p{L})/giu,"Revisa la preposición de «alegrarse de que».",w=>w.replace(" que"," de que")],
 [/(?<!\p{L})(?:preveer|preveyó|preveído)(?!\p{L})/giu,"El verbo prever se conjuga como ver.",w=>({preveer:"prever",preveyó:"previó",preveído:"previsto"})[w]],
 [/(?<!\p{L})contra más(?!\p{L})/giu,"Si expresas una proporción, se recomienda «cuanto más».",()=>"cuanto más"]
)

Object.assign(common,{derrepente:'de repente',haciendolo:'haciéndolo',atravez:'a través',travez:'través',desición:'decisión',ocación:'ocasión',exepción:'excepción',alomejor:'a lo mejor',averiguar:'averiguar',regresava:'regresaba',exhuberante:'exuberante',iva:'iba',increible:'increíble',imagenes:'imágenes',jóven:'joven',tí:'ti',fué:'fue',vió:'vio',dió:'dio',herror:'error',dificil:'difícil',buzon:'buzón',capitulo:'capítulo',aqui:'aquí',jamas:'jamás',màs:'más'})
rules.push(
 [/(?<!\p{L})(?:tú)\s+(tiene|puede|quiere|está|hace|sabe|viene)(?!\p{L})/giu,'Comprueba la segunda persona del singular.',w=>w+'s'],
 [/(?<!\p{L})(?:yo)\s+(tiene|puede|quiere|sabe|está|es|son|fue|va|viene|hace)(?!\p{L})/giu,'Comprueba la concordancia con «yo».',w=>({tiene:'tengo',puede:'puedo',quiere:'quiero',sabe:'sé',está:'estoy',es:'soy',son:'soy',fue:'fui',va:'voy',viene:'vengo',hace:'hago'})[w]],
 [/(?<!\p{L})(?:las|los)\s+(?:casas|calles|libros|ventanas|luces|árboles|perros|gatos|cartas|niños|niñas|puertas|mujeres|hombres)\s+(es|estaba|era|tiene|está|parece|había|fue)(?!\p{L})/giu,'Revisa si el sujeto plural exige verbo en plural.',w=>({es:'son',fue:'fueron'})[w]||w+'n'],
 [/(?<!\p{L})(?:las|unas)\s+(?:casas|puertas|ventanas|cartas|calles)\s+(abierta|cerrada|vacía|oscura|blanca|vieja|nueva|roja|negra|pequeña|grande)(?!\p{L})/giu,'El adjetivo que modifica al sustantivo plural normalmente va en plural.',w=>w+'s'],
 [/(?<!\p{L})(?:me|te|se|nos)\s+(?:acuerdo|acuerdas|acuerda|acordó|acordamos|olvidó)\s+(que)(?!\p{L})/giu,'En la construcción pronominal se recomienda «de que».',()=>'de que'],
 [/(?<!\p{L})(?:estoy|está|estaba|estábamos|están)\s+segur[oa]s?\s+(que)(?!\p{L})/giu,'Estar seguro de algo requiere la preposición «de».',()=>'de que'],
 [/(?<!\p{L})(?:no sé|no sabía|dime|me preguntó|me pregunto)\s+(porque)(?=\s+(?:no|se|te|me|lo|la|era|había|estaba|estás|has|hiciste|viniste|quieres|hizo|vino)(?!\p{L}))/giu,'Si se pregunta por el motivo, escribe «por qué».',()=>'por qué'],
 [/(?<!\p{L})(?:él|ella|usted|alguien|nadie)\s+(echo)(?=\s+(?:de menos|a correr|un vistazo|a llorar))/giu,'Comprueba el pasado del verbo echar.',()=>'echó'],
 [/(?<!\p{L})(?:he|has|ha|hemos|han)\s+(echo)(?!\p{L})/giu,'El participio de hacer lleva h.',()=>'hecho'],
 [/(?<!\p{L})(?:he|has|ha|hemos|han)\s+(escribido|abrido|rompido|volvido|ponido|decido|morido)(?!\p{L})/giu,'Comprueba la forma irregular del participio.',w=>({escribido:'escrito',abrido:'abierto',rompido:'roto',volvido:'vuelto',ponido:'puesto',decido:'dicho',morido:'muerto'})[w]],
 [/(?<!\p{L})(?:voy|vas|va|vamos|van)\s+(ha)(?=\s+\p{L}+(?:ar|er|ir)(?!\p{L}))/giu,'En la perífrasis ir a + infinitivo se escribe «a».',()=>'a'],
 [/(?<!\p{L})a trave[sź](?!\p{L})/giu,'Revisa la tilde de la locución «a través».',()=>'a través'],
 [/^[-–]\s*(?=[¿¡«\p{Lu}])/gu,'En diálogo narrativo se suele usar la raya, pegada a la primera palabra.',()=>'—'],
 [/^— +(?=\p{L}|[¿¡])/gu,'En diálogo la raya se une al inicio del parlamento.',()=>'—'],
 [/[¿¡] +(?=\p{L})/gu,'El signo de apertura se escribe pegado a la palabra.',w=>w.trim()],
 [/[!?]\.(?!\.)/gu,'El signo de cierre ya cumple la función del punto final.',w=>w[0]],
 [/\.{4,}/gu,'Los puntos suspensivos son tres.',()=>'…']
)
rules.push(
 [/(?<!\p{L})haber(?:me|te|se|nos) olvidado de de(?!\p{L})/giu,'Preposición duplicada.',w=>w.slice(0,-3)],
 [/(?<!\p{L})(?:estoy|estás|está|están|estamos)\s+(deacuerdo)(?!\p{L})/giu,'Esta expresión se escribe en dos palabras.',()=>'de acuerdo'],
 [/(?<!\p{L})(?:no|nunca|jamás)\s+(e)(?=\s+(?:visto|dicho|sabido|hecho|tenido|podido|ido|sido|escrito|leído)(?!\p{L}))/giu,'El auxiliar de primera persona es «he».',()=>'he'],
 [/(?<!\p{L})(?:tú|ya|nunca|siempre)\s+(haz)(?=\s+(?:visto|dicho|sabido|hecho|tenido|podido|ido|sido|escrito|leído)(?!\p{L}))/giu,'Usa «has» como auxiliar de segunda persona.',()=>'has'],
 [/(?<!\p{L})(?:un|ningún|algún)\s+(porque)(?=\s+de\b)/giu,'El sustantivo que expresa el motivo lleva tilde.',()=>'porqué'],
 [/(?<!\p{L})(?:no sé|dime|no sabía|me preguntó)\s+(donde|quien|quienes|cuando|como|cuanto|cuantos|cual)(?=\s+(?:está|estaba|es|era|son|vive|llegó|había|fue|ir|hacerlo|puedo|quieres|cuesta)(?!\p{L}))/giu,'Si se trata de una pregunta indirecta, el interrogativo lleva tilde.',w=>({donde:'dónde',quien:'quién',quienes:'quiénes',cuando:'cuándo',como:'cómo',cuanto:'cuánto',cuantos:'cuántos',cual:'cuál'})[w]]
)
const kinds=['Todo','Ortografía','Gramática','Estilo','Consejos']
const editorial=[
 [/(?<!\p{L})(?:en el día de hoy|en estos momentos|en el momento en que|con el fin de|a causa del hecho de que|en el caso de que|en un futuro próximo|por el hecho de que|en un período de tiempo)(?!\p{L})/giu,'Una expresión más breve puede aligerar el ritmo.',w=>({'en el día de hoy':'hoy','en estos momentos':'ahora','en el momento en que':'cuando','con el fin de':'para','a causa del hecho de que':'porque','en el caso de que':'si','en un futuro próximo':'pronto','por el hecho de que':'porque','en un período de tiempo':'en un período'})[w]],
 [/(?<!\p{L})(?:completamente lleno|totalmente vacío|absolutamente imposible|hecho real|sorpresa inesperada|consenso general|ambos dos|testigo presencial|volver de nuevo|repetir de nuevo)(?!\p{L})/giu,'Posible redundancia. Puedes conservarla si buscas énfasis.',w=>/^(completamente|totalmente|absolutamente)/.test(w)?w.split(' ')[1]:w.split(' ')[0]],
 [/(?<!\p{L})(?:de repente|sin lugar a dudas|en un abrir y cerrar de ojos|como por arte de magia|un silencio sepulcral|un escalofrío recorrió su espalda)(?!\p{L})/giu,'Expresión frecuente. Prueba un detalle propio del personaje o del lugar.'],
 [/(?<!\p{L})(?:vio que|sintió que|notó que|se dio cuenta de que|pudo ver que)(?!\p{L})/giu,'Verbo de percepción. Si buscas cercanía, prueba a narrar directamente lo percibido.'],
 [/(?<!\p{L})(?:muy|realmente|sumamente|bastante|demasiado)\s+(?:muy|realmente|sumamente|bastante|demasiado)(?!\p{L})/giu,'Se acumulan intensificadores. Considera un adjetivo más preciso.']
]
function lexicon(book){
 const personal=new Set([...extraTerms(book),...(Array.isArray(book.gloss53)?book.gloss53.flatMap(x=>String(x?.term||"").match(/[\p{L}\p{M}]+/gu)||[]):[]),...(book.dictionary||[]),...(book.sharedTerms4||[])].map(lower))
 const names=new Set()
 for(const c of [...book.lists[2],...book.lists[3]])
  for(const t of c.title.match(/\p{Lu}[\p{L}\p{M}]+/gu)||[])names.add(t)
 return {personal,names,book}
}
function spellIssue(w,dict,lex){
 const key=lower(w)
 return w.length>1&&w.length<48&&!lex.names.has(w)&&!lex.personal.has(key)&&!dict.correct(w)&&!dict.correct(key)
}
function suggestions(word,dict){
 const w=lower(word)
 if(dict.locale)return w.length<=22?dict.suggest(w).map(v=>caps(word,v)):[]
 const variants=[]
 for(let i=0;i<w.length;i++){
  const v='aeiou'.indexOf(w[i])
  if(v<0)continue
  const accented=w.slice(0,i)+'áéíóú'[v]+w.slice(i+1)
  if(dict.correct(accented))variants.push(accented)
 }
 return [...new Set([Object.hasOwn(common,w)?common[w]:null,...variants,...(w.length<=22?dict.suggest(w):[])].filter(Boolean).map(x=>caps(word,x)))].slice(0,6)
}
// Preserve inline formatting by mapping each paragraph back to its text nodes.
// Cada párrafo conserva los nodos de texto originales y su posición inicial.
// Esto permite encontrar una palabra aunque el formato la divida entre nodos.
function paragraphs(editor){
 const out=[];let line
 function visit(n){
  if(n.nodeType===3){
   if(!n.length)return
   if(!line){line={text:'',parts:[]};out.push(line)}
   line.parts.push({node:n,start:line.text.length});line.text+=n.data;return
  }
  const block=/^(DIV|P|BR|H[1-6]|LI|BLOCKQUOTE|UL|OL)$/.test(n.nodeName)
  if(block)line=null
  n.childNodes.forEach(visit)
  if(block)line=null
 }
 visit(editor);return out
}
// Convierte el desplazamiento de la revisión en un rango del editor.
// El final es exclusivo, incluso cuando coincide con un cambio de formato.
function span(line,pos,len){
 const r=new Range()
 for(const {node,start} of line.parts){
  if(pos>=start&&pos<start+node.length)r.setStart(node,pos-start)
  if(pos+len>start&&pos+len<=start+node.length){r.setEnd(node,pos+len-start);return r}
 }
}
const styleChoices=new Map(Object.entries({
 'de repente':'de pronto','sin lugar a dudas':'sin duda','en un abrir y cerrar de ojos':'en un instante','como por arte de magia':'como por encanto','un silencio sepulcral':'un silencio profundo','un escalofrío recorrió su espalda':'sintió un escalofrío en la espalda',
 'vio que':'observó que','pudo ver que':'alcanzó a distinguir que','se dio cuenta de que':'advirtió que','notó que':'percibió que','sintió que':'tuvo la impresión de que',
 'en este momento':'ahora','en la actualidad':'actualmente','en el día de ayer':'ayer','en el día de mañana':'mañana','a pesar del hecho de que':'aunque','debido al hecho de que':'porque','con el objetivo de':'para','con el propósito de':'para','en el transcurso de':'durante','en el preciso instante en que':'justo cuando','a la mayor brevedad posible':'cuanto antes','lapso de tiempo':'lapso','pequeño detalle':'detalle','resultado final':'resultado','totalmente gratis':'gratis','completamente seguro':'seguro','absolutamente necesario':'necesario','volver a empezar de nuevo':'volver a empezar',
 'muy cansado':'agotado','muy cansada':'agotada','muy grande':'enorme','muy pequeño':'diminuto','muy pequeña':'diminuta','muy oscuro':'oscurísimo','muy rápido':'veloz','muy rápida':'veloz'
}))
const phrases=new RegExp('(?<!\\p{L})(?:'+[...styleChoices.keys()].sort((a,b)=>b.length-a.length).join('|')+')(?!\\p{L})','giu')
const manner=new Map(Object.entries({
 lentamente:'despacio',rápidamente:'deprisa',silenciosamente:'en silencio',cuidadosamente:'con cuidado',suavemente:'con suavidad',bruscamente:'de golpe',tranquilamente:'con calma',nerviosamente:'con nerviosismo',profundamente:'a fondo',repentinamente:'de pronto',inmediatamente:'de inmediato',finalmente:'al fin',constantemente:'sin cesar',claramente:'con claridad',tímidamente:'con timidez',tristemente:'con tristeza',alegremente:'con alegría',furiosamente:'con furia',fácilmente:'con facilidad',difícilmente:'con dificultad',atentamente:'con atención',discretamente:'con discreción',firmemente:'con firmeza',delicadamente:'con delicadeza',desesperadamente:'con desesperación'
}))
const synonyms=new Map(Object.entries({camino:'sendero',sendero:'camino',mirada:'vista',silencio:'quietud',habitación:'estancia',cuarto:'aposento',bosque:'bosquecillo',oscuridad:'penumbra',rostro:'semblante',sonido:'ruido',sonrisa:'sonrisa leve',ventana:'ventana',rápidamente:'deprisa',lentamente:'despacio',historia:'narración',palabra:'expresión',momento:'instante',instante:'momento',persona:'figura'}))
function styleFix(word){
 const key=lower(word)
 if(styleChoices.has(key))return caps(word,styleChoices.get(key))
 if(/^(muy|realmente|sumamente|bastante|demasiado)\s/u.test(key))return caps(word,key.split(/\s+/).pop())
}
function scan(line,dict,lex,extra=[]){
 const {text}=line,items=[]
 const skip=[...text.matchAll(/(?:https?:\/\/|www\.)\S+|[\w.+-]+@[\w.-]+/gi)]
 function add(pos,word,kind,label,fix){
  if(!word||skip.some(m=>pos<m.index+m[0].length&&pos+word.length>m.index))return
  if(items.some(x=>x.pos===pos&&x.word===word))return
  if(kind===3){
   const choices=(fix||[]).filter(v=>typeof v==='string'&&v.trim()&&v!==word)
   const alt=choices.length?null:styleFix(word)
   fix=alt&&alt!==word?[alt]:choices
   if(!fix.length)kind=4
  }
  const b=lex.book
  if(!dict.locale&&(b.mode41===1&&kind!==1||b.mode41===2&&kind!==2||b.mode41===3&&kind===4||b.mode41===4&&/^\s*—/.test(text)&&kind!==1||b.mode41===5&&b.rules41?.[kind-1]===false))return
  if(b.protected41?.some(f=>f&&text.lastIndexOf(f,pos)>=0&&text.lastIndexOf(f,pos)+f.length>=pos+word.length))return
  items.push({line,pos,word,kind,label,fix})
 }
 // Las reglas gramaticales y el motor incluido corresponden al español.
 if(dict.locale){
   const message=['Unknown word','Mot inconnu','Palavra desconhecida'][dict.locale-8]
   for(const m of text.matchAll(/\p{L}[\p{L}\p{M}]*(?:['’]\p{L}+)*/gu)){
     if(spellIssue(m[0].replaceAll('’',"'"),dict,lex))add(m.index,m[0],1,message,null)
   }
   return items
 }
 for(const [pattern,correct] of [[/\bespero que hallas(?=\s+\w+(?:ado|ido)\b)/giu,'hayas'],[/\bvoy haber(?=\s+(?:si|qu[eé]))/giu,'a ver'],[/\bno s[eé] porque(?=\s+(?:lo|la|me|te|se)\b)/giu,'por qué']]){
  for(const m of text.matchAll(pattern)){const bad=m[0].split(' ').pop();add(m.index+m[0].length-bad.length,bad,2,'Revisa el sentido en este contexto.',[correct])}
 }
 for(const [re,label,change,repeat] of [...rules,...editorial]){
  for(const m of text.matchAll(re)){
   const word=repeat?m[0]:m[1]||m[0],pos=m.index+m[0].length-word.length
   if(/^(?:yo|él|ella|ellos|ellas|usted|ustedes|nosotras|nosotros|tú)\s/iu.test(m[0])&&/(?:^|\s)(?:para|entre|de|según|con|por|a|sin|como|y|ni|sobre|contra|ante|tras)\s+$/iu.test(text.slice(0,m.index)))continue
   if(m[0].toLowerCase()==='haber si'&&/\b(?:puede|podría|debe|debería|va a|tiene que)\s+$/iu.test(text.slice(0,m.index)))continue
   if(repeat&&/^(?:que|no|como|sí|muy|tan|poco|más|bien|ya|casi)$/iu.test(m[1]))continue
   const v=repeat?m[1]:word
   let fix=change?.(lower(v),text.slice(pos+word.length))
   if(change&&fix===undefined)continue
   if(fix)fix=caps(v,fix)
   if(fix===word)continue
   const kind=editorial.some(x=>x[0]===re)||/redundancia|de estilo/.test(label)?3:/espacio|signo|tilde|puntos suspensivos|raya/i.test(label)?1:2
   add(pos,word,kind,label,fix===undefined?[]:[fix])
  }
 }
 for(const m of text.matchAll(phrases))add(m.index,m[0],3,'Alternativa de redacción. Comprueba el matiz en la frase.',[])
 for(const m of text.matchAll(/[^.!?…\n]+/gu)){
  const tokens=[...m[0].matchAll(/\p{L}+/gu)]
  if(tokens.length>35){
   const breaks=[...m[0].matchAll(/[,;] +(?=(?:pero|sin embargo|entonces|después|luego|por eso|aun así)\b)/giu)].filter(t=>t.index>30&&t.index<m[0].length-25)
   if(breaks.length){
    const t=breaks[0],end=t.index+t[0].length
    add(m.index+t.index,m[0].slice(t.index,end+1),3,'Oración extensa. Prueba una pausa más marcada.',['. '+m[0][end].toUpperCase()])
   }else add(m.index,m[0],4,'Oración de '+tokens.length+' palabras. Busca una pausa natural.',[])
  }
  const adv=tokens.filter(t=>/mente$/iu.test(t[0])&&t[0].length>7)
  if(adv.length>=2){
   const t=[...adv].reverse().find(t=>manner.has(lower(t[0])))||adv[1]
   const alt=manner.get(lower(t[0]))
   add(m.index+t.index,t[0],3,'Varios adverbios en «-mente». Puedes variar el ritmo.',alt?[caps(t[0],alt)]:[])
  }
  const last=new Map()
  for(const t of tokens){
   const key=lower(t[0])
   if(key.length>=6&&!lex.names.has(t[0])&&!/^(?:porque|aunque|cuando|mientras|también|entonces|estaba|había|después)$/.test(key)&&last.has(key)&&t.index-last.get(key)<110)add(m.index+t.index,t[0],3,'Palabra repetida a poca distancia. Valora si la repetición aporta ritmo o énfasis.',synonyms.has(key)?[caps(t[0],synonyms.get(key))]:[])
   last.set(key,t.index)
  }
 }
 for(const m of text.matchAll(/\p{L}[\p{L}\p{M}]*/gu)){
  if(spellIssue(m[0],dict,lex)&&!items.some(x=>x.kind<3&&m.index>=x.pos&&m.index<x.pos+x.word.length))add(m.index,m[0],1,'El diccionario de español no reconoce esta palabra.',null)
 }
 for(const x of extra){
  const word=text.slice(x.offset,x.offset+x.length)
  if(!word||lex.names.has(word)||lex.personal.has(lower(word)))continue
  add(x.offset,word,x.kind,'LanguageTool · '+x.message,x.fixes||[])
 }
 return items.sort((a,b)=>a.pos-b.pos)
}

function replace(editor,r,value){
 const node=r.startContainer,offset=r.startOffset
 if(node===r.endContainer)node.replaceData(offset,r.endOffset-offset,value)
 else{r.deleteContents();node.insertData(offset,value)}
 editor.dispatchEvent(new Event('input'))
}
function remember(book,w,save){
 book.dictionary=[...new Set([...extraTerms(book),...(book.dictionary||[]),lower(w)])];save()
}
export async function review(opts){
 const {editor,book,modal,esc,btn,save,request,selection}=opts
 let filter=foreign(book)?0:opts.filter||0
 const d=document.querySelector('dialog')
 modal('Revisar '+(selection?'selección':'capítulo'),'<p id="checking">Analizando el texto en este equipo…</p>')
 const marker=d.querySelector('#checking')
 await new Promise(resolve=>setTimeout(resolve,30))
 let dict
 try{dict=await spanish(book,opts.request)}catch{marker.textContent='No se pudo abrir el diccionario. Comprueba WebView2.';return}
 if(!marker.isConnected||!d.open)return
 const lex=lexicon(book),queue=[],lines=paragraphs(editor)
 let changed=0,lt=false,notice=foreign(book)?tr('Solo ortografía para este idioma.'):'',history=[]
 const selected=(line,x)=>{
  if(!selection)return true
  const r=span(line,x.pos,x.word.length)
  return r&&selection.comparePoint(r.startContainer,r.startOffset)===0&&selection.comparePoint(r.endContainer,r.endOffset)===0
 }
 function collect(line,extra){
  for(const item of scan(line,dict,lex,extra))if(selected(line,item))queue.push(item)
 }
 if(!selection&&!foreign(book)){
  try{
   const state=await status42(request)
   const alive=()=>marker.isConnected&&d.open&&editor.isConnected
   if(!alive())return
   if(state.Enabled){
    marker.textContent='LanguageTool · Analizando el capítulo en este equipo…'
    while((await status42(request)).Busy){if(!alive())return;await new Promise(r=>setTimeout(r,250))}
    const matches=await analyze42(request,lines.map(l=>l.text),alive)
    if(!alive())return
    const groups=new Map()
    for(const item of matches){if(!groups.has(item.line))groups.set(item.line,[]);groups.get(item.line).push(item)}
    for(const [i,line] of lines.entries())collect(line,groups.get(i)||[])
    lt=true;notice='Capítulo revisado con LanguageTool y el corrector integrado.'
   }
  }catch{notice='LanguageTool no disponible. Se muestra la revisión integrada.'}
 }
 if(!marker.isConnected||!d.open)return
 if(!lt)for(const line of lines)collect(line)
 function draw(){
  const counts=[queue.length,0,0,0,0]
  queue.forEach(x=>counts[x.kind]++)
  const x=queue.find(x=>!filter||filter===x.kind)
  const tabs=kinds.map((label,i)=>'<button type="button" data-tab="'+i+'" aria-pressed="'+(filter===i)+'">'+tr(label)+' · '+counts[i]+'</button>').join('')
  let html='<div class="rev32"><div class="tabs32">'+tabs+'</div>'
  let fixes=[]
  if(x){
   const {line,pos,word,kind,label}=x
   fixes=(x.fix??suggestions(word,dict)).filter(v=>v!==word)
   html+='<b>'+tr(kinds[kind])+'</b><div class="context">'+esc(line.text.slice(Math.max(0,pos-90),pos))+'<mark>'+esc(word)+'</mark>'+esc(line.text.slice(pos+word.length,pos+word.length+90))+'</div><p>'+esc(label)+'</p><div class="fixes">'+fixes.map((v,i)=>btn('Pencil','Aplicar sugerencia '+(i+1),'fix'+i,esc(kind===3?'Aplicar → '+v:v.trim()||'Quitar espacio'))).join('')+'</div>'+(fixes.length?'':'<p>Revisión manual. Edita el fragmento para activar «Aplicar corrección» u omite este aviso.</p>')+'<input aria-label="Corrección manual" value="'+esc(fixes[0]??word)+'"><div class="actions">'+btn('Pencil','Aplicar corrección','custom','Aplicar corrección')+btn('ChevronRight','Omitir','skip','Omitir')+btn('ChevronRight','Omitir similares','skipAll','Omitir similares')+'</div>'
   if(x.fix===null||x.kind===1&&/^[\p{L}\p{M}]+$/u.test(x.word))html+=btn('Book','Añadir al diccionario','learn','Añadir al diccionario de la novela')
  }else html+='<p>'+(filter===3?'Sin propuestas de estilo pendientes.'+(counts[4]?' Consulta Consejos para los casos que requieren tu criterio.':''):tr('Sin avisos pendientes en esta categoría.'))+'</p>'
  html+='<div class="actions"><span>'+changed+' '+tr('cambios aplicados')+'</span>'+(history.length?btn('Undo2','Deshacer último cambio','back32','Deshacer último cambio'):'')+'</div>'
  if(!foreign(book))html+=btn('SpellCheck','LanguageTool','manage42',lt?'LanguageTool · Configurar':'LanguageTool · Instalar o configurar')
  if(!selection&&!lt&&!foreign(book))html+='<details><summary>Avanzado · Servidor propio en el puerto 8081</summary><p>Opcional. Requiere un servidor propio activo en 127.0.0.1:8081. Se enviará el texto del capítulo a ese proceso. Usa solo un servicio de confianza.</p>'+btn('SpellCheck','Consultar servidor local','lt32','Consultar servidor local')+'</details>'
  if(opts.manuscript)html+='<div class="actions"><span>Capítulo '+(book.index+1)+' de '+book.lists[0].length+' · '+esc(book.lists[0][book.index].title)+'</span>'+(book.index?btn('ChevronLeft','Capítulo anterior','prev42','Anterior'):'')+(book.index+1<book.lists[0].length?btn('ChevronRight','Capítulo siguiente','next42','Siguiente'):btn('X','Finalizar','end42','Finalizar'))+'</div>'
  html+='<p role="status">'+esc(notice)+'</p></div>'
  modal('Revisar '+(selection?'selección':'capítulo'),html)
  const form=d.querySelector('form')
  if(x){
   const field=form.querySelector('.rev32 input'),button=form.querySelector('[data-a="custom"]')
   const sync=()=>{button.disabled=field.value===x.word||(!fixes.includes('')&&!field.value.trim()&&x.kind===3)}
   field.oninput=sync;sync()
   button.style.opacity=button.disabled?'.5':'1'
   field.addEventListener('input',()=>button.style.opacity=button.disabled?'.5':'1')
  }
  function apply(value){
   if(!x||value===x.word||(x.kind===3&&!value.trim()&&!fixes.includes(value)))return
   const {line,pos,word}=x,r=span(line,pos,word.length)
   if(!r||r.toString()!==word){form.querySelector('[role=status]').textContent='El fragmento ha cambiado. Vuelve a abrir la revisión.';return}
   history[0]=editor.innerHTML
   replace(editor,r,value);changed++
   const delta=value.length-word.length
   line.text=line.parts.map(p=>p.node.data).join('')
   let n=0
   line.parts=line.parts.filter(p=>p.node.isConnected&&p.node.length)
   for(const p of line.parts){p.start=n;n+=p.node.length}
   line.text=line.parts.map(p=>p.node.data).join('')
   for(let i=queue.length-1;i>=0;i--){
    const q=queue[i];if(q.line!==line)continue
    if(q.pos>=pos+word.length)q.pos+=delta
    else if(q.pos+q.word.length>pos)queue.splice(i,1)
   }
   draw()
  }
  form.onsubmit=e=>{e.preventDefault();if(x)apply(form.querySelector('input').value)}
  form.onclick=async e=>{
   const button=e.target.closest('button')
   if(!button)return
   e.preventDefault();e.stopPropagation()
   const a=button.dataset.a
   if(button.dataset.tab!=null){filter=+button.dataset.tab;return draw()}
   if(a==='manage42')return document.dispatchEvent(new Event('openMotor42'))
   if(a==='end42')return d.close()
   if(a==='next42'||a==='prev42')return opts.manuscript(book.index+(a==='next42'?1:-1),true)
   if(a==='back32'){
    editor.innerHTML=history.pop();editor.dispatchEvent(new Event('input'))
    return review({...opts,selection:null,filter})
   }
   if(a==='lt32'){
    button.disabled=true;button.textContent='Consultando…'
    try{
     const result=await request('proof32',{lines:lines.map(l=>l.text)})
     if(!Array.isArray(result))throw Error()
     if(!form.isConnected||!d.open)return
     for(const [i,line] of lines.entries()){
      const extra=result.filter(v=>v.line===i)
      if(!extra.length)continue
      for(const q of scan(line,dict,lex,extra))if(q.label.startsWith('LanguageTool ·')&&!queue.some(y=>y.line===line&&y.pos===q.pos&&y.word===q.word))queue.push(q)
     }
     lt=true;filter=0;notice='Segunda revisión local completada.'
    }catch{notice='No se pudo completar la consulta. Comprueba el servidor local y el idioma español. La revisión integrada sigue disponible.'}
    if(form.isConnected&&d.open)draw()
    return
   }
   if(!x)return
   if(a.startsWith('fix'))return apply(fixes[+a.slice(3)])
   if(a==='custom')return apply(form.querySelector('input').value)
   if(a==='learn')remember(book,x.word,save)
   for(let i=queue.length-1;i>=0;i--){
    const y=queue[i]
    if(y===x||((a==='skipAll'||a==='learn')&&y.label===x.label&&lower(y.word)===lower(x.word)))queue.splice(i,1)
   }
   draw()
  }
 }
 draw()
}
export function selectChapter(editor){
 editor.focus()
 const range=document.createRange()
 range.selectNodeContents(editor)
 const sel=getSelection()
 sel.removeAllRanges();sel.addRange(range)
}
let dismiss=()=>{}
export function attachReview(opts){
 const {editor,book,save}=opts
 const extras42=liveReview42(opts)
 dismiss()
 editor.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='a'){
   e.preventDefault();selectChapter(editor)
  }
 })
 editor.oncontextmenu=async e=>{
  if(e.shiftKey&&e.button===2)return
  e.preventDefault();dismiss()
  const sel=getSelection()
  const caret=document.caretRangeFromPoint(e.clientX,e.clientY)||sel.rangeCount&&sel.getRangeAt(0)
  const range=sel.rangeCount&&editor.contains(sel.anchorNode)&&editor.contains(sel.focusNode)&&!sel.isCollapsed&&(!caret||sel.getRangeAt(0).isPointInRange(caret.startContainer,caret.startOffset))?sel.getRangeAt(0).cloneRange():null
  let line,wordRange=range
  const lines=paragraphs(editor)
  if(caret){
   line=lines.find(l=>l.parts.some(p=>p.node===caret.startContainer))
   if(line&&!range){
    const pos=line.parts.find(p=>p.node===caret.startContainer).start+caret.startOffset
    const token=[...line.text.matchAll(/\p{L}[\p{L}\p{M}]*/gu)].find(m=>m.index<=pos&&pos<=m.index+m[0].length)
    if(token)wordRange=span(line,token.index,token[0].length)
   }
  }
  const menu=document.createElement('div')
  menu.className='quick32';menu.setAttribute('role','menu')
  const abort=new AbortController(),cfg={signal:abort.signal,capture:true}
  dismiss=()=>{abort.abort();menu.remove()}
  document.addEventListener('pointerdown',ev=>{if(!menu.contains(ev.target))dismiss()},cfg)
  document.addEventListener('keydown',ev=>{
   if(ev.key==='Escape'){ev.preventDefault();dismiss();editor.focus();return}
   if(['ArrowDown','ArrowUp'].includes(ev.key)){
    ev.preventDefault();const list=[...menu.querySelectorAll('button')],i=list.indexOf(document.activeElement)
    list[(i+(ev.key==='ArrowDown'?1:-1)+list.length)%list.length]?.focus()
   }else if(ev.key!=='Enter'&&ev.key!==' ')dismiss()
  },cfg)
  window.addEventListener('resize',dismiss,cfg)
  window.addEventListener('blur',dismiss,cfg)
  editor.addEventListener('input',dismiss,cfg)
  menu.onmousedown=ev=>ev.preventDefault()
  menu.onclick=ev=>ev.stopPropagation()
  const add=(name,fn,parent=menu)=>{
   const b=document.createElement('button');b.type='button';b.textContent=tr(name);b.setAttribute('role','menuitem')
   b.onclick=()=>{dismiss();fn()};parent.append(b)
  }
  const quick=document.createElement('div');menu.append(quick)
  add('Seleccionar todo',()=>selectChapter(editor))
  if(wordRange&&opts.lex)add('Sinónimos y vocabulario',()=>opts.lex(wordRange.cloneRange()))
  if(range)add('Proteger de la revisión',()=>{book.protected41=[...new Set([...(book.protected41||[]),range.toString()])];save()})
  if(range&&opts.sendAtlas)add('Enviar al mapa mental',()=>opts.sendAtlas(range.toString()))
  if(range)add('Revisar selección',()=>review({...opts,selection:range}))
  if(line){
   const r=span(line,0,line.text.length)
   add('Revisar párrafo',()=>review({...opts,selection:r}))
   add('Estilo del párrafo',()=>review({...opts,selection:r,filter:3}))
  }
  add('Revisar capítulo · F7',()=>review(opts))
  if(range)for(const [label,action] of [['Copiar','copy'],['Cortar','cut']])add(label,()=>{editor.focus();sel.removeAllRanges();sel.addRange(range);document.execCommand(action)})
  const place=()=>{menu.style.left=Math.max(6,Math.min(e.clientX,innerWidth-menu.offsetWidth-8))+'px';menu.style.top=Math.max(6,Math.min(e.clientY,innerHeight-menu.offsetHeight-8))+'px'}
  document.body.append(menu);place()
  if(!line||!wordRange)return
  let dict
  try{dict=await spanish(book,opts.request)}catch{return}
  if(!menu.isConnected)return
  const options=scan(line,dict,lexicon(book),extras42(line)).filter(x=>{
   const r=span(line,x.pos,x.word.length)
   return r&&r.comparePoint(wordRange.startContainer,wordRange.startOffset)<=0&&r.comparePoint(wordRange.endContainer,wordRange.endOffset)>=0
  })
  for(const x of options){
   const r=span(line,x.pos,x.word.length)
   const title=document.createElement('small');title.textContent=kinds[x.kind]+' · '+x.label;quick.append(title)
   for(const v of (x.fix??suggestions(x.word,dict)).slice(0,4))add(v||'Quitar espacio',()=>{if(r.toString()===x.word){editor.focus();sel.removeAllRanges();sel.addRange(r);if(!document.execCommand('insertText',false,v))replace(editor,r,v)}},quick)
   if(x.fix===null||x.kind===1&&/^[\p{L}\p{M}]+$/u.test(x.word))add('Añadir al diccionario',()=>remember(book,x.word,save),quick)
  }
  place()
 }
}
let dispose42
// Cada nueva edición invalida el análisis pendiente mediante epoch. Una respuesta
// tardía no debe subrayar texto que el usuario ya modificó.
function liveReview42({editor,book,request}){
 dispose42?.()
 if(foreign(book)||!globalThis.CSS?.highlights||!globalThis.Highlight)return ()=>[]
 const colors=['','#ee5959','#398fed','#ad78ee','#ad78ee']
 if(!document.querySelector('#underline42')){
  const style=document.createElement('style')
  style.id='underline42'
  style.textContent=colors.map((v,i)=>i?'::highlight(lt'+i+'){text-decoration:underline wavy '+v+'}':'').join('')
  document.head.append(style)
 }
 let timer,epoch=0,cache=[]
 function clear(){
  clearTimeout(timer);epoch++;cache=[]
  for(let i=1;i<=4;i++)CSS.highlights.delete('lt'+i)
 }
 async function run(){
  const id=epoch,alive=()=>editor.isConnected&&id===epoch
  try{
   const state=await status42(request)
   if(!alive()||!state.Live)return
   if(state.Busy){timer=setTimeout(run,1300);return}
   const caret=getSelection()?.anchorNode
   const lines=paragraphs(editor)
   const at=Math.max(0,lines.findIndex(l=>l.parts.some(x=>x.node===caret)))
   const chosen=lines.slice(Math.max(0,at-2),at+3).filter(l=>l.text.length<=6000)
   const found=await analyze42(request,chosen.map(l=>l.text),alive)
   if(!alive())return
   const dict=await spanish(book,request)
   if(!alive())return
   const marks=colors.map(()=>new Highlight())
   const lex=lexicon(book)
   for(const [i,line] of chosen.entries()){
    const extra=found.filter(v=>v.line===i)
    cache.push({node:line.parts[0].node,text:line.text,extra})
    for(const x of scan(line,dict,lex,extra)){
     const r=span(line,x.pos,x.word.length)
     if(r&&r.toString()===x.word)marks[x.kind].add(r)
    }
   }
   for(let i=1;i<=4;i++)CSS.highlights.set('lt'+i,marks[i])
  }catch{if(alive())clear()}
 }
 function schedule(){clear();timer=setTimeout(run,1100)}
 editor.addEventListener('input',schedule)
 document.addEventListener('reset42',clear)
 document.addEventListener('live42',schedule)
 dispose42=()=>{clear();document.removeEventListener('reset42',clear);document.removeEventListener('live42',schedule)}
 schedule()
 return line=>cache.find(v=>v.node===line.parts[0].node&&v.text===line.text)?.extra||[]
}

// El texto de las ideas es plano. Se revisa con las reglas locales en español
// y el diccionario de la novela, sin enviar la nota a un servicio externo.
export async function ideaReview(event,field,book,request,remember){
 if(event.shiftKey)return
 event.preventDefault()
 const original=field.value
 const popup=document.createElement('dialog')
 popup.className='ideaReview43'
 popup.setAttribute('aria-label','Revisar idea')
 popup.innerHTML='<section><strong>Revisar idea</strong><button type="button">Cerrar</button></section><div role="status">Revisando ortografía y gramática…</div>'
 document.body.append(popup)
 const status=popup.lastChild
 popup.querySelector('button').onclick=()=>popup.close()
 popup.onclose=()=>popup.remove()
 popup.onclick=e=>{if(e.target===popup)popup.close()}
 popup.onkeydown=e=>e.stopPropagation()
 popup.showModal()
 const x=Math.max(6,Math.min(event.clientX,innerWidth-popup.offsetWidth-8))
 popup.style.left=x+'px'
 popup.style.top=Math.max(6,Math.min(event.clientY,innerHeight-Math.min(370,innerHeight*.7)-10))+'px'
 try{
   const dict=await spanish(book,request)
   if(!popup.open)return
   // Mantener las exclusiones del autor sin heredar un filtro de solo estilo.
   const lex=lexicon(book)
   lex.book={...book,mode41:0}
   const start=Math.max(0,field.selectionStart-2000)
   const sample=original.slice(start,start+4000)
   const items=scan({text:sample},dict,lex).filter(x=>x.kind===1||x.kind===2)
   status.textContent=items.length?'Elige una sugerencia.':'Sin sugerencias de ortografía o gramática.'
   if(sample.length<original.length)status.textContent+=' Se revisó un fragmento alrededor del cursor.'
   if(items.length>12)status.textContent+=' Se muestran las primeras 12.'
   for(const issue of items.slice(0,12)){
     const {word,kind}=issue
     const pos=start+issue.pos
     const row=document.createElement('div')
     const label=document.createElement('strong')
     label.textContent=(kind===1?'Ortografía':'Gramática')+' · '+word
     const reason=document.createElement('small')
     reason.textContent=issue.label
     row.append(label,reason)
     popup.append(row)
     for(const fix of (issue.fix??suggestions(word,dict)).filter(v=>v!==word).slice(0,4)){
       const option=document.createElement('button')
       option.type='button'
       option.textContent=fix||'Eliminar'
       option.onclick=()=>{
         if(!field.isConnected||field.value!==original||original.slice(pos,pos+word.length)!==word){
           status.textContent='La idea cambió. Vuelve a revisarla.'
           return
         }
         popup.close()
         field.focus()
         remember()
         field.setRangeText(fix,pos,pos+word.length,'end')
         field.dispatchEvent(new Event('input',{bubbles:true}))
       }
       row.append(option)
     }
   }
 }catch{status.textContent='No se pudo revisar la idea. Comprueba el diccionario.'}
}
