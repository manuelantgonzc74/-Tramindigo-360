// Prueba el adaptador de IA local y el tratamiento de solicitudes que no se pueden completar.
package main

import (
	"context"
	"fmt"
	"net"
	"net/http"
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
