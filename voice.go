// Almacenamiento local de notas de voz. La novela conserva una clave y los datos de audio viven en
// la carpeta Voces.
package main

import (
	"bytes"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"regexp"
)

var voiceKey = regexp.MustCompile("^[0-9a-f]{32}\\.(webm|wav)$")
var invalidVoice = errors.New("Nota de voz no válida")

// voiceFile limita la lectura y el borrado a claves de la carpeta Voces.
// Lstat permite rechazar enlaces simbólicos en la entrada final.
func voiceFile(action string, data json.RawMessage) (any, error) {
	var p struct {
		Key   string
		Audio []byte
	}
	if len(data) > 17<<20 || json.Unmarshal(data, &p) != nil {
		return nil, invalidVoice
	}
	if action == "voiceWrite" {
		return storeVoice(p.Audio, "webm")
	}
	if !voiceKey.MatchString(p.Key) {
		return nil, invalidVoice
	}
	name := filepath.Join(root, "Voces", p.Key)
	info, err := os.Lstat(name)
	if err != nil || !info.Mode().IsRegular() || info.Size() > 12<<20 {
		return nil, invalidVoice
	}
	if action == "voiceDelete" {
		return true, os.Remove(name)
	}
	return os.ReadFile(name)
}

func storeVoice(audio []byte, ext string) (string, error) {
	if len(audio) < 44 || len(audio) > 12<<20 {
		return "", invalidVoice
	}
	if ext == "wav" {
		if string(audio[:4]) != "RIFF" || string(audio[8:12]) != "WAVE" {
			return "", invalidVoice
		}
	} else if ext != "webm" || !bytes.HasPrefix(audio, []byte{0x1a, 0x45, 0xdf, 0xa3}) {
		return "", invalidVoice
	}
	var id [16]byte
	if _, err := rand.Read(id[:]); err != nil {
		return "", err
	}
	key := hex.EncodeToString(id[:]) + "." + ext
	dir := filepath.Join(root, "Voces")
	if err := os.MkdirAll(dir, 0700); err != nil {
		return "", err
	}
	return key, atomic(filepath.Join(dir, key), audio)
}
