from pathlib import Path
import subprocess
p=Path("main.js")
s=p.read_text()
try:
 p.write_text(s[:s.index('async function autoCheck()')] + """async function autoCheck(){}
function checkUpdates(){
 modal('Actualizaciones de Flatpak','<p>Tramíndigo '+version+' · Flatpak</p><p>Si instalaste la aplicación desde Flathub, usa la sección Actualizaciones de tu gestor de software o ejecuta <code>flatpak update com.tramindigo.Tramindigo</code>.</p><p>Si instalaste un archivo local, descarga la nueva versión de la misma fuente.</p>')
}
""" + s[s.index('function binCount()'):])
 subprocess.run(['npm','run','build'],check=True)
finally:
 p.write_text(s)
