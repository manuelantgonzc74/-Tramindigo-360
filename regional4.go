// Selección de diccionario regional. El número guardado en las preferencias corresponde al orden
// de la tabla de variantes.
// Mantener ese orden al añadir idiomas para conservar la elección de las bibliotecas existentes.
package main

import (
	"embed"
	"encoding/json"
	"errors"
)

//go:embed es-DO.txt es-ES.txt es-MX.txt es-AR.txt es-UY.txt es-CU.txt es-PR.txt
var regionalFiles embed.FS

func regional4(payload json.RawMessage) (string, error) {
	var p struct{ Locale int }
	if json.Unmarshal(payload, &p) != nil || p.Locale < 1 || p.Locale > 7 {
		return "", errors.New("Variante no disponible")
	}
	name := [...]string{"", "es-DO.txt", "es-ES.txt", "es-MX.txt", "es-AR.txt", "es-UY.txt", "es-CU.txt", "es-PR.txt"}[p.Locale]
	b, e := regionalFiles.ReadFile(name)
	return string(b), e
}
