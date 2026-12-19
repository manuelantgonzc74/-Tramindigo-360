# Crea el ZIP de Windows con el instalador, el manual y los avisos de licencia. Los nombres siguen
# la convención de publicación.
import zipfile,hashlib,pathlib
P=pathlib.Path
files='Instalar-Tramindigo-5.1.0.exe PRUEBAS-5.md Manual-Tramindigo-5.1.0.pdf Licencia-Tramindigo-5.1.0.txt LEEME.txt Novedades.txt Privacidad.txt Licencias.txt'.split()
def checksum(f):return hashlib.sha256(P(f).read_bytes()).hexdigest()+'  '+P(f).name+'\n'
P('SHA256SUMS.txt').write_text(''.join(map(checksum,files)))
out='../Tramindigo-5.1.0-Windows.zip'
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
 for f in files+['SHA256SUMS.txt']:z.write(f)
with zipfile.ZipFile(out) as z:assert z.testzip()==None
P('../Tramindigo-5.1.0-SHA256.txt').write_text(checksum(out)+checksum(files[0]))
