// Verifica la preparación de la página para WebView2. TRAM_PAGE_TEST permite guardar el resultado
// para probarlo en navegador.
package main

import (
	"bytes"
	"encoding/base64"
	"os"
	"strings"
	"testing"
)

func TestWebviewPage(t *testing.T) {
	data, err := os.ReadFile("editor.html")
	if err != nil {
		t.Fatal(err)
	}
	page, err := webviewPage(string(data))
	if err != nil {
		t.Fatal(err)
	}
	if dest := os.Getenv("TRAM_PAGE_TEST"); dest != "" {
		if err = os.WriteFile(dest, []byte(page), 0600); err != nil {
			t.Fatal(err)
		}
	}
}

// El documento inicial debe caber holgadamente incluso al medirlo como UTF-16.
func TestStartup46(t *testing.T) {
	data, e := os.ReadFile("editor.html")
	if e != nil {
		t.Fatal(e)
	}
	page, raw, e := startupPage46(string(data), strings.Repeat("a", 64))
	if e != nil {
		t.Fatal(e)
	}
	if len(page) > 900000 || !strings.Contains(page, "splash45") {
		t.Fatal("pantalla inicial")
	}
	var all strings.Builder
	for i := 0; all.Len() < len(raw); i++ {
		part, e := readChunk46(raw, i)
		if e != nil || part == "" {
			t.Fatal(i, e)
		}
		all.WriteString(part)
	}
	mod, e := base64.StdEncoding.DecodeString(all.String())
	if e != nil || !bytes.Contains(data, mod) {
		t.Fatal("módulo alterado")
	}
	for _, i := range []int{-1, 999999} {
		if _, e := readChunk46(raw, i); e == nil {
			t.Fatal("índice")
		}
	}
	t.Log("bytes iniciales", len(page))
	if dest := os.Getenv("SHELL46"); dest != "" {
		if e := os.WriteFile(dest, []byte(page), 0600); e != nil {
			t.Fatal(e)
		}
		if e := os.WriteFile(dest+".data", []byte(raw), 0600); e != nil {
			t.Fatal(e)
		}
	}
}
