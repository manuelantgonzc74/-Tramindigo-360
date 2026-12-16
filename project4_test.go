package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"testing"
)

func TestProject4(t *testing.T) {
	prev := root
	root = t.TempDir()
	defer func() { root = prev }()
	sessionStart()
	if unclean {
		t.Fatal("first session")
	}
	sessionStart()
	if !unclean {
		t.Fatal("unclean")
	}
	sessionEnd()
	sessionStart()
	if unclean {
		t.Fatal("clean")
	}
	audio := append([]byte{26, 69, 223, 163}, make([]byte, 64)...)
	key, err := storeVoice(audio, "webm")
	if err != nil {
		t.Fatal(err)
	}
	data := json.RawMessage(fmt.Sprintf(`{"id":0,"books":[{"index":0,"goal":10,"title":"Novela","lists":[[{"title":"Uno","body":"La orilla","note":""}],[],[],[],[]],"voices":[{"key":"%s"}]}]}`, key))
	pass := "clave de prueba"
	name, e := writeProject(root, data, pass)
	if e != nil {
		t.Fatal(e)
	}
	encoded, _ := os.ReadFile(name)
	if _, e = unpack4(encoded, "otra contraseña", true); e == nil {
		t.Fatal("wrong key")
	}
	restored, e := unpack4(encoded, pass, true)
	if e != nil || bytes.Contains(restored, []byte(key)) || !bytes.Contains(restored, []byte("La orilla")) {
		t.Fatal("copy", e)
	}
	encoded[len(encoded)-1] ^= 1
	if _, e = unpack4(encoded, pass, true); e == nil {
		t.Fatal("damaged")
	}
	if _, e = unpack4(encoded[:32], pass, true); e == nil {
		t.Fatal("truncated")
	}
	if !autoProject(data, 1) {
		t.Fatal("independent copy")
	}
	os.Remove(filepath.Join(root, "Voces", key))
	if _, e = pack4(data, ""); e == nil {
		t.Fatal("missing voice")
	}
}
