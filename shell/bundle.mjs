// Empaqueta por separado los procesos principal y de precarga de Electron antes de construir el
// archivo ASAR.
import {build} from 'rolldown'
import fs from 'node:fs'
for(const name of ['main','preload'])await build({input:'shell/'+name+'.cjs',external:[/^node:/,'electron'],output:{file:'.electron341/bundle/'+name+'.cjs',format:'cjs',minify:true}})
fs.writeFileSync('.electron341/bundle/package.json',JSON.stringify({name:'tramindigo',productName:'Tramíndigo',version:'5.1.0',main:'main.cjs'}))
