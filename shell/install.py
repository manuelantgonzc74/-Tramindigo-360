# Construye el archivo ASAR y copia el núcleo y los recursos en cada destino de Electron.
# ci/unix.sh selecciona las llamadas a setup según el sistema de compilación.
from pathlib import Path as P
import os,shutil,plistlib,struct,json
from PIL import Image
base=P('.electron341')
# El identificador interno de macOS debe avanzar junto al nombre de la versión.
version=json.loads(P('package.json').read_text())['version']
major,minor,patch=map(int,version.split('.'))
build_number=str(major*10000+minor*100+patch)
def pack():
 data=b'';files={}
 for f in sorted((base/'bundle').iterdir()):
  b=f.read_bytes();files[f.name]=dict(size=len(b),offset=str(len(data)));data+=b
 header=json.dumps(dict(files=files)).encode()
 n=(len(header)+3)//4*4
 return struct.pack('<IIII',4,n+8,n+4,len(header))+header.ljust(n,b'\0')+data
def setup(r,platform):
 default=r/'default_app.asar'
 if default.exists():default.rename(base/(platform+'.default'))
 (r/'app.asar').write_bytes(pack())
 shutil.copy(base/(platform+'-core'),r/'biblioteca')
 for f in ['PRUEBAS-5.md','Manual-Tramindigo-5.3.2.pdf','Licencia-Tramindigo-5.3.2.txt','Privacidad.txt','Novedades.txt','Licencias.txt']:
  shutil.copy(f,r)
 shutil.copytree('diccionario',r/'Diccionario',dirs_exist_ok=True)
 shutil.copy('icono.png',r/'icon.png')
 for f in r.rglob('*'):
  if f.is_symlink():continue
  f.chmod(0o755 if f.is_dir() or f.name=='biblioteca' else 0o644)
setup(base/'linux/resources','linux-amd64')
for a in ['x64','arm64']:
 root=base/('mac-'+a)
 app=root/'Tramindigo.app'
 if not app.exists():(root/'Electron.app').rename(app)
 c=app/'Contents';r=c/'Resources'
 setup(r,'darwin-'+('amd64' if a=='x64' else a))
 for f in ['LICENSE','LICENSES.chromium.html']:shutil.copy(root/f,r/f)
 info=plistlib.loads((c/'Info.plist').read_bytes())
 info.update(CFBundleDocumentTypes=[dict(CFBundleTypeExtensions=['tramindigo'],CFBundleTypeRole="Editor",CFBundleTypeIconFile="electron.icns",CFBundleTypeName='Proyecto Tramíndigo')],NSMicrophoneUsageDescription='Grabar notas de voz para tus novelas cuando pulses Grabar.',CFBundleName='Tramíndigo',CFBundleDisplayName='Tramíndigo',CFBundleIdentifier='com.tramindigo.desktop4',CFBundleVersion=build_number,CFBundleShortVersionString=version)
 (c/'Info.plist').write_bytes(plistlib.dumps(info))
 Image.open(r/'icon.png').convert('RGBA').save(r/'electron.icns')
