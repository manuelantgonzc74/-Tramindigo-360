# Construir la identidad exclusivamente con los datos públicos del producto.
from pathlib import Path
from xml.sax.saxutils import escape, quoteattr
from PIL import Image
import os, shutil, json, re
name,pub,display=[os.environ['MSIX_'+key].strip() for key in ('NAME','PUBLISHER','DISPLAY')]
if not name or not pub.startswith('CN=') or not display:
    raise ValueError('Comprueba la identidad MSIX de Partner Center')
v=json.loads(Path('package.json').read_text())['version']
if not re.fullmatch(r'[1-9][0-9]*[.][0-9]+[.][0-9]+',v) or max(map(int,v.split('.')))>65535:
    raise ValueError('Versión incompatible con MSIX')
if os.getenv('GITHUB_EVENT_NAME')=='release' and os.getenv('GITHUB_REF_NAME')!='v'+v:
    raise ValueError('La etiqueta no coincide con package.json')
d=Path('msix-stage')
d.mkdir()
for f in ['Tramindigo.exe','Licencias.txt','Novedades.txt','Privacidad.txt','PRUEBAS-5.md',f'Manual-Tramindigo-{v}.pdf',f'Licencia-Tramindigo-{v}.txt']:
    shutil.copyfile(f,d/f)
shutil.copytree('diccionario',d/'Diccionario')
with Image.open('icono.png') as im:
    for size in (44,50,150):
        im.convert('RGBA').resize((size,size),Image.Resampling.LANCZOS).save(d/f'Logo{size}.png')
(d/'AppxManifest.xml').write_text(f"""<Package xmlns="http://schemas.microsoft.com/appx/manifest/foundation/windows10"
 xmlns:uap="http://schemas.microsoft.com/appx/manifest/uap/windows10"
 xmlns:rescap="http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities"
 IgnorableNamespaces="uap rescap">
 <Identity Name={quoteattr(name)} Publisher={quoteattr(pub)} Version="{v}.0" ProcessorArchitecture="x64"/>
 <Properties><DisplayName>Tramíndigo</DisplayName><PublisherDisplayName>{escape(display)}</PublisherDisplayName><Logo>Logo50.png</Logo></Properties>
 <Resources><Resource Language="es-ES"/><Resource Language="en-US"/><Resource Language="fr-FR"/><Resource Language="pt-BR"/></Resources>
 <Dependencies><TargetDeviceFamily Name="Windows.Desktop" MinVersion="10.0.19041.0" MaxVersionTested="10.0.22621.0"/></Dependencies>
 <Applications><Application Id="Tramindigo" Executable="Tramindigo.exe" EntryPoint="Windows.FullTrustApplication">
 <uap:VisualElements DisplayName="Tramíndigo" Description="Escritura y planificación de novelas" Square150x150Logo="Logo150.png" Square44x44Logo="Logo44.png" BackgroundColor="transparent"/>
 <Extensions><uap:Extension Category="windows.fileTypeAssociation"><uap:FileTypeAssociation Name="tramindigo"><uap:SupportedFileTypes><uap:FileType>.tramindigo</uap:FileType></uap:SupportedFileTypes></uap:FileTypeAssociation></uap:Extension></Extensions>
 </Application></Applications>
 <Capabilities><rescap:Capability Name="runFullTrust"/><DeviceCapability Name="microphone"/></Capabilities>
</Package>""",encoding='utf-8')
