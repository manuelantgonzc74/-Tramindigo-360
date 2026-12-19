## Tramíndigo 5.0.2 · Escritura en hojas y accesos personalizables

### Escribe sin perder de vista la línea

Con **Vista → Numerar hojas del manuscrito**, el editor mantiene el cursor visible cuando un párrafo continúa en la hoja siguiente. Si bajas a mano y sigues escribiendo, la vista respeta tu posición mientras la línea siga visible. En modo máquina de escribir la línea activa permanece centrada.

### Elige tus accesos

Abre **Vista → Personalizar accesos** o pulsa **Personalizar accesos** en la barra izquierda. Elige la barra lateral o una pestaña de la cinta. Busca una herramienta, marca o desmarca su casilla, ajusta el orden con las flechas y pulsa **Guardar**.

- Puedes elegir accesos diferentes en **Escritura**, **Planificación**, **Revisión** y **Aspecto**. Si la cinta está oculta, actívala en **Vista → Mostrar cinta de opciones**.
- Prueba a dejar **Mapa mental** en la barra izquierda y **Compilar libro impreso** en Escritura. Los accesos que dependen del manuscrito aparecen al volver a él.
- **Restablecer esta barra** recupera la selección inicial de la barra elegida. Las preferencias se guardan en el equipo. Las herramientas siguen disponibles en los menús.

El [manual ilustrado](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/download/v5.0.2/Manual-Tramindigo-5.0.2.pdf) explica los accesos en las páginas 17 y 18 y la escritura en hojas en las páginas 49 y 50.

**Para actualizar desde la 5.0.1**, usa el aviso de actualización o entra en **Ayuda → Buscar actualizaciones → Comprobar ahora**. Pulsa **Abrir descargas en GitHub** y elige el paquete de tu equipo.

## Instalación

Haz una copia de tus proyectos antes de actualizar. Cierra Tramíndigo y elige el archivo de tu sistema en Assets. Windows sin firma comercial y macOS sin notarización de Apple.

**Linux x86-64** · [Configura Flatpak y Flathub](https://flatpak.org/setup/). En la carpeta de descarga ejecuta

```sh
flatpak install --user --bundle ./Tramindigo-5.0.2-Linux-x86_64.flatpak
flatpak run com.tramindigo.Tramindigo
```

Si ya tienes el Flatpak instalado, añade `--reinstall` a la primera orden. Si vienes del DEB, guarda tus novelas como archivos .tramindigo en Documentos y ábrelas desde el Flatpak. Las bibliotecas son independientes.
