import {tr,localize} from './ui44'
// Panel de vocabulario. Combina los términos guardados por el autor, las preferencias de revisión
// y las consultas al tesauro.
import {cleanTerm,lookupTerm,morphology} from './morph44.mjs'
import packed44 from './es.txt?raw'
// Reutiliza los datos españoles empaquetados. El índice inverso solo se
// construye cuando el tesauro no tiene una coincidencia directa.
let model44
async function spanishRoots(){
 if(!model44){
   const raw=Uint8Array.from(atob(packed44),c=>c.charCodeAt(0))
   const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))
   model44=morphology(...JSON.parse(await new Response(stream).text()),true)
 }
 return model44
}
import {status42} from './motor42'
import {universe} from './studio4'
const packs={
 Dominicana:'chin mangú manguses mangús chinola chinolas guagua guaguas motoconcho motoconchos pariguayo pariguaya tíguere tígueres zafacón zafacones yipeta yipetas quipe quipes bachata bachatero bachatera concho colmado guandul guandules habichuelas sancocho tostones yaniqueque dominicanismo chichigua chichiguas cachú un chin mamajuana',
 Caribe:'guagua guaguas boniato mofongo platanal malecón guarapo guayaba guayabera ron cañaveral batey yuca casabe areíto bohío taíno taína',
 México:'chamaco chamaca cuate chido platicar papalote apapacho jitomate pozole huarache',
 RíoPlatense:'vos tenés sos querés mirá vení mate gurí laburo pibe piba colectivo',
 Literario:'doquier aqueste aquende allende empero otrora hogaño inmarcesible arrebol inefable sempiterna penumbra',
 Histórico:'arcabucero adarve alabarda baluarte castellanía mesnada almenara broquel',
 Fantasía:'elfo elfa elfos elfas orco orcos nigromante trasgo dríade licántropo grimorio maná semidiós',
 CienciaFicción:'hiperespacio terraformación ciberespacio ciberimplante nanorrobot androide exoplaneta multiverso'
}
const defs={mangú:'Puré de plátano verde cocido, habitual en la cocina dominicana.',chin:'En República Dominicana, una cantidad pequeña.',guagua:'En el Caribe, autobús de transporte de pasajeros.',chinola:'Nombre dominicano del maracuyá.',zafacón:'Recipiente para depositar basura.',motoconcho:'Servicio de transporte de pasajeros en motocicleta.',tíguere:'En el habla dominicana, persona astuta o avispada, según el contexto.',yipeta:'En República Dominicana, vehículo todoterreno o deportivo utilitario.',oscuro:'Con poca luz o difícil de comprender.',crepúsculo:'Claridad anterior al amanecer o posterior a la puesta del sol.',trama:'Conjunto de hechos relacionados que dan forma al relato.',elipsis:'Omisión narrativa de un intervalo o suceso.',analepsis:'Salto de la narración hacia un momento anterior.',prolepsis:'Anticipación de un acontecimiento posterior.',focalización:'Perspectiva desde la que se presenta la información del relato.',diégesis:'Mundo en el que ocurren los hechos narrados.'}
const opposites='oscuro claro|luz oscuridad|alegría tristeza|vida muerte|entrar salir|abrir cerrar|ruido silencio|ganar perder|amor odio|día noche|alto bajo|frío calor|antes después|llegar partir|fuerte débil|grande pequeño|lejos cerca|principio fin|verdad mentira|valiente cobarde|rápido lento|subir bajar|reír llorar|joven viejo|recordar olvidar|blanco negro|amistad enemistad|victoria derrota|esperanza desesperación|feliz triste|triste alegre|bueno malo|hermoso feo'.split('|').map(s=>s.split(' '))
const tokenize=s=>String(s||'').toLocaleLowerCase('es').match(/[\p{L}\p{M}]+/gu)||[]
const forms={ser:'soy eres es somos sois son',estar:'estoy estás está estamos estáis están',ir:'voy vas va vamos vais van',haber:'he has ha hemos habéis han',tener:'tengo tienes tiene tenemos tenéis tienen',decir:'digo dices dice decimos decís dicen',hacer:'hago haces hace hacemos hacéis hacen',ver:'veo ves ve vemos veis ven',venir:'vengo vienes viene venimos venís vienen',poder:'puedo puedes puede podemos podéis pueden'}
function conjugate(w){
 if(Object.hasOwn(forms,w))return forms[w]
 if(!'hablar amar andar caminar cantar dibujar pensar mirar narrar contar escribir abrir leer correr comer beber vivir partir subir trabajar saltar soñar callar esperar observar crear temer romper dormir sentir describir escuchar buscar'.split(' ').includes(w))return ''
 const a=w.slice(0,-2),v=w.at(-2)
 return (v==='a'?'o as a amos áis an':v==='e'?'o es e emos éis en':'o es e imos ís en').split(' ').map((s,i)=>((i===3||i===4)?a:({pens:'piens',cont:'cuent',soñ:'sueñ',dorm:'duerm',sent:'sient'}[a]||a))+s).join(' ')
}
const modes=['Literario','Ortográfico','Gramatical','Editorial','Diálogos','Personalizado']
function enabled(b,k){return b.packs41?.[k]??(['','Dominicana','','México','RíoPlatense','RíoPlatense','Caribe','Caribe'][b.style4?.locale]===k)}
export function extraTerms(b){
 return ['vámonos','dámelo','dímelo','dígaselo','dáselo','cuéntamelo','explícamelo','déjame','déjalo','entérate',...Object.keys(packs).filter(k=>enabled(b,k)).flatMap(k=>tokenize(packs[k])),...tokenize(b.author41),...tokenize(b.gloss41?.map?.(x=>x.term)?.join(' '))]
}
export function lexPanel({b,db,save,request,chapterText,reviewChapter},range){
 document.getElementById('lex41')?.remove()
 const box=document.createElement('section')
 box.id='lex41';box.setAttribute('aria-label','Recursos lingüísticos')
 box.innerHTML='<button type="button" id="closeLex">Cerrar ×</button><h3>Recursos lingüísticos</h3><small>Tesauro en español</small><div class="lexEngine43"><b>LanguageTool</b><p role="status">Consultando el motor local…</p><button type="button" id="manage42">Abrir corrección avanzada</button><button type="button" hidden id="checkLex43">Revisar capítulo</button></div><form><label>Palabra<input maxlength="70" id="w41"></label><button class="primary">Consultar</button></form><p id="count41"></p><section id="lexOut"></section><details><summary>Diccionarios y revisión</summary><label>Perfil<select id="mode41"></select></label><div id="rules41"></div><div id="packs41"></div><label>Autor · este equipo<textarea id="author41"></textarea></label><label>Saga o universo<textarea id="saga41"></textarea></label><label>Novela<textarea id="book41"></textarea></label><label>Glosario · una entrada por línea (término = definición)<textarea id="defs41"></textarea></label><label>Fragmentos protegidos · uno por línea<textarea id="skip41"></textarea></label><button type="button" id="apply41">Guardar preferencias</button><p id="msg41" role="status"></p></details>'
 document.body.append(box);localize(box)
 const q=s=>box.querySelector(s),out=q('#lexOut')
 // Consultar el motor privado existente. Solo el instalador de Corrección
 // avanzada descarga componentes, tras una acción explícita del usuario.
 const manage=q('#manage42'),check=q('#checkLex43'),state=q('.lexEngine43 p')
 async function refresh(){
   if(!box.isConnected)return
   try{
     const s=await status42(request)
     if(!box.isConnected)return
     if(typeof s?.Installed!=='boolean')throw Error()
     state.textContent=s.Busy?(s.Phase||'Motor ocupado…'):!s.Installed?'Sin instalar. Los sinónimos funcionan sin descargar el motor.':
       !s.Enabled?'Instalado · Desactivado':s.Live?'Activo · Revisión al escribir':'Activo · Revisión manual'
     manage.textContent=s.Busy?'Ver progreso':!s.Installed?'Descargar LanguageTool y Java…':s.Enabled?'Configurar LanguageTool':'Activar LanguageTool…'
     state.textContent=tr(state.textContent)
     manage.textContent=tr(manage.textContent)
     check.hidden=b.style4?.locale>=8||!s.Installed||!s.Enabled||s.Busy||!reviewChapter||!document.querySelector('#text')
     if(s.Busy)setTimeout(refresh,1000)
   }catch{state.textContent='Estado no disponible. Los sinónimos siguen disponibles.'}
 }
 manage.onclick=()=>{
   document.dispatchEvent(new Event('openMotor42'))
   const dialog=document.querySelector('#motor42')?.closest('dialog')
   dialog?.addEventListener('close',refresh,{once:true})
 }
 check.onclick=()=>{box.remove();reviewChapter()}
 refresh()
 q('#closeLex').onclick=()=>box.remove()
 const input=q('#w41'),orig=range?.toString()||''
 input.value=orig.slice(0,70)
 let id=0
 const title=(s)=>{const p=document.createElement('p');p.textContent=tr(s);out.append(p)}
 async function search(){
 const w=cleanTerm(input.value),seq=++id
 out.replaceChildren();if(!w)return
 const count=s=>tokenize(s).filter(x=>x===w).length
 q('#count41').textContent=tr('Capítulo')+': '+count(chapterText(b.lists[0][b.index]))+' · '+tr('Novela')+': '+b.lists[0].reduce((n,c)=>n+count(chapterText(c)),0)
 const def=b.gloss41?.find(x=>x.term.toLowerCase()===w)?.def
 if(def||Object.hasOwn(defs,w))title(def||defs[w])
 const verbs=conjugate(w)
 if(verbs)title('Presente de indicativo · '+verbs.split(' ').join(' · '))
 const choices=(label,list)=>{
 title(label)
 for(const v of new Set(list)){
 if(!v||v.toLowerCase()===w)continue
 const t=document.createElement('button');t.textContent=v;t.type='button'
 t.onclick=()=>{
 if(!orig||w!==cleanTerm(orig)){input.value=v;search();return}
 const start=orig.search(/[\p{L}\p{N}]/u),tail=orig.match(/[\p{P}\s]+$/u)?.[0]||''
 if(start<0)return
 const ed=document.querySelector('#text')
 if(!ed?.contains(range.commonAncestorContainer)||range.toString()!==orig){title('Vuelve a seleccionar la palabra.');return}
 const fix=orig.slice(0,start)+(orig===orig.toUpperCase()?v.toUpperCase():orig[start]===orig[start].toUpperCase()?v[0].toUpperCase()+v.slice(1):v)+tail
 ed.focus();const sel=getSelection();sel.removeAllRanges();sel.addRange(range)
 if(document.execCommand('insertText',false,fix))box.remove();else title('No se pudo reemplazar la selección.')
 }
 out.append(t)
 }
 }
 const ant=opposites.filter(p=>p.includes(w)).flat().filter(x=>x!==w)
 if(ant.length)choices('Antónimos',ant)
 try{
 const result=await lookupTerm(w,word=>request('thesaurus41',{word}),spanishRoots)
 if(seq!==id||!box.isConnected)return
 if(result.root)title(tr('Forma base')+' · '+result.root)
 if(orig&&w===cleanTerm(orig)&&result.exact.length)title('Pulsa una alternativa para sustituir «'+orig+'».')
 if(result.exact.length)choices(result.root?'Formas sugeridas · comprueba el contexto':'Sinónimos y términos relacionados',result.exact)
 if(result.base)title(tr('Para consultar')+' · '+[...new Set(result.base)].join(' · '))
 if(!result.exact.length&&!result.base)title('No hay sinónimos registrados para esta forma. Prueba el infinitivo o el singular.')
 }catch{title('Tesauro no disponible.')}
 }
 q('form').onsubmit=e=>{e.preventDefault();search()}
 const world=universe(db,b)
 q('#author41').value=db.author41||''
 q('#saga41').value=world?.words||'';q('#saga41').disabled=!world
 if(!world)q('#saga41').placeholder='Crea un universo para compartir palabras.'
 q('#book41').value=(b.dictionary||[]).join('\n')
 q('#defs41').value=(b.gloss41||[]).map(v=>v.term+' = '+v.def).join('\n')
 q('#skip41').value=(b.protected41||[]).join('\n')
 modes.forEach(m=>q('#mode41').add(new Option(m)));q('#mode41').selectedIndex=b.mode41||0
 const cb=(p,k,v)=>{const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=v;l.append(c,' '+k);q(p).append(l);return c}
 const checks=Object.keys(packs).map(k=>[k,cb('#packs41',k,enabled(b,k))])
 const rules=['Ortografía','Gramática','Estilo','Consejos'].map((k,i)=>cb('#rules41',k,b.rules41?.[i]!==false))
 const mode=()=>q('#rules41').hidden=q('#mode41').selectedIndex!==5
 q('#mode41').onchange=mode;mode()
 q('#apply41').onclick=()=>{
 db.author41=q('#author41').value
 if(world)world.words=q('#saga41').value
 b.dictionary=q('#book41').value.split(/\n/).map(w=>w.trim()).filter(Boolean)
 b.protected41=q('#skip41').value.split(/\n/).map(w=>w.trim()).filter(Boolean)
 b.gloss41=q('#defs41').value.split(/\n/).map(s=>{const [term,...rest]=s.split('=');return {term:term.trim(),def:rest.join('=').trim()}}).filter(v=>v.term)
 b.packs41=Object.fromEntries(checks.map(([k,c])=>[k,c.checked]))
 b.mode41=q('#mode41').selectedIndex;b.rules41=rules.map(c=>c.checked)
 save();q('#msg41').textContent='Preferencias aplicadas.';search()
 }
 if(orig)search();else input.focus()
}

