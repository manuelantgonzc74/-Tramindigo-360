// Prueba el adaptador de IA local y el tratamiento de solicitudes que no se pueden completar.
package main

import (
	"context"
	"encoding/json"
	"fmt"
	"net"
	"net/http"
	"strings"
	"testing"
	"time"
)

func TestLocal(t *testing.T) {
	for _, provider := range []string{"ollama", "lm"} {
		addr := "127.0.0.1:11434"
		if provider == "lm" {
			addr = "127.0.0.1:1234"
		}
		ln, e := net.Listen("tcp", addr)
		if e != nil {
			t.Fatal(e)
		}
		srv := http.Server{Handler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			switch r.URL.Path {
			case "/api/tags":
				fmt.Fprint(w, `{"models":[{"name":"local"},{"name":"remote-cloud"}]}`)
			case "/api/chat":
				fmt.Fprint(w, `{"message":{"content":"respuesta"}}`)
			case "/v1/models":
				fmt.Fprint(w, `{"data":[{"id":"local"}]}`)
			case "/v1/chat/completions":
				fmt.Fprint(w, `{"choices":[{"message":{"content":"respuesta"}}]}`)
			default:
				http.Error(w, "missing", 404)
			}
		})}
		go srv.Serve(ln)
		ctx, cancel := context.WithTimeout(context.Background(), time.Second*4)
		q := query{provider, "local", "hola"}
		a := localRequest(ctx, q, true)
		b := localRequest(ctx, q, false)
		if len(a.Models) != 1 || a.Models[0] != "local" || b.Text != "respuesta" {
			t.Fatal(a, b)
		}
		cancel()
		srv.Close()
	}
}

// Los bloques de razonamiento, las interrupciones y los errores no deben llegar al manuscrito.
func TestOllamaBlocks(t *testing.T) {
	for _, c := range []struct {
		raw, want string
		retry     bool
	}{
		{`{"message":{"thinking":"privado"},"done":false}
 {"message":{"content":"La "},"done":false}
 {"message":{"content":"isla"},"done":true}`, "La isla", false},
		{`{"response":"Luz","done":true}`, "Luz", false},
		{`{"done":true,"done_reason":"length"}`, "", true},
		{`{"done":false,"message":{"content":"corte"}}`, "", false},
		{`{"error":"interno"}`, "", false},
	} {
		got, again := readOllama(strings.NewReader(c.raw))
		if got.Text != c.want || again != c.retry || (got.Error == "") != (c.want != "") {
			t.Fatal(got, again)
		}
	}
}

// Reproduce un modelo que termina la primera consulta sin contenido visible.
func TestOllamaRetry510(t *testing.T) {
	ln, err := net.Listen("tcp", "127.0.0.1:11434")
	if err != nil {
		t.Fatal(err)
	}
	srv := http.Server{Handler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var body struct {
			Think   any
			Options map[string]int
		}
		if json.NewDecoder(r.Body).Decode(&body) != nil || body.Think != false {
			http.Error(w, "config", 400)
			return
		}
		switch body.Options["num_predict"] {
		case 2048:
			fmt.Fprint(w, `{"message":{"thinking":"privado"},"done":true,"done_reason":"length"}`)
		case 4096:
			fmt.Fprint(w, `{"message":{"content":"Propuesta"},"done":true}`)
		}
	})}
	go srv.Serve(ln)
	defer srv.Close()
	ctx, cancel := context.WithTimeout(context.Background(), 4*time.Second)
	defer cancel()
	if got := localRequest(ctx, query{"ollama", "local", "hola"}, false); got.Text != "Propuesta" {
		t.Fatal(got)
	}
}
