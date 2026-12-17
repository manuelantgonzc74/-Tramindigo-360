# Tramíndigo 4.4.0 · Idiomas y vocabulario local

Para comprobar el cambio de idioma, usa Herramientas > Idioma y diccionario. Cambia la interfaz y el diccionario por separado y comprueba el manuscrito después de cerrar y abrir la novela. Ejecuta test44.mjs con CORE4 apuntando al núcleo de prueba.
Comprueba que Ω sustituye la selección y admite Deshacer. En Novela > Reinos de fantasía importa un mapa, marca un lugar y comprueba sus datos al volver a abrir el proyecto. La prueba automática se ejecuta con node testSymbols.mjs después de compilar el editor.
La versión 4 utiliza el perfil Tramindigo4. Conserva tus originales. Abre un proyecto de la beta con Archivo > Abrir o importa una copia JSON de versiones anteriores. Los archivos externos se guardan por separado. La instalación de actualizaciones es manual. Los paquetes no cuentan con firma comercial ni notarización.


1. En 3.8.1 crea una copia de la biblioteca y respalda también Voces y Ambientes. Instala la edición 4 en su ubicación separada. En macOS usa Tramindigo4.app. En Linux el comando es tramindigo4.
2. En la biblioteca separada Tramindigo4 usa Archivo → Importar copia. El JSON antiguo no contiene audios. Para probarlos traslada una copia de Voces y Ambientes a la biblioteca nueva vacía con ambas aplicaciones cerradas. Evita mezclar carpetas existentes.
3. En Archivo → Proyectos .tramindigo configura el intervalo y una carpeta existente con espacio. Crea el archivo, compruébalo y ábrelo como copia. Compara capítulos, fichas, imágenes y audios. Las copias automáticas independientes ocupan espacio y requieren limpieza manual. Los ambientes personalizados van aparte. Límite de proyecto de 256 MiB y hasta 96 MiB de datos JSON.
4. El cifrado opcional protege exclusivamente el archivo exportado. La biblioteca, historial y copias automáticas se guardan en claro. No hay recuperación de contraseña. Comprueba que una clave incorrecta y un archivo truncado no alteran el trabajo.
5. En Novela → Sagas literarias crea una saga y asigna otra novela. Crea fichas compartidas después de la asignación. Las fichas privadas no se trasladan automáticamente. Escribe [[An y pulsa Tab para completar si solo coincide una ficha. Usa [[Nombre]] y pulsa Ctrl y clic para consultar la ficha. En Cronología registra fechas, lugares y objetos. Prueba dos acontecimientos incompatibles. Los avisos dependen de datos introducidos por ti.
6. En Versiones y tareas guarda una instantánea antes de corregir. Modifica un párrafo y compara las versiones. Recupera una copia y comprueba el original. Las instantáneas del manuscrito no sustituyen a las copias completas.
7. Revisa Informe editorial, Estilo del manuscrito y Edición del libro. Comprueba la portada JPEG, los preliminares, notas finales, saltos y el índice en cada formato. Revisa los resultados en lectores externos antes de imprimir o distribuir.
8. Cierra y vuelve a abrir. Comprueba el último cambio y el historial. Si detectas un fallo, registra sistema, versión, pasos y resultado sin publicar tu novela ni contraseñas.

El PDF 4.4.0 incluye una guía nueva y el manual anterior. Este documento lo complementa. El resto del README corresponde a la línea anterior.

## Límites conocidos
Validación en equipos físicos y con lectores de pantalla, recuperación ante fallos de disco, archivos multimedia grandes, auditoría independiente, firma, notarización, actualizaciones firmadas y reversión. También quedan pendientes análisis narrativo automático y validación profesional de imprenta.
