// Segunda revisión mediante un servidor en el equipo del usuario. El adaptador acepta párrafos y
// devuelve hallazgos por línea.
// El análisis de posiciones también se utiliza al consultar el proceso Java administrado por
// lt42.go.
package main

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
	"unicode/utf16"
)

type finding struct {
	Line    int      `json:"line"`
	Offset  int      `json:"offset"`
	Length  int      `json:"length"`
	Message string   `json:"message"`
	Kind    int      `json:"kind"`
	Fixes   []string `json:"fixes"`
}

func proof(raw json.RawMessage) ([]finding, error) {
	var q struct{ Lines []string }
	bad := errors.New("Revisión local no disponible")
	if json.Unmarshal(raw, &q) != nil {
		return nil, bad
	}
	text := strings.Join(q.Lines, "\n\n")
	if len(text) > 200000 {
		return nil, bad
	}
	client := http.Client{Timeout: 8 * time.Second, Transport: &http.Transport{DisableKeepAlives: true}, CheckRedirect: func(*http.Request, []*http.Request) error { return bad }}
	res, e := client.PostForm("http://127.0.0.1:8081/v2/check", url.Values{"language": {"es"}, "text": {text}})
	if e != nil {
		return nil, bad
	}
	defer res.Body.Close()
	if res.StatusCode != 200 {
		return nil, bad
	}
	return parse42(q.Lines, res.Body)
}
// parse42 traduce posiciones globales a posiciones dentro de cada párrafo.
// Java y el editor cuentan unidades UTF-16. Los dos saltos añadidos entre
// párrafos también ocupan dos posiciones, incluso después de un emoji.
func parse42(lines []string, body io.Reader) ([]finding, error) {
	bad := errors.New("Respuesta inválida")
	var r struct {
		Matches []struct {
			Offset, Length int
			Message        string
			Replacements   []struct{ Value string }
			Rule           struct{ IssueType string }
		}
	}
	if json.NewDecoder(io.LimitReader(body, 4000000)).Decode(&r) != nil || r.Matches == nil {
		return nil, bad
	}
	out := []finding{}
	start := 0
	for i, line := range lines {
		n := len(utf16.Encode([]rune(line)))
		for _, m := range r.Matches {
			pos := m.Offset - start
			if pos < 0 || pos >= n || m.Length <= 0 || m.Length > n-pos {
				continue
			}
			v := finding{Line: i, Offset: pos, Length: m.Length, Kind: 2, Message: m.Message}
			switch m.Rule.IssueType {
			case "misspelling", "typographical":
				v.Kind = 1
			case "style", "redundancy":
				v.Kind = 3
			}
			for _, x := range m.Replacements {
				if len(v.Fixes) == 5 {
					break
				}
				v.Fixes = append(v.Fixes, x.Value)
			}
			out = append(out, v)
		}
		start += n + 2
	}
	return out, nil
}
