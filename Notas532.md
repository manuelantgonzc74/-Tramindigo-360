## Tramíndigo 5.3.2 · Estabilidad al escribir y guardar manuscritos

- El autoguardado respeta el intervalo elegido si sigues escribiendo mientras se guarda el archivo.
- Al escribir en un capítulo largo, el contador reutiliza el recuento de los fragmentos que no han cambiado.
- Si abres otro archivo desde el sistema durante la edición en paralelo o continua, Tramíndigo espera a que cierres esa vista y guarda lo pendiente antes de cambiar de novela.
- Guardar como conserva el tema que acabas de elegir. Los ajustes del editor permanecen en el equipo.
- Buscar en el Taller del escritor incluye las sinopsis de la pizarra y los datos de las fichas de personajes.
- La opción Palabras completas respeta las palabras partidas por un cambio de formato. Los selectores de la vista en paralelo muestran la numeración personalizada.

Las pruebas con el editor y el núcleo local incluyen el guardado y la reapertura de proyectos sintéticos de 100.000, 250.000 y 500.000 palabras con hojas numeradas. Los tiempos dependen del equipo y de la estructura de cada novela.

Guarda una copia externa de tus novelas y cierra Tramíndigo antes de instalar. Windows sin firma comercial y macOS sin notarización de Apple.

Para Linux x86-64 configura Flatpak y Flathub. Desde la carpeta de descarga ejecuta

```sh
flatpak install --user --bundle ./Tramindigo-5.3.2-Linux-x86_64.flatpak
flatpak run com.tramindigo.Tramindigo
```

Si ya utilizas el paquete Flatpak, añade `--reinstall` a la primera orden.
