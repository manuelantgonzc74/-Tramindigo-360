// SPDX-License-Identifier: GPL-3.0-only
// Empaqueta únicamente los módulos y voces de meSpeak fijados en el lockfile.
// Al abrir un proyecto no se carga el sintetizador. El lector obtiene este
// recurso del núcleo cuando necesita una voz integrada, incluso sin conexión.
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
const root=new URL('./node_modules/mespeak/',import.meta.url)
const read=path=>readFileSync(new URL(path,root),'utf8')
const json=path=>JSON.parse(read(path))
const voices=['es-la','es','en/en-us','en/en','pt','pt-pt','fr','de','it','ca','nl','pl']
const pack=voices.map(key=>{
 const v=json('voices/'+key+'.json')
 if(v.voice_id!==key)throw Error('Identificador de voz incorrecto')
 return v
})
// Los CommonJS del paquete reciben un módulo privado y una sola dependencia
// estática. El texto del lector se entrega después por postMessage, nunca
// como código. No se evalúan cadenas ni se cargan scripts de otras ubicaciones.
const source=`
const config=${JSON.stringify(json('src/mespeak_config.json'))}
const voices=new Map(${JSON.stringify(pack)}.map(v=>[v.voice_id,v]))
function createEngine(){
 const console={warn(){},log(){},error(){}}
 const es={exports:{}},api={exports:{}}
 ;(function(module){
 ${read('src/ESpeak.js')}
 })(es)
 ;(function(module,require){
 ${read('src/index.js')}
 })(api,name=>{
  if(name!=='./ESpeak.js')throw Error('Dependencia desconocida')
  return es.exports
 })
 api.exports.loadConfig(config)
 return api.exports
}
`+readFileSync(new URL('./workerSource502.js',import.meta.url),'utf8')
writeFileSync(new URL('./readerEngine502.txt',import.meta.url),gzipSync(source,{level:9}).toString('base64'))
