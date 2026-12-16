# Tramíndigo 4.0.0-dev.1 · guía de pruebas

Usa copias prescindibles. Conserva la 3.8.1 y tus originales en otra ubicación. No hay actualización automática en esta edición. Los paquetes de Actions son temporales. Verifica el archivo con SHA256SUMS.txt. Windows carece de certificado comercial y macOS de notarización. Respeta las advertencias de tu sistema.

1. En 3.8.1 crea una copia de la biblioteca y respalda también Voces y Ambientes. Instala la edición de desarrollo en su ubicación separada. En macOS usa Tramindigo4Dev.app. En Linux el comando es tramindigo4-dev.
2. En la biblioteca separada Tramindigo4Dev usa Archivo → Importar copia. El JSON antiguo no contiene audios. Para probarlos traslada una copia de Voces y Ambientes a la biblioteca nueva vacía con ambas aplicaciones cerradas. Evita mezclar carpetas existentes.
3. En Archivo → Proyectos .tramindigo configura el intervalo y una carpeta existente con espacio. Crea el archivo, compruébalo y ábrelo como copia. Compara capítulos, fichas, imágenes y audios. Las copias automáticas independientes ocupan espacio y requieren limpieza manual. Los ambientes personalizados van aparte. Límite de proyecto de 256 MiB y hasta 96 MiB de datos JSON.
4. El cifrado opcional protege exclusivamente el archivo exportado. La biblioteca, historial y copias automáticas se guardan en claro. No hay recuperación de contraseña. Comprueba que una clave incorrecta y un archivo truncado no alteran el trabajo.
5. En Novela → Sagas literarias crea una saga y asigna otra novela. Crea fichas compartidas después de la asignación. Las fichas privadas no se trasladan automáticamente. Escribe [[An y pulsa Tab para completar si solo coincide una ficha. Usa [[Nombre]] y pulsa Ctrl y clic para consultar la ficha. En Cronología registra fechas, lugares y objetos. Prueba dos acontecimientos incompatibles. Los avisos dependen de datos introducidos por ti.
6. En Versiones y tareas guarda una instantánea antes de corregir. Modifica un párrafo y compara las versiones. Recupera una copia y comprueba el original. Las instantáneas del manuscrito no sustituyen a las copias completas.
7. Revisa Informe editorial, Estilo del manuscrito y Edición del libro. Comprueba la portada JPEG, los preliminares, notas finales, saltos y el índice en cada formato. Revisa los resultados en lectores externos antes de imprimir o distribuir.
8. Cierra y vuelve a abrir. Comprueba el último cambio y el historial. Si detectas un fallo, registra sistema, versión, pasos y resultado sin publicar tu novela ni contraseñas.

El PDF 3.8.1 explica los controles heredados. Este documento lo complementa. El resto del README corresponde a la línea anterior.

## Pendiente antes de publicar
Validación en equipos físicos y con lectores de pantalla, recuperación ante fallos de disco, archivos multimedia grandes, auditoría independiente, firma, notarización, actualizaciones firmadas y reversión. También quedan pendientes el control de cambios granular, diccionarios regionales completos, análisis narrativo automático y validación editorial externa de EPUB e imprenta. Esta compilación no acredita aptitud para producción.
