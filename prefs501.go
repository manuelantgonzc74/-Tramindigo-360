// SPDX-License-Identifier: GPL-3.0-only
// El permiso de consulta pertenece al perfil de este equipo. Ningún proyecto
// abierto o importado puede sustituirlo y cambiarlo no reescribe la novela.
package main

import (
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"sync"
)

type prefs501 struct {
	Auto *bool `json:"auto"`
}

var prefsMu501 sync.Mutex

func readPrefs501() (prefs501, error) {
	prefsMu501.Lock()
	defer prefsMu501.Unlock()
	var pref prefs501
	path := filepath.Join(root, "Actualizaciones501.json")
	info, err := os.Lstat(path)
	if os.IsNotExist(err) {
		return pref, nil
	}
	if err != nil || !info.Mode().IsRegular() || info.Size() > 128 {
		return pref, updateError
	}
	raw, err := os.ReadFile(path)
	if err != nil || json.Unmarshal(raw, &pref) != nil || pref.Auto == nil {
		return prefs501{}, updateError
	}
	return pref, nil
}

func writePrefs501(payload json.RawMessage) (bool, error) {
	var pref prefs501
	if json.Unmarshal(payload, &pref) != nil || pref.Auto == nil {
		return false, errors.New("Preferencia de actualización no válida")
	}
	// Regenerar el archivo a partir del booleano, sin persistir campos desconocidos.
	data, err := json.Marshal(pref)
	if err != nil {
		return false, err
	}
	prefsMu501.Lock()
	defer prefsMu501.Unlock()
	if err = atomic(filepath.Join(root, "Actualizaciones501.json"), data); err != nil {
		return false, err
	}
	return true, nil
}
