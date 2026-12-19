# Colaborar con Tramíndigo

Para informar de un problema, indica versión, sistema operativo, pasos, resultado esperado y resultado observado. Usa una novela ficticia. Evita adjuntar tu biblioteca, manuscritos, datos personales o credenciales. Comunica los problemas de seguridad de forma privada al responsable del proyecto.

Para proponer un cambio, crea una rama desde main, limita cada solicitud a una mejora y explica cómo probarla. Conserva la compatibilidad de las bibliotecas y los avisos de terceros. Aporta solo material que puedas compartir bajo GPL-3.0-only e identifica la procedencia y licencia de cualquier recurso externo.

Sigue la preparación del README. Instala Chromium con `npx playwright install chromium` o define CHROMIUM con la ruta del ejecutable. Ejecuta `npm test`, `node testR5.mjs` y `node test36.mjs`. Revisa también el modo oscuro y el teclado. Algunas pruebas generan capturas, revisa la diferencia antes de confirmar cambios.

Para regenerar el suplemento 5.2.0 instala PyMuPDF y ejecuta `python manual52.py` desde la raíz con el PDF base 5.1.0. El generador de manual/ es histórico (3.8.1). Si cambias la licencia o la versión comprueba el instalador, los textos de Ayuda, los nombres de archivo y el flujo de publicación.
