// SPDX-License-Identifier: GPL-3.0-only
// Las fuentes libres viajan en el núcleo y solo se cargan al elegirlas.
// No se aceptan rutas del manuscrito ni se distribuyen las fuentes del sistema.
package main

import (
	"embed"
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"runtime"
)

//go:embed bookfonts/*.ttf
var typefaces47 embed.FS

func typeface47(payload json.RawMessage) ([]byte, error) {
	var name string
	if json.Unmarshal(payload, &name) != nil {
		return nil, errors.New("Fuente inválida")
	}
	bundled := map[string]string{"Crimson Text": "CrimsonText", "Cardo": "Cardo", "Gentium Book Plus": "GentiumBookPlus", "Liberation Serif": "LiberationSerif-Regular", "Liberation Sans": "LiberationSans-Regular", "Liberation Mono": "LiberationMono-Regular"}
	if f := bundled[name]; f != "" {
		return typefaces47.ReadFile("bookfonts/" + f + ".ttf")
	}
	system := map[string]string{"Georgia": "georgia.ttf", "Times New Roman": "times.ttf", "Cambria": "cambria.ttc", "Palatino Linotype": "pala.ttf", "Arial": "arial.ttf", "Calibri": "calibri.ttf", "Segoe UI": "segoeui.ttf", "Verdana": "verdana.ttf", "Courier New": "cour.ttf", "Consolas": "consola.ttf"}
	if f := system[name]; runtime.GOOS == "windows" && f != "" {
		root := os.Getenv("WINDIR")
		if filepath.IsAbs(root) {
			path := filepath.Join(root, "Fonts", f)
			if st, err := os.Lstat(path); err == nil && st.Mode().IsRegular() && st.Size() <= 12<<20 {
				return os.ReadFile(path)
			}
		}
	}
	return nil, errors.New("Fuente no disponible en este equipo")
}
