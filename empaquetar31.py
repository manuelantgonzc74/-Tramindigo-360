# Crea el ZIP de Windows con el instalador, el manual y los avisos de licencia. Los nombres siguen
# la convención de publicación.
import zipfile,hashlib,pathlib
P=pathlib.Path
files='Instalar-Tramindigo-4.7.1.exe PRUEBAS-4.md Manual-Tramindigo-4.7.1.pdf Licencia-Tramindigo-4.7.1.txt LEEME.txt Novedades.txt Privacidad.txt Licencias.txt'.split()
def checksum(f):return hashlib.sha256(P(f).read_bytes()).hexdigest()+'  '+P(f).name+'\n'
P('SHA256SUMS.txt').write_text(''.join(map(checksum,files)))
out='../Tramindigo-4.7.1-Windows.zip'
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
 for f in files+['SHA256SUMS.txt']:z.write(f)
with zipfile.ZipFile(out) as z:assert z.testzip()==None
P('../Tramindigo-4.7.1-SHA256.txt').write_text(checksum(out)+checksum(files[0]))
