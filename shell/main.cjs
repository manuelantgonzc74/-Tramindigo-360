// Proceso principal de Electron. Coordina ventanas y permisos y relaciona cada respuesta de Go con
// su petición.
// La vista del manual se crea sin el puente de datos que utiliza el editor.
const {app,BrowserWindow,ipcMain,shell,protocol,session,Menu,dialog}=require('electron')
const path=require('node:path'),fs=require('node:fs'),{spawn}=require('node:child_process')
const resources=process.resourcesPath
const url='tramindigo://local/editor'
app.setName('Tramíndigo')
const profile=path.join(app.getPath('appData'),'Tramindigo4')
fs.mkdirSync(profile,{recursive:true})
app.setPath('userData',profile)
const library=path.join(profile,'Biblioteca')
let launch=process.argv.slice(1).find(v=>v.toLowerCase().endsWith('.tramindigo'))
let reader
async function openManual(){
 const name='Manual-Tramindigo-'+app.getVersion()+'.pdf'
 const file=path.join(resources,name)
 await fs.promises.access(file,fs.constants.R_OK)
 if(process.platform!=='linux'&&!(await shell.openPath(file)))return true
 if(reader&&!reader.isDestroyed()){reader.show();reader.focus();return true}
 const view=new BrowserWindow({parent:win,title:'Manual · Tramíndigo '+app.getVersion(),width:960,height:780,show:false,autoHideMenuBar:true,webPreferences:{plugins:true,sandbox:true,nodeIntegration:false,contextIsolation:true,devTools:false}})
 reader=view
 view.on('closed',()=>{if(reader===view)reader=null})
 view.webContents.setWindowOpenHandler(()=>({action:'deny'}))
 view.webContents.on('will-navigate',e=>e.preventDefault())
 view.on('page-title-updated',e=>e.preventDefault())
 try{await view.loadFile(file);if(!view.isDestroyed())view.show()}
 catch(e){if(!view.isDestroyed())view.destroy();throw e}
 return true
}
let pendingFile
app.on('open-file',(e,file)=>{e.preventDefault();if(core)pendingFile=file;else launch=file})
let win,core,ready=false,closing=false,seq=0
const pend=new Map()
protocol.registerSchemesAsPrivileged([{scheme:'tramindigo',privileges:{standard:true,secure:true}}])
if(!app.requestSingleInstanceLock())app.quit()
else {
app.on('second-instance',(_,argv)=>{pendingFile=argv.find(f=>f.toLowerCase().endsWith('.tramindigo'));if(win){if(win.isMinimized())win.restore();win.focus()}})
app.whenReady().then(start).catch(e=>{dialog.showErrorBox('Tramíndigo',e.message);app.exit(1)})
}
function call(action,data={}){
 return new Promise((resolve,reject)=>{
 if(!core||core.exitCode!==null||!core.stdin.writable)return reject(Error('Almacenamiento no disponible'))
 const id=++seq;pend.set(id,{resolve,reject})
 core.stdin.write(JSON.stringify({id,action,data})+'\n')
 })
}
async function start(){
 core=spawn(path.join(resources,'biblioteca'),launch?[library,launch]:[library],{stdio:['pipe','pipe','inherit']})
 const failed=()=>{for(const v of pend.values())v.reject(Error('Almacenamiento local no disponible'));pend.clear()}
 core.on('error',failed);core.on('exit',failed);core.stdin.on('error',failed)
 require('node:readline').createInterface({input:core.stdout}).on('line',line=>{
 const r=JSON.parse(line),cb=pend.get(r.id);pend.delete(r.id)
 if(cb)r.error?cb.reject(Error(r.error)):cb.resolve(r.value)
 })
 const page=await call('page')
 protocol.handle('tramindigo',req=>req.url===url?new Response(page,{headers:{'Content-Type':'text/html; charset=utf-8',"Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; worker-src blob:; img-src data: blob:; font-src data:; media-src blob: data:; frame-src 'self' about:; base-uri 'none'; form-action 'none'"}}):new Response('',{status:404}))
 session.defaultSession.setPermissionRequestHandler((sender,permission,callback,info)=>{
  const allowed=permission==='media' && sender===win?.webContents && sender.getURL()===url &&
    info.isMainFrame && info.requestingUrl===url && info.mediaTypes?.length===1 && info.mediaTypes[0]==='audio'
  callback(!!allowed)
 })
 win=new BrowserWindow({title:'Tramíndigo 5.0.2',show:false,backgroundColor:"#1d1a34",width:1150,height:760,icon:path.join(resources,'icon.png'),webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,sandbox:true,nodeIntegration:false,devTools:false,backgroundThrottling:false}})
 const wc=win.webContents
 wc.setWindowOpenHandler(()=>({action:'deny'}))
 wc.on('will-navigate',e=>e.preventDefault())
 if(process.platform!=='darwin')Menu.setApplicationMenu(null)
 else Menu.setApplicationMenu(Menu.buildFromTemplate([{label:'Tramíndigo',submenu:[{role:'about'},{role:'hide'},{role:'quit'}]},{label:'Edición',submenu:[{role:'undo'},{role:'redo'},{role:'cut'},{role:'copy'},{role:'paste'},{role:'selectAll'}]}]))
 wc.on('before-input-event',(e,k)=>{if(k.type==='keyDown'&&(k.key==='F5'||((k.meta||k.control)&&k.key.toLowerCase()==='r')))e.preventDefault()})
 // Aceptar solicitudes solo desde el marco principal del editor. La ventana
 // del manual también pertenece a la aplicación, pero no debe acceder a la biblioteca.
 ipcMain.handle('tramindigo',async(e,a,p)=>{
 if(e.sender!==wc||e.senderFrame!==wc.mainFrame||e.senderFrame.url!==url)throw Error('Acceso denegado')
 switch(a){
 case "pending4":{
  if(!pendingFile)return false
  const file=pendingFile;pendingFile=null
  return call("pending4",{path:file})
 }
 case "docSelect":throw Error("Acceso denegado")
 case "docPick":{
 const opts={filters:[{name:"Tramíndigo",extensions:["tramindigo"]}]}
 const choice=p.save?await dialog.showSaveDialog(win,{...opts,defaultPath:String(p.name).replace(/[^\p{L}\p{N} ._-]/gu,"_").slice(0,100)+".tramindigo"}):await dialog.showOpenDialog(win,{...opts,properties:["openFile"]})
 if(choice.canceled)return false
 let file=p.save?choice.filePath:choice.filePaths[0]
 if(p.save&&!file.toLowerCase().endsWith(".tramindigo"))file+=".tramindigo"
 return call("docSelect",{path:file})
 }
 case 'voiceBackend':return 'electron'
 case 'titleTheme':require('electron').nativeTheme.themeSource=p.dark?'dark':'light';win.setBackgroundColor(p.dark?'#242435':'#ffffff');return true
 case 'updateFolder':return shell.openPath(path.join(library,'Actualizaciones'))
 case 'folder':return shell.openPath(library)
 // Destino fijo. Nunca pasar a openExternal la entrada del editor o de GitHub.
 case 'openReleases471':
  await shell.openExternal('https://github.com/manuelantgonzc74/-Tramindigo-360/releases/latest')
  return true
 case 'manual':return openManual()
 case 'fullscreen':win.setFullScreen(!!p.on);return true
 case 'ready':ready=true;return true
 case 'exit':closing=true;setImmediate(()=>win.destroy());return true
 case 'page':throw Error()
 default:return call(a,p)
 }
 })
 win.on('close',e=>{if(ready&&!closing){e.preventDefault();wc.executeJavaScript('window.closePluma()')}})
 win.on('leave-full-screen',()=>wc.executeJavaScript("if(document.querySelector('#app.focus'))document.querySelector('#exitFocus').click()"))
 win.on('closed',()=>{core.stdin.end(closing?'{"id":0,"action":"sessionEnd"}\n':'');app.quit()})
 // En Wayland una ventana oculta puede esperar al compositor indefinidamente.
 // Mostrar el fondo del arranque permite presentar el logo mientras carga la biblioteca.
 win.maximize()
 win.show()
 await win.loadURL(url)
}
