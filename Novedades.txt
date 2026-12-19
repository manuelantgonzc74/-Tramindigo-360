## Tramíndigo 5.0.0 · Historias, mundos y edición

**Antes de instalar**, guarda una copia externa de tu biblioteca y de cada archivo `.tramindigo`. La versión 5 usa el perfil local de la 4. Trabaja con una copia si deseas comparar versiones y evita volver a guardar proyectos nuevos en una versión anterior.

**Si vienes de la 4.7.2**, abre **Ayuda → Buscar actualizaciones → Abrir descargas en GitHub**. El comprobador antiguo solo reconoce la serie 4. La instalación es manual. A partir de la 5 también se reconocen nuevas versiones mayores.

### Para escribir y revisar

- Crea subcarpetas de hasta diez niveles. Selecciona capítulos con Ctrl o Cmd y Mayús para asignar carpetas, etiquetas o estados personalizados en grupo.
- Abre pestañas y favoritos de capítulos, personajes, lugares y notas. En la vista en paralelo puedes apilar los dos capítulos o ponerlos lado a lado y ajustar el espacio de cada uno.
- **Herramientas → Biblioteca de investigación** reúne fuentes, citas y notas vinculadas a capítulos. Importa TXT o Markdown y consulta audio o vídeo local compatible durante la sesión.
- **Revisión literaria** busca indicios de repeticiones, muletillas, problemas de diálogo y cambios de tiempo verbal en español. Sus sugerencias son orientativas y no alteran el texto.

### Para planificar una saga

- **Novela → Continuidad de la saga** muestra qué sabe cada personaje, qué objetos tiene y qué pistas siguen pendientes a partir de los hechos que anotas. La **Matriz de tramas** permite mover escenas entre capítulos y revisar el reparto de narradores.
- El mapa mental permite seleccionar y mover varias ideas, usar el minimapa, plegar grupos, dibujar, enlazar fichas y compartir mapas entre novelas de una saga.
- Traza rutas, fronteras y regiones en los mapas. Crea un calendario propio, documenta los sistemas de magia y exporta ramas del árbol familiar.

### Para publicar y proteger el trabajo

- **Compilar libro impreso** incorpora diez plantillas, composición por capítulo, separación silábica en español, ilustraciones de sesión y controles de sangrado.
- **Archivo → Verificar EPUB y calcular lomo** permite hacer una revisión básica local de EPUB 3 y estimar el ancho del lomo. Comprueba el resultado con EPUBCheck, el lector de destino y tu imprenta.
- **Archivo → Recuperar versión anterior** permite revisar una copia local disponible y guardar un archivo completo aparte o rescatar el texto de un capítulo al final del manuscrito. El guardado verifica el archivo antes de reemplazarlo. Windows puede volver a abrir el editor en modo compatible tras un fallo de arranque.

[Manual ilustrado](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/download/v5.0.0/Manual-Tramindigo-5.0.0.pdf) · [Guía de comprobación](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.0.0/PRUEBAS-5.md)

## Instalación

Haz una copia de tus proyectos antes de actualizar. Cierra Tramíndigo y elige el archivo de tu sistema en Assets. Windows sin firma comercial y macOS sin notarización de Apple.

**Linux x86-64** · [Configura Flatpak y Flathub](https://flatpak.org/setup/). En la carpeta de descarga ejecuta

```sh
flatpak install --user --bundle ./Tramindigo-5.0.0-Linux-x86_64.flatpak
flatpak run com.tramindigo.Tramindigo
```

Si ya tienes el Flatpak instalado, añade `--reinstall` a la primera orden. Si vienes del DEB, guarda tus novelas como archivos .tramindigo en Documentos y ábrelas desde el Flatpak. Las bibliotecas son independientes.
