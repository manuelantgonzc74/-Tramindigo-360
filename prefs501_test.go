// SPDX-License-Identifier: GPL-3.0-only
// La preferencia debe sobrevivir al reinicio sin crear una novela ni una revisión.
package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"testing"
)

func TestProfilePrefs501(t *testing.T) {
	profileForTest5(t)
	path := filepath.Join(root, "Actualizaciones501.json")
	if pref, err := readPrefs501(); err != nil || pref.Auto != nil {
		t.Fatal("Perfil inicial", pref, err)
	}
	for _, v := range []bool{true, false} {
		raw, _ := json.Marshal(map[string]any{"auto": v, "libro": "dato ajeno"})
		if ok, err := writePrefs501(raw); err != nil || !ok {
			t.Fatal("No guardó", err)
		}
		p, err := readPrefs501()
		if err != nil || p.Auto == nil || *p.Auto != v {
			t.Fatal("No se conservó la opción", err)
		}
		data, err := os.ReadFile(path)
		want, _ := json.Marshal(p)
		if err != nil || string(data) != string(want) {
			t.Fatal("Campos inesperados", err)
		}
	}
	for _, bad := range []string{"{}", "null", `{"auto":"sí"}`, `{"auto":null}`} {
		if ok, err := writePrefs501(json.RawMessage(bad)); ok || err == nil {
			t.Fatal("Se aceptó una configuración inválida")
		}
	}
	if _, err := os.Stat(filepath.Join(root, "Biblioteca.json")); !os.IsNotExist(err) {
		t.Fatal("Se modificó la biblioteca")
	}
	if err := os.WriteFile(path, []byte("{"), 0600); err != nil {
		t.Fatal(err)
	}
	if _, err := readPrefs501(); err == nil {
		t.Fatal("Se aceptó una preferencia incompleta")
	}
}
