// Expone plumaAPI al marco principal del editor mediante contextBridge. El proceso principal
// valida al emisor.
const {ipcRenderer,contextBridge}=require('electron')
if(process.isMainFrame)contextBridge.exposeInMainWorld('plumaAPI',async(_,action,data)=>{
 const value=await ipcRenderer.invoke('tramindigo',action,data)
 if(action==='sound'&&value){const a=new Audio('data:audio/wav;base64,'+value);await a.play();return true}
 return value
})
