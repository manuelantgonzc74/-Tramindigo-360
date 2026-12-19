// SPDX-License-Identifier: GPL-3.0-only
// Copias de intercambio en texto plano. Los datos de la novela no se usan como órdenes TeX.
import {zipSync,strToU8} from 'fflate'
import {download} from './publication'
const xml=s=>s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const tex=s=>s.replace(/[\\{}#%&_$^~]/g,c=>({'\\':'\\textbackslash{}','^':'\\textasciicircum{}','~':'\\textasciitilde{}'}[c]||'\\'+c))
export function exchange(format,rows,chapterText){
 const chapters=rows.map(({c})=>({name:c.title.replace(/[\r\n]+/g,' '),lines:chapterText(c).split(/\r?\n/)}))
 if(!chapters.length)return
 const name='Manuscrito.'+format
 if(format==='tex'){
  const body=chapters.map(c=>'\\chapter{'+tex(c.name)+'}\n'+c.lines.map(tex).join('\n\n')).join('\n')
  return download(name,'\\documentclass{book}\n\\usepackage[T1]{fontenc}\n\\begin{document}\n'+body+'\n\\end{document}\n')
 }
 if(format==='fountain')return download(name,chapters.map(c=>'# '+c.name+'\n\n'+c.lines.join('\n')).join('\n\n'))
 if(format==='fdx'){
  const paragraph=(kind,text)=>'<Paragraph Type="'+kind+'"><Text>'+xml(text)+'</Text></Paragraph>'
  const body=chapters.map(c=>paragraph('Scene Heading',c.name)+c.lines.map(line=>{
   const m=/^([@.>!])(.*)$/.exec(line)
   return m?paragraph({'@':'Character','.':'Scene Heading','>':'Transition','!':'Action'}[m[1]],m[2]):paragraph('Action',line)
  }).join('')).join('')
  return download(name,'<?xml version="1.0" encoding="UTF-8"?><FinalDraft DocumentType="Script" Template="No" Version="1"><Content>'+body+'</Content></FinalDraft>','application/xml')
 }
 if(format!=='odt')return
 const mime='application/vnd.oasis.opendocument.text'
 const body=chapters.map(c=>'<text:h text:outline-level="1">'+xml(c.name)+'</text:h>'+c.lines.map(s=>'<text:p>'+xml(s)+'</text:p>').join('')).join('')
 const content='<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" office:version="1.2"><office:body><office:text>'+body+'</office:text></office:body></office:document-content>'
 const manifest='<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2"><manifest:file-entry manifest:full-path="/" manifest:version="1.2" manifest:media-type="'+mime+'"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/></manifest:manifest>'
 download(name,zipSync({mimetype:[strToU8(mime),{level:0}],'content.xml':strToU8(content),'META-INF/manifest.xml':strToU8(manifest)}),mime)
}
