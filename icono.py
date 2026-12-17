# Rasteriza el logotipo SVG con Inkscape y prepara el recurso de icono usado al compilar Windows.
from PIL import Image
import subprocess
subprocess.run(['inkscape','icono.svg','--export-filename=icono.png','--export-width=1024'],check=True)
with Image.open('icono.png') as im:
    im.save('pluma.ico',sizes=[(i,i) for i in (16,20,24,32,40,48,64,96,128,256)])
