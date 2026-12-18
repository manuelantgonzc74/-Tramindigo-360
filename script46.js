// SPDX-License-Identifier: GPL-3.0-only
// Subconjunto de Fountain. Los bloques se comparten entre la vista previa y el archivo FDX.
import {download} from './publication'
export function blocks(text){
 let dialogue=false
 return text.split(/\r?\n/).map(raw=>{
  const line=raw.trim()
  if(!line){dialogue=false;return ['Action','']}
  if(line.startsWith('@')){dialogue=true;return ['Character',line.slice(1).toUpperCase()]}
  if(/^\(.*\)$/.test(line))return ['Parenthetical',line]
  if(dialogue&&!/^[.!>]/.test(line))return ['Dialogue',line]
  dialogue=false
  if(/^(INT|EXT|INT\/EXT)\./i.test(line))return ['Scene Heading',line]
  const kind={'.':'Scene Heading','>':'Transition','!':'Action'}[line[0]]
  return [kind||'Action',kind?line.slice(1):line]
 })
}
export function scriptFile(text,ext){
 if(ext==='fountain')return download('Guion.fountain',text)
 const xml=s=>s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const body=blocks(text).filter(([,t])=>t).map(([kind,t])=>'<Paragraph Type="'+kind+'"><Text>'+xml(t)+'</Text></Paragraph>').join('')
 download('Guion.fdx','<?xml version="1.0" encoding="UTF-8"?><FinalDraft DocumentType="Script" Template="No" Version="1"><Content>'+body+'</Content></FinalDraft>','application/xml')
}
