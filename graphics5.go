// SPDX-License-Identifier: GPL-3.0-only
// Selección del perfil de WebView2. La señal se escribe antes de crear la ventana
// y se retira solo al pintar el editor o la pantalla de recuperación. No reiniciar
// el proceso automáticamente, ni confundir un cierre posterior con un fallo gráfico.
package main

import (
	"os"
	"path/filepath"
)

func graphicsMode5(dir, arg string) (string, func()) {
	marker := filepath.Join(dir, "InicioGrafico5")
	interrupted, err := os.Lstat(marker)
	fallback := err == nil && interrupted.Mode().IsRegular()
	if fallback || arg == "--modo-compatible" {
		// Un único intento automático. Una nueva interrupción en modo compatible
		// no debe bloquear el arranque normal ni producir un bucle.
		os.Remove(marker)
		return "WebView2-Compatible", func() {}
	}
	if err := atomic(marker, []byte("inicio")); err != nil {
		recordFailure("sin-marca-grafica")
	}
	return "WebView2", func() { os.Remove(marker) }
}
