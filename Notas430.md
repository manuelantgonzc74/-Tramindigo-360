## Tramíndigo 4.3.0

- **Insertar símbolo (Ω)** en la barra de formato del manuscrito. Busca por nombre, carácter o código Unicode, elige una categoría o vuelve a usar los símbolos recientes de la sesión. Inserta en el cursor o sustituye la selección. Puedes deshacer la operación.
- **Novela → Reinos de fantasía**. Crea fichas de geografía, ciudades, clima, fronteras, gobierno, pueblos, recursos e historia. Añade varios mapas por reino, pulsa sobre ellos y escribe los nombres de los lugares en la leyenda.
- **Sinónimos y vocabulario**. El panel muestra el estado de LanguageTool y comparte el motor de Corrección avanzada. Puedes instalarlo, activarlo o revisar el capítulo. Los sinónimos siguen disponibles sin instalarlo.
- **Atlas**. Arrastra la esquina inferior derecha de cada idea para cambiar su tamaño. Elige entre seis patrones de cabecera o deja la tarjeta lisa. Haz clic derecho sobre la anotación para aplicar sugerencias locales de ortografía y gramática.
- Los mapas se guardan en la novela como copias reducidas. Conserva los originales. El manual incluido explica todas las novedades en las cuatro primeras páginas.

## Instalación

Haz una copia de tus proyectos antes de actualizar. Cierra Tramíndigo y elige el archivo de tu sistema en Assets. Windows sin firma comercial y macOS sin notarización de Apple.

**Linux x86-64** · [Configura Flatpak y Flathub](https://flatpak.org/setup/). En la carpeta de descarga ejecuta

```sh
flatpak install --user --bundle ./Tramindigo-4.3.0-Linux-x86_64.flatpak
flatpak run com.tramindigo.Tramindigo
```

Si ya tienes el Flatpak instalado, añade `--reinstall` a la primera orden. Si vienes del DEB, guarda tus novelas como archivos .tramindigo en Documentos y ábrelas desde el Flatpak. Las bibliotecas son independientes.
