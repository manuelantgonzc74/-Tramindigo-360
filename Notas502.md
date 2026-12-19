## Tramíndigo 5.0.2 · Lectura en voz alta, mapas recuperables y accesos personalizables

### Lee y escucha tu novela sin conexión

Abre **Vista → Modo lectura** para leer sin editar. Elige un capítulo, ajusta el tamaño de letra y pulsa una frase para situarte en ella. Con **Herramientas → Leer en voz alta** puedes escuchar el capítulo o solo el texto seleccionado. La frase activa se resalta mientras suena. Puedes pausar, reanudar, detener, cambiar de fragmento y ajustar la velocidad.

La aplicación incluye **12 voces sintéticas en 9 idiomas** mediante meSpeak. Hay variantes de español latinoamericano y de España, inglés de Estados Unidos y del Reino Unido, y portugués de Brasil y de Portugal. También incluye francés, alemán, italiano, catalán, neerlandés y polaco. El selector ofrece además las voces que el sistema identifica como locales. Pulsa **Esc** para detener la lectura y volver al manuscrito.

### Recupera tus mapas mentales

En **Novela → Mapa mental**, elige **Mapa… → Enviar a la papelera**. Desde **Papelera → Recuperar** puedes restaurar el mapa general, los adicionales y los compartidos con sus tarjetas, conexiones y dibujos. Si retiras el último mapa de la novela, puedes escribir en un lienzo nuevo y conservarlo al recuperar el anterior.

Los mapas de saga se comparten entre sus libros. Revisa el aviso antes de eliminarlos definitivamente o vaciar la papelera.

### Escribe sin perder de vista la línea

Con **Vista → Numerar hojas del manuscrito**, el editor mantiene el cursor visible cuando un párrafo continúa en la hoja siguiente. Si bajas a mano y sigues escribiendo, la vista respeta tu posición mientras la línea siga visible. En modo máquina de escribir la línea activa permanece centrada.

### Elige tus accesos

Abre **Vista → Personalizar accesos** o pulsa **Personalizar accesos** en la barra izquierda. Elige la barra lateral o una pestaña de la cinta. Busca una herramienta, marca o desmarca su casilla, ajusta el orden con las flechas y pulsa **Guardar**.

- Puedes elegir accesos diferentes en **Escritura**, **Planificación**, **Revisión** y **Aspecto**. Si la cinta está oculta, actívala en **Vista → Mostrar cinta de opciones**.
- Prueba a dejar **Mapa mental** en la barra izquierda y **Compilar libro impreso** en Escritura. Los accesos que dependen del manuscrito aparecen al volver a él.
- **Restablecer esta barra** recupera la selección inicial de la barra elegida. Las preferencias se guardan en el equipo. Las herramientas siguen disponibles en los menús.

El [manual ilustrado](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/download/v5.0.2/Manual-Tramindigo-5.0.2.pdf) explica los accesos en las páginas 17 y 18 y la lectura en voz alta en la 34, la papelera en la 44 y la escritura en hojas en la 49 y la 50.

**Para actualizar desde la 5.0.1**, usa el aviso de actualización o entra en **Ayuda → Buscar actualizaciones → Comprobar ahora**. Pulsa **Abrir descargas en GitHub** y elige el paquete de tu equipo.

## Instalación

Haz una copia de tus proyectos antes de actualizar. Cierra Tramíndigo y elige el archivo de tu sistema en Assets. Windows sin firma comercial y macOS sin notarización de Apple.

**Linux x86-64** · [Configura Flatpak y Flathub](https://flatpak.org/setup/). En la carpeta de descarga ejecuta

```sh
flatpak install --user --bundle ./Tramindigo-5.0.2-Linux-x86_64.flatpak
flatpak run com.tramindigo.Tramindigo
```

Si ya tienes el Flatpak instalado, añade `--reinstall` a la primera orden. Si vienes del DEB, guarda tus novelas como archivos .tramindigo en Documentos y ábrelas desde el Flatpak. Las bibliotecas son independientes.
