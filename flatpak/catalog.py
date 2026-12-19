# Recibe el árbol de instalación y el identificador de la aplicación. Genera el catálogo y los
# iconos para el paquete local.
import sys, gzip, shutil
from pathlib import Path
import xml.etree.ElementTree as ET
from PIL import Image
share=Path(sys.argv[1])/'share'
app=sys.argv[2]
catalog=share/'app-info'
(catalog/'xmls').mkdir(parents=True,exist_ok=True)
root=ET.Element('components',version='0.15',origin='flatpak')
component=ET.parse(share/'metainfo'/(app+'.metainfo.xml')).getroot()
root.append(component)
with Image.open(share/'icons/hicolor/256x256/apps'/(app+'.png')) as icon:
 for size in (64,128):
  folder=catalog/'icons/flatpak'/f'{size}x{size}'
  folder.mkdir(parents=True,exist_ok=True)
  icon.resize((size,size),Image.Resampling.LANCZOS).save(folder/(app+'.png'))
  ET.SubElement(component,'icon',type='cached',width=str(size),height=str(size)).text=app+'.png'
(catalog/'xmls'/(app+'.xml.gz')).write_bytes(gzip.compress(ET.tostring(root,encoding='utf-8',xml_declaration=True),mtime=0))
