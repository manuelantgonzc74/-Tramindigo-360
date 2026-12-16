package main

import (
	"embed"
	"encoding/json"
	"errors"
)

//go:embed es-DO.txt es-ES.txt es-MX.txt
var regionalFiles embed.FS

func regional4(payload json.RawMessage) (string, error) {
	var p struct{ Locale int }
	if json.Unmarshal(payload, &p) != nil || p.Locale < 1 || p.Locale > 3 {
		return "", errors.New("Variante no disponible")
	}
	name := [...]string{"", "es-DO.txt", "es-ES.txt", "es-MX.txt"}[p.Locale]
	b, e := regionalFiles.ReadFile(name)
	return string(b), e
}
