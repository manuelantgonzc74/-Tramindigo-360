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
	var r struct {
		Matches []struct {
			Offset, Length int
			Message        string
			Replacements   []struct{ Value string }
			Rule           struct{ IssueType string }
		}
	}
	if res.StatusCode != 200 || json.NewDecoder(io.LimitReader(res.Body, 4000000)).Decode(&r) != nil || r.Matches == nil {
		return nil, bad
	}
	out := []finding{}
	start := 0
	for i, line := range q.Lines {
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
