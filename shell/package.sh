# Script de empaquetado de escritorio. Prepara el árbol DEB histórico y los archivos de macOS.
# La distribución de Linux en la serie 4 se construye con flatpak/build.sh.
set -e
out="$PWD"
cd .electron341
# La automatización pide solo macOS. El flujo histórico conserva ambos destinos.
if [[ ${1:-} != --mac-only ]]; then
d="$PWD/deb35r5"
mkdir -p "$d"/{DEBIAN,opt,usr/share/applications,usr/share/icons/hicolor/512x512/apps,usr/bin}
cp -al linux "$d/opt/tramindigo4"
find "$d" -type d -exec chmod 755 {} +
find "$d/opt/tramindigo4" -type f -exec chmod a+r {} +
chmod 755 "$d/opt/tramindigo4/"{electron,chrome_crashpad_handler,resources/biblioteca}
ln -s /opt/tramindigo4/electron "$d/usr/bin/tramindigo4"
convert linux/resources/icon.png -resize 512x512 "$d/usr/share/icons/hicolor/512x512/apps/tramindigo4.png"
mkdir -p "$d/usr/share/mime/packages" "$d/usr/share/icons/hicolor/512x512/mimetypes"
cp "$d/usr/share/icons/hicolor/512x512/apps/tramindigo4.png" "$d/usr/share/icons/hicolor/512x512/mimetypes/application-x-tramindigo.png"
cat > "$d/usr/share/mime/packages/tramindigo4.xml" <<'XML'
<?xml version="1.0"?>
<mime-info xmlns="http://www.freedesktop.org/standards/shared-mime-info">
 <mime-type type="application/x-tramindigo">
  <comment>Novela de Tramíndigo</comment>
  <glob pattern="*.tramindigo"/>
  <icon name="application-x-tramindigo"/>
 </mime-type>
</mime-info>
XML
chmod 755 "$d/usr/share/mime" "$d/usr/share/mime/packages" "$d/usr/share/icons/hicolor/512x512/mimetypes"
chmod 644 "$d/usr/share/mime/packages/tramindigo4.xml" "$d/usr/share/icons/hicolor/512x512/mimetypes/application-x-tramindigo.png"
cat > "$d/DEBIAN/control" <<'DOC'
Package: tramindigo4
Version: 4.7.2-1
Section: editors
Priority: optional
Architecture: amd64
Maintainer: Manuel Antonio González Cabrera
Depends: libgtk-3-0 | libgtk-3-0t64, libnss3, libxss1, libasound2 | libasound2t64, libgbm1, libxkbcommon0, libx11-6, libxcomposite1, libxdamage1, libxrandr2, libatk-bridge2.0-0 | libatk-bridge2.0-0t64, libdrm2, libxtst6, libcups2 | libcups2t64
Description: Planificación y escritura de novelas en español
 Editor de novelas con biblioteca local, notas, revisión y ambientes de escritura.
DOC
cat > "$d/usr/share/applications/tramindigo4.desktop" <<'DOC'
[Desktop Entry]
Name=Tramíndigo 4
Comment=Planifica y escribe tu novela
Exec=/opt/tramindigo4/electron
Icon=tramindigo4
MimeType=application/x-tramindigo;
Type=Application
Terminal=false
Categories=Office;WordProcessor;
DOC
chmod 644 "$d"/DEBIAN/control "$d"/usr/share/applications/* "$d"/usr/share/icons/hicolor/512x512/apps/*
(cd "$out/shell/ubuntu" && bash package.sh "$d" "$out/Tramindigo-4.7.2-1-Ubuntu-amd64.deb")
fi
for arch in arm64 x64; do
(
cd mac-$arch
find Tramindigo.app -type d -exec chmod 755 {} +
cat > LEEME.txt <<'DOC'
Tramíndigo 4.7.2 · macOS · Código abierto
Abre el ZIP en tu Mac y arrastra Tramindigo4.app a Aplicaciones.
Usa la edición arm64 si tu Mac tiene chip de Apple o x64 si tiene Intel.
Esta versión tiene firma local ad hoc, sin Developer ID ni notarización.
Gatekeeper puede impedir la apertura. No desactives las protecciones del equipo.
La aplicación aún no se ha probado directamente en macOS.
Biblioteca y audios propios en ~/Library/Application Support/Tramindigo4.
Para trasladar tus novelas, usa Archivo > Copia de la biblioteca en el equipo
de origen y Archivo > Importar copia en el de destino. Los sonidos importados
se transfieren aparte copiando la carpeta Ambientes. No hay sincronización automática.
El manual está en Ayuda. Los atajos del editor usan Control y pueden requerir Fn.
DOC
chmod 644 LEEME.txt
mv Tramindigo.app Tramindigo4.app
zip -qry -3 "$out/Tramindigo-4.7.2-macOS-$arch.zip" Tramindigo4.app LEEME.txt
unzip -tq "$out/Tramindigo-4.7.2-macOS-$arch.zip"
)
done
