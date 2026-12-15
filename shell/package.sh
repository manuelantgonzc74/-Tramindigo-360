set -e
out="$PWD"
cd .electron341
d="$PWD/deb35r5"
mkdir -p "$d"/{DEBIAN,opt,usr/share/applications,usr/share/icons/hicolor/512x512/apps,usr/bin}
cp -al linux "$d/opt/tramindigo-pruebas"
find "$d" -type d -exec chmod 755 {} +
find "$d/opt/tramindigo-pruebas" -type f -exec chmod a+r {} +
chmod 755 "$d/opt/tramindigo-pruebas/"{electron,chrome_crashpad_handler,resources/biblioteca}
ln -s /opt/tramindigo-pruebas/electron "$d/usr/bin/tramindigo-pruebas"
convert linux/resources/icon.png -resize 512x512 "$d/usr/share/icons/hicolor/512x512/apps/tramindigo-pruebas.png"
cat > "$d/DEBIAN/control" <<'DOC'
Package: tramindigo-pruebas
Version: 3.7.0~beta1-1
Section: editors
Priority: optional
Architecture: amd64
Maintainer: Manuel Antonio González Cabrera
Depends: libgtk-3-0 | libgtk-3-0t64, libnss3, libxss1, libasound2 | libasound2t64, libgbm1, libxkbcommon0, libx11-6, libxcomposite1, libxdamage1, libxrandr2, libatk-bridge2.0-0 | libatk-bridge2.0-0t64, libdrm2, libxtst6, libcups2 | libcups2t64
Description: Planificación y escritura de novelas en español
 Editor de novelas con biblioteca local, notas, revisión y ambientes de escritura.
DOC
cat > "$d/usr/share/applications/tramindigo-pruebas.desktop" <<'DOC'
[Desktop Entry]
Name=Tramíndigo Pruebas
Comment=Planifica y escribe tu novela
Exec=/opt/tramindigo-pruebas/electron
Icon=tramindigo-pruebas
Type=Application
Terminal=false
Categories=Office;WordProcessor;
DOC
chmod 644 "$d"/DEBIAN/control "$d"/usr/share/applications/* "$d"/usr/share/icons/hicolor/512x512/apps/*
(cd "$out/shell/ubuntu" && bash package.sh "$d" "$out/Tramindigo-3.7.0~beta1-1-Ubuntu-amd64.deb")
for arch in arm64 x64; do
(
cd mac-$arch
find Tramindigo-Pruebas.app -type d -exec chmod 755 {} +
cat > LEEME.txt <<'DOC'
Tramíndigo 3.7.0-beta.1 · macOS · Edición de prueba
Abre el ZIP en tu Mac y arrastra Tramindigo-Pruebas.app a Aplicaciones.
Usa la edición arm64 si tu Mac tiene chip de Apple o x64 si tiene Intel.
Esta versión tiene firma local ad hoc, sin Developer ID ni notarización.
Gatekeeper puede impedir la apertura. No desactives las protecciones del equipo.
La aplicación aún no se ha probado directamente en macOS.
Biblioteca y audios propios en ~/Library/Application Support/Tramindigo-Pruebas.
Para trasladar tus novelas, usa Archivo > Copia de la biblioteca en el equipo
de origen y Archivo > Importar copia en el de destino. Los sonidos importados
se transfieren aparte copiando la carpeta Ambientes. No hay sincronización automática.
El manual está en Ayuda. Los atajos del editor usan Control y pueden requerir Fn.
DOC
chmod 644 LEEME.txt
zip -qry -3 "$out/Tramindigo-3.7.0-beta.1-macOS-$arch.zip" Tramindigo-Pruebas.app LEEME.txt
unzip -tq "$out/Tramindigo-3.7.0-beta.1-macOS-$arch.zip"
) &
done
wait
