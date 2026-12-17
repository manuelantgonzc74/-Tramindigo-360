// Compila el editor y los recursos de Windows antes del ejecutable x64. La opción --instalador
// invoca NSIS.
import {execFileSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import './build.mjs'

const run=(tool,args,env=process.env)=>execFileSync(tool,args,{stdio:'inherit',env})
run('go',['run','github.com/akavel/rsrc','-ico','pluma.ico','-arch','amd64','-o','icon_windows_amd64.syso'])
run('go',['build','-trimpath','-buildvcs=false','-ldflags=-H windowsgui -s -w','-o','Tramindigo.exe','.'],
    {...process.env,GOOS:'windows',GOARCH:'amd64',CGO_ENABLED:'0'})
if(process.argv.includes('--instalador')){
  const nsis=['ProgramFiles(x86)','ProgramFiles'].map(key=>join(process.env[key]||'','NSIS','makensis.exe')).find(file=>existsSync(file))
  run(nsis||'makensis',['-INPUTCHARSET','UTF8','-V2','instalar.nsi'])
}
