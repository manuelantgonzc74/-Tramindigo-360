// Audio ambiental. Resuelve las pistas incorporadas y las que el usuario importa.
// El editor solicita el contenido mediante audioFile y mixer.js administra su reproducción.
package main

import (
	"crypto/sha256"
	"embed"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"regexp"
)

//go:embed ambient/*.ogg
var soundscape embed.FS
var customKey = regexp.MustCompile("^user-[a-f0-9]{64}$")

func audioFile(action string, payload json.RawMessage) (any, error) {
	var v struct {
		Key  string
		Data []byte
	}
	if err := json.Unmarshal(payload, &v); err != nil {
		return nil, err
	}
	dir := filepath.Join(filepath.Dir(root), "Ambientes")
	bad := errors.New("Archivo de audio no válido")
	switch action {
	case "addAudio":
		if len(v.Data) == 0 || len(v.Data) > 12<<20 {
			return nil, bad
		}
		if err := os.MkdirAll(dir, 0700); err != nil {
			return nil, err
		}
		id := fmt.Sprintf("user-%x", sha256.Sum256(v.Data))
		return id, atomic(filepath.Join(dir, id+".audio"), v.Data)
	case "getAudio":
		if customKey.MatchString(v.Key) {
			return os.ReadFile(filepath.Join(dir, v.Key+".audio"))
		}
		if !regexp.MustCompile("^[a-z-]{1,24}$").MatchString(v.Key) {
			return nil, bad
		}
		return soundscape.ReadFile("ambient/" + v.Key + ".ogg")
	case "dropAudio":
		if customKey.MatchString(v.Key) {
			err := os.Remove(filepath.Join(dir, v.Key+".audio"))
			if os.IsNotExist(err) {
				err = nil
			}
			return true, err
		}
	}
	return nil, bad
}
