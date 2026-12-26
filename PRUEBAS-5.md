# Tramíndigo 5.3.2 · Guía de comprobación

### Manuscritos largos y cambio de proyecto

Prueba con una copia de la novela. Cambia el tema e inmediatamente usa Guardar como. Comprueba que el tema se conserva. Desde la vista en paralelo, edita un capítulo y solicita abrir otro archivo desde el sistema. Termina de escribir y vuelve al editor. Comprueba que el primer archivo conserva el último cambio y el segundo se abre sin mezclar textos.

La prueba testLong532.mjs usa el núcleo Go con perfiles temporales y archivos .tramindigo. Compara todos los capítulos, incluido el formato, después de reiniciar el proceso. Las mediciones corresponden al procesamiento del evento de entrada y excluyen el repintado.

### Rueda del ratón en Windows 11

En un capítulo de varias pantallas selecciona una frase y pulsa F8. Sin presionar la rueda, gira hacia arriba y abajo. Mueve el puntero al borde superior y verifica que aparezca el botón de salida. Comprueba que la flecha responda, que el texto siga seleccionado y que Esc restaure la ventana. Repite en el modo compatible y con hojas numeradas. El test automatizado del editor se ejecuta con node testFocusWheel53.mjs. La prueba física en el equipo afectado es independiente.

Usa una carpeta de prueba y una copia externa de tus proyectos. La aplicación comparte el perfil local de la serie 4. La verificación del guardado y la recuperación local complementan las copias externas.

1. Abre una copia de un proyecto 4.x con un nombre distinto. Comprueba texto, imágenes, notas de voz, capítulos, color y sangrías tras cerrar y abrir la aplicación.
2. Crea dos niveles de carpetas y abre varias pestañas. Selecciona dos capítulos con Ctrl o Cmd y cambia sus estados. Comprueba el orden del manuscrito y la edición en paralelo.
3. Crea una pista y su resolución en Continuidad de la saga. Mueve la resolución antes de la pista y consulta Avisos. Usa la matriz para mover una escena y comprueba su ubicación en el tablero.
4. En una nota de investigación, registra la fuente y el capítulo. Reordena los capítulos y abre la referencia. Ejecuta Revisión literaria y ve al texto de un ejemplo.
5. Guarda un mapa con una ruta y una tarjeta vinculada. Consulta el calendario. Cierra y vuelve a abrir el libro. Comprueba las capas y exporta una rama del árbol.
6. Compila un PDF con páginas pares e impares, créditos, dedicatoria, notas al pie e ilustraciones. Comprueba la vista previa, el corte y la impresión. Verifica tu EPUB con la revisión local y con EPUBCheck.
7. Guarda dos cambios en el archivo. Espera a que cada guardado termine. En Archivo > Recuperar versión anterior revisa el contenido y guarda una copia con un nombre libre. Asegúrate de poder abrir el original y la copia. Repite con un archivo de prueba cifrado.

8. En Ayuda > Buscar actualizaciones desactiva la consulta automática. Reinicia y comprueba el ajuste. Prueba Comprobar ahora con y sin conexión. Elige Abrir descargas en GitHub y comprueba que dirige a la última publicación estable. Reactiva el ajuste si lo deseas.

9. Activa Numerar hojas del manuscrito sin modo máquina de escribir. Continúa el mismo párrafo durante tres hojas. Desplázate hasta la línea activa y escribe con el teclado. Verifica que la vista no vuelva al principio del párrafo. Prueba Intro, Mayús + Intro, deshacer y cambiar el tamaño de la ventana. Repite con el centrado activado.
10. En Vista > Personalizar accesos añade Mapa mental a la izquierda y Compilar libro impreso a la pestaña Escritura. Oculta y mueve un acceso. Guarda, cambia de sección y reinicia. Restablece una sola barra y comprueba las otras. Verifica que Cancelar descarta los cambios y que personalizar accesos no altera el archivo de la novela.

11. Abre Vista > Modo lectura, cambia de capítulo, pulsa una frase y ajusta el tamaño de letra. Prueba también Herramientas > Leer en voz alta con una selección. Sin red, cambia de voz y velocidad, pausa y reanuda. Cierra con Esc y comprueba que el audio se detiene sin alterar el manuscrito.
12. Envía a la papelera un mapa general y uno adicional, reinicia y recupéralos. Comprueba los trazos y enlaces. Recupera un mapa compartido desde otro libro de la saga. Cancela el vaciado y confirma que el mapa permanece disponible.

## Para quienes compilan

En el código fuente etiquetado v5.3.2, usa Node 24 y la versión de Go de go.mod. En Linux, con Chromium disponible, ejecuta desde el directorio del código

```sh
npm ci
npm run build
go test ./...
go vet ./...
TRAM_STRESS5=1 go test -count=1 ./...
export CHROMIUM="$(command -v chromium)"
export CORE4="$(mktemp -d)/biblioteca"
go build -o "$CORE4" .
for t in Workspace Continuity Map World Literary Editorial Print Recovery Research
do
    node "test${t}5.mjs" || exit 1
done
node testLoad4.mjs
node testLong532.mjs
node testStability532.mjs
node test501.mjs
node testSheets.mjs
node testAccess502.mjs
node testMapBin502.mjs
node testSpeech502.mjs
node testReader502.mjs
```

El flujo de GitHub Actions contiene la matriz de pruebas y empaquetado. Los resultados automatizados dependen de los sistemas, fuentes y dispositivos disponibles. Una prueba satisfactoria no cubre todas las combinaciones de hardware, controladores, archivos ni lectores electrónicos.

Para informar de un problema indica versión del sistema, pasos y resultado esperado. Evita incluir claves o manuscritos privados.

La prueba test501.mjs simula publicaciones y errores sin acceder a la red. Para verificar también el endpoint de producción, ejecuta `TRAM_GITHUB_TEST501=1 go test -count=1 -run TestStableGitHub501 -v .` en un equipo compatible con conexión.
