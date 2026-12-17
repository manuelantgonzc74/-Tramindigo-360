// Comprueba la recuperación del contenido empaquetado y los casos de proyectos grandes.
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

func TestLargeProject4(t *testing.T) {
	if testing.Short() {
		t.Skip("Large project")
	}
	previous := root
	root = t.TempDir()
	defer func() { root = previous }()
	type item struct{ Title, Body, Note string }
	lists := [][]item{{}, {}, {}, {}, {}}
	for index, count := range []int{1000, 0, 2000, 500, 0} {
		for i := 0; i < count; i++ {
			body := "Descripción"
			if index == 0 {
				body = string(bytes.Repeat([]byte("casa "), 1500))
			}
			lists[index] = append(lists[index], item{fmt.Sprint(i), body, ""})
		}
	}
	data, e := json.Marshal(map[string]any{"id": 0, "books": []any{map[string]any{"title": "Prueba", "goal": 1500000, "index": 0, "lists": lists}}})
	if e != nil {
		t.Fatal(e)
	}
	file, e := writeProject(root, data, "")
	if e != nil {
		t.Fatal(e)
	}
	raw, e := os.ReadFile(file)
	if e != nil {
		t.Fatal(e)
	}
	restored, e := unpack4(raw, "", false)
	if e != nil || !bytes.Equal(data, restored) {
		t.Fatal("roundtrip", e)
	}
	if _, e = writeProject(file, data, ""); e == nil {
		t.Fatal("accepted invalid directory")
	}
	again, e := os.ReadFile(file)
	if e != nil || !bytes.Equal(raw, again) {
		t.Fatal("previous project modified")
	}
}
