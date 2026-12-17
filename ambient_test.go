// Comprueba el acceso a los sonidos ambientales a través del mismo controlador que usa el editor.
package main

import (
	"bytes"
	"encoding/json"
	"path/filepath"
	"strings"
	"testing"
)

func TestSoundscape(t *testing.T) {
	root = filepath.Join(t.TempDir(), "Biblioteca")
	v, e := audioFile("getAudio", []byte(`{"key":"coffee-shop"}`))
	if e != nil || !bytes.HasPrefix(v.([]byte), []byte("OggS")) {
		t.Fatal(e)
	}
	p, _ := json.Marshal(map[string]any{"data": v})
	id, e := audioFile("addAudio", p)
	if e != nil || !strings.HasPrefix(id.(string), "user-") {
		t.Fatal(e)
	}
	p, _ = json.Marshal(map[string]any{"key": id})
	w, e := audioFile("getAudio", p)
	if e != nil || !bytes.Equal(v.([]byte), w.([]byte)) {
		t.Fatal(e)
	}
	if _, e = audioFile("dropAudio", p); e != nil {
		t.Fatal(e)
	}
	if _, e = audioFile("getAudio", p); e == nil {
		t.Fatal("file retained")
	}
	if _, e = audioFile("getAudio", []byte(`{"key":"../private"}`)); e == nil {
		t.Fatal("invalid id")
	}
}
