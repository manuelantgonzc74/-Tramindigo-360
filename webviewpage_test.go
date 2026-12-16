package main

import (
	"os"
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
