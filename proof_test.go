// Prueba la interpretación de los resultados con un servidor local de ensayo que ocupa el puerto
// 8081.
package main

import (
	"io"
	"net"
	"net/http"
	"testing"
)

func TestProofLocal(t *testing.T) {
	l, e := net.Listen("tcp", "127.0.0.1:8081")
	if e != nil {
		t.Fatal(e)
	}
	defer l.Close()
	go http.Serve(l, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.FormValue("text") != "🌴\n\nLa libros" || r.FormValue("language") != "es" {
			t.Error("bad input")
		}
		io.WriteString(w, `{"matches":[{"offset":4,"length":2,"message":"Artículo","replacements":[{"value":"Los"}],"rule":{"issueType":"grammar"}}]}`)
	}))
	v, e := proof([]byte(`{"lines":["🌴","La libros"]}`))
	if e != nil || len(v) != 1 || v[0].Line != 1 || v[0].Offset != 0 || v[0].Fixes[0] != "Los" {
		t.Fatal(e, v)
	}
}
