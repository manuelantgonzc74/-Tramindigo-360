import {reader502} from './reader502'
import {foot47} from './notes47'
import {guide47,bundled47,getFont47} from './design47'
import {ebook47} from './ebook47'
import {lab, validLab} from "./lab46"
import {desk,validDesk} from "./desk45"
import {languages,setUI,tr,localize} from './ui44'
import {accessCatalog,chosenAccess,defaults,destinations} from './access502'
import {openAccess502} from './accessDialog502'
import {desktopUpdates501} from './desktop501'
import {workspace5,splitControls} from './workspace5'
function go5(i,type=0){
 if(!b.lists[type]?.[i])return
 page=type
 if(!page)b.index=i
 render();schedule()
 if(type)document.querySelector('.collection [data-a="edit'+i+'"]')?.click()
}
function desk5(){return workspace5({b,modal,d,esc,schedule,render,go:go5,page})}
import {openLiterary5} from './literary5'
import {liveCount,replaceRuns} from './manuscript532'
import {panel53,valid53} from './panel53'
// La selección se captura antes de que el diálogo reciba el foco.
function writer53(initial=0){
 const selection=page?'':selected37()?.toString().trim()||''
 const c=chap()
 closeMenus()
 panel53({b,c,d,modal,go:go5,chapterText,detailsFor,plain,count,daily,snapshot,schedule,restore:restoreDraft,diffWordsWithSpace,selection,initial,
  changes:proposal=>taller52({b,c,d,modal,esc,schedule,render,clean,snapshot,chapterText,daily,count,plain,request,diffWordsWithSpace,proposal})})
}
import {taller52} from './taller52'
import {openContinuity5} from './continuity5'
import {validContinuity5} from './continuityModel5.mjs'
import {research5,validResearch5} from './research5'
import {editorial5} from './editorial5'
import {recovery5} from './recovery5'
import {realms,worldTools5} from "./realms.js"
import {symbols} from "./symbols.js"
// Punto de entrada del editor. Coordina la novela activa, los menús, el estado de edición y la
// persistencia.
// Para seguir una escritura desde el teclado hasta el disco, empieza por schedule, flush y
// request.
import {panel42} from './motor42'
import {lexPanel} from './words41'
import {compact} from './archive41.mjs'
import {numberAt,heading,chapterDialog} from './numbering'
import {studio,validWorld,universe,writingMode,unmark} from './studio4'
function workspace4(){
 return studio({db,b,modal,d,esc,request,save,schedule,render,clean,validCollection,chapterText,flush,canSave:()=>!dirty&&!conflict&&!busy,openBook:(i,j)=>{
  d.close();db.id=i;b=db.books[i];if(j!=null)b.index=j;page=0;render();schedule()
 }})
}
import {printBook as compileBook} from './print38.js'
import {organize,arrange,contextMenu} from './binder.js'
import {voiceNotes,recording} from "./voice.js"
import {sagaFor,mapBinCount,restoreMap} from './mapBin502'
import {planning,validPlan} from './planning'
import {diffWordsWithSpace} from 'diff'
import {applyPatterns,backgrounds} from "./patterns.js"
import {mountRuler,layout,indents} from "./ruler";
import {mountSheets,labelSheets} from './sheets471'
let stopRuler,stopSheets
// Alternar la vista sin regenerar el editor conserva el historial de deshacer.
function toggleSheets(){
 const editor=$('#text'),scroll=$('.manuscriptPane .scroll')
 if(!editor||!scroll)return
 const range=selected37()
 const reverse=backward471
 const caret=range?.cloneRange()
 caret?.collapse(reverse)
 const top=caret?.getBoundingClientRect().top
 const bounds=scroll.getBoundingClientRect()
 const anchor=top>=bounds.top&&top<bounds.bottom
 const fraction=scroll.scrollTop/Math.max(1,scroll.scrollHeight-scroll.clientHeight)
 b.sheets471=b.sheets471!==true
 stopSheets?.()
 stopSheets=b.sheets471?mountSheets(editor,b,clean):null
 const label=labelSheets(b.sheets471)
 for(const button of app.querySelectorAll('button[data-a=sheets471]')){
  button.title=label
  button.setAttribute('aria-label',label)
  button.lastChild.textContent=label
 }
 if(range){
  editor.focus({preventScroll:true})
  const sel=getSelection()
  if(reverse)sel.setBaseAndExtent(range.endContainer,range.endOffset,range.startContainer,range.startOffset)
  else{sel.removeAllRanges();sel.addRange(range)}
 }
 if(anchor)scroll.scrollTop+=caret.getBoundingClientRect().top-top
 else scroll.scrollTop=fraction*(scroll.scrollHeight-scroll.clientHeight)
 schedule()
}
import logo from "./icono.svg?raw";
import {version} from "./package.json";
import { review, attachReview, selectChapter } from "./revision";
import { SpellCheck } from "lucide";
const fonts = [
  "Lora",
  "Georgia",
  "Times New Roman",
  "Cambria",
  "Palatino Linotype",
  "Arial",
  "Calibri",
  "Segoe UI",
  "Verdana",
  "Courier New",
  "Consolas",
  "DM Sans Variable",
  ...bundled47,
];
const font = () => (fonts.includes(b.font) ? b.font : "Lora");
const fontStyle = () =>
  '<style>body{font-family:"' + font() + '",Georgia,serif}</style>';
import "@fontsource-variable/dm-sans";
import "@fontsource/lora/latin-400.css";
import "@fontsource/lora/latin-600.css";
import {
  createIcons,
  BookOpen,
  FolderPlus, PanelsTopLeft,
  Users,
  MapPin,
  StickyNote,
  Info, Volume2, Headphones, Palette, Mic,
  ChevronsUpDown,
  Plus,
  FileText,
  Target,
  Pencil,
  PanelLeft,
  ChevronRight,
  CloudCheck,
  Download,
  Bold, Ruler, SlidersHorizontal, ImagePlus, SquareDashed, AlignLeft, AlignCenter, AlignRight, AlignJustify,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Quote,
  Undo2,
  Redo2,
  NotebookPen,
  Minimize,
  Maximize,
  Ellipsis,
  Minus,
  ArrowUp,
  ArrowDown,
  PenLine,
  X,
  Book,
  Upload,
  Trash2,
  Archive,
} from "lucide";
const icons = {
  SpellCheck,
  BookOpen,
  FolderPlus, PanelsTopLeft,
  Users,
  MapPin,
  StickyNote,
  Info, Volume2, Headphones, Palette, Mic,
  ChevronsUpDown,
  Plus,
  FileText,
  Target,
  Pencil,
  PanelLeft,
  ChevronRight,
  CloudCheck,
  Download,
  Bold, Ruler, SlidersHorizontal, ImagePlus, SquareDashed, AlignLeft, AlignCenter, AlignRight, AlignJustify,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Quote,
  Undo2,
  Redo2,
  NotebookPen,
  Minimize,
  Maximize,
  Ellipsis,
  Minus,
  ArrowUp,
  ArrowDown,
  PenLine,
  X,
  Book,
  Upload,
  Trash2,
  Archive,
};
import purify from "dompurify";
import { showBanner,chooseBanner } from "./banners";
const $ = (s) => document.querySelector(s),
  app = $("#app"),
  d = $("dialog"),
  esc = (s) =>
    String(s ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;"),
  ic = (i) => '<i data-lucide="' + i + '"></i>';
const btn = (i, t, a, label = "") =>
  `<button title="${t}" aria-label="${t}" data-a="${a}">${ic(i)}${label}</button>`;
const names = ["Manuscrito", "Estructura", "Personajes", "Lugares", "Notas"],
  sym = ["BookOpen", "PanelsTopLeft", "Users", "MapPin", "StickyNote"];
const entry = (title, body = "", note = "") => ({ title, body, note });
const novel = (title) => ({
  title,
  goal: 60000,
  index: 0,
  lists: [[entry("Sin título")], [], [], [], []],
});
const legacyExample = novel("La última marea");
legacyExample.lists = [
  [
    entry(
      "El regreso",
      `<p>El mar seguía allí, como si no hubieran pasado quince años. Desde la ventanilla del autobús, Clara reconoció la curva del acantilado, las casas blancas aferradas a la ladera y, al fondo, la silueta solitaria del faro.</p><p>Había prometido no volver. Se lo había prometido a sí misma una tarde de septiembre, con una maleta demasiado grande y el corazón demasiado pequeño para tanto silencio.</p><p>—Última parada —anunció el conductor.</p><p>Clara bajó los escalones y el viento le revolvió el pelo. Olía a sal, a madera húmeda y a algo más que no supo nombrar. Quizá era eso lo que llamaban nostalgia.</p><p>En el bolsillo del abrigo llevaba la carta de su padre. La había leído tantas veces que el papel comenzaba a romperse por los dobleces. Apenas tres líneas, escritas con aquella letra inclinada que conocía tan bien.</p><p><em>Clara, hay cosas que solo se pueden contar frente al mar. Te espero en casa.</em></p><p>La carta había llegado tres días después del entierro.</p>`,
      "Clara vuelve al pueblo tras recibir una carta inesperada.",
    ),
    entry(
      "La casa vacía",
      "<p>La llave seguía debajo de la tercera maceta.</p>",
    ),
    entry("Cartas de sal"),
    entry("El farero"),
    entry("La tormenta"),
    entry("Bajo el agua"),
  ],
  [],
  [
    entry(
      "Clara Vidal",
      "Protagonista. Regresa al pueblo después de quince años.",
    ),
    entry("Tomás Vidal", "Padre de Clara. Fue el último guardián del faro."),
  ],
  [entry("El faro", "En lo alto del acantilado, a dos kilómetros del pueblo.")],
  [
    entry(
      "El misterio de la carta",
      "¿Quién envió la carta después del entierro?",
    ),
  ],
];
purify.addHook("uponSanitizeAttribute",(node,attr)=>{
 if(attr.attrName==="style")attr.keepAttr=/^(P|DIV|LI|H2|H3|BLOCKQUOTE)$/.test(node.nodeName)&&/^text-align:\s*(left|right|center|justify);?$/i.test(attr.attrValue.trim())
})
let db,
  b,
  page = 0,
  focus = false;
const list = () => b.lists[page === 1 ? 0 : page],
  chap = () => b.lists[0][b.index],
  paint = () => { createIcons({ icons });arrange(db,schedule);localize() },
  clean = (h) =>
    purify.sanitize(h, {
      ALLOWED_ATTR:["style"], ALLOW_DATA_ATTR:false, ALLOW_ARIA_ATTR:false, ALLOWED_TAGS: [
        "p",
        "div",
        "br",
        "strong",
        "b",
        "i",
        "em",
        "u",
        "h2",
        "h3",
        "blockquote",
        "ul",
        "ol",
        "li",
        "strike",
      ],
    });
const cachedText=new WeakMap()
// La caché se invalida al cambiar el HTML del capítulo. La identidad del objeto
// por sí sola no basta porque el editor modifica el capítulo en memoria.
function chapterText(c){
 const old=cachedText.get(c)
 if(old?.body===c.body)return old.text
 const text=plain(c.body)
 cachedText.set(c,{body:c.body,text})
 return text
}
function plain(h) {
  let el = document.createElement("div");
  el.innerHTML = clean(h).replace(/<(?:p|div|br|li|h2|h3|blockquote)(?: style="[^"]*")?>/g, "\n");
  return el.textContent.trim();
}
const count = (s) => s.match(/[\p{L}\p{N}]+/gu)?.length || 0;
import {drawGoal,editGoal,targetWords,progressText} from './chapterGoal'
function chapterGoal(c){editGoal({c,n:count(chapterText(c)),modal,esc})}
const counts = new WeakMap();
function stats() {
  let words = b.lists[0].map((x) => {
      let cached = counts.get(x);
      if (cached?.body !== x.body) {
        cached = { body: x.body, n: count(chapterText(x)) };
        counts.set(x, cached);
      }
      return cached.n;
    }),
    sum = words.reduce((a, v) => a + v, 0);
  if(!page)guide47(b,words);
  $("#progress").textContent =
    novelProgress(sum).toLocaleString("es-ES") +
    " / " +
    b.goal.toLocaleString("es-ES") +
    " "+tr("palabras");
  $(".goal progress").value = novelProgress(sum);
  if(b.goalBase!=null)$("#progress").textContent+=" · desde el reinicio";
  if (!page)
    $("#words").textContent =
      words[b.index] +
      " "+tr("palabras")+"  ·  " +
      Math.ceil(words[b.index] / 220) +
      " "+tr("min de lectura");
  if(!page)drawGoal($('#chapterGoal'),words[b.index],targetWords(chap()))
  return sum;
}
function save() {
  stats();
  schedule();
}
let revealTimer,screenEpoch=0
const exitFocus=document.createElement('button')
exitFocus.id='exitFocus'
exitFocus.dataset.a='focus'
exitFocus.textContent='Salir de concentración  ·  Esc'
exitFocus.hidden=true
document.body.append(exitFocus)
function revealExit(){
 if(!focus)return
 exitFocus.classList.add('shown')
 clearTimeout(revealTimer)
 revealTimer=setTimeout(()=>exitFocus.classList.remove('shown'),2400)
}
document.addEventListener('pointermove',e=>{if(focus&&e.clientY<64)revealExit()})
document.addEventListener('pointerdown',e=>{if(focus&&e.pointerType==='touch'&&e.clientY<64)revealExit()})
// En pantalla completa de WebView2 desplazamos solo el manuscrito. No
// capturamos el ratón ni modificamos su posición, el foco o la selección.
function wheelFocus53(e){
 if(!focus||e.defaultPrevented||!e.cancelable||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||
    e.deltaX||!e.deltaY||!(e.target instanceof Element))return
 const box=e.target.closest('.scroll')
 if(!box?.querySelector('#text')||e.target.closest('input,textarea,select,dialog,[role="dialog"]'))return
 // Conservar las unidades de la rueda y dejar el zoom y los gestos mixtos
 // al sistema. El navegador puede emitir eventos no cancelables en una ráfaga.
 const unit=e.deltaMode===WheelEvent.DOM_DELTA_PAGE?box.clientHeight:
   e.deltaMode===WheelEvent.DOM_DELTA_LINE?parseFloat(getComputedStyle($('#text')).lineHeight)||20:1
 e.preventDefault()
 box.scrollBy({top:e.deltaY*unit,behavior:'instant'})
}
function bindWheelFocus53(on){
 if(navigator.platform!=='Win32')return
 if(on)app.addEventListener('wheel',wheelFocus53,{passive:false})
 else app.removeEventListener('wheel',wheelFocus53)
}
async function windowMode(on){
 bindWheelFocus53(on)
 const id=++screenEpoch
 exitFocus.hidden=!on
 exitFocus.classList.remove('shown')
 if(on)revealExit()
 try{
  if(!await request('fullscreen',{on}))throw Error()
 }catch{
  if(id!==screenEpoch)return
  if(on){focus=false;app.classList.remove('focus');exitFocus.hidden=true;showRefs()}
  else {focus=true;app.classList.add('focus');exitFocus.hidden=false;revealExit()}
  bindWheelFocus53(focus)
  alert('No se pudo cambiar el modo de pantalla. Vuelve a pulsar F8.')
 }
}
function toggleFocus(){
 const editor=$('#text')
 if(!editor||d.open)return
 const selection=getSelection()
 const range=selection.rangeCount&&editor.contains(selection.anchorNode)&&editor.contains(selection.focusNode)?selection.getRangeAt(0).cloneRange():null
 const scroller=$('.scroll')
 const before=range?.getBoundingClientRect()
 const anchor=before?.height&&before.top>scroller.getBoundingClientRect().top&&before.top<innerHeight
 const fraction=scroller.scrollTop/Math.max(1,scroller.scrollHeight-scroller.clientHeight)
 focus=!focus
 closeMenus()
 document.body.classList.remove('toggle')
 app.classList.toggle('focus',focus)
 showRefs()
 const change=windowMode(focus),epoch=screenEpoch
 editor.focus({preventScroll:true})
 if(range){selection.removeAllRanges();selection.addRange(range)}
 function align(){
  if(epoch!==screenEpoch||!editor.isConnected)return
  if(anchor)scroller.scrollTop+=range.getBoundingClientRect().top-Math.min(before.top,innerHeight-80)
  else scroller.scrollTop=fraction*(scroller.scrollHeight-scroller.clientHeight)
 }
 align()
 change.then(()=>requestAnimationFrame(align))
}

const planner=()=>planning({b,db,d,request,updateBin,btn,esc,modal,schedule,render,chapterText,count,openItem:(k,i)=>{page=k;if(!k)b.index=i;render();schedule();if(k)document.querySelector('[data-a="edit'+i+'"]')?.click()}})
// La interfaz pertenece al perfil de este equipo. El diccionario viaja en
// style4 con cada novela y conserva los códigos regionales de archivos antiguos.
function languageSettings(){
 const variants=['Español general','Español dominicano','Español de España','Español mexicano','Argentina','Uruguay','Cuba','Puerto Rico','English (US)','Français','Português (Brasil)']
 const note=tr('Local y sin conexión. El tesauro, la gramática y el estilo son de español. Algunas herramientas avanzadas siguen en español.')
 modal(tr('Idioma y diccionario'),'<label>'+tr('Idioma de la interfaz')+'<select id="ui44"></select></label><label>'+tr('Diccionario de esta novela')+'<select id="dict44"></select></label><p>'+note+'</p>',()=>{
   db.ui44=$('#ui44').selectedIndex
   b.style4={...b.style4,locale:$('#dict44').selectedIndex}
 })
 for(const [id,values,current] of [['#ui44',languages,db.ui44],['#dict44',variants,b.style4?.locale]]){
   $(id).replaceChildren(...values.map(label=>new Option(label)))
   $(id).selectedIndex=Number.isInteger(current)&&values[current]?current:0
 }
}
function render() {
  setUI(db.ui44)
  document.getElementById('lex41')?.remove()
  stopSheets?.();stopSheets=null
  stopRuler?.();
  if(!focus&&!exitFocus.hidden)windowMode(false)
  updateAppearance()
  document.documentElement.classList.toggle("night", !!db.dark);
  let x = chap();
  app.className = focus ? "focus" : "";
  app.innerHTML = `<aside><button class="brand" title="Acerca de Tramíndigo" data-a="about">${logo} Tramíndigo</button>
<div class="coverFrame"><button class="cover" title="Mis novelas" data-a="books"><canvas width="600" height="270"></canvas><span>${esc(b.title)}</span>${ic("ChevronsUpDown")}</button>${btn("ImagePlus","Cambiar imagen de la novela","banner")}</div>
<nav>${shortcutButtons('side')}</nav>
${btn('SlidersHorizontal','Personalizar accesos','sideAccess502','Personalizar accesos')}
<section><small>CAPÍTULOS</small><div class="planTools">${btn("PanelsTopLeft","Pizarra de capítulos","cork")}${btn("FolderPlus","Nueva carpeta","folderAdd")}${btn("Plus","Nuevo capítulo","new")}</div></section>
<div class="chapters">${planner().rail()}</div>
<button class="bin38" data-a="trash37">${ic("Trash2")} Papelera <small>${binCount()}</small></button>
<div class="goal"><section>${ic("Target")} Objetivo de escritura ${btn("Pencil", "Editar objetivo", "goal")}</section><progress max="${b.goal}"></progress><div id="progress"></div></div></aside>
<main>${menuBar()}${ribbon()}<header>${btn("PanelLeft", "Mostrar u ocultar menú", "menu")}<b>${tr(names[page])}</b> ${!page ? ic("ChevronRight") + "<span>"+tr("Capítulo")+" " + numberAt(chap(),b.index) + "</span>" : ""}<div class="space"></div>${!page ? btn("StickyNote","Notas de la novela","notes341","Notas")+btn("PanelRight", "Panel de consulta", "refs") : ""}<div id="slot"></div>${btn("Download", "Exportar", "export", "Exportar")}</header>
${
  !page
    ? `<div class="tools">${focus ? btn("SpellCheck", "Revisar capítulo", "review") : ""}<select title="Estilo de párrafo"><option value="p">Texto normal</option><option value="h2">Título</option><option value="h3">Subtítulo</option></select><select id="fontChoice" title="Fuente del manuscrito" aria-label="Fuente del manuscrito">${fonts.map((f) => "<option " + (font() === f ? "selected" : "") + ">" + f + "</option>").join("")}</select><hr><button type="button" data-a="symbols" title="Insertar símbolo" aria-label="Insertar símbolo">Ω</button>${btn("SquareDashed","Seleccionar todo","selectChapter")}${[["Bold", "Negrita"], ["Italic", "Cursiva"], ["Underline", "Subrayado"], ["Strikethrough", "Tachado"], null, ["AlignLeft","Alinear a la izquierda","justifyLeft"],["AlignCenter","Centrar","justifyCenter"],["AlignRight","Alinear a la derecha","justifyRight"],["AlignJustify","Justificar","justifyFull"],null,["List", "Viñetas", "insertUnorderedList"], ["ListOrdered", "Lista numerada", "insertOrderedList"], ["Quote", "Cita", "quote"], null, ["Undo2", "Deshacer", "undo"], ["Redo2", "Rehacer", "redo"]].map((a) => (a ? btn(a[0], a[1], "fmt" + (a[2] || a[0])) : "<hr>")).join("")}<div class="space"></div>${btn("NotebookPen", "Notas del capítulo", "note")}${btn(focus ? "Minimize" : "Maximize", "Modo concentración", "focus")}</div>
<div class="manuscriptPane"><div class="scroll"><article><section><small>${tr("CAPÍTULO")} ${numberAt(chap(),b.index)}</small><button id="chapterGoal" data-a="goalChapter">${ic("Target")}<span></span><progress hidden aria-label="Progreso del capítulo"></progress></button>${btn("Ellipsis", "Opciones del capítulo", "edit" + b.index)}</section><h1 contenteditable="plaintext-only">${x.title === "Sin título" ? "" : esc(x.title)}</h1><div id="text" contenteditable="true" spellcheck="true">${clean(x.body)}</div></article></div></div>
<footer><button data-a="diary" id="today"></button><span id="words"></span><button type="button" id="guide47" data-a="guide47" hidden></button><button class="check" data-a="review" title="Ortografía, gramática y estilo (F7)">${ic("SpellCheck")} Revisar</button><div class="space"></div>${btn("Minus", "Reducir tamaño", "minus")}<span id="zoom">${db.zoom || 100}%</span>${btn("Plus", "Aumentar tamaño", "plus")}</footer>`
    : `<div class="scroll"><div class="collection"><section><h1>${names[page]}</h1>${btn("Plus", "Añadir", "add", "Añadir")}</section>${page === 1 ? '<button data-a="plot">✎ &nbsp; Sinopsis y planificación</button><p>' + esc(b.plot) + "</p>" : ""}${list()
        .map(
          (v, i) =>
            `<div class="card"><section><button data-a="edit${i}">${page===2&&portraitOK(v.portrait510)?'<img class="castThumb510" alt="" src="'+v.portrait510+'">':''}${page === 1 ? numberAt(v,i) + ". " : ""}${esc(v.title)}</button>${i ? btn("ArrowUp", "Subir", "up" + i) : ""}${i < list().length - 1 ? btn("ArrowDown", "Bajar", "down" + i) : ""}${page === 1 ? btn("PenLine", "Escribir", "chap" + i) : ""}</section><p>${esc(page === 1 ? (v.synopsis??v.note) : v.body)}</p>${page===4?'<div class="pictures" data-gallery="'+i+'"></div>':''}</div>`,
        )
        .join("")}</div></div>`
}</main>`;
  activeSide()
  $('.chapters [data-a="chap'+b.index+'"]').className="current"
  planner().mount(page)
  desk5().mount()
  bindBinMenu($(".bin38"))
  const shared=universe(db,b)
  Object.defineProperty(b,'author41',{configurable:true,enumerable:false,get:()=>db.author41||''})
  Object.defineProperty(b,"sharedTerms4" ,{configurable:true,enumerable:false,get:()=>[String(shared?.words||''),...(shared?.cards||[]).map(c=>c.name+' '+(c.aliases||''))].join(' ').match(/[\p{L}\p{M}]+/gu)||[]})
  organize({chapterGoal,addChapter,b,modal,esc,render,save,folder:planner().folder,entry,chapterText,count})
  $("#slot").append(status);
  showBanner($(".cover canvas"),b.banner);
  paint();
  stats();
  tick();
  showRefs();
  if (!page) {
    $("#text").style.fontSize = (db.zoom || 100) * 0.19 + "px";
    if(bundled47.includes(font()))getFont47(font(),request).catch(()=>console.warn("Fuente no disponible"));
    $("#text").oninput = (e) => {
      let before = counts.get(x)?.n || 0;
      x.body = e.target.innerHTML;
      // Evitar analizar de nuevo todo el HTML en cada pulsación. Si cambia
      // desde otra operación, stats() invalida la entrada por su contenido.
      counts.set(x,{body:x.body,n:liveCount(e.target,count)})
      if(db.keySound && !e.isComposing && e.isTrusted){
        const kind={insertText:e.data===" "?"space":"key",insertParagraph:"return",insertLineBreak:"return",deleteContentBackward:"erase",deleteContentForward:"erase"}[e.inputType]
        if(kind)playKey(kind,db.keyVolume??32,db.keyProfile,db.keyBell)
      }
      if(db.typewriter && e.inputType){

        const sel=getSelection()
        if(sel.rangeCount){const rect=sel.getRangeAt(0).getBoundingClientRect(),scroll=$('.scroll'),bounds=scroll.getBoundingClientRect()
        if(rect.height)scroll.scrollTop+=rect.top-bounds.top-bounds.height/2}
      }
      const sum=stats()
      const delta=counts.get(x).n-before
      record(delta)
      checkVictory(delta,sum)
      tick();
      schedule();
    };
    writingMode($("#text"),db,b,c=>workspace4().card(c))
    stopRuler=mountRuler($("#text"),x,db,save)
    attachReview({lex:r=>vocabulary43(r),sendAtlas:t=>planner().mind(t),editor:$("#text"), book:b, modal, esc, btn, save, request});
    $("#text").onpaste = (e) => {
      e.preventDefault();
      document.execCommand(
        "insertText",
        false,
        e.clipboardData.getData("text/plain"),
      );
    };
    $("h1").onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        $("#text").focus();
      }
    };
    $("h1").oninput = (e) => {
      x.title = e.target.textContent.trim() || "Sin título";
      $('.chapters .current span').textContent = (b.folders?.length||b.lists[0].some(c=>c.number401) ? numberAt(x,b.index)+'. ' : '')+x.title;
      save();
    };
    $("#text").style.fontFamily = '"' + font() + '", Georgia, serif';
    if(b.sheets471===true)stopSheets=mountSheets($("#text"),b,clean)
    $("#fontChoice").onchange = (e) => {
      b.font = e.target.value;
    if(bundled47.includes(font()))getFont47(font(),request).catch(()=>console.warn("Fuente no disponible"));
      $("#text").style.fontFamily = '"' + font() + '", Georgia, serif';
      save();
    };
    $("select").onchange = (e) => {
      $("#text").focus();
      document.execCommand("formatBlock", false, e.target.value);
    };
  }
}
function modal(title, html, fn) {
  d.innerHTML = `<section><h2>${tr(title)}</h2>${btn("X", "Cerrar", "close")}</section><form>${html}${fn ? '<button class="primary" type="submit">Guardar</button>' : ""}</form>`;
  d.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    const chapter = chap(),
      y = $(".scroll").scrollTop;
    if(!fn)return;
    fn();
    d.close();
    render();
    if (chap() === chapter) $(".scroll").scrollTop = y;
    save();
  };
  paint();
  d.showModal();
}
const field = (v) =>
    '<input required pattern=".*\\S.*" placeholder="Título" value="' +
    esc(v) +
    '">',
  area = (v) =>
    '<textarea placeholder="Escribe aquí…">' + esc(v) + "</textarea>",
  val = () => $("dialog input").value.trim(),
  body = () => $("dialog textarea").value;
function addChapter(current,folder,after) {
  chapterDialog({b,modal,esc,entry,onSelect:()=>{page=0}},current,folder,after)
}
document.onmousedown = (e) => {
  if(!page&&!d.open)rememberSelection();
  if (e.target.closest('[data-a^="fmt"],[data-a=assistant],[data-a=symbols]'))
    e.preventDefault();
};
document.onclick = async (e) => {
  if (
    document.body.classList.contains("toggle") &&
    !e.target.closest("aside,dialog") &&
    innerWidth <= 920
  ) {
    document.body.classList.remove("toggle");
    return;
  }
  let a = e.target.closest("button")?.dataset.a;
  if (!a) return;
  e.preventDefault();
  let i = Number(a.match(/\d+$/)?.[0]),
    x = chap(),
    l = list();
  if(a==='access502'||a==='sideAccess502'||a==='ribbonAccess502'){
   const tab=a==='ribbonAccess502'?'tab37'+(ribbonIndex||0):'side'
   const tools=accessCatalog(menuGroups(0))
   openAccess502({dialog:d,catalog:[...tools.values()],groups:destinations,chosen:chosenAccess(db,tools),defaults,tab,tr,ic,apply(next){
    db.access502=next
    // El panel ya incorpora el orden de arrastre. Quitar solo ese orden
    // evita que se imponga de nuevo al reordenar o restaurar una pestaña.
    for(const {id} of destinations)if(db.toolbar38)delete db.toolbar38[id]
    refreshShortcuts()
    paint()
    schedule('profile502')
   }})
   paint()
   return
  }
  if(a==='reader502'||a==='aloud502'){
   const selection=!page?selected37()?.toString().trim():''
   return reader502({b,d,chapterText,selection,request,aloud:a==='aloud502'})
  }
  if(a==='research5')return research5({b,d,modal,esc,schedule,render,go:i=>go5(i)})
  if(a==='editorial5')return editorial5({d,modal})
  if(a==='recovery5')return recovery5({b,request,modal,d,esc,schedule,clean,render,canSave:()=>!busy&&!dirty&&!conflict&&!fileBusy})
  if(a==='writer53')return writer53()
  if(a==='taller52')return taller52({b,c:chap(),d,modal,esc,schedule,render,clean,snapshot,chapterText,daily,count,plain,request,diffWordsWithSpace})
  if(a==='story5'||a==='matrix5')return openContinuity5({b,db,clean,snapshot,render,schedule,esc,modal,go:i=>go5(i),tab:a==='story5'?'story':'matrix'})
  if(a==='calendar5'||a==='magic5')return worldTools5(b,modal,d,schedule,a,db)
  if(a==='literary5')return openLiterary5({b,db,esc,modal,clean,schedule,go:i=>go5(i)})
  if(a==="tabs5")return desk5().browse()
  if(a==="batch5")return desk5().batch()
  if(a==="lab46")return lab({b,d,modal,esc,editor:page===0?$("#text"):null,range:selected37(),schedule,request,file:file4,files:files4,chapterText,pending:()=>dirty||busy||conflict})
  if(a==="desk45")return desk({b,d,modal,esc,chapterText,count,schedule,open:i=>{page=0;b.index=i;render();schedule()}})
  if(a==='language44')return languageSettings()
  if(a==='motor42')return openMotor42()
  if(a==='lex41')return vocabulary43()
  if(a==='health41'){
   const size=v=>new Blob([JSON.stringify(v)]).size/1048576
   const data=docData(),total=size(data),snap=size(data.books.map(x=>[x.pool41,x.snap4])),images=size(data.books.map(x=>[...(x.realms43||[]).flatMap(r=>r.maps.map(m=>m.src)),...x.lists[2].map(y=>y.portrait510),...x.lists[4].map(y=>y.photos),...[x.map37,...(x.maps41||[])].flatMap(m=>m?.nodes.map(n=>n.photo)||[])]))
   modal('Diagnóstico del proyecto','<p>'+data.books.length+' novela(s) · '+b.lists[0].length+' capítulos en la novela activa</p><p>Datos en memoria, sin audios: '+total.toFixed(2)+' MiB<br>Historial de versiones: '+snap.toFixed(2)+' MiB<br>Imágenes de notas y mapas: '+images.toFixed(2)+' MiB</p><p>Índice aproximado: '+Math.max(0,total-images).toFixed(2)+' de 96 MiB. Proyecto con audios: límite de 256 MiB. Las cifras pueden variar al codificar el archivo.</p><p>'+((total-images)>72||total>190?'Precaución: exporta una copia y revisa el historial. ':'')+(dirty?'Hay cambios pendientes de guardar.':'Sin cambios pendientes.')+'</p><p>Para gestionar las instantáneas usa Novela → Versiones y tareas.</p>')
   return
  }
  if(a==="goalChapter")return chapterGoal(chap())
  if(a==="number401")return addChapter(chap())
  if(a.startsWith('file4-'))return files4(a.slice(6))
  if(file4&&["restore37",'history','settings37','restore','import'].includes(a))return alert('Vuelve a la biblioteca desde Archivo para usar esta función. Para revisar el documento usa Novela > Versiones y tareas.')
  if(file4&&(a==="create"||a==="v3wizard")){await files4("home");if(file4)return}
  if(a.startsWith('studio4-'))return workspace4()[a.slice(8)]()
  if(a==="print38")return compileBook({b,modal,esc,chapterText,clean,request,schedule})
  if(a==="ebook47")return ebook47({b,modal,esc,chapterText,clean,schedule})
  if(a==="sheets471")return toggleSheets()
  if(a==="guide47")return modal("Guía de páginas",`<label>Palabras por página<select id="density47"><option value="0">Desactivada</option>${[200,250,275,300,350,400].map(n=>'<option '+(n===b.density47?'selected':'')+'>'+n+'</option>').join('')}</select></label><p>La barra inferior estima las páginas del capítulo y el total de la novela. Cada capítulo con texto comienza en página nueva. Consulta la cantidad maquetada en Compilar libro impreso.</p>`,()=>{b.density47=Number(d.querySelector('#density47').value)})
  if(a==='reset38'){
    if(confirm('¿Restablecer la posición de los menús, accesos, cinta y formato?')){
      delete db.toolbar38;render();schedule()
    }
    return
  }
  if(a==='ribbon37'){
    db.ribbon=!db.ribbon;render();schedule('profile502');return
  }
  if(a.startsWith('tab37')){
    ribbonIndex=Number(a.slice(5));$('.ribbon37').outerHTML=ribbon();paint();return
  }
  if(a==="voice373")return voiceNotes({book:b,chapter:chap(),modal,request,save,esc})
  if(a==='cork')return planner().cork()
  if(a==='folderAdd')return planner().folder()
  if(a==="realms")return realms(b,modal,d,schedule)
  if(a==='mind')return planner().mind()
  if(a==='tips')return planner().tips()
  if(a==="split37" ||a==="all37")return openDesk(a==="all37")
  if(a==="replace37")return replaceDialog()
  if(a==="edit37")return editChapters()
  if(a==="trash37")return trashDialog()
  if(a==="comment37")return commentDialog()
  if (a==="ambience") return ambient.open()
  if (a==="sounds") return soundDialog()
  if (a.startsWith("hear-")) return playCue(a.slice(5),Number($("#volume").value))
  if(a.startsWith("v3"))return help3(a)
  if (a === "about") return about();
  if (a === "assistant") return assistant();
  if (a === "theme") {
    db.dark = !db.dark;
    db.tone=db.dark?'night':(db.warm?'warm':'day')
    updateAppearance()
    document.documentElement.classList.toggle("night", db.dark);
    $(".bar").outerHTML = menuBar();
    refreshShortcuts();
    paint();
    tick();
    save();
    return;
  }
  if (a === "refs" || a==="notes341") {
    if(a==="notes341"){
     references=!references||refType!==4
     refType=4
    }else references=!references;
    showRefs();
    $(".bar").outerHTML = menuBar();
    refreshShortcuts();
    paint();
    tick();
    return;
  }
  if (a === "timer") return timerDialog();
  if (a === "pause") {
    const t = b.session;
    if (t.end) {
      t.left = Math.max(0, t.end - Date.now());
      t.end = 0;
    } else t.end = Date.now() + t.left;
    d.close();
    tick();
    save();
    return;
  }
  if (a === "stopTimer") {
    delete b.session;
    d.close();
    tick();
    save();
    return;
  }
  if (a === "diary") return diary();
  if(a==="foot47")return foot47({b,editor:$("#text"),range:selected37(),modal,d,esc,schedule})
  if(a==="symbols")return symbols($("#text"),selected37(),modal,d)
  if(a==="selectChapter")return selectChapter($("#text"))
  if (a === "find") return find();
  if (a.startsWith("hit")) return jump(i);
  if (a === "style32") return review({editor:$("#text"),book:b,modal,esc,btn,save,request,filter:3});
  if (a === "review")
    return review({ editor: $("#text"), book: b, modal, esc, btn, save, request });
  if (a.startsWith("fmt")) {
    let cmd = a.slice(3);
    $("#text").focus();
    document.execCommand(
      cmd === "quote" ? "formatBlock" : cmd,
      false,
      cmd === "quote" ? "blockquote" : null,
    );
    return;
  }
  if (a === "history") return historyList();
  if (a.startsWith("version")) return showVersion(i);
  if (a.startsWith("recover")) {
    b = previous.books[i];
    b.title += " (recuperada)";
    db.id = db.books.push(b) - 1;
    page = 0;
  }
  if(a==="docx"||a==="epub"){
    try{publish(b,a,clean,font());d.close()}catch{alert("No se pudo exportar el manuscrito. Guarda una copia JSON.")}
    return
  }
  if(a==="pdf")return printBook(false)
  if (a === "backup") return backup();
  if(a==="settings37")return backupSettings()
  if(a==="updates37")return checkUpdates()
  if(a==="fullHistory37")return replaceLibrary(previous)
  if (a === "retry") {
    if(conflict)return recoverConflict()
    d.close();
    return flush();
  }
  if (a === "reload") return location.reload();
  if (a === "discard") {
    if (confirm("¿Salir y perder los cambios pendientes?")) request("exit");
    return;
  }
  if (a === "folder") return request("folder");
  if (a === "menu") {
    document.body.classList.toggle("toggle");
    return;
  }
  if (a === "close") return d.close();
  if (a === "dictionary") {
    const words = Array.isArray(b.dictionary) ? b.dictionary : [];
    return modal(
      "Diccionario de la novela",
      "<p>Escribe una palabra por línea. Estas palabras se omitirán en la revisión del capítulo.</p>" +
        area(words.join("\n")),
      () => {
        b.dictionary =
          body()
            .toLowerCase()
            .match(/\p{L}+/gu) || [];
      },
    );
  }
  if(a==="ruler"){db.ruler=db.ruler===false;render();save();return}
  if(a==="banner")return chooseBanner(b,d,modal,esc)
  if (a === "books")
    return modal(
      "Mis novelas",
      db.books
        .map((v, j) => btn("Book", "Abrir", "book" + j, esc(v.title)))
        .join("") +
        btn("Plus", "Crear novela", "create", "Nueva novela") +
        btn("Pencil", "Cambiar título", "rename", "Renombrar novela actual") +
        btn("Upload", "Importar", "import", "Restaurar desde copia") +
        btn("Archive", "Copia", "backup", "Descargar biblioteca") +
        btn("Undo2", "Historial", "history", "Historial de versiones") +
        btn(
          "SpellCheck",
          "Diccionario",
          "dictionary",
          "Diccionario de la novela",
        ) +
        btn("Book", "Carpeta", "folder", "Abrir carpeta de novelas"),
    );
  if(a==="create")return wizard('new')
  if(a==="colors35")return chooseColors()
  if(a==="patterns36")return backgrounds(db,modal,d,schedule)
  if (a === "rename")
    return modal(
      "Título de la novela",
      field(b.title),
      () => (b.title = val()),
    );
  if (a === "import"||a==="restore37") {
    let input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async () => {
      try {
        let v = JSON.parse(await input.files[0].text());
        const incoming=Array.isArray(v?.books)?v:{books:[v],id:0}
        if(!validCollection(incoming))throw Error()
        for(const n of incoming.books)for(const c of n.lists[0])c.body=clean(c.body)
        if(a==="restore37"){
          if(!Array.isArray(v.books))throw Error()
          return replaceLibrary(v)
        }
        if(!confirm("¿Añadir "+incoming.books.length+" novelas como copias?"))return
        db.id=db.books.length
        db.books.push(...incoming.books)
        b=db.books[db.id];page=0;d.close();render();save()
      } catch {
        alert("Copia no válida");
      }
    };
    input.click();
    return;
  }
  if (a.startsWith("book")) {
    db.id = i;
    b = db.books[i];
    page = 0;
  }
  if (a.startsWith("page")) {
    page = i;
    focus = false;
  }
  if (a.startsWith("chap")) {
    b.index = i;
    if(b.tabs5)b.lists[0][i].open5=true
    page = 0;
  }
  if (a === "goal") return goalDialog(false);
  if (a === "new" || (a === "add" && page === 1)) return addChapter();
  if (a === "note" || a === "plot")
    return modal(
      a === "note" ? "Notas del capítulo" : "Sinopsis y planificación",
      area(a === "note" ? x.note : b.plot),
      () => (a === "note" ? (x.note = body()) : (b.plot = body())),
    );
  if (a === "add" || a.startsWith("edit")) {
    let v = l[i] || entry(""),
      key = page < 2 ? "note" : "body";
    let commitPortrait
    modal(
      page < 2 ? "Capítulo y notas" : names[page],
      (page===2?pair('Nombre del personaje',field(v.title).replace('placeholder="Título"','placeholder="Nombre"'))+tools510+pair('Descripción general',area(v[key])):field(v.title)+area(v[key])) + (page<2?planner().chapterFields(v):'') + (page===2?profile(v):"")+
        (l[i] && (page >= 2 || l.length > 1)
          ? btn("Trash2", "Eliminar", "del" + i, "Eliminar")
          : ""),
      () => {
        v.title = val();
        v[key] = body();if(page<2)planner().readFields(v);if(page===2)v.traits=characterFields.map((_,k)=>pick("trait"+k))
        commitPortrait?.()
        if (!l[i]) l.push(v);
      },
    );
    if(page===2)commitPortrait=bindCharacter(d.querySelector('form'),v,l)
    return
  }
  if (a.startsWith("del")) {
    if(page<2&&l.length<2)return
    if(!confirm("¿Mover «"+l[i].title+"» a la papelera?"))return
    (b.trash??=[]).unshift({item:l[i],group:page<2?0:page,index:i,links:page===2?(b.relations||[]).filter(r=>r.a===l[i].uid||r.z===l[i].uid):[]})
    if(page===2&&l[i].uid)b.relations=b.relations?.filter(r=>r.a!==l[i].uid&&r.z!==l[i].uid)
    l.splice(i, 1);
    if (page < 2) b.index = Math.max(0, l.indexOf(x));
  }
  if (/^(up|down)/.test(a)) {
    l.splice(i + (a.startsWith("up") ? -1 : 1), 0, l.splice(i, 1)[0]);
    if (page === 1) b.index = l.indexOf(x);
  }
  if (a === "focus") return toggleFocus()
  if (a === "plus" || a === "minus") {
    db.zoom = Math.max(
      70,
      Math.min(170, (db.zoom || 100) + (a === "plus" ? 10 : -10)),
    );
    $("#text").style.fontSize = db.zoom * 0.19 + "px";
    $("#zoom").textContent = db.zoom + "%";
    save();
    return;
  }
  if (a === "export")
    return modal(
      "Exportar novela",
      btn("FileText", "PDF", "pdf", "Imprimir o guardar PDF") +
        btn("FileText", "Word", "docx", "Word (.docx)") + btn("BookOpen","EPUB","epub","Libro electrónico (.epub)") +
        btn("FileText", "Texto", "txt", "Manuscrito (.txt)") +
        btn(
          "BookOpen",
          "Con formato",
          "html",
          "Manuscrito con formato (.html)",
        ) +
        btn("Archive", "Copia", "json", "Copia completa (.json)"),
    );
  if (["txt", "html", "json"].includes(a)) {
    let html =
      '<meta charset="utf-8">' +
      fontStyle() +
      "<h1>" +
      esc(b.title) +
      "</h1>" +
      b.lists[0]
        .map((v,i) => "<h2>" + esc(heading(b,v,i)) + "</h2>" + layout(v,clean(v.body)))
        .join("");
    let link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([
        a === "json"
          ? JSON.stringify(b)
          : a === "html"
            ? html
            : plain(html.replace(/<\/(p|h1|h2|div|li)>|<br>/g, "\n\n")),
      ]),
    );
    link.download = b.title + "." + a;
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
    d.close();
    return;
  }
  d.close();
  document.body.classList.remove("toggle");
  render();
  save();
};
let file4='',home4=null,fileBusy=false,desktop4=false
function fileStatus(){
 document.title=file4?file4.split(/[\\/]/).pop()+' · Tramíndigo':'Tramíndigo'
 message(file4?'✓ .tramindigo':'✓ Guardado en el PC')
}
// Local appearance belongs to the profile. Do not put it in shared documents.
const appearance402=['ui44','author41','tone','dark','warm','palette','patterns','ribbon','toolbar38','access502',
 'zoom','typewriter','noMotion','keySound','keyProfile','keyVolume','keyBell','sounds']
// Guarda en la biblioteca la referencia para reanudar y una copia de las preferencias visuales del
// proyecto.
async function profile402(resume){
 const next={...home4,resume402:resume}
 for(const k of appearance402)next[k]=structuredClone(db[k])
 if(home4.resume402===resume&&appearance402.every(k=>JSON.stringify(next[k])===JSON.stringify(home4[k])))return
 const result=await request('save',{rev:revision,library:next})
 if(result.conflict)throw Error('409')
 if(!Number.isSafeInteger(result.rev))throw Error('profile')
 revision=result.rev
 home4=next
}
// Devuelve todos los libros del archivo abierto o solo el activo de la biblioteca. El índice se
// calcula dentro de esa selección y solo viajan las sagas vinculadas.
function docData(){
 const books=file4?db.books:[b]
 return {books,id:books.indexOf(b),sagas4:(db.sagas4||[]).filter(s=>books.some(n=>n.saga4===s.id))}
}
// Espera el guardado en curso y fuerza el último volcado. El error pending impide continuar con
// cambios sin guardar o en conflicto.
async function settleFile(){
 while(busy)await new Promise(r=>setTimeout(r,60))
 await flush()
 if(dirty||conflict||busy)throw Error('pending')
}
async function files4(op,index=-1,pass=''){
 if(fileBusy)return
 if(recording())return alert("Termina la grabación antes de cambiar de archivo.")
 if(op==='recent'){
  const paths=await request('docRecent')
  modal('Archivos recientes',paths.length?paths.map((v,i)=>'<button type="button" class="recent4" data-file="'+i+'">'+esc(v)+'</button>').join(''):'<p>Aún no has abierto archivos.</p>')
  d.querySelectorAll('[data-file]').forEach(el=>el.onclick=()=>{d.close();files4('open',+el.dataset.file)})
  return
 }
 fileBusy=true
 const prior=app.inert
 app.inert=true
 try{
  if(op==='as'&&file4){
   clearTimeout(timer);timer=null
   while(busy)await new Promise(r=>setTimeout(r,50))
  }else await settleFile()
  if(op==='save'&&file4){fileStatus();return}
  if(op==='home'){
   if(file4){
    await profile402(false);await request('docClose');file4='';db=home4;home4=null;b=db.books[db.id]
    page=0;focus=false;d.close();render();fileStatus()
   }
   return
  }
  const writing=op==='as'||op==='save'
  if(index===-1&&op!=='startup'&&op!=='unlock'){
   if(!await request('docPick',{save:writing,name:b.title}))return
  }
  const current=serial
  let data,path
  if(writing){
   data=docData()
   if(!validCollection(data))throw Error()
   const r=await request('docAs',{library:data})
   path=r.path
  }else{
   const details=await request('docChoose',{index,startup:op==='startup'})
   path=details.path
   if(details.encrypted&&op!=='unlock'){
    modal('Abrir proyecto cifrado','<label>Contraseña<input type="password" id="unlock4" autocomplete="off" required></label><p>Los audios de trabajo se extraen en la carpeta local del equipo.</p>',null)
    const form=d.querySelector('form')
    form.insertAdjacentHTML('beforeend','<button class="primary" type="submit">Abrir</button>')
    form.onsubmit=e=>{e.preventDefault();const key=$('#unlock4').value;d.close();files4('unlock',-1,key)}
    return
   }
   const read=await request('docRead',{pass})
   data=read.library
   if(!validCollection(data)||serial!==current)throw Error()
   for(const book of data.books)for(const chapter of book.lists[0])chapter.body=clean(chapter.body)
   data.books.forEach(compact)
   await request('docAttach',{path:read.hash,pass})
  }
  if(!path)throw Error()
  if(!file4)home4=db
  file4=path
  // Guardar como puede adelantarse al autoguardado del perfil. Conservar
  // los ajustes locales de la sesión, sin copiarlos al archivo compartido.
  const profile={...home4,books:[],sagas4:[]}
  for(const k of appearance402)profile[k]=db[k]
  db={...structuredClone(profile),books:structuredClone(data.books),sagas4:structuredClone(data.sagas4||[]),id:data.id}
  b=db.books[db.id];page=0;focus=false;dirty=false;clearTimeout(timer);timer=null
  d.close();render();fileStatus()
  try{await profile402(true)}catch{message('Proyecto abierto · No se guardó la sesión',true)}
 }catch(e){
  alert(e.message==='pending'?'Quedan cambios pendientes. Guarda una copia con Guardar como antes de continuar.':(op==='as'||op==='save')?'No se creó el archivo. Elige un nombre nuevo terminado en .tramindigo y comprueba los permisos y el espacio.':'No se pudo abrir el archivo. Comprueba su ubicación, integridad y contraseña.')
 }finally{fileBusy=false;app.inert=prior;if(dirty&&!timer&&!conflict)timer=setTimeout(flush,1200)}
}

let revision,
  dirty = false,
  busy = false,
  timer,
  conflict = false,
  serial = 0;
const status = document.createElement("button");
status.id = "sync";status.setAttribute("aria-live","polite");
document.body.append(status);
function message(text, error = false) {
  status.textContent = tr(text);
  status.classList.toggle("warning", error);
  status.title = file4||"Estado y opciones de guardado";
}
// Las acciones del editor llegan a plumaAPI. Sigue el recorrido en main_windows.go
// para WebView2 o en shell/preload.cjs y shell/main.cjs para Electron.
async function request(action, payload = {}) {
  if(action==="voiceDelete"&&home4?.books.some(n=>n.voices?.some(v=>v.key===payload.key)))return true
  return window.plumaAPI("PLUMA_TOKEN", action, payload);
}
window.closePluma = async () => {
  if(installing381||fileBusy)return
  if(updating&&!confirm("Hay una consulta o descarga en curso. ¿Salir y cancelarla?"))return
  if(recording()){alert("Detén y guarda la grabación antes de salir.");return}
  if (busy) {
    setTimeout(window.closePluma, 100);
    return;
  }
  if (dirty) await flush();
  if (!dirty) await request("exit");
  else options();
};
addEventListener("keydown", (e) => {
  if(desktop4&&(e.ctrlKey||e.metaKey)&&!d.open&&['s','o'].includes(e.key.toLowerCase())){
   e.preventDefault();files4(e.key.toLowerCase()==='o'?'open':e.shiftKey?'as':'save');return
  }
  if (e.key === "F7"  && !page && !d.open) {
    e.preventDefault();
    review({ editor: $("#text"), book: b, modal, esc, btn, save, request });
    return;
  }
  if (
    e.key === "F5" ||
    (e.ctrlKey && ["r", "s"].includes(e.key.toLowerCase()))
  ) {
    e.preventDefault();
    flush();
  }
});
addEventListener("dragover", (e) => e.preventDefault());
addEventListener("drop", (e) => e.preventDefault());
async function load() {
  const row = await request("load");
  revision = Number(row.rev);
  return row.content ? JSON.parse(row.content) : null;
}
// Cambiar solo los accesos no debe reescribir una novela externa ni rotar
// sus copias. Cualquier edición pendiente o posterior conserva el guardado completo.
let profileOnly502=false
function schedule(mode) {
  profileOnly502=!!file4&&mode==='profile502'&&(!dirty||profileOnly502)
  serial++;
  dirty = true;
  message("Guardando…");
  if (timer && !conflict) return;
  if (!conflict) timer = setTimeout(flush, Number.isInteger(db.seconds4)?Math.max(1,Math.min(30,db.seconds4))*1000:850);
  else message("Conflicto · Ver opciones", true);
}
// Una pulsación durante el guardado cambia serial. Al terminar la escritura,
// solo se limpia dirty si seguimos en la misma edición. De lo contrario se
// programa otro guardado para incluir lo que se escribió durante la espera.
// Durante una escritura en disco, schedule() puede haber dejado una nueva
// edición en espera. Respetar su intervalo y reprogramar solo si ya venció.
function finishSave(current){
  dirty = current !== serial;
  if (dirty && !timer) timer = setTimeout(flush, 150);
}
async function flush() {
  clearTimeout(timer);
  timer = null;
  if (!dirty || busy || conflict) return;
  busy = true;
  const current = serial;
  try {
    if(!validCollection(db))throw Error("Datos incompletos")
    if(file4){
      // El manuscrito y las preferencias se guardan por separado. Si solo falla
      // el perfil, el aviso debe distinguirlo de un fallo al escribir la novela.
      if(!profileOnly502)await request('docWrite',{library:docData()})
      try{await profile402(true)}catch{
        finishSave(current)
        message('Manuscrito guardado · No se guardó la apariencia',true)
        return
      }
      finishSave(current)
      if(!dirty)fileStatus()
      return
    }
    // La biblioteca usa la revisión que devolvió el núcleo. Un conflicto detiene
    // los reintentos automáticos para evitar sobrescribir cambios de otra sesión.
    const result = await request("save", { rev: revision, library: db });
    if(result.conflict)throw Error("409");if(!Number.isSafeInteger(result.rev))throw Error();
    revision = result.rev;
    finishSave(current)
    if(dirty)return
    if(result.copyFailed)message("Texto guardado · Falló la copia de seguridad",true)
    else message("✓ Guardado en el PC");
  } catch (e) {
    conflict = e.message === "409";
    message(
      file4?"Archivo sin guardar · Ver opciones":conflict ? "Conflicto · Ver opciones" : "Sin guardar · Ver opciones",
      true,
    );
  } finally {
    busy = false;
  }
}
function backup(){download("Biblioteca-Tramindigo-"+Date.now()+".json",JSON.stringify(db),"application/json")}
function options() {
  modal(
    "Guardado local",
    (file4?'<p class="recent4">'+esc(file4)+'</p>'+btn("Download","Guardar como…","file4-as","Guardar como"):'')+
    "<p>" +
      (dirty
        ? "Hay cambios pendientes. Comprueba el espacio en disco y descarga una copia antes de salir."
        : "Tus novelas están guardadas en este PC.") +
      "</p>" +
      btn(
        "SpellCheck",
        "Diccionario",
        "dictionary",
        "Diccionario de la novela",
      ) +
      btn("Book", "Carpeta", "folder", "Abrir carpeta de novelas") +
      btn("Archive", "Copia", "backup", "Descargar biblioteca") +
      (dirty
        ? btn("Undo2", "Reintentar", "retry", conflict?"Recuperar cambios como copias":"Reintentar") +
          btn("X", "Salir", "discard", "Salir sin guardar")
        : ""),
  );
}
status.onclick = options;
addEventListener("beforeunload", (e) => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = true;
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) flush();
});
addEventListener("online", flush);
addEventListener("pageshow", (e) => {
  if (e.persisted && !dirty) location.reload();
});
async function historyList() {
  try {
    const rows = await request("history");
    modal(
      "Historial",
      "<p>Selecciona una fecha para recuperar la novela elegida como copia independiente.</p>" +
        (rows
          .map((r) =>
            btn(
              "Book",
              "Ver versión",
              "version" + r.rev,
              new Date(r.created.replace(" ", "T") + "Z").toLocaleString("es"),
            ),
          )
          .join("") || "Aún no hay versiones anteriores."),
    );
  } catch {
    alert("No se pudo consultar el historial. Comprueba el disco.");
  }
}
let previous;
async function showVersion(rev) {
  try {
    previous = await request("version", { rev });
    modal(
      "Recuperar como copia",
      btn("Undo2","Restaurar todo","fullHistory37","Restaurar biblioteca y ajustes") + previous.books
        .map((v, j) => btn("Plus", "Recuperar", "recover" + j, esc(v.title)))
        .join(""),
    );
  } catch {
    alert("La versión no está disponible.");
  }
}
function printBook(word) {
  const content =
    '<html lang="es"><head><meta charset="utf-8"><title>' +
    esc(b.title) +
    "</title>" +
    fontStyle() +
    "</head><body><h1>" +
    esc(b.title) +
    "</h1>" +
    b.lists[0]
      .map((v,i) => "<h2>" + esc(heading(b,v,i)) + "</h2>" + layout(v,clean(v.body)))
      .join("") +
    "</body></html>";
  if (word) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob(["\ufeff", content], { type: "application/msword" }),
    );
    link.download = b.title + ".doc";
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  } else {
    const frame = document.createElement("iframe");
    frame.style.cssText = "position:fixed;left:-200vw;width:100vw;height:100vh";
    frame.onload = () => {
      frame.contentWindow.print();
      setTimeout(() => frame.remove(), 60000);
    };
    frame.srcdoc = content;
    document.body.append(frame);
  }
  d.close();
}
async function start() {
  try {
    let stored = await load();
    db = stored || (await firstLibrary());if(!validCollection(db))throw Error("Biblioteca incompleta")
    db.books.forEach(compact)
    b = db.books[db.id];
    render();
    await request("ready");
    if (!stored) schedule();
    else message("✓ Guardado en el PC");
    const info4=await request("projectInfo").catch(()=>null)
    desktop4=info4?.documents===true
    // La consulta no bloquea la carga de la biblioteca ni el primer dibujo.
    if(desktop4)void stableDesktop.init(db.auto373)
    // El escritorio paralelo usa otro diálogo y guarda referencias al libro
    // anterior. Posponer la apertura externa hasta terminar esa edición.
    if(desktop4){
     let polling=false,waiting=false
     const blocked=()=>fileBusy||busy||recording()||(d.open&&!$('#resume35'))||
       Array.from(document.querySelectorAll('dialog[open]')).some(el=>el!==d)
     setInterval(async()=>{
      if(polling||blocked())return
      polling=true
      try{
       waiting ||= await request('pending4').catch(()=>false)
       if(!waiting||blocked())return
       waiting=false
       d.close();await files4('startup')
      }finally{polling=false}
     },1500)
    }
    const last402=desktop4&&!info4?.startup&&db.resume402!==false
      ? (await request('docRecent').catch(()=>[]))?.[0] : null
    if(info4?.startup)await files4('startup')
    else if(info4?.unclean&&confirm('La sesión anterior se interrumpió. Se ha cargado el último guardado válido. ¿Consultar también el historial?'))await historyList()
    else if(typeof last402==='string'&&last402){
      const last=last402
      if(db.resume402&&db.welcome===false)await files4('open',0)
      else{
       wizard('start',false)
       const box=$('.resume35')
       if(db.resume402){
        box.querySelector('small').textContent='ÚLTIMO ARCHIVO'
        box.querySelector('b').textContent=last.split(/[\\/]/).pop()
        $('#resume35').onclick=()=>{d.close();files4('open',0)}
        const home=document.createElement('button')
        home.type='button';home.textContent='Biblioteca'
        home.onclick=()=>{d.close();db.resume402=false;schedule()}
        box.after(home)
       }else{
        const recent=document.createElement('button')
        recent.type='button';recent.textContent='Reabrir último archivo · '+last.split(/[\\/]/).pop()
        recent.onclick=()=>{d.close();files4('open',0)}
        box.after(recent)
       }
      }
    }
    else if(db.welcome!==false)wizard("start",!stored&&db.books.length===1)
    else if(db.tips!==false)planner().toast()
  } catch {
    app.innerHTML = '<div class="rescue"><h1>Biblioteca no disponible</h1><p>Copia la carpeta de datos antes de restaurar. Si el archivo principal está dañado, se conservará el original y se recuperará la última versión legible del historial.</p><button id="folderRecovery">Abrir carpeta</button><button id="repair">Restaurar desde historial</button></div>'
    $('#folderRecovery').onclick=()=>request('folder')
    $('#repair').onclick=async()=>{
      if(!confirm('¿Restaurar la última versión legible del historial?'))return
      try{await request('repair');await start()}catch{alert('No se ha restaurado. Comprueba la carpeta, el espacio en disco y las copias externas.')}
    }
  }
}
async function boot() {
  for (let i = 0; i < 100 && !window.plumaAPI; i++)
    await new Promise((r) => setTimeout(r, 30));
  // No bloquear la recuperación si falla la lectura de la biblioteca.
  try { await start() } finally {
    document.querySelector('#splash45')?.remove()
  }
}
import {
  Sun,
  Moon,
  Timer,
  Search,
  PanelRight,
  ChartColumn,
  ChevronDown,
} from "lucide";
Object.assign(icons, {
  Sun,
  Moon,
  Timer,
  Search,
  PanelRight,
  ChartColumn,
  ChevronDown,
});
let references = false,
  refType = 0;
const day = (offset = 0) => {
  const now = new Date();
  now.setDate(now.getDate() + offset);
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].join("-");
};
const daily = (n = 0) => Number(b.days?.[day(n)]) || 0;
const target = () => Number(b.dailyGoal) || 500;
function record(delta) {
  if (!delta) return;
  if (!b.days || typeof b.days !== "object" || Array.isArray(b.days))
    b.days = {};
  b.days[day()] = daily() + delta;
  if (b.session?.end > Date.now()) b.session.words += delta;
}
var ribbonIndex
function activeSide(){
 const current=$('aside nav [data-a="page'+page+'"]')
 current?.classList.add('active')
 current?.setAttribute('aria-current','page')
}
function shortcutButtons(id){
 const tools=accessCatalog(menuGroups(page))
 const actions=chosenAccess(db,tools)[id]
 return actions.map(action=>{
  const item=tools.get(action)
  if(!item)return ''
  const title=esc(item.label)
  return btn(item.icon,title,action,id==='side'?title:esc(item.short))
 }).join('')
}
// Sustituir solo los accesos conserva el editor, Deshacer y la posición del texto.
function refreshShortcuts(){
 $('aside nav').innerHTML=shortcutButtons('side')
 activeSide()
 const strip=$('.ribbon37')
 if(strip)strip.outerHTML=ribbon()
}
function ribbon(){
 if(!db.ribbon)return ''
 const active=ribbonIndex||0
 const tabs=destinations.slice(1).map(({id,label},i)=>'<button aria-pressed="'+(i===active)+'" data-a="'+id+'">'+label+'</button>').join('')
 const tools=shortcutButtons('tab37'+active)
 return '<div class="ribbon37"><div>'+tabs+btn('SlidersHorizontal','Personalizar accesos','ribbonAccess502')+btn('X','Ocultar cinta','ribbon37')+'</div><div>'+(tools||btn('Plus','Personalizar accesos','ribbonAccess502','Personalizar accesos'))+'</div></div>'
}
// En el panel se muestran todas las órdenes. Al navegar se respetan las
// mismas condiciones de visibilidad que en Archivo, Novela, Vista y Ayuda.
function menuGroups(page){
 const groups=[]
 const group=(label,items)=>groups.push([label,items.filter(Boolean)])
    group("Archivo", [
      ["file4-open","Abrir .tramindigo","BookOpen"],
      ["file4-save","Guardar","Archive"],
      ["file4-as","Guardar como…","Download"],
      ["editorial5","Verificar EPUB y calcular lomo","BookOpen"],
      ["recovery5","Recuperar versión anterior","Undo2"],
      ["file4-recent","Recientes","Timer"],
      ...(file4?[["file4-home","Volver a la biblioteca","Book"]]:[]),
      ["studio4-projects","Proyectos .tramindigo","Archive"],
      ["books", "Mis novelas", "BookOpen"],
      ["create", "Nueva novela", "Plus"],
      ["v3wizard","Creación guiada","NotebookPen"],
      ["rename", "Renombrar novela", "Pencil"],
      ["export", "Exportar", "Download"],
      ["print38","Compilar libro impreso","BookOpen"],
      ["ebook47","Editar eBook · Kindle","BookOpen"],
      ["backup", "Copia de la biblioteca", "Archive"],
      ["import", "Importar novelas", "Upload"],
      ["restore37","Restaurar biblioteca completa","Undo2"],
      ["settings37","Copias automáticas","Archive"],
      ["trash37","Papelera","Trash2"],
      ["v3drafts","Borradores del capítulo","Undo2"],
      ["history", "Historial de versiones", "Undo2"],
      ["folder", "Abrir carpeta", "Book"],
    ])
    group("Novela", [
      ["batch5","Organizar capítulos","PanelsTopLeft"],
      ["foot47","Notas al pie","BookOpen"],
      ["goalChapter","Objetivo del capítulo…","Target"],
      ["number401","Cambiar número del capítulo…","Pencil"],
      ["studio4-series","Sagas literarias","BookOpen"],
      ["studio4-world","Universo narrativo","MapPin"],
      ["story5","Continuidad de la saga","BookOpen"],
      ["matrix5","Matriz de tramas","PanelsTopLeft"],
      ["calendar5","Calendario del mundo","Timer"],
      ["magic5","Sistemas de magia","Sparkles"],
      ["realms","Reinos de fantasía","MapPin"],
      ["studio4-time","Cronología y continuidad","Timer"],
      ["studio4-history","Versiones y tareas","NotebookPen"],
      ["page0", "Manuscrito", "BookOpen"],
      ["new", "Nuevo capítulo", "Plus"],
      !page&&["edit37","Dividir o unir capítulos","BookOpen"],
      ["plot", "Sinopsis", "NotebookPen"],
      ["v3threads","Tramas y narradores","PanelsTopLeft"],
      ["cork","Pizarra de capítulos","PanelsTopLeft"],
      ["mind","Mapa mental","Sparkles"],
      ["folderAdd","Nueva carpeta","FolderPlus"],
      ["v3board","Tablero de escenas","PanelsTopLeft"],
      ["v3timeline","Línea temporal","Timer"],
      ["v3relations","Mapa de relaciones","Users"],
      ["v3mentions","Menciones en la novela","Search"],
      ...names.slice(1).map((n, i) => ["page" + (i + 1), n, sym[i + 1]]),
    ])
    group("Vista", [
      ["reader502","Modo lectura","BookOpen"],
      !page&&["sheets471",labelSheets(b.sheets471===true),"BookOpen"],
      ["tabs5","Pestañas y favoritos","BookOpen"],
      ["guide47","Guía de páginas","BookOpen"],
      ["access502","Personalizar accesos","SlidersHorizontal"],
      ["reset38","Restablecer barras superiores","Undo2"],
      ["ribbon37",db.ribbon?"Ocultar cinta de opciones":"Mostrar cinta de opciones","PanelsTopLeft"],
      ["split37","Dos capítulos en paralelo","PanelsTopLeft"],
      ["all37","Manuscrito continuo","BookOpen"],
      ["colors35","Temas y paletas","Palette"],
      ["patterns36","Fondos y patrones","ImagePlus"],
      ["ruler",db.ruler===false?"Mostrar regla":"Ocultar regla","Ruler"],
      ["banner","Imagen de la novela","ImagePlus"],
      ["v3appearance","Personalizar editor","Pencil"],
      [
        "theme",
        db.dark ? "Tema claro" : "Tema oscuro",
        db.dark ? "Sun" : "Moon",
      ],
      !page && ["notes341","Notas de la novela","StickyNote"],
      !page && [
        "refs",
        references ? "Ocultar fichas" : "Panel de consulta",
        "PanelRight",
      ],
      !page && [
        "focus",
        focus ? "Salir de concentración" : "Concentración a pantalla completa",
        "Maximize",
        "F8",
      ],
      !page && ["plus", "Ampliar texto", "Plus"],
      !page && ["minus", "Reducir texto", "Minus"],
    ])
    group("Herramientas", [
      ["aloud502","Leer en voz alta","Volume2"],
      ["research5","Biblioteca de investigación","BookOpen"],
      ["writer53","Taller del escritor","BookOpen"],
      ["literary5","Revisión literaria","SpellCheck"],
      ["taller52","Estudio de escritura","BookOpen"],
      ["lab46","Taller de autor","BookOpen"],
      ["desk45","Mesa de trabajo","BookOpen"],
      ["language44","Idioma y diccionario","Book"],
      ["motor42","LanguageTool · Corrección avanzada","SpellCheck"],
      ["lex41","Recursos lingüísticos","BookOpen"],
      ["health41","Diagnóstico del proyecto","Info"],
      ["studio4-review","Informe editorial","SpellCheck"],
      ["studio4-writing","Estilo del manuscrito","Pencil"],
      ["studio4-publish","Edición del libro","Book"],
      ["voice373","Notas de voz","Mic"],
      ["assistant", "IA local", "Sparkles"],
      ["find", "Buscar en la novela", "Search", "Ctrl+F"],
      ["replace37","Buscar y reemplazar","Search"],
      !page&&["comment37","Comentarios del capítulo","StickyNote"],
      !page && ["review", "Revisar capítulo", "SpellCheck", "F7"],
      !page && ["style32","Revisar estilo","Pencil"],
      ["dictionary", "Diccionario", "Book"],
      ["diary", "Progreso diario", "ChartColumn"],
      ["v3pulse","Ritmo por capítulo","ChartColumn"],
      ["v3analytics","Análisis y calendario","ChartColumn"],
      ["goal", "Meta de la novela", "Target"],
      ["timer", "Sesión de escritura", "Timer"],
      ["ambience","Ambientes de escritura","Headphones"],
      ["sounds", "Sonidos", "Volume2"],
    ])
    group("Ayuda", [
      ["v3manual","Manual de usuario","BookOpen"],
      ["tips","¿Sabías que? Consejos","Sparkles"],
      ["v3school","Escuela de escritura","NotebookPen"],
      ["v3changes","Novedades","Info"],
      ["v3feedback","Errores y sugerencias","PenLine"],
      ["v3privacy","Privacidad","Info"],
      ["v3terms","Licencia de uso","FileText"],
      ["updates37","Buscar actualizaciones","Info"],["about", "Acerca de Tramíndigo", "Info", "F1"]])
 return groups
}
function menuBar() {
  const markup=menuGroups(page).map(([name,items])=>
    "<details><summary>" + name + ic("ChevronDown") + "</summary><div>" +
    items.map(([a,title,icon,key])=>btn(icon,title,a,title+(key?"<kbd>"+key+"</kbd>":""))).join("") +
    "</div></details>"
  ).join("")
  return (
    '<div class="bar">'+markup+
    '<div class="space"></div><button class="aiLaunch" data-a="assistant">' +
    ic("Sparkles") +
    ' IA local</button>' + btn("Mic","Notas de voz","voice373") + btn("Headphones","Ambientes de escritura · Ctrl + Mayús + M","ambience") + '<button data-a="timer"  id="clock"></button>' +
    btn("Search", "Buscar en la novela", "find") +
    btn(
      db.dark ? "Sun" : "Moon",
      db.dark ? "Tema claro" : "Tema oscuro",
      "theme",
    ) +
    "</div>"
  );
}
function tick() {
  if (!b || !$("#clock")) return;
  checkTimers()
  ambient.tick()
  const t = b.session;
  let label = "Sesión";
  if (t) {
    const left = Math.max(
      0,
      Math.ceil((t.end ? t.end - Date.now() : t.left) / 1000),
    );
    label = left
      ? (t.end ? "" : "Pausa · ") +
        Math.floor(left / 60) +
        ":" +
        String(left % 60).padStart(2, "0")
      : "Sesión terminada";
  }
  $("#clock").innerHTML = '<span aria-hidden="true">◷</span> ' + tr(label);
  if ($("#today"))
    $("#today").textContent = (b.todayBase?.date===day()?"Hoy desde reinicio · ":tr("Hoy")+" · ") + todayProgress() + " / " + target();
}
setInterval(tick, 1000);
function timerDialog() {
  const t = b.session;
  if (!t) {
    modal(
      "Sesión de escritura",
      '<label>Duración en minutos<input type="number" min="1" max="180" value="25" required></label><p>El contador mide las palabras netas de esta novela. Al terminar podrás seguir escribiendo.</p>',
      () => {
        b.session = { end: Date.now() + Number(val()) * 60000, words: 0 };
      },
    );
    d.querySelector(".primary").textContent = "Empezar";
    return;
  }
  const remaining = Math.max(0, t.end ? t.end - Date.now() : t.left);
  modal(
    remaining ? "Sesión de escritura" : "Sesión terminada",
    "<p>" +
      t.words +
      " palabras netas · " +
      Math.ceil(remaining / 60000) +
      " min restantes</p>" +
      (remaining
        ? btn(
            "Timer",
            t.end ? "Pausar" : "Continuar",
            "pause",
            t.end ? "Pausar" : "Continuar",
          )
        : "") +
      btn(
        "Target",
        "Cerrar sesión de escritura",
        "stopTimer",
        remaining ? "Finalizar sesión" : "Aceptar",
      ),
  );
}
function diary() {
  const rows = Array.from({ length: 7 }, (_, i) => {
    let n = i - 6,
      date = new Date();
    date.setDate(date.getDate() + n);
    return (
      '<div class="daily"><span>' +
      (n
        ? date.toLocaleDateString("es", { weekday: "short", day: "numeric" })
        : "Hoy") +
      '</span><progress max="' +
      target() +
      '" value="' +
      Math.max(0, daily(n)) +
      '"></progress><b>' +
      daily(n) +
      "</b></div>"
    );
  }).join("");
  goalDialog(true,rows)
}
function novelProgress(sum){
 return Math.max(0,sum-(Number.isSafeInteger(b.goalBase)?b.goalBase:0))
}
function todayProgress(){
 return b.todayBase?.date===day() ? Math.max(0,daily()-b.todayBase.value) : daily()
}
function goalDialog(isDay,rows=''){
 const total=isDay?daily():stats()
 const active=isDay?b.todayBase?.date===day():b.goalBase!=null
 const progress=isDay?todayProgress():novelProgress(total)
 const value=isDay?target():b.goal
 const defaultValue=isDay?500:60000
 const label=isDay?'Meta diaria':'Meta de la novela'
 const intro=isDay?'El gráfico conserva el saldo neto de cada día.':'El manuscrito tiene '+total.toLocaleString('es-ES')+' palabras.'
 modal(isDay?'Progreso diario':'Objetivo de escritura',rows+
  '<p>'+intro+'</p><label class="attribute">'+label+' en palabras<input id="goalValue" type="number" min="1" max="9007199254740991" required value="'+value+'"></label>'+
  '<div class="scene"><b id="goalCount">'+progress.toLocaleString('es-ES')+' palabras'+(active?' desde el reinicio':'')+'</b>'+
  '<p>Reiniciar pone el contador a cero y guarda la meta indicada. El texto y el historial se conservan.</p>'+
  '<div class="actions"><button type="button" id="resetGoal">Reiniciar progreso</button>'+
  (active?'<button type="button" id="restoreGoal">Volver al total</button>':'')+'</div></div>'+
  '<button type="button" id="defaultGoal">Usar meta inicial · '+defaultValue.toLocaleString('es-ES')+'</button>',
  ()=>{b[isDay?'dailyGoal':'goal']=Number(val())})
 const input=$('#goalValue')
 $('#defaultGoal').onclick=()=>{input.value=defaultValue;input.focus()}
 function change(reset){
  if(!input.reportValidity())return
  if(reset&&!confirm(isDay?'¿Contar desde cero hasta el fin de hoy? Se conservará el saldo diario.':'¿Contar desde cero las palabras nuevas de esta novela? El manuscrito se conserva.'))return
  if(isDay){
   if(reset)b.todayBase={date:day(),value:daily()}
   else delete b.todayBase
   delete b.dailyWon
  }else{
   if(reset)b.goalBase=stats()
   else delete b.goalBase
   delete b.novelWon
  }
  input.form.requestSubmit()
 }
 $('#resetGoal').onclick=()=>change(true)
 if(active)$('#restoreGoal').onclick=()=>change(false)
}
const selectedNotes=new WeakMap()
function notePanel(pane){
 const notes=b.lists[4]
 const note=notes.includes(selectedNotes.get(b))?selectedNotes.get(b):notes[0]
 pane.innerHTML='<div class="notes341"><button type="button" id="addNote341">＋ Nueva nota</button>'+
 (note?'<select id="noteList341" aria-label="Elegir nota">'+notes.map((x,i)=>'<option value="'+i+'" '+(x===note?'selected':'')+'>'+esc(x.title)+'</option>').join('')+'</select><input aria-label="Título de la nota" id="noteTitle341" placeholder="Título de la nota"><textarea id="noteBody341" aria-label="Contenido de la nota" placeholder="Apunta una idea para la novela…"></textarea><small>Guardado automático · Solo en esta novela</small>':'<p>Guarda ideas para cualquier capítulo. Las encontrarás también en la sección Notas.</p>')+'</div>'
 $('#addNote341').onclick=()=>{
  const next=entry('Nota '+(notes.length+1))
  notes.push(next);selectedNotes.set(b,next);schedule();notePanel(pane);$('#noteTitle341').select()
 }
 if(!note)return
 const photos=document.createElement('div');photos.className='pictures'
 $('#noteBody341').after(photos);planner().gallery(photos,note)
 const list=$('#noteList341'),title=$('#noteTitle341'),area=$('#noteBody341')
 title.value=note.title;area.value=note.body
 list.onchange=()=>{selectedNotes.set(b,notes[+list.value]);notePanel(pane)}
 title.oninput=()=>{note.title=title.value.trim()||'Sin título';list.selectedOptions[0].textContent=note.title;schedule()}
 title.onblur=()=>{title.value=note.title}
 title.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();area.focus()}}
 area.oninput=()=>{note.body=area.value;schedule()}
}

function showRefs() {
  $(".refs")?.remove();
  if (!references || page || focus) return;
  const el = document.createElement("div");
  el.className = "refs";
  el.innerHTML =
    "<section><b>Consulta</b>" +
    btn("X", "Cerrar panel", "refs") +
    '</section><select aria-label="Tipo de ficha">' +
    ["Notas del capítulo", "Sinopsis", "Personajes", "Lugares", "Notas de la novela","Otros capítulos"]
      .map(
        (n, i) =>
          '<option value="' +
          i +
          '" ' +
          (refType === i ? "selected" : "") +
          ">" +
          n +
          "</option>",
      )
      .join("") +
    '</select><div class="refBody"></div>';
  $(".manuscriptPane").append(el);
  const fill = () => {
    const pane = $(".refBody");
    el.querySelector("section b").textContent=refType===4?"Notas de la novela":"Consulta"
    if(refType===4)return notePanel(pane)
    if (refType < 2) {
      pane.innerHTML =
        '<textarea aria-label="Notas de consulta" placeholder="Escribe aquí…"></textarea>';
      const area = pane.firstChild;
      area.value = (refType ? b.plot : chap().note) || "";
      area.oninput = () => {
        if (refType) b.plot = area.value;
        else chap().note = area.value;
        save();
      };
    } else
      pane.innerHTML =
        (refType===5?b.lists[0].filter(x=>x!==chap()):b.lists[refType])
          .map(
            (x) =>
              "<details><summary>" +
              esc(x.title) +
              "</summary><p>" +
              esc(refType===5?plain(x.body):refType===2?detailsFor(x):x.body) +
              "</p></details>",
          )
          .join("") || "<p>Añade fichas desde el menú Novela.</p>";
  };
  el.querySelector("select").onchange = (e) => {
    refType = +e.target.value;
    fill();
  };
  fill();
  paint();
}
let matches = [];
function find() {
  modal(
    "Buscar en la novela",
    '<input type="search" placeholder="Texto, personaje, lugar…" aria-label="Buscar"><div id="hits"></div>',
  );
  const input = d.querySelector("input");
  d.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    $("#hits button")?.click();
  };
  const all = b.lists.flatMap((list, p) =>
    list.map((x, i) => ({
      p,
      i,
      title: x.title,
      text: p ? detailsFor(x) : plain(x.body) + "\n" + x.note,
    })),
  );
  for(const {i,j,s} of scenes())all.push({p:1,i,j,title:s.title,text:s.body})
  if (b.plot) all.push({ p: 1, title: "Sinopsis", text: b.plot });
  input.oninput = () => {
    const q = input.value.trim().toLowerCase();
    matches = [];
    for (const item of all) {
      if (!q) break;
      const pos = item.text.toLowerCase().indexOf(q);
      if (pos >= 0 || item.title.toLowerCase().includes(q))
        matches.push({ ...item, q, pos });
    }
    $("#hits").innerHTML =
      matches
        .map(
          (m, j) =>
            '<button data-a="hit' +
            j +
            '"><b>' +
            names[m.p] +
            " · " +
            esc(m.title) +
            "</b><span>" +
            esc(m.text.slice(Math.max(0, m.pos - 35), m.pos + 65)) +
            "</span></button>",
        )
        .join("") || (q ? "Sin coincidencias" : "");
  };
  input.focus();
}
function jump(i) {
  const m = matches[i];
  d.close();
  focus = false;
  page = m.p;
  if (!page) b.index = m.i;
  render();
  save();
  if(m.j!=null)return sceneForm(m.i,m.j)
  if (page === 1) return $(".collection [data-a=plot]").click();
  if (page) return $("[data-a=edit" + m.i + "]").click();
  const walk = document.createTreeWalker($("#text"), NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walk.nextNode())) {
    const start = n.data.toLowerCase().indexOf(m.q);
    if (start < 0) continue;
    const range = new Range();
    range.setStart(n, start);
    range.setEnd(n, start + m.q.length);
    $("#text").focus();
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    n.parentElement.scrollIntoView({ block: "center" });
    return;
  }
  if (chap().note.toLowerCase().includes(m.q)) $("[data-a=note]").click();
}
function closeMenus(except) {
  document.querySelectorAll(".bar details[open]").forEach((el) => {
    if (el !== except) el.open = false;
  });
}
document.addEventListener(
  "click",
  (e) => closeMenus(e.target.closest(".bar summary")?.parentElement),
  true,
);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeMenus();
  if (!db || d.open || e.defaultPrevented) return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"&&!e.altKey&&!e.shiftKey&&b){e.preventDefault();writer53(5);return}
  if(e.ctrlKey&&e.shiftKey&&e.key.toLowerCase()==="m"){e.preventDefault();return ambient.open()}
  if(e.key==="Escape"&&focus&&!e.repeat){e.preventDefault();toggleFocus();return}
  if (e.ctrlKey && e.key.toLowerCase() === "i" && e.shiftKey) {
    e.preventDefault();
    assistant();
    return;
  }
  if (e.ctrlKey && e.key.toLowerCase() === "f") {
    e.preventDefault();
    closeMenus();
    find();
  }
  if (e.key === "F8" && !page) {
    e.preventDefault();
    if(!e.repeat)toggleFocus();
  }
});
document.addEventListener("keydown", (e) => {
  const group = e.target.closest(".bar details");
  if (!group) return;
  const summary = group.querySelector("summary");
  if (e.key === "Escape") {
    summary.focus();
    return;
  }
  if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
    e.preventDefault();
    const tabs = [...document.querySelectorAll(".bar details")];
    const next =
      tabs[
        (tabs.indexOf(group) + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) %
          tabs.length
      ];
    const open = group.open;
    closeMenus();
    next.open = open;
    next.querySelector("summary").focus();
  }
  if (["ArrowDown", "ArrowUp"].includes(e.key)) {
    e.preventDefault();
    closeMenus(group);
    group.open = true;
    const choices = [...group.querySelectorAll("button")];
    const i = choices.indexOf(e.target);
    choices[
      i < 0
        ? e.key === "ArrowDown"
          ? 0
          : choices.length - 1
        : (i +
            (e.key === "ArrowDown" ? 1 : choices.length - 1) +
            choices.length) %
          choices.length
    ].focus();
  }
});

import { Sparkles } from "lucide";
Object.assign(icons, { Sparkles });
async function firstLibrary() {
  const blank = novel("Novela sin título");
  const initial = { books: [blank], id: 0 };
  try {
    const source = await request("legacy");
    if (typeof source !== "string" || !source) return initial;
    const old = JSON.parse(source);
    if (!Array.isArray(old.books)) throw Error();
    initial.dark = !!old.dark;
    initial.zoom = old.zoom || 100;
    for (const item of old.books) {
      if (!item?.lists?.[0]?.[item.index]) continue;
      if (
        item.title === legacyExample.title &&
        !item.plot &&
        JSON.stringify(item.lists) === JSON.stringify(legacyExample.lists)
      )
        continue;
      initial.books.push(item);
    }
    if (initial.books.length > 1)
      alert(
        "Se han copiado tus proyectos de Pluma. Puedes abrirlos en Archivo → Mis novelas. La biblioteca anterior sigue intacta.",
      );
  } catch {
    alert(
      "No se pudo leer la biblioteca anterior. Puedes importar una copia JSON desde Archivo.",
    );
  }
  return initial;
}
let aiEpoch = 0;
const tasks = [
  [
    "Ideas para la trama",
    "Propón tres direcciones diferentes para la trama, cada una con un conflicto y una consecuencia.",
  ],
  [
    "Continuar escena",
    "Propón una continuación breve. Mantén el narrador, el tiempo verbal y el tono del fragmento.",
  ],
  [
    "Revisar estilo",
    "Señala repeticiones, ritmo y claridad. Da ejemplos concretos sin reescribir toda la escena.",
  ],
  [
    "Revisar diálogo",
    "Evalúa naturalidad y voz de cada personaje. Sugiere variantes de las réplicas.",
  ],
  [
    "Comprobar continuidad",
    "Busca contradicciones de cronología, personajes y lugares en el material dado. Distingue dudas de errores claros.",
  ],
  ["Resumir", "Resume los hechos, decisiones y cabos sueltos del fragmento."],
  ["Consulta libre", ""],
  ["Revisar arcos narrativos","Agrupa las escenas por trama y punto de vista. Señala promesas sin resolución, saltos causales y cambios de narrador confusos. Cita los capítulos y evita inventar hechos."],
  ["Evaluar una reescritura","Contrasta ambas versiones. Identifica cambios de voz, información que se perdió y mejoras de ritmo. Cita frases breves de cada versión."],
];
function assistant() {
  const sel = window.getSelection();
  const selected =
    $("#text")?.contains(sel.anchorNode) && $("#text").contains(sel.focusNode)
      ? sel.toString()
      : "";
  const contexts = [
    ["Sin manuscrito", ""],
    ["Seleccionado", selected],
    ["Capítulo actual", plain(chap().body)],
    ["Sinopsis", b.plot || ""],
    ["Notas del capítulo", chap().note],
    ["Guía de continuidad", [b.plot,...b.lists[0].map(x=>x.title+" · "+x.note),...scenes().map(({s})=>s.date+" · "+s.title+" · "+s.body),...b.lists[2].map(x=>x.title+" · "+detailsFor(x)),...b.lists[3].map(x=>x.title+" · "+x.body)].filter(Boolean).join("\n")],
    ["Personajes", b.lists[2].map((v) => v.title + " — " + detailsFor(v)).join("\n")],
    ["Mapa de tramas", scenes().map(({s,i})=>[numberAt(b.lists[0][i],i),s.strand,s.pov,s.date,s.title,s.body,s.turn].filter(Boolean).join(" · ")).join("\n")],
    ["Último borrador y capítulo actual",chap().drafts?.[0]?"Antes\n"+plain(chap().drafts[0].html)+"\nAhora\n"+plain(chap().body):""],
  ];
  const opt = (name, i) =>
    '<option value="' + i + '">' + esc(name) + "</option>";
  modal(
    "IA local",
    `<div class="aiBox">
 <div class="aiRow"><label>Servidor<select id="engine"><option value="ollama">Ollama · 11434</option><option value="lm">LM Studio · 1234</option></select></label><button type="button" id="detect">Detectar modelos</button></div>
 <label>Modelo<select id="model"><option value="">Inicia el servidor y pulsa Detectar modelos</option></select></label>
 <div class="aiRow"><label>Tarea<select id="task">${tasks.map(([n], i) => opt(n, i)).join("")}</select></label><label>Contexto<select id="context">${contexts.map(([n, t], i) => (i && !t ? "" : opt(n, i))).join("")}</select></label></div>
 <details id="preview"><summary>Ver contexto</summary><p></p></details>
 <textarea id="instruction" aria-label="Instrucciones" placeholder="Ejemplo: una protagonista que recibe cartas del futuro…"></textarea>
 <div class="aiRow"><button type="button" class="primary" id="generate" disabled>Generar propuesta</button><button type="button" id="cancelAI" hidden>Cancelar</button></div>
 <div id="feedback" role="status">Solo se enviarán la tarea, las instrucciones y el contexto elegido al servidor de este PC. Usa un modelo descargado.</div>
 <div id="response" hidden><textarea aria-label="Propuesta editable"></textarea><div class="aiRow"><button type="button" id="keepNote">Guardar como nota</button><button type="button" id="appendAI">Añadir al final del capítulo</button></div></div>
 </div>`,
  );
  const box = $(".aiBox"),
    engine = $("#engine"),
    model = $("#model"),
    context = $("#context"),
    feedback = $("#feedback"),
    output = $("#response textarea"),
    task = $("#task");
  d.querySelector("form").onsubmit = (e) => e.preventDefault();
  engine.value = db.ai?.provider === "lm" ? "lm" : "ollama";
  context.value = selected ? "1" : "0";
  const source = () => contexts[Number(context.value)][1];
  context.onchange = () => {
    $("#preview summary").textContent =
      "Ver contexto · " + source().length + " caracteres";
    $("#preview p").textContent =
      source() || "No se compartirá ningún fragmento del manuscrito.";
  };
  context.onchange();
  function lock(on) {
    for (const el of box.querySelectorAll("select,button,textarea"))
      el.disabled = on;
    $("#cancelAI").disabled = false;
    $("#cancelAI").hidden = !on;
    $("#generate").disabled = on || !model.value;
  }
  engine.onchange = () => {
    model.innerHTML =
      '<option value="">Detecta los modelos del servidor</option>';
    lock(false);
    feedback.textContent = "Pulsa Detectar modelos.";
  };
  model.onchange = () => {
    db.ai = { provider: engine.value, model: model.value };
    save();
  };
  async function run(list) {
    const provider = engine.value,
      txt = $("#instruction").value.trim();
    if (!list && source().length + txt.length > 24000) {
      feedback.textContent =
        "Elige un fragmento más breve. El límite es de 24 000 caracteres.";
      return;
    }
    if (!list && !tasks[task.value][1] && !txt) {
      feedback.textContent = "Escribe tu consulta.";
      return;
    }
    const id = ++aiEpoch;
    lock(true);
    feedback.textContent = list ? "Buscando modelos…" : "Generando en tu PC…";
    const current = () => id === aiEpoch && box.isConnected && d.open;
    try {
      const prompt = [
        tasks[task.value][1],
        txt,
        source() ? "Material literario:\n" + source() : "",
      ]
        .filter(Boolean)
        .join("\n\n");
      await request(
        list ? "aiModels" : "aiChat",
        list ? { provider } : { provider, model: model.value, prompt },
      );
      while (current()) {
        await new Promise((r) => setTimeout(r, 250));
        if (!current()) return;
        const res = await request("aiStatus");
        if (!current()) return;
        if (res.busy) continue;
        if (res.error) {
          feedback.textContent = res.error;
          return;
        }
        if (list) {
          model.innerHTML = res.models
            .map((v) => "<option>" + esc(v) + "</option>")
            .join("");
          if (res.models.includes(db.ai?.model)) model.value = db.ai.model;
          model.onchange();
          feedback.textContent =
            "Conexión local lista. Comprueba el modelo y el contexto antes de generar.";
        } else {
          output.value = res.text;
          $("#response").hidden = false;
          feedback.textContent =
            "Propuesta editable. Tu manuscrito sigue intacto.";
          output.scrollIntoView({ block: "nearest" });
        }
        break;
      }
    } catch {
      if (current())
        feedback.textContent = "No se pudo completar la solicitud local.";
    } finally {
      if (current()) lock(false);
    }
  }
  $("#detect").onclick = () => run(true);
  $("#generate").onclick = () => run(false);
  $("#cancelAI").onclick = () => {
    aiEpoch++;
    request("aiCancel");
    lock(false);
    feedback.textContent = "Solicitud cancelada.";
  };
  d.addEventListener(
    "close",
    () => {
      aiEpoch++;
      request("aiCancel");
    },
    { once: true },
  );
  $("#keepNote").onclick = () => {
    if (!output.value.trim()) return;
    b.lists[4].push(entry("IA · " + tasks[task.value][0], output.value));
    d.close();
    if (page === 4 || references) render();
    save();
  };
  $("#appendAI").onclick = () => {
    if (
      !output.value.trim() ||
      !confirm("¿Añadir la propuesta al final de «" + chap().title + "»?")
    )
      return;
    d.close();
    page = 0;
    render();
    const editor = $("#text");
    for (const line of output.value.split(/\r?\n/)) {
      const p = document.createElement("p");
      p.textContent = line;
      if (!line) p.append(document.createElement("br"));
      editor.append(p);
    }
    editor.dispatchEvent(new Event("input"));
    editor.lastChild.scrollIntoView({ block: "end" });
  };
}



function about() {
  modal("Acerca de Tramíndigo", `
    <div class="about">
      <div class="identity">${logo}
        <div><b>Tramíndigo</b><div>Versión ${version}</div></div>
      </div>
      <p><b>Software libre · GNU GPL v3</b><br>Hecha en República Dominicana.</p>
      <p>Una app traída a usted por <b>Manuel Antonio González Cabrera</b>, escritor y autor, como un aporte a quienes aman escribir.</p>
      <div class="actions">${command("manual","Manual de usuario")}${command("terms","Licencia")}</div>
      <details open><summary>¿Dónde están mis novelas?</summary>
        <p>La biblioteca y el historial se guardan en este PC. Para conservar una copia en otra unidad, usa Archivo → Copia de la biblioteca.</p>
        ${btn("BookOpen","Abrir carpeta de novelas","folder","Abrir carpeta de novelas")}
      </details>
      <details><summary>IA local y privacidad</summary>
        <p>El asistente es opcional. Al generar una propuesta, Tramíndigo envía las instrucciones y el contexto que elijas a Ollama o LM Studio en este PC. Para trabajar sin conexión, usa un modelo descargado.</p>
      </details>
      <details><summary>Créditos y licencias</summary>
        <p>Corrección opcional por LanguageTool 6.6 (LGPL 2.1), con Eclipse Temurin 21 de Adoptium (OpenJDK, GPL 2 con excepción Classpath donde se indique). Gracias a ambos proyectos y sus colaboradores. Los recursos adicionales conservan sus propias licencias.</p>
        <p>Interfaz con WebView2, Lucide, Lora y DM Sans. Revisión con nspell y el diccionario español de LibreOffice y Apache OpenOffice. Encontrarás los avisos de terceros en Licencias.txt, junto al ejecutable.</p>
      </details>
    </div>${btn("X","Cerrar ficha","close","Cerrar")}`)
  d.setAttribute("aria-label","Acerca de Tramíndigo")
  d.addEventListener("close",()=>d.removeAttribute("aria-label"),{once:true})
}
document.addEventListener("keydown",e=>{
  if(e.key==="F1" && !d.open && db){
    e.preventDefault()
    closeMenus()
    about()
  }
})

function soundOptions(){
  return {timer:true,victory:true,volume:65,...db.sounds}
}
function playCue(kind,previewVolume){
  const prefs=soundOptions()
  const volume=previewVolume??prefs.volume
  if(volume>0 && (previewVolume!==undefined||prefs[kind]))
    request("sound",{kind,volume}).catch(()=>{})
}
function soundDialog(){
  const prefs=soundOptions()
  const choice=(kind,title)=>`<div class="soundLine">
    <label><input type="checkbox" id="sound-${kind}" ${prefs[kind]?'checked':''}> ${title}</label>
    <button type="button" data-a="hear-${kind}" aria-label="Probar ${title}">▶ Probar</button></div>`
  const keys=Number.isFinite(db.keyVolume)?db.keyVolume:32
  modal("Sonidos",`<div class="soundLine"><label><input id="keySound" type="checkbox" ${db.keySound?'checked':''}> Sonido al escribir</label><button type="button" id="tryKeys">▶ Probar</button></div>
   <select id="keyProfile" aria-label="Sonido del teclado"><option value="classic">Máquina antigua · estilo Olivetti</option><option value="pc">Teclado mecánico</option></select>
   <label id="bellLine"><input type="checkbox" id="keyBell" ${db.keyBell?'checked':''}> Campanilla al pulsar Intro</label>
   <label for="keyVolume">Volumen del teclado · <output id="keyLevel">${keys}%</output></label>
   <input type="range" id="keyVolume" min="0" max="100" value="${keys}">
   <hr>`+choice("timer","Fin de sesión")+choice("victory","Victoria al alcanzar una meta")+
   `<label for="volume">Volumen de avisos · <output id="level">${prefs.volume}%</output></label>
    <input type="range" id="volume" min="0" max="100" value="${prefs.volume}">
    <p>La victoria suena al alcanzar la meta diaria o la de la novela. El volumen solo afecta a estos avisos.</p>`,
   ()=>{db.keyProfile=$("#keyProfile").value;db.keyBell=$("#keyBell").checked;db.keySound=$("#keySound").checked;db.keyVolume=Number($("#keyVolume").value);db.sounds={timer:$("#sound-timer").checked,victory:$("#sound-victory").checked,volume:Number($("#volume").value)}})
  const keyboard=$("#keyVolume"),preview=$("#tryKeys")
  const profile=$("#keyProfile"),bell=$("#keyBell")
  profile.value=db.keyProfile==="pc"?"pc":"classic"
  let timers=[]
  function resetPreview(){
   timers.forEach(clearTimeout);timers=[];preview.disabled=false
   $("#bellLine").style.display=profile.value==="pc"?"none":"flex"
  }
  profile.onchange=bell.onchange=resetPreview
  resetPreview()
  keyboard.oninput=()=>$("#keyLevel").textContent=keyboard.value+"%"
  preview.onclick=()=>{
   preview.disabled=true
   ;["key","key","space","key","erase","key","return"].forEach((kind,i)=>timers.push(setTimeout(()=>{
    if(preview.isConnected&&d.open)playKey(kind,+keyboard.value,profile.value,bell.checked)
   },[0,117,203,370,532,681,851][i])))
   timers.push(setTimeout(()=>preview.disabled=false,1650))
  }
  $("#volume").oninput=e=>$("#level").textContent=e.target.value+"%"
}
const runningSessions=new WeakSet()
function checkTimers(){
  let finished=false
  for(const book of db.books){
    const t=book.session
    if(!t?.end)continue
    if(t.end>Date.now())runningSessions.add(t)
    else if(runningSessions.delete(t))finished=true
  }
  if(finished)playCue("timer")
}
function checkVictory(delta,sum){
  if(delta<=0)return
  const key=day()+"/"+target()
  let won=false
  if(todayProgress()-delta<target()&&todayProgress()>=target()&&b.dailyWon!==key){
    b.dailyWon=key
    won=true
  }
  if(novelProgress(sum-delta)<b.goal&&novelProgress(sum)>=b.goal&&b.novelWon!==b.goal){
    b.novelWon=b.goal
    won=true
  }
  if(won)playCue("victory")
}

import {publish,download} from './publication'
import terms from './Licencia-Tramindigo-5.3.2.txt?raw'
import changes from './Novedades.txt?raw'
import privacy from './Privacidad.txt?raw'
const templates={
 'En blanco':['Sin título'],
 'Tres actos':['Planteamiento','Confrontación','Resolución'],
 'Cinco actos':['Presentación','Conflicto','Punto culminante','Consecuencias','Desenlace'],
 'Viaje del héroe':['Mundo cotidiano','Llamada','Cruce del umbral','Pruebas','Crisis','Transformación','Regreso'],
 'Copo de nieve':['Premisa','Expansión del conflicto','Decisión irreversible','Consecuencias'],
 'Policíaca':['El caso','Indicios','Pista falsa','Revelación','Resolución'],
 'Romance':['Encuentro','Atracción','Obstáculo','Decisión','Reencuentro'],
 'Fantasía':['El mundo','La ruptura','La búsqueda','El precio','El regreso'],
 'Ciencia ficción':['La innovación','Efectos imprevistos','Dilema','Nuevo equilibrio'],
 'Terror':['La señal','Amenaza','Aislamiento','Confrontación','Secuela'],
 'Cuento':['Inicio','Giro','Cierre'],
 'Memorias':['Orígenes','Un cambio decisivo','Años de búsqueda','Punto de inflexión','Lo que permanece'],
 'Novela histórica':['Época y lugar','Vida cotidiana','Ruptura histórica','Decisión personal','Consecuencias','Legado'],
 'Suspense':['Amenaza','Cuenta atrás','Primera pista','Complicación','Revelación','Último riesgo','Desenlace'],
 'Viaje interior':['Deseo','Resistencia','Pérdida','Aprendizaje','Transformación']
}
const pair=(label,html)=>'<label class="attribute">'+label+html+'</label>'
const textField=(id,label,value='',extra='')=>pair(label,'<input id="'+id+'" value="'+esc(value)+'" '+extra+'>')
const picker=(id,label,items,index=0)=>pair(label,'<select id="'+id+'">'+items.map((n,i)=>'<option value="'+i+'" '+(i===index?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>')
const command=(key,title)=>'<button type="button" data-a="v3'+key+'">'+esc(title)+'</button>'
const pick=id=>d.querySelector('#'+id).value.trim()
const author='Manuel Antonio González Cabrera'
import {tools510,bindCharacter,portraitOK} from './character510'
// Se conservan los cinco índices originales para los proyectos de ediciones anteriores.
const characterFields=['Edad y contexto','Objetivo','Conflicto','Evolución','Voz y rasgos','Pasado','Descripción física','Motivación y temores','Relaciones importantes']
function profile(v){
 const long=i=>'<label class="trait510">'+characterFields[i]+'<textarea id="trait'+i+'">'+esc(v.traits?.[i]||'')+'</textarea></label>'
 return long(5)+long(6)+'<details class="profile"><summary>Ficha de personaje · objetivos, conflicto y evolución</summary>'+
  characterFields.slice(0,5).map((n,i)=>textField('trait'+i,n,v.traits?.[i])).join('')+long(7)+long(8)+'</details>'
}
function detailsFor(x){
 return [x.body,...characterFields.map((name,i)=>x.traits?.[i]?name+' · '+x.traits[i]:'')].filter(Boolean).join('\n')
}
function wizard(mode='guided',fresh=false){
 const keys=Object.keys(templates),startup=mode==='start',guided=mode==='guided'
 const resume=startup?'<div class="resume35"><div><small>'+ tr(fresh?'EMPEZAR A ESCRIBIR':'ÚLTIMA NOVELA')+'</small><b>'+esc(fresh?tr('Página en blanco'):b.title)+'</b></div><button type="button" id="resume35">'+tr(fresh?'Abrir editor':'Continuar')+' →</button></div>':''
 modal(startup?'Bienvenido a Tramíndigo':guided?'Creación guiada':'Nueva novela','<div class="studio create35">'+resume+
 '<div class="intro35"><b>Elige una plantilla</b><span>Los capítulos se pueden editar después.</span></div>'+
 '<div class="choices35" role="group" aria-label="Plantillas">'+keys.map((name,i)=>'<button type="button" data-plan="'+i+'">'+esc(name)+'</button>').join('')+'</div>'+
 '<div id="plan" aria-live="polite"></div><input type="hidden" id="scheme" value="'+(guided?1:0)+'">'+
 textField('project','Título de la novela','','required pattern=".*\\S.*" placeholder="Escribe un título"')+
 '<details class="profile" '+(guided?'open':'')+'><summary>Planificación y metas · opcional</summary><div class="chronology">'+
 textField('writer','Firma para DOCX y EPUB')+textField('hero','Protagonista')+textField('rival','Antagonista o fuerza contraria')+
 textField('world','Lugar y época')+textField('conflict','Conflicto principal')+textField('ending','Posible desenlace')+
 textField('length','Meta de palabras',60000,'type="number" min="1" required')+
 textField('deadline','Fecha objetivo','','type="date"')+'</div></details>'+
 '<label class="switch"><input type="checkbox" id="welcome35" '+(db.welcome!==false?'checked':'')+'>Mostrar esta pantalla al iniciar</label></div>',()=>{
 const name=keys[+pick('scheme')]
 b=novel(pick('project'))
 if(fresh)db.books[0]=b
 else db.id=db.books.push(b)-1
 b.author=pick('writer');b.goal=+pick('length');b.deadline=pick('deadline')
 b.lists[0]=templates[name].map(t=>entry(t))
 for(const k of ['hero','rival'])if(pick(k))b.lists[2].push(entry(pick(k),k==='hero'?'Protagonista':'Antagonista'))
 if(pick('world'))b.lists[3].push(entry(pick('world')))
 b.plot=[pick('conflict'),pick('ending')].filter(Boolean).join('\n\n')
 if(name==='Copo de nieve')b.lists[4].push(entry('Desarrolla tu premisa','Escribe una frase. Amplíala a un párrafo con tres cambios decisivos. Desarrolla cada cambio en una escena desde el punto de vista de un personaje.'))
 page=0;focus=false
 if(desktop4)setTimeout(()=>files4('as'),0)
 })
 const update=i=>{
  $('#scheme').value=i
  for(const el of d.querySelectorAll('[data-plan]'))el.setAttribute('aria-pressed',String(+el.dataset.plan===i))
  const titles=templates[keys[i]]
  $('#plan').innerHTML='<b>'+titles.length+(titles.length===1?' capítulo':' capítulos')+'</b> · '+(i?titles.map(esc).join(' → '):tr('Empieza con una página vacía.'))
 }
 for(const el of d.querySelectorAll('[data-plan]'))el.onclick=()=>update(+el.dataset.plan)
 update(+pick('scheme'))
 $('#welcome35').onchange=e=>{db.welcome=e.target.checked;schedule()}
 if(startup){
   const ui=document.createElement('select')
   ui.id='startLanguage44'
   ui.setAttribute('aria-label',tr('Idioma de la interfaz'))
   languages.forEach(name=>ui.add(new Option(name)))
   ui.selectedIndex=db.ui44||0
   $('.resume35').before(ui)
   ui.onchange=()=>{
     const values=[...d.querySelectorAll('input')].map(el=>[el.id,el.value,el.checked])
     const index=+pick('scheme'),expanded=d.querySelector('details.profile').open
     db.ui44=ui.selectedIndex
     d.close();render();schedule();wizard(mode,fresh)
     for(const [id,value,checked] of values){
       const input=id&&d.querySelector('#'+CSS.escape(id))
       if(input){input.value=value;input.checked=checked}
     }
     d.querySelector('details.profile').open=expanded
     d.querySelectorAll('[data-plan]')[index]?.click()
   }
 }
 if(startup&&db.tips!==false)planner().tips($('.resume35'))
 if(startup)$('#resume35').onclick=()=>{d.close();$('#text').focus()}
 d.querySelector('.primary').textContent=tr('Crear novela')
 d.querySelector('form').addEventListener('invalid',e=>{const section=e.target.closest('details');if(section)section.open=true},true)
}
const phases=['Pendiente','En borrador','Revisada']
const scenes=()=>b.lists[0].flatMap((c,i)=>(c.scenes||[]).map((s,j)=>({c,i,j,s})))
function board(timeline=false){
 const cards=scenes()
 const draw=({c,i,j,s})=>'<div class="scene"><small>'+esc(s.date||'Sin fecha')+' · '+numberAt(c,i)+'</small><b>'+esc(s.title)+'</b><small>'+esc([s.strand,s.pov].filter(Boolean).join(' · '))+'</small><p>'+esc(s.body)+'</p><span>'+esc(c.title)+'</span><div>'+command('scene:'+i+':'+j,'Editar')+command('open:'+i,'Escribir')+'</div></div>'
 const ordered=[...cards].sort((a,b)=>(a.s.date||'9999').localeCompare(b.s.date||'9999'))
 const html=timeline?'<div class="chronology">'+ordered.map(draw).join('')+'</div>':
 '<div class="columns">'+phases.map((label,k)=>'<div><b>'+label+'</b>'+cards.filter(x=>x.s.stage===k).map(draw).join('')+'</div>').join('')+'</div>'
 modal(timeline?'Línea temporal':'Tablero de escenas','<div class="studio"><div class="actions">'+command('scene:'+b.index,'+ Nueva escena')+command(timeline?'board':'timeline',timeline?'Ver tablero':'Ordenar por fecha')+'</div>'+(cards.length?'':'<p>Añade la primera escena y elige su capítulo, estado y fecha dentro de la historia.</p>')+html+'</div>')
}
function sceneForm(i,j){
 const c=b.lists[0][i],s=c.scenes?.[j]||entry('')
 modal('Escena',textField('sceneTitle','Título',s.title,'required pattern=".*\\S.*"')+picker('chapter','Capítulo',b.lists[0].map(v=>v.title),i)+picker('stage','Estado',phases,s.stage||0)+textField('when','Fecha y hora en la historia',s.date,'type="datetime-local"')+'<div class="chronology">'+textField('strand','Trama',s.strand,'maxlength="80" placeholder="Ej. El secreto"')+textField('pov','Punto de vista',s.pov,'maxlength="80" placeholder="Personaje o narrador"')+'</div>'+textField('turn','Cambio o consecuencia',s.turn,'maxlength="320"')+area(s.body)+(j!=null?command('removeScene:'+i+':'+j,'Eliminar escena'):''),()=>{
 const dest=b.lists[0][+pick('chapter')]
 Object.assign(s,{strand:pick('strand'),pov:pick('pov'),turn:pick('turn'),title:pick('sceneTitle'),date:pick('when'),stage:+pick('stage'),body:body()})
 if(j==null||dest!==c){if(j!=null)c.scenes.splice(j,1);(dest.scenes??=[]).push(s)}
 queueMicrotask(()=>board())
 })
}
function relations(){
 const cast=b.lists[2]
 if(cast.length<2)return modal('Mapa de relaciones','<p>Crea dos fichas en Personajes para empezar.</p>')
 cast.forEach(x=>{if(!x.uid)x.uid=Array.from(crypto.getRandomValues(new Uint32Array(3))).join('-')})
 const links=b.relations??=[]
 const id=x=>cast.findIndex(c=>c.uid===x)
 const xy=i=>[340+226*Math.cos(2*Math.PI*i/cast.length),146+105*Math.sin(2*Math.PI*i/cast.length)]
 let lines='',rows=''
 links.forEach((l,i)=>{
 const a=id(l.a),z=id(l.z)
 if(a<0||z<0)return
 const [x,y]=xy(a),[u,v]=xy(z)
 lines+='<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="#9983e2" stroke-width="2"/>'
 rows+='<section>'+esc(cast[a].title)+' → '+esc(cast[z].title)+' · '+esc(l.label)+command('unlink:'+i,'Quitar')+'</section>'
 })
 const labels=cast.map((v,i)=>{const [x,y]=xy(i);return '<g transform="translate('+x+' '+y+')"><rect x="-89" y="-18" height="36" width="178" fill="#5946ae" rx="14"/><text fill="white" text-anchor="middle" y="5">'+esc(v.title.slice(0,20))+'</text></g>'}).join('')
 modal('Mapa de relaciones','<div class="studio"><svg class="network" viewBox="0 0 680 292">'+lines+labels+'</svg>'+rows+'<div class="columns">'+picker('source','Personaje',cast.map(v=>v.title))+picker('dest','Con',cast.map(v=>v.title),1)+textField('linkText','Vínculo','','required')+'</div></div>',()=>{
 let a=cast[+pick('source')],z=cast[+pick('dest')]
 if(a!==z)links.push({a:a.uid,z:z.uid,label:pick('linkText')})
 queueMicrotask(relations)
 })
 const validate=()=>$('#dest').setCustomValidity(pick('source')===pick('dest')?'Elige dos personajes distintos.':'')
 $('#source').onchange=$('#dest').onchange=validate
}
function analytics(){
 const texts=b.lists[0].map(c=>plain(c.body)),letters=texts.join('\n')
 const freq=new Map()
 for(const word of letters.toLowerCase().match(/\p{L}{5,}/gu)||[])freq.set(word,(freq.get(word)||0)+1)
 const top=[...freq].sort((a,z)=>z[1]-a[1]).slice(0,8).map(([w,n])=>w+' × '+n).join(' · ')
 const total=count(letters),sentences=letters.split(/[.!?…]+/).filter(x=>count(x)).length
 let streak=0
 while(streak<3650&&daily(-streak)>0)streak++
 const days=Math.ceil((new Date(b.deadline+'T23:59:59')-Date.now())/86400000)
 const meter=(n,t)=>'<div class="scene"><b>'+esc(n)+'</b>'+esc(t)+'</div>'
 const grid=Array.from({length:28},(_,i)=>{const date=new Date();date.setDate(date.getDate()+i-27);const n=daily(i-27);return '<div class="cell '+(n>0?'active':'')+'">'+date.toLocaleDateString('es',{day:'numeric',month:'numeric'})+'<br><b>'+n+'</b></div>'}).join('')
 const badges=[[total>=1,'Primera frase'],[total>=1000,'Mil palabras'],[todayProgress()>=target(),'Objetivo diario'],[streak>=3,'Tres días seguidos'],[novelProgress(total)>=b.goal,'Meta de la novela']].filter(a=>a[0]).map(a=>a[1])
 modal('Análisis y calendario','<div class="studio"><div class="columns">'+meter(total,'palabras')+meter(sentences?(total/sentences).toFixed(1):0,'palabras por frase · estimación')+meter(streak,'días seguidos hasta hoy')+'</div><p><b>Palabras frecuentes de 5 letras o más</b><br>'+esc(top||'Sin datos')+'</p><div class="calendar">'+grid+'</div><p>Logros actuales · '+esc(badges.join(' · ')||'Escribe para conseguir el primero')+'</p>'+textField('deadline','Fecha objetivo',b.deadline,'type="date"')+'<p id="pace"></p>'+textField('author','Firma para DOCX y EPUB',b.author)+'</div>',()=>{b.deadline=pick('deadline');b.author=pick('author')})
 function update(){const n=Math.ceil((new Date(pick('deadline')+'T23:59:59')-Date.now())/86400000);$('#pace').textContent=n>0?'Ritmo sugerido · '+Math.ceil(Math.max(0,b.goal-novelProgress(total))/n)+' palabras al día':'Elige una fecha futura para estimar el ritmo.'}
 $('#deadline').onchange=update;update()
}
const lessons=[
 ['Premisa','Describe quién desea algo, qué lo impide y qué perderá si fracasa. Escribe la respuesta en una frase antes de abrir la sinopsis.'],
 ['Personajes','Da a tu protagonista una decisión difícil. Anota en su ficha el deseo que admite y el miedo que intenta ocultar.'],
 ['Conflicto y antagonista','Cuenta la historia desde el punto de vista de quien se opone. Anota una razón por la que podría creerse en lo cierto.'],
 ['Diálogos','Escribe una discusión de ocho intervenciones sin nombrar la causa. Lee en voz alta y elimina las explicaciones que ya se entienden.'],
 ['Mostrar emociones','Cambia «Estaba nerviosa» por una acción observable. Prueba «Dobló el recibo hasta que le dolieron los dedos».'],
 ['Ritmo','Compara dos escenas seguidas. Si ambas repiten información, combina sus decisiones en una sola. Alterna tensión y pausa.'],
 ['Bloqueo y reto breve','Programa diez minutos. Empieza con «La puerta estaba abierta». Termina con un cambio irreversible y deja la revisión para después.'],
 ['Continuidad','Ordena las escenas por fecha. Revisa si alguien conoce un secreto antes de descubrirlo o llega a un lugar sin tiempo de viaje.'],
 ['Revisión','Haz tres pasadas separadas para revisar estructura, voz y ortografía. Descarga una copia antes de eliminar escenas.'],
 ['Publicación','Elige una firma en Análisis y calendario. Exporta y revisa el índice, el orden de los capítulos y los saltos en el dispositivo de lectura.']
]
function help3(a){
 const [key,...args]=a.slice(2).split(':'),[i,j]=args.map(Number)
 switch(key){
 case 'threads':return threads()
 case "mentions":return mentions36()
 case 'pulse':return pulse()
 case 'drafts':return drafts(i)
 case 'dropDraft':if(confirm('¿Eliminar este borrador guardado?')){chap().drafts.splice(i,1);save();drafts()}return
 case 'restoreDraft':return restoreDraft(i)
 case 'appearance':return appearance()
 case 'wizard':return wizard()
 case 'board':return board()
 case 'timeline':return board(true)
 case 'scene':return sceneForm(i,j)
 case 'removeScene':if(confirm('¿Eliminar esta escena?')){b.lists[0][i].scenes.splice(j,1);save();board()}return
 case 'open':d.close();page=0;b.index=i;render();save();return
 case 'relations':return relations()
 case 'unlink':if(confirm('¿Quitar este vínculo?')){b.relations.splice(i,1);save();relations()}return
 case 'analytics':return analytics()
 case 'manual':return request('manual').catch(()=>alert('No se pudo abrir Manual-Tramindigo-'+version+'.pdf. Puedes descargarlo desde la versión '+version+' en GitHub.'))
 case 'school':return modal('Escuela de escritura',lessons.map(([k,v])=>'<details class="profile"><summary>'+k+'</summary><p>'+v+'</p></details>').join(''))
 case 'terms':case 'changes':case 'privacy':return modal({terms:'Licencia de uso',changes:'Novedades',privacy:'Privacidad'}[key],'<div class="legal">'+esc({terms,changes,privacy}[key])+'</div>')
 case 'feedback':modal('Errores y sugerencias',picker('category','Tipo',['Error','Sugerencia'])+'<p>Explica los pasos, qué esperabas y qué ocurrió. No incluyas manuscritos ni datos privados. Se creará un archivo local para compartir con quien te facilitó la aplicación.</p><textarea required placeholder="Describe lo ocurrido…"></textarea>',()=>download('Informe-Tramindigo.txt','Tramíndigo '+version+' · Windows x64\n'+(pick('category')==='0'?'Error':'Sugerencia')+'\n'+body()));d.querySelector('.primary').textContent='Descargar informe';return
 }
}

function updateAppearance(){
 applyColors(currentTone(),db.palette)

 document.documentElement.classList.toggle('still33',!!db.noMotion)
 document.documentElement.classList.toggle('typewriter',!!db.typewriter)
 
}
function appearance(){
 const box=(id,t)=>'<label class="switch"><input type="checkbox" id="'+id+'" '+(db[id]?'checked':'')+'>'+t+'</label>'
 modal('Personalizar editor',box('typewriter','Modo máquina de escribir · centrar línea activa')+box('keySound','Sonido al escribir')+box('warm','Papel cálido en el tema claro')+box('noMotion','Desactivar animaciones')+'<p>Ajusta el volumen del teclado en Herramientas › Sonidos.</p>',()=>{for(const id of ['typewriter','keySound','warm','noMotion'])db[id]=$('#'+id).checked;if(!db.dark)db.tone=db.warm?'warm':'day'})
}
import {playKey} from './typewriter.mjs'
import {mixer} from './mixer'
const ambient=mixer({db:()=>db,book:()=>b,modal,esc,save:schedule,request})
queueMicrotask(boot)

function validExtras(n){
 const objects=(xs,check)=>xs==null||Array.isArray(xs)&&xs.every(x=>x&&typeof x==='object'&&check(x))
 const str=x=>typeof x==='string'
 return (n.plot==null||str(n.plot))&&objects(n.lists[0],c=>objects(c.drafts,r=>str(r.name)&&str(r.html)&&str(r.at))&&objects(c.scenes,s=>[s.strand,s.pov,s.turn].every(t=>t==null||str(t))&&str(s.title)&&str(s.body)&&str(s.date)&&[0,1,2].includes(s.stage)))&&
 objects(n.relations,r=>str(r.a)&&str(r.z)&&str(r.label))&&objects(n.lists[2],x=>(x.portrait510==null||portraitOK(x.portrait510))&&(x.traits==null||Array.isArray(x.traits)&&x.traits.every(str)))
}

function threads(){
 const cards=scenes()
 modal('Tramas y narradores','<div class="studio"><div class="actions">'+command('scene:'+b.index,'+ Nueva escena')+command('board','Ver tablero')+'</div><div class="chronology">'+picker('dimension','Agrupar por',['Trama','Punto de vista'])+picker('phaseFilter','Estado',['Todos',...phases])+'</div><div id="map31"></div></div>')
 function draw(){
  const key=+pick('dimension')?'pov':'strand',filter=+pick('phaseFilter')
  const groups=new Map()
  for(const card of cards){
   if(filter&&card.s.stage!==filter-1)continue
   const name=card.s[key]?.trim()||'Sin asignar'
   if(!groups.has(name))groups.set(name,new Map())
   const line=groups.get(name)
   if(!line.has(card.i))line.set(card.i,[])
   line.get(card.i).push(card)
  }
  $('#map31').innerHTML=groups.size?'<p>Selecciona una escena para editarla o un capítulo para escribir. El guion indica que no hay escenas en ese cruce.</p><div class="grid31"><table><thead><tr><th>'+ (key==='pov'?'Voz':'Trama')+'</th>'+b.lists[0].map((c,i)=>'<th>'+command('open:'+i,numberAt(c,i)+' · '+c.title)+'</th>').join('')+'</tr></thead><tbody>'+[...groups].map(([name,line])=>'<tr><th>'+esc(name)+'</th>'+b.lists[0].map((_,i)=>'<td>'+(line.get(i)?.map(({s,j})=>'<div class="tile31 state'+s.stage+'">'+command('scene:'+i+':'+j,s.title)+'<small>'+esc([phases[s.stage],key==='pov'?s.strand:s.pov].filter(Boolean).join(' · '))+'</small><p>'+esc(s.turn)+'</p></div>').join('')||'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'<p>No hay escenas con este filtro. Añade una escena y asígnale una trama y una voz.</p>'
 }
 $('#dimension').onchange=$('#phaseFilter').onchange=draw;draw()
}
function snapshot(name,c=chap()){
 ;(c.drafts??=[]).unshift({name,at:new Date().toISOString(),html:clean(c.body),indents:[...(c.indents||[0,0,0])]})
}
function drafts(i=0){
 const c=chap(),all=c.drafts||[],v=all[i]
 const before=v?plain(v.html):'',now=chapterText(c)
 const changes=v?diffWordsWithSpace(before,now,{maxEditLength:2500,timeout:350}):[]
 const diff=old=>changes?'<div class="compare37">'+changes.map(part=>{
   if(old?part.added:part.removed)return ''
   const tag=old?'del':'ins'
   return part.added||part.removed?'<'+tag+'>'+esc(part.value)+'</'+tag+'>':esc(part.value)
 }).join('')+'</div>':'<p>'+esc(old?before:now)+'</p>'
 modal('Borradores del capítulo','<div class="studio"><b>'+esc(c.title)+'</b>'+textField('draftName','Nombre de la copia actual','','required maxlength="100" placeholder="Ej. Antes de cambiar el final" pattern=".*\\S.*"')+(v?picker('draftIndex','Comparar con',all.map(r=>r.name+' · '+new Date(r.at).toLocaleString('es')),i)+'<div class="chronology versions31"><div><b>Borrador · '+count(before)+' palabras</b>'+diff(true)+'</div><div><b>Actual · '+count(now)+' palabras</b>'+diff(false)+'</div></div><p>'+(changes?'Se destacan las palabras eliminadas y añadidas. Se ignora el formato.':'Cambios extensos. Se muestran los textos sin resaltado.')+'</p><div class="actions">'+command('restoreDraft:'+i,'Recuperar este borrador')+command('dropDraft:'+i,'Eliminar copia')+'</div>':'<p>Guarda una versión antes de reescribir. Vuelve aquí después para comparar los textos.</p>')+'</div>',()=>{snapshot(pick('draftName'));queueMicrotask(()=>drafts())})
 $('dialog .primary').textContent='Guardar nuevo borrador'
 if(v)$('#draftIndex').onchange=()=>drafts(+pick('draftIndex'))
}
function restoreDraft(i){
 const v=chap().drafts[i]
 if(!confirm('¿Recuperar el contenido de «'+v.name+'»? El texto actual se guardará como otro borrador.'))return
 snapshot('Antes de recuperar')
 chap().body=clean(v.html)
 if(Array.isArray(v.indents))chap().indents=v.indents.slice()
 help3('v3open:'+b.index)
}
function pulse(){
 const rows=b.lists[0].map((c,i)=>{
  const text=chapterText(c),words=count(text)
  const phrases=text.split(/[.!?…\n]+/u).filter(x=>count(x))
  const long=phrases.filter(x=>count(x)>35)
  const dialogue=count(text.split('\n').filter(x=>/^\s*[—«“"]/.test(x)).join(' '))
  return {c,i,words,long,dialogue,avg:phrases.length?Math.round(words/phrases.length):0}
 })
 const max=Math.max(1,...rows.map(x=>x.words)),total=rows.reduce((n,r)=>n+r.words,0)
 modal('Ritmo por capítulo','<div class="studio"><p>'+total+' palabras · '+Math.ceil(total/220)+' min de lectura · '+rows.filter(r=>!r.words).length+' capítulos vacíos</p><p>El diálogo se estima por párrafos que empiezan con raya o comillas. Las oraciones de más de 35 palabras son pistas de revisión, no errores.</p>'+rows.map(({c,i,words,long,avg,dialogue})=>'<div class="rhythm31"><div class="actions">'+command('open:'+i,numberAt(c,i)+' · '+c.title)+'</div><div class="bar31"><div style="width:'+words/max*100+'%"></div></div><span>'+words+' palabras · '+avg+' por oración · '+Math.round(100*dialogue/(words||1))+' % diálogo</span>'+(long.length?'<details><summary>'+long.length+' oraciones largas</summary>'+long.map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>':'')+'</div>').join('')+'</div>')
}

 
const tones35=[
 ['day','Luz','#fff','#28283c'],['warm','Pergamino','#fff5dd','#48362a'],
 ['night','Noche','#242435','#eeeefa'],['black','Grafito','#101214','#eff2f4']
]
const pigments=[
 ['indigo','Índigo','#6044bd','#c5afff','#201f36'],
 ['ocean','Océano','#146391','#82ccff','#142d43'],
 ['forest','Bosque','#14634b','#80dbb2','#15372f'],
 ['rose','Granada','#9c325a','#ffabca','#411e34'],
 ['amber','Ámbar','#945010','#ffc681','#392918'],
 ['slate','Pizarra','#43556c','#b0cae6','#1e2a37']
]
function currentTone(){return db.dark?(db.tone==='black'?'black':'night'):(db.warm?'warm':'day')}
function applyColors(tone,key){
 const root=document.documentElement,dark=tone==='black'||tone==='night'
 const [id,,solid,light,rail]=pigments.find(v=>v[0]===key)||pigments[0]
 root.classList.toggle('night',dark)
 request("titleTheme",{dark}).catch(()=>{})
 root.classList.toggle('warm',tone==='warm')
 root.dataset.tone=tone
 root.dataset.palette=id
 applyPatterns(db.patterns)
 for(const [name,value] of Object.entries({solid,light,rail,accent:dark?light:solid}))root.style.setProperty('--'+name,value)
}
function chooseColors(){
 let tone=currentTone(),key=pigments.find(v=>v[0]===db.palette)?.[0]||'indigo'
 modal('Temas y paletas','<div class="studio colors35"><b>Tema de lectura</b><div class="tones35">'+
 tones35.map(([id,name,bg,ink])=>'<button type="button" data-tone35="'+id+'"><span style="background:'+bg+';color:'+ink+'">Aa</span>'+name+'</button>').join('')+
 '</div><b>Paleta de la interfaz</b><div class="pal35">'+pigments.map(([id,name,a,l,c])=>'<button type="button" data-color35="'+id+'"><span style="background:linear-gradient(110deg,'+c+' 33%,'+a+' 33% 67%,'+l+' 67%)"></span>'+name+'</button>').join('')+
 '</div><div class="sample35"><small>VISTA PREVIA</small><strong>El primer capítulo</strong><p>Al amanecer, la ciudad recuperó sus colores.</p></div><div class="actions"><button type="button" id="classic35">Restablecer apariencia</button><button type="button" id="cancel35">Cancelar</button></div></div>',()=>{})
 function preview(){
  applyColors(tone,key)
  for(const el of d.querySelectorAll('[data-tone35],[data-color35]'))el.setAttribute('aria-pressed',String(el.dataset.tone35===tone||el.dataset.color35===key))
 }
 for(const el of d.querySelectorAll('[data-tone35]'))el.onclick=()=>{tone=el.dataset.tone35;preview()}
 for(const el of d.querySelectorAll('[data-color35]'))el.onclick=()=>{key=el.dataset.color35;preview()}
 $('#classic35').onclick=()=>{tone='day';key='indigo';preview()}
 $('#cancel35').onclick=()=>d.close()
 d.addEventListener('close',()=>applyColors(currentTone(),db.palette),{once:true})
 d.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  db.tone=tone;db.dark=['night','black'].includes(tone);db.warm=tone==='warm';db.palette=key
  d.close();$('.bar').outerHTML=menuBar();refreshShortcuts();paint();tick();schedule()
 }
 d.querySelector('.primary').textContent='Aplicar apariencia'
 preview()
}

function mentions36(){
 const entries=[2,3].flatMap(type=>b.lists[type].map(item=>({type,item,name:item.title.trim()}))).filter(x=>x.name)
 if(!entries.length)return modal('Menciones en la novela','<p>Crea primero una ficha de personaje o lugar con su nombre.</p>')
 modal('Menciones en la novela','<div class="studio">'+picker('entry36','Ficha',entries.map(x=>names[x.type]+' · '+x.name))+
 '<label>Nombre o alias<input id="alias36" maxlength="160"></label><small>Busca palabras completas en el manuscrito. Respeta las tildes e ignora las mayúsculas. Guarda cada alias para asociarlo a esta ficha.</small><div class="actions"><button type="button" id="keep37">Guardar alias</button><button type="button" id="forget37">Quitar alias</button></div><div id="names37" class="actions"></div><b id="total36" aria-live="polite"></b><div id="hits36"></div></div>')
 const input=$('#alias36')
 function search(){
  const name=input.value.trim().normalize('NFC')
  const rx=new RegExp('(?<![\\p{L}\\p{M}\\p{N}])'+name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+')+'(?![\\p{L}\\p{M}\\p{N}])','giu')
  let total=0,rows=[]
  if(name)b.lists[0].forEach((c,i)=>{
   const text=chapterText(c).normalize('NFC')
   let first,n=0
   for(const match of text.matchAll(rx)){first??=match;n++}
   if(!n)return
   total+=n
   const start=first.index,end=start+first[0].length
   rows.push('<section>'+command('open:'+i,numberAt(c,i)+'. '+c.title+' · '+n)+'<p>'+(start>50?'…':'')+esc(text.slice(Math.max(0,start-50),start))+'<mark>'+esc(first[0])+'</mark>'+esc(text.slice(end,end+75))+(end+75<text.length?'…':'')+'</p></section>')
  })
  $('#total36').textContent='Menciones: '+total+' · Capítulos: '+rows.length
  $('#hits36').innerHTML=rows.join('')||'<p>Sin coincidencias. Prueba con un nombre más corto.</p>'
 }
 const select=$('#entry36')
 function drawNames(){
   const {item,name}=entries[select.selectedIndex]
   const labels=[name,...(item.aliases||[])]
   $('#names37').innerHTML=labels.map((v,i)=>'<button type="button" data-label37="'+i+'">'+esc(v)+'</button>').join('')
   for(const el of d.querySelectorAll('[data-label37]'))el.onclick=()=>{input.value=labels[+el.dataset.label37];search()}
 }
 $('#keep37').onclick=()=>{
   const {item,name}=entries[select.selectedIndex],v=input.value.trim()
   if(!v||v===name||item.aliases?.includes(v))return
   ;(item.aliases??=[]).push(v);schedule();drawNames()
 }
 $('#forget37').onclick=()=>{
   const {item,name}=entries[select.selectedIndex]
   item.aliases=(item.aliases||[]).filter(v=>v!==input.value.trim())
   input.value=name;schedule();drawNames();search()
 }
 select.onchange=()=>{input.value=entries[select.selectedIndex].name;drawNames();search()}
 input.oninput=search
 select.onchange()
}

function validCollection(data){
 const item=x=>x&&['title','body','note'].every(k=>typeof x[k]==='string')&&
 (x.stage5==null||typeof x.stage5==='string'&&x.stage5.length<=32)&&
 [x.open5,x.star5].every(v=>v==null||typeof v==='boolean')&&
 (x.aliases==null||Array.isArray(x.aliases)&&x.aliases.every(v=>typeof v==='string'))&&
 (x.comments==null||Array.isArray(x.comments)&&x.comments.every(v=>typeof v?.quote==='string'&&v.quote&&typeof v.text==='string'&&Number.isInteger(v.offset)))&&
 (x.indents==null||Array.isArray(x.indents)&&x.indents.length===3&&x.indents.every(Number.isFinite))
 return Number.isInteger(data?.id)&&Array.isArray(data.books)&&!!data.books[data.id]&&
 validWorld(data)&&data.books.every(validDesk)&&data.books.every(validLab)&&data.books.every(n=>
 (n.size5==null||Number.isInteger(n.size5)&&n.size5>=25&&n.size5<=75)&&
 [n.tabs5,n.axis5].every(v=>v==null||typeof v==='boolean')&&
 (!n.gloss41||Array.isArray(n.gloss41)&&n.gloss41.every(x=>x&&typeof x.term==='string'&&typeof x.def==='string'))&&
 (!n.protected41||Array.isArray(n.protected41)&&n.protected41.every(x=>typeof x==='string'))&&typeof n?.title==='string'&&Number.isFinite(n.goal)&&Number.isInteger(n.index)&&
 Array.isArray(n.lists)&&n.lists.length===5&&n.lists.every(l=>Array.isArray(l)&&l.every(item))&&
 !!n.lists[0][n.index]&&
 n.lists[0].every(c=>c.digital47==null||typeof c.digital47.title==='string'&&typeof c.digital47.text==='string')&&
 (n.foot47==null||typeof n.foot47==='object'&&!Array.isArray(n.foot47)&&Object.entries(n.foot47).every(([id,text])=>/^\d{1,8}$/.test(id)&&typeof text==='string'&&text.length<=280))&&
 (n.folderBin==null||Array.isArray(n.folderBin)&&n.folderBin.every(t=>typeof t?.folder?.id==='string'&&typeof t.folder.name==='string'&&Number.isInteger(t.index)&&Array.isArray(t.records)&&t.records.every(r=>Number.isInteger(r?.index)&&item(r.item))&&validExtras({lists:[t.records.map(r=>r.item),[],[]]})))&&validPlan(n)&&validExtras(n)&&valid53(n)&&validContinuity5(n)&&validResearch5(n)&&(!n.trash||Array.isArray(n.trash)&&n.trash.every(t=>[0,2,3,4].includes(t.group)&&item(t.item))))
}
async function replaceLibrary(v){
 if(!validCollection(v))return alert('La copia está incompleta.')
 if(busy||conflict)return alert('Espera al guardado o resuelve el conflicto.')
 if(!confirm('¿Reemplazar todas las novelas y preferencias? Se guardará la biblioteca actual en Historial. Los audios propios se copian aparte.'))return
 if(dirty)await flush()
 if(dirty)return alert('No se pudo guardar la biblioteca actual.')
 busy=true
 modal('Restaurando biblioteca','<p>Guardando copia previa…</p>')
 const seq=serial
 try{
   const r=await request('save',{rev:revision,library:v,forceBackup:true})
   if(r.conflict||!Number.isSafeInteger(r.rev))throw Error()
   revision=r.rev
   if(seq!==serial){conflict=true;message('Conflicto · Ver opciones',true);return}
   db=v;b=db.books[db.id];page=0;focus=false
   render();message('Biblioteca restaurada')
 }catch{alert('No se pudo completar la restauración. Comprueba el disco y vuelve a abrir la biblioteca.')}
 finally{busy=false;d.close()}
}
async function recoverConflict(){
 if(busy||!confirm('Conservar el contenido del disco y añadir tus novelas abiertas como copias independientes. ¿Continuar?'))return
 busy=true
 try{
   const row=await request('load'), latest=JSON.parse(row.content)
   if(!validCollection(latest))throw Error()
   latest.id=latest.books.length+db.id
   latest.books.push(...db.books.map(n=>({...n,title:n.title+' (copia local)'})))
   revision=row.rev;db=latest;b=db.books[db.id];conflict=false;page=0;d.close();render();schedule()
 }catch{alert('No se pudo combinar. Descarga tu biblioteca antes de salir.')}
 finally{busy=false}
}
function backupSettings(){
 modal('Copias automáticas','<div class="studio"><p>Al guardar cambios, se conserva periódicamente la versión anterior en Historial.</p>'+
 textField('minutes37','Intervalo mínimo en minutos',String(db.backupMinutes||15),'type="number" required min="1" max="60"')+
 textField('count37','Copias a conservar',String(db.backupCount||30),'type="number" required min="5" max="100"')+
 '<p>Al reducir la cantidad se eliminarán las más antiguas en la próxima rotación. Guarda también una copia en otro disco.</p></div>',()=>{
 db.backupMinutes=+pick('minutes37');db.backupCount=+pick('count37')
 })
}
let installing381=false,updating=false,downloaded=''
const newer=tag=>{
 if(!/^v[1-9]\d{0,4}\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/.test(tag))return false
 const parts=tag.slice(1).split('.').map(Number)
 return (version.split("-")[0].split('.').map((n,i)=>parts[i]-Number(n)).find(n=>n!==0)||0)>0
}
async function job(action,payload){
 if(updating)throw Error()
 updating=true
 try{
  const initial=await request(action,payload)
  if(typeof initial==='string')return initial
  if(initial!==true)throw Error()
  for(let i=0;i<2000;i++){
   await new Promise(resolve=>setTimeout(resolve,500))
   const result=await request('updateStatus')
   if(typeof result!=='string')throw Error()
   if(result)return result
  }
  throw Error()
 }finally{updating=false}
}
// El comprobador de escritorio comparte el canal estable en las tres plataformas.
const stableDesktop=desktopUpdates501({request,modal,d,version,newer,releaseLink:releaseLink471,
 quiet:()=>focus||fileBusy||!!document.querySelector('#splash45')})
// El navegador del sistema abre una dirección fija. Sin permisos para
// navegar desde la vista del manuscrito ni para abrir URL arbitrarias.
function releaseLink471(){
 const link=document.createElement('button')
 link.type='button'
 link.id='openReleases471'
 link.setAttribute('role','link')
 link.textContent=tr('Abrir descargas en GitHub')
 const url=document.createElement('input')
 url.readOnly=true
 url.setAttribute('aria-label','URL de GitHub')
 url.value='https://github.com/manuelantgonzc74/-Tramindigo-360/releases/latest'
 const address=document.createElement('span')
 address.textContent=url.value
 link.append(address)
 url.hidden=true
 url.onfocus=()=>url.select()
 const error=document.createElement('span')
 error.setAttribute('role','status')
 link.onclick=async()=>{
  link.disabled=true;error.textContent=''
  try{
   if(!await request('openReleases471'))throw Error()
  }catch{
   error.textContent=tr('Copia esta dirección en tu navegador.')
   url.hidden=false
   if(url.isConnected)url.focus()
  }finally{link.disabled=false}
 }
 d.querySelector('form').append(link,url,error)
}
function checkUpdates(known){
 if(desktop4)return stableDesktop.open()
 // Interfaz histórica de las pruebas de compatibilidad con la serie 3.
 modal('Buscar actualizaciones','<div class="studio"><p>Versión instalada · '+version+'</p><label><input id="auto373" type="checkbox"> Buscar en GitHub al abrir y cada 24 horas</label><p>GitHub recibe tu dirección IP. Tus novelas y audios permanecen en este equipo.</p><button type="button" id="check37">Consultar ahora</button><p role="status" id="answer37"></p><button type="button" hidden id="download373" class="primary">Descargar actualización</button><button type="button" hidden id="install381" class="primary">Descargar e instalar</button><button type="button" hidden id="folder373">Abrir carpeta de actualizaciones</button></div>')
 releaseLink471()
 const out=$('#answer37'),check=$('#check37'),get=$('#download373'),folder=$('#folder373'),auto=$('#auto373')
 const install=$('#install381')
 let windows=false
 request('voiceBackend').then(v=>{
  windows=v==='windows'
  install.hidden=!windows||get.hidden
  if(windows)get.textContent='Solo descargar'
 }).catch(()=>{})
 auto.checked=db.auto373!==false
 auto.onchange=()=>{db.auto373=auto.checked;schedule()}
 folder.onclick=()=>request('updateFolder').catch(()=>out.textContent='Abre Biblioteca/Actualizaciones desde la carpeta de novelas.')
 function done(){
  out.textContent='Descarga verificada · '+downloaded+'. Guarda tu novela y cierra Tramíndigo. Abre el paquete en Biblioteca/Actualizaciones. Si es ZIP, extráelo antes de instalar.'
  folder.hidden=false;get.hidden=install.hidden=true
 }
 function show(tag){
  out.textContent='Publicación · '+tag+'. '+(newer(tag)?'Te recomendamos actualizar.':'No se detectó una versión posterior.')
  get.hidden=!newer(tag)
  install.hidden=!windows||get.hidden
  get.onclick=()=>start(false)
  install.onclick=()=>start(true)
  async function start(launch){
   if(updating||installing381)return
   if(launch&&!confirm('¿Descargar e instalar '+tag+'? Tras verificar el paquete se guardará la novela, se abrirá el asistente y se cerrará Tramíndigo.'))return
   install.disabled=true
   check.disabled=get.disabled=true
   out.textContent=launch?'Descargando y verificando… Mantén este panel abierto para iniciar el instalador.':'Descargando y verificando SHA-256… Puedes seguir escribiendo.'
   try{
    downloaded=await job('downloadUpdate',{tag})
    done()
    if(launch){
     if(recording()||!out.isConnected||!d.open){
      alert('El paquete se descargó. Para proteger tu trabajo, abre el instalador manualmente desde la carpeta de actualizaciones.')
      return
     }
     installing381=true
     const prevent=e=>e.preventDefault()
     d.addEventListener('cancel',prevent)
     d.inert=true
     try{
      while(busy)await new Promise(resolve=>setTimeout(resolve,80))
      if(dirty)await flush()
      if(dirty||busy||conflict||recording()||!out.isConnected||!d.open)throw Error()
      out.textContent='Abriendo el instalador…'
      await request('installVerified')
     }catch{
      out.textContent='No se inició la instalación. Comprueba el guardado y vuelve a descargar para verificar el paquete.'
     }finally{
      d.inert=false;d.removeEventListener('cancel',prevent);installing381=false
     }
    }
   }catch{out.textContent='No se pudo descargar o verificar el paquete. Comprueba tu conexión y el espacio disponible.'}
   finally{check.disabled=get.disabled=install.disabled=false}
  }
 }
 check.onclick=async()=>{
  check.disabled=true;get.hidden=folder.hidden=install.hidden=true
  out.textContent='Consultando…'
  try{show(await job('updates'))}
  catch{out.textContent='Actualizaciones desactivadas en esta edición de desarrollo. Consulta las compilaciones en GitHub Actions.'}
  finally{check.disabled=false}
 }
 if(downloaded)done()
 else if(known)show(known)
 else if(updating)out.textContent='Hay una operación en curso. Vuelve a abrir este panel cuando termine.'
}
function binCount(){
 return (b.trash?.length||0)+(b.folderBin?.length||0)+mapBinCount(db,b)
}
function updateBin(){
 const badge=$('.bin38 small')
 if(badge)badge.textContent=binCount()
}
function discardTrash(list,record,label){
 const all=!list
 if(all&&!binCount())return
 const message=all?'¿Vaciar la papelera de «'+b.title+'»? Se eliminarán '+binCount()+' elementos, incluido el contenido de las carpetas.':'¿Eliminar definitivamente «'+label+'»?'
 const saga=sagaFor(db,b)
 const shared=saga?.mapBin502
 const scope=shared?.length&&(all||list===shared)?' '+tr('La eliminación de mapas compartidos afecta a toda la saga.'):''
 if(!confirm(message+scope+' No podrás recuperarlo desde la papelera.'))return
 if(all){
  b.trash=[];b.folderBin=[];b.mapBin502=[]
  if(shared)shared.length=0
 }
 else{
  const i=list.indexOf(record)
  if(i<0)return
  list.splice(i,1)
 }
 updateBin()
 schedule()
 if(d.open)trashDialog()
}
function bindBinMenu(node,list,record,label,restore){
 const open=e=>contextMenu(e,node,label||'Papelera de la novela',list?
  [['Recuperar',()=>restore.click()],['Eliminar definitivamente',()=>discardTrash(list,record,label)]]:
  [['Abrir papelera',trashDialog],['Vaciar papelera',()=>discardTrash(),!binCount()]])
 node.oncontextmenu=open
 node.onkeydown=e=>{if(e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10'))open(e)}
 if(list)node.querySelector('.more381').onclick=open
}
function trashDialog(){
 const trash=b.trash||[],bin=b.folderBin||[]
 const fromFolder=t=>t.group===0&&t.item.folder?' · '+(b.folders?.find(f=>f.id===t.item.folder)?.name||'Carpeta eliminada'):''
 const row=(name,attr,action)=>'<div tabindex="0" class="trash381"><span>'+esc(name)+'</span><button type="button" '+attr+'>'+action+'</button><button type="button" class="more381" aria-label="Opciones">···</button></div>'
 const folders=bin.map((t,i)=>row('Carpeta · '+t.folder.name+' ('+t.records.length+' capítulos)','data-bin="'+i+'"','Recuperar carpeta')).join('')
 const rows=trash.map((t,i)=>row(names[t.group]+' · '+t.item.title+fromFolder(t),'data-restore="'+i+'"','Recuperar')).join('')
 // El índice de pantalla nunca se utiliza para borrar en la otra colección.
 const maps=[b,sagaFor(db,b)].flatMap(owner=>(owner?.mapBin502||[]).map(entry=>{
  const kind=owner===b?'Mapa mental':'Mapa mental de la saga'
  const label=tr(kind)+' · '+(entry.map.title||'Mapa '+(entry.index+1))
  return {owner,entry,label}
 }))
 const mapRows=maps.map(({label},i)=>row(label,'data-map-bin="'+i+'"','Recuperar')).join('')
 modal('Papelera de la novela','<div class="studio">'+(folders+rows+mapRows||'No hay elementos eliminados.')+'<button type="button" id="empty381" '+(binCount()?'':'disabled')+'>Vaciar papelera</button></div>')
 $('#empty381').onclick=()=>discardTrash()
 for(const button of d.querySelectorAll('[data-map-bin]')){
  const {owner,entry,label}=maps[Number(button.dataset.mapBin)]
  bindBinMenu(button.parentElement,owner.mapBin502,entry,label,button)
  button.onclick=()=>{
   if(!restoreMap(db,b,owner,entry))return
   d.close();updateBin();schedule()
  }
 }
 for(const restore of d.querySelectorAll('[data-bin],[data-restore]')){
  const folder=restore.hasAttribute('data-bin')
  const list=folder?bin:trash
  const record=list[Number(restore.dataset.bin??restore.dataset.restore)]
  const label=folder?record.folder.name+' ('+record.records.length+' capítulos)':record.item.title
  bindBinMenu(restore.parentElement,list,record,label,restore)
 }
 for(const button of d.querySelectorAll('[data-bin]'))button.onclick=()=>{
   const [t]=bin.splice(+button.dataset.bin,1),active=chap()
   const list=b.folders??=[]
   if(list.some(f=>f.id===t.folder.id))t.folder.id=Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
   t.folder.folded=false
   list.splice(t.index,0,t.folder)
   for(const r of t.records){r.item.folder=t.folder.id;b.lists[0].splice(r.index,0,r.item)}
   b.index=b.lists[0].indexOf(active)
   d.close();render();save()
 }
 for(const button of d.querySelectorAll('[data-restore]'))button.onclick=()=>{
   const [t]=trash.splice(+button.dataset.restore,1)
   const l=b.lists[t.group],idx=Math.min(t.index,l.length)
   l.splice(idx,0,t.item)
   if(!t.group){
     b.index=idx
     const f=b.folders?.find(v=>v.id===t.item.folder)
     if(f)f.folded=false
     else delete t.item.folder
   }
   if(t.group===2)for(const r of t.links||[])if([r.a,r.z].every(uid=>l.some(x=>x.uid===uid)))(b.relations??=[]).push(r)
   page=t.group;d.close();render();save()
 }
}
function openDesk(continuous){
 const chapters=b.lists[0]
 if(!continuous&&chapters.length<2)return modal('Dos capítulos en paralelo','<p>Añade otro capítulo desde Novela para poder compararlos.</p>')
 const box=document.createElement('dialog')
 box.className='desk37'
 const current=b.index
 box.innerHTML='<div class="top37"><strong>'+(continuous?'Manuscrito continuo':'Edición en paralelo')+'</strong><span></span><button type="button">Volver al editor · Esc</button></div><div class="panes37"></div>'
 document.body.append(box)
 const panes=box.lastChild
 const badge=box.querySelector('span')
 const sync=()=>{badge.textContent=status.textContent;badge.title=status.title}
 const observer=new MutationObserver(sync)
 observer.observe(status,{childList:true,subtree:true});sync()
 box.querySelector('button').onclick=()=>box.close()
 box.onclose=()=>{observer.disconnect();box.remove();render();if(dirty&&!busy)flush()}
 box.onkeydown=e=>{if(e.key==='Escape')return;e.stopPropagation();if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();flush()}}
 box.onmousedown=e=>e.stopPropagation()
 function mount(parent,i){
   const c=chapters[i],paper=document.createElement('div')
   paper.className='sheet37'
   paper.innerHTML='<small>CAPÍTULO '+numberAt(c,i)+'</small><h2>'+esc(c.title)+'</h2><div contenteditable="true" role="textbox" aria-multiline="true" aria-label="'+esc(c.title)+'">'+clean(c.body)+'</div>'
   const editor=paper.lastChild
   const goal=targetWords(c)
   const updateGoal=()=>{if(goal)paper.querySelector('small').textContent='CAPÍTULO '+numberAt(c,i)+' · '+progressText(count(chapterText(c)),goal)}
   updateGoal()
   const [left,first,right]=indents(c)
   editor.style.paddingInline=left+'cm '+right+'cm'
   editor.style.textIndent=first+'cm'
   editor.oninput=()=>{
     const old=count(chapterText(c))
     c.body=clean(editor.innerHTML)
     updateGoal()
     const delta=count(chapterText(c))-old
     record(delta);checkVictory(delta,stats());tick();schedule()
   }
   editor.onpaste=e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))}
   parent.append(paper)
   return paper
 }
 if(continuous){
   const scroll=document.createElement('div');panes.append(scroll)
   const sheets=chapters.map((_,i)=>mount(scroll,i))
   box.showModal();scroll.scrollTop=sheets[current].offsetTop-sheets[0].offsetTop
 }else{
   const indices=[current,(current+1)%chapters.length]
   const selects=[]
   function refresh(){
     selects.forEach((el,k)=>{for(const opt of el.options)opt.disabled=+opt.value===indices[1-k]})
   }
   indices.forEach((i,k)=>{
     const pane=document.createElement('div')
     pane.innerHTML='<select aria-label="'+(k?'Derecha':'Izquierda')+'">'+chapters.map((c,j)=>'<option value="'+j+'">'+numberAt(c,j)+' · '+esc(c.title)+'</option>').join('')+'</select><div class="scroll37"></div>'
     panes.append(pane)
     const select=pane.firstChild;select.value=i;selects.push(select)
     const draw=()=>{pane.lastChild.replaceChildren();mount(pane.lastChild,indices[k]);pane.lastChild.scrollTop=0}
     select.onchange=()=>{indices[k]=+select.value;refresh();draw()}
     draw()
   })
   refresh();splitControls(box,b,schedule);box.showModal()
 }
}


let savedRange37,backward471=false
function rememberSelection(){
 const s=getSelection(),editor=$('#text')
 if(editor&&s.rangeCount&&editor.contains(s.anchorNode)&&editor.contains(s.focusNode)){
  savedRange37=s.getRangeAt(0).cloneRange()
  backward471=!s.isCollapsed&&s.focusNode===savedRange37.startContainer&&s.focusOffset===savedRange37.startOffset
 }
}
function selected37(){
 rememberSelection()
 const editor=$('#text')
 if(!editor||!savedRange37||!editor.contains(savedRange37.commonAncestorContainer))return null
 return savedRange37.cloneRange()
}
function commentDialog(){
 const c=chap(),r=selected37(),quote=r?.toString()||''
 const comments=c.comments||[]
 let offset=0
 if(quote){const prefix=r.cloneRange();prefix.selectNodeContents($('#text'));prefix.setEnd(r.startContainer,r.startOffset);offset=prefix.toString().length}
 modal('Comentarios del capítulo','<div class="studio">'+(quote?'<blockquote>'+esc(quote)+'</blockquote><textarea required placeholder="Escribe tu comentario"></textarea>':'<p>Selecciona un fragmento del manuscrito antes de abrir este panel para comentar.</p>')+
 comments.map((v,i)=>'<div class="note37"><strong>'+esc(v.quote)+'</strong><p>'+esc(v.text)+'</p><button type="button" data-locate="'+i+'">Ver fragmento</button><button type="button" data-done="'+i+'">Resolver</button></div>').join('')+'</div>',quote?()=>(c.comments??=[]).push({quote,offset,text:body()}):null)
 for(const button of d.querySelectorAll('[data-done]'))button.onclick=()=>{comments.splice(+button.dataset.done,1);schedule();d.close()}
 for(const button of d.querySelectorAll('[data-locate]'))button.onclick=()=>{
   const v=comments[+button.dataset.locate],editor=$('#text'),text=editor.textContent
   let start=text.indexOf(v.quote)
   if(start<0)return alert('El fragmento ha cambiado. Se conserva el comentario.')
   if(text.startsWith(v.quote,v.offset))start=v.offset
   else if(text.lastIndexOf(v.quote)!==start)return alert('Hay varias coincidencias. Usa Buscar para localizarlas.')
   const range=document.createRange(),walker=document.createTreeWalker(editor,NodeFilter.SHOW_TEXT)
   let pos=0,node
   while(node=walker.nextNode()){
     const end=pos+node.length
     if(start>=pos&&start<end)range.setStart(node,start-pos)
     if(start+v.quote.length<=end){range.setEnd(node,start+v.quote.length-pos);break}
     pos=end
   }
   d.close();editor.focus();getSelection().removeAllRanges();getSelection().addRange(range)
   range.startContainer.parentElement.scrollIntoView({block:'center'})
 }
}
function editChapters(){
 const c=chap(),list=b.lists[0],i=b.index,next=list[i+1],r=selected37()
 const section=(from,to)=>{
   const range=document.createRange();range.selectNodeContents($('#text'))
   if(from)range.setStart(r.startContainer,r.startOffset)
   if(to)range.setEnd(r.startContainer,r.startOffset)
   const div=document.createElement('div');div.append(range.cloneContents());return clean(div.innerHTML)
 }
 const left=r?section(false,true):'',right=r?section(true,false):''
 const canSplit=plain(left)&&plain(right)
 modal('Dividir o unir capítulos','<div class="studio"><b>'+esc(c.title)+'</b>'+
 (canSplit?textField('new37','Título de la segunda parte','Parte 2')+'<button type="button" id="divide37">Dividir aquí</button>':'<p>Coloca el cursor entre dos fragmentos antes de abrir este menú para dividir.</p>')+
 '<small>Las escenas y las notas quedan en el primer capítulo. Se guarda un borrador antes del cambio.</small>'+
 (next?'<button type="button" id="join37">Unir con '+esc(next.title)+'</button>':'')+'</div>')
 if(canSplit)$('#divide37').onclick=()=>{
   snapshot('Antes de dividir')
   const other=entry(pick('new37')||'Sin título',right);other.folder=c.folder
   other.indents=c.indents?.slice()
   const div=document.createElement('div');div.innerHTML=left
   const n=div.textContent.length
   other.comments=(c.comments||[]).filter(v=>v.offset>=n).map(v=>({...v,offset:v.offset-n}))
   c.comments=c.comments?.filter(v=>v.offset<n)
   c.body=left;list.splice(i+1,0,other);b.index++;d.close();render();save()
 }
 if(next)$('#join37').onclick=()=>{
   if(!confirm('¿Unir ambos textos y guardar el segundo capítulo en la papelera?'))return
   snapshot('Antes de unir')
   const n=$('#text').textContent.length
   c.comments=[...(c.comments||[]),...(next.comments||[]).map(v=>({...v,offset:v.offset+n}))]
   c.body=clean(c.body)+'<p><br></p>'+clean(next.body)
   if(c.synopsis!=null||next.synopsis!=null)
     c.synopsis=[c.synopsis??c.note,next.synopsis??next.note].filter(Boolean).join('\n')
   c.note=[c.note,next.note].filter(Boolean).join('\n')
   c.scenes=[...(c.scenes||[]),...structuredClone(next.scenes||[])]
   // Las fichas y hechos siguen al texto unido. Conservamos intacta la copia en la papelera.
   if(next.continuity5?.length)c.continuity5=[...(c.continuity5||[]),...structuredClone(next.continuity5)]
   if(next.id4)for(const note of b.lists[4])if(note.research5?.chapter===next.id4)note.research5.chapter=(c.id4??=Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'))
   ;(b.trash??=[]).unshift({item:next,group:0,index:i+1})
   list.splice(i+1,1);d.close();render();save()
 }
}
function replaceDialog(){
 modal('Buscar y reemplazar','<div class="studio">'+textField('search37','Buscar','','required')+textField('sub37','Sustituir por')+
 picker('scope37','Alcance',['Capítulo actual','Toda la novela'])+
 '<label><input type="checkbox" id="case37"> Distinguir mayúsculas</label><label><input type="checkbox" id="whole37"> Palabras completas</label><div id="matches37" aria-live="polite"></div></div>',()=>{})
 const form=d.querySelector('form'),submit=form.querySelector('.primary')
 submit.textContent='Reemplazar coincidencias'
 function compute(){
   const value=$('#search37').value,sub=$('#sub37').value
   const updates=[]
   if(!value)return updates
   const literal=value.replace(/[.*+?^$()|[\]{}\\]/g,'\\$&')
   const re=new RegExp($('#whole37').checked?'(?<![\\p{L}\\p{M}\\p{N}_])'+literal+'(?![\\p{L}\\p{M}\\p{N}_])':literal,$('#case37').checked?'gu':'giu')
   for(const c of +pick('scope37')?b.lists[0]:[chap()]){
     const root=document.createElement('div');root.innerHTML=clean(c.body)
     const hits=replaceRuns(root,re,sub,$('#whole37').checked)
     if(hits)updates.push({c,hits,html:root.innerHTML})
   }
   return updates
 }
 function preview(){
   const updates=compute()
   submit.disabled=!updates.length
   $('#matches37').innerHTML='<small>Busca en cada tramo de texto con el mismo formato. Se guardará un borrador por capítulo.</small><p>'+updates.map(x=>esc(x.c.title)+' ('+x.hits+')').join(' · ')+'</p>'
 }
 form.oninput=preview;preview()
 form.onsubmit=e=>{
   e.preventDefault()
   const updates=compute()
   if(!updates.length||!confirm('¿Reemplazar '+updates.reduce((a,x)=>a+x.hits,0)+' coincidencias en '+updates.length+' capítulos?'))return
   for(const {c,html} of updates){snapshot('Antes de reemplazar',c);c.body=html}
   d.close();render();save()
 }
}

// El menú y el clic derecho comparten la revisión del capítulo activo.
function vocabulary43(range){
  const reviewChapter=()=>{
    const editor=$('#text')
    if(editor&&!d.open)return review({editor,book:b,modal,esc,btn,save,request})
  }
  lexPanel({db,b,save,request,chapterText,reviewChapter},range)
}
function openMotor42(){
    function openChapter(index,all){
      d.close()
      b.index=index;page=0;render();save()
      return review({editor:$("#text"),book:b,modal,esc,btn,save,request,manuscript:all?openChapter:null})
    }
    return panel42({book:b,modal,request,openChapter})
  }

document.addEventListener('openMotor42',openMotor42)
