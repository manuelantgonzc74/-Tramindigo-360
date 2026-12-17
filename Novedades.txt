## Tramíndigo 4.4.0 · Idiomas y vocabulario local

- **Herramientas → Idioma y diccionario**. Elige español, inglés, francés o portugués de Brasil para los menús principales, el inicio y el editor. La traducción de la interfaz es parcial. Algunas herramientas avanzadas, las plantillas narrativas, los avisos y el manual siguen en español.
- **Ortografía por novela**. Elige un diccionario de inglés estadounidense, francés, portugués de Brasil o una variante de español. Pulsa F7 para revisar. El idioma del diccionario se guarda con la novela y la interfaz se configura por separado.
- **Sinónimos y vocabulario**. Consulta «llegaba», «oscuros» o «hermosas» desde el manuscrito. Si falta la forma exacta, se busca una base probable con las reglas locales del español. Se muestran propuestas flexionadas cuando se pueden validar y las alternativas originales como referencia. Se añadieron expresiones como «durante», «siempre» y «sin embargo».
- Estas funciones operan sin Internet ni servicios de traducción. El tesauro, el análisis de estilo y el motor opcional de LanguageTool se centran en español. La lematización es heurística y puede no identificar formas ambiguas. Revisa las propuestas antes de sustituir.
- Se incluyen el manual ampliado y los avisos de los diccionarios libres.
## Instalación

Haz una copia de tus proyectos antes de actualizar. Cierra Tramíndigo y elige el archivo de tu sistema en Assets. Windows sin firma comercial y macOS sin notarización de Apple.

**Linux x86-64** · [Configura Flatpak y Flathub](https://flatpak.org/setup/). En la carpeta de descarga ejecuta

```sh
flatpak install --user --bundle ./Tramindigo-4.4.0-Linux-x86_64.flatpak
flatpak run com.tramindigo.Tramindigo
```

Si ya tienes el Flatpak instalado, añade `--reinstall` a la primera orden. Si vienes del DEB, guarda tus novelas como archivos .tramindigo en Documentos y ábrelas desde el Flatpak. Las bibliotecas son independientes.
