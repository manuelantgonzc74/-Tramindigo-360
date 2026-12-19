//go:build !windows

// SPDX-License-Identifier: GPL-3.0-only
// La confirmación de un archivo incluye el directorio en sistemas que admiten
// fsync de carpetas. El archivo ya está confirmado si no lo admite el volumen.
package main

import (
	"os"
	"path/filepath"
)

func syncDir5(dir string) {
	f, e := os.Open(dir)
	if e != nil {
		return
	}
	defer f.Close()
	if e = f.Sync(); e != nil {
		recordFailure("directorio-sin-confirmacion")
	}
}
func publishNew5(source, dest string, data []byte) error {
	if e := os.Link(source, dest); e != nil {
		return createNew5(dest, data)
	}
	syncDir5(filepath.Dir(dest))
	return nil
}
