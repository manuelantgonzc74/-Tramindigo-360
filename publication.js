import {frontText,styleFront} from './front472.mjs'
import {link47} from './notes47'
import {settings47,fill47,digitalBody47,css47} from './ebook47'
// Exporta el manuscrito a formatos de lectura y edición. Recibe la función de limpieza del editor
// antes de recorrer el HTML.
// La generación de las páginas del PDF impreso se encuentra en print38.js.
import {heading} from './numbering'
import {extras4,clearMarks} from './edition4'
import {indents} from './ruler'
import {zipSync,strToU8} from 'fflate'
const xml=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function download(name,data,type='text/plain;charset=utf-8'){
 const link=document.createElement('a')
 link.download=name.replace(/[<>:"/\\|?*]/g,'_')
 link.href=URL.createObjectURL(new Blob([data],{type}))
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
// Las páginas preliminares y finales rodean los capítulos solo durante la
// exportación. La numeración se obtiene de heading, igual que en el editor.
export function publish(book,kind,clean,font,digital=false){
 const s=digital?settings47(book):null,lang=s?.lang||'es'
 const files={}
 const add=(path,content)=>files[path]=strToU8(content)
 const m=book.edition4||{},extra=extras4(book)
 const front=new Set(extra.front.filter(c=>c.key))
 const leaf=c=>front.has(c)?c:{title:c.title,body:'<p>'+xml(c.text).replaceAll('\n','<br>')+'</p>'}
 const items=[...extra.front.map(leaf),...book.lists[0].map((c,i)=>({...c,title:digital&&c.digital47?c.digital47.title:heading(book,c,i)})),...extra.back.map(leaf)].map(c=>{
  const root=document.createElement('div')
  if(front.has(c))frontText(root,clearMarks(c.text),c.indents.some(Boolean))
  else if(digital)fill47(root,c.digital47,c.body,clean)
  else {root.innerHTML=clean(c.body)
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  let node;while((node=walk.nextNode()))node.data=clearMarks(node.data)}
  if(c.notes4){
   const notes=document.createElement('p')
   notes.textContent='Notas · '+c.notes4
   root.append(notes)
  }
  return {title:xml(c.title),root,preliminary:front.has(c),indent:indents(c)}
 })
 const title=xml(s?.title.trim()||book.title),author=xml(s?.author.trim()||book.author||'Anónimo')
 let type
 if(kind==='epub'){
 type='application/epub+zip'
 files.mimetype=[strToU8(type),{level:0}]
 add('META-INF/container.xml','<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>')
 const html=(name,content)=>'<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="'+lang+'" lang="'+lang+'"><head><title>'+name+'</title>'+(digital?'<style type="text/css">'+xml(css47(s))+'</style>':'')+'</head><body>'+content+'</body></html>'
 const cover=typeof m.cover==='string'&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(m.cover)
 if(cover)files['cover.jpg']=Uint8Array.from(atob(m.cover.split(',')[1]),c=>c.charCodeAt(0))
 const metadata=(m.publisher?'<dc:publisher>'+xml(m.publisher)+'</dc:publisher>':'')+(m.rights?'<dc:rights>'+xml(m.rights)+'</dc:rights>':'')+(m.isbn?'<dc:identifier>urn:isbn:'+xml(m.isbn)+'</dc:identifier>':'')
 const uid=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
 const all=f=>items.map((c,i)=>f(c,i+1)).join('')
 add('book.opf','<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id" xml:lang="'+lang+'"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">tramindigo-'+uid+'</dc:identifier><dc:title>'+title+'</dc:title><dc:creator>'+author+'</dc:creator><dc:language>'+lang+'</dc:language>'+metadata+'<meta property="dcterms:modified">'+new Date().toISOString().split('.')[0]+'Z</meta></metadata><manifest>'+(cover?'<item id="cover" href="cover.jpg" media-type="image/jpeg" properties="cover-image"/>':'')+'<item id="toc" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>'+all((c,i)=>'<item id="c'+i+'" href="c'+i+'.xhtml" media-type="application/xhtml+xml"/>')+'</manifest><spine><itemref idref="toc"/>'+all((c,i)=>'<itemref idref="c'+i+'"/>')+'</spine></package>')
 add('nav.xhtml',html(title,'<h1>'+title+'</h1><p>'+author+'</p><nav epub:type="toc"><h2>Índice</h2><ol>'+all((c,i)=>'<li><a href="c'+i+'.xhtml">'+c.title+'</a></li>')+'</ol></nav>'))
 items.forEach(({root,title,preliminary,indent:[l,f,r]},i)=>{
 if(preliminary)styleFront(root,[l,f,r])
 else if(!digital&&(l+f+r))root.style.cssText=`margin-left:${l}cm;margin-right:${r}cm;text-indent:${f}cm`
 root.querySelectorAll('*').forEach(el=>{for(const a of [...el.attributes])if(a.name!=='style')el.removeAttribute(a.name)})
 root.querySelectorAll('strike').forEach(el=>{const s=document.createElement('s');s.append(...el.childNodes);el.replaceWith(s)})
 if(digital)digitalBody47(root,s)
 link47(root,book.foot47)
 const body=new XMLSerializer().serializeToString(root)
 add('c'+(i+1)+'.xhtml',html(title,'<h1>'+title+'</h1>'+(s?.mark?'<p class="orn47">'+xml(s.mark)+'</p>':'')+body))
 })
 }else{
 type='application/vnd.openxmlformats-officedocument.wordprocessingml.document'
 add('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')
 add('_rels/.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')
 const run=(t,style='',size=24)=>'<w:r><w:rPr><w:rFonts w:ascii="'+xml(font)+'" w:hAnsi="'+xml(font)+'"/>'+style+'<w:sz w:val="'+size+'"/></w:rPr><w:t xml:space="preserve">'+t+'</w:t></w:r>'
 let doc='<w:p>'+run(title,'<w:b/>',48)+'</w:p><w:p>'+run(author)+'</w:p>'
 for(const {title,root,indent} of items){
 const [left,first,right]=indent.map(n=>Math.round(n*1440/2.54))
 const ind='<w:ind w:left="'+left+'" w:right="'+right+'" w:firstLine="'+first+'"/>' 
 doc+='<w:p><w:pPr><w:pageBreakBefore/><w:outlineLvl w:val="0"/></w:pPr>'+run(title,'<w:b/>',36)+'</w:p>'
 let line='',align=''
 function flush(){if(line)doc+='<w:p>'+'<w:pPr>'+ind+(align?'<w:jc w:val="'+(align==='justify'?'both':align)+'"/>':'')+'</w:pPr>'+line+'</w:p>';line=''}
 function walk(n,style=''){
 if(n.nodeType===3){line+=run(xml(n.data),style);return}
 const tag=n.tagName
 if(tag==='BR'){line+='<w:r><w:br/></w:r>';return}
 const block=['P','DIV','UL','OL','LI','H2','H3','BLOCKQUOTE'].includes(tag)
 const previous=align
 if(block){flush();align=n.style.textAlign||previous}
 if(tag==='LI')line+=run(n.parentNode.tagName==='OL'?([...n.parentNode.children].indexOf(n)+1)+'. ':'• ')
 if(['STRONG','B','H2','H3'].includes(tag))style+='<w:b/>'
 if(['EM','I','BLOCKQUOTE'].includes(tag))style+='<w:i/>'
 if(tag==='U')style+='<w:u w:val="single"/>'
 if(tag==='STRIKE')style+='<w:strike/>'
 for(const child of n.childNodes)walk(child,style)
 if(block){flush();align=previous}
 }
 walk(root)
 }
 add('word/document.xml','<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+doc+'</w:body></w:document>')
 }
 download(book.title+(digital?' - Kindle':'')+'.'+kind,zipSync(files,{level:6}),type)
}
