// SPDX-License-Identifier: GPL-3.0-only
// Respuestas de GitHub recreadas en memoria. No se usan credenciales ni red.
package main

import (
	"encoding/json"
	"io"
	"net/http"
	"os"
	"runtime"
	"strings"
	"sync"
	syncatomic "sync/atomic"
	"testing"
	"time"
)

type testTransport501 func(*http.Request) (*http.Response, error)

func (f testTransport501) RoundTrip(r *http.Request) (*http.Response, error) { return f(r) }

const releaseJSON501 = `{"tag_name":"v5.10.1","draft":false,"prerelease":false,"published_at":"2026-12-18T20:30:00Z","assets":[{"name":"Tramindigo-5.10.1-Windows.zip","state":"uploaded","size":100}]}`

func TestStableMetadata501(t *testing.T) {
	for _, s := range []struct{ platform, arch, suffix string }{
		{"windows", "amd64", "Windows.zip"}, {"linux", "amd64", "Linux-x86_64.flatpak"},
		{"darwin", "amd64", "macOS-x64.zip"}, {"darwin", "arm64", "macOS-arm64.zip"},
	} {
		body := strings.ReplaceAll(releaseJSON501, "Windows.zip", s.suffix)
		if tag, err := parseStable501([]byte(body), s.platform, s.arch); err != nil || tag != "v5.10.1" {
			t.Fatal(s, tag, err)
		}
	}
	for _, pair := range [][2]string{
		{`"draft":false,`, ""}, {`"prerelease":false,`, ""}, {`"draft":false`, `"draft":true`},
		{`"prerelease":false`, `"prerelease":true`}, {`"draft":false`, `"draft":null`},
		{"v5.10.1", "v5.10.1-rc.1"}, {"v5.10.1", "v5.00.1"}, {"v5.10.1", "v5.1.1/extra"},
		{"published_at", "other"}, {"Windows.zip", "macOS-arm64.zip"}, {"uploaded", "new"},
		{`"size":100`, `"size":0`}, {"assets", "absent"}, {releaseJSON501, releaseJSON501 + "{}"},
	} {
		raw := strings.ReplaceAll(releaseJSON501, pair[0], pair[1])
		if tag, err := parseStable501([]byte(raw), "windows", "amd64"); err == nil || tag != "" {
			t.Fatal(pair)
		}
	}
}

func TestStableHTTP501(t *testing.T) {
	// Una dirección de descarga presente en el cuerpo nunca se sigue.
	body := strings.Replace(releaseJSON501, "]}", `,{"name":"Tramindigo-5.10.1-Linux-x86_64.flatpak","state":"uploaded","size":100},{"name":"Tramindigo-5.10.1-macOS-arm64.zip","state":"uploaded","size":100},{"name":"Tramindigo-5.10.1-macOS-x64.zip","state":"uploaded","size":100}]}`, 1)
	for _, tc := range []struct {
		code int
		data string
		ok   bool
	}{
		{200, body, true}, {200, body + strings.Repeat(" ", maxStable501), false},
		{200, body[:32], false}, {200, "", false}, {301, body, false}, {403, body, false}, {404, body, false}, {429, body, false}, {500, body, false},
	} {
		count := 0
		mock := testTransport501(func(req *http.Request) (*http.Response, error) {
			count++
			if req.URL.String() != stableEndpoint501 || req.Method != "GET" || req.Body != nil || req.Header.Get("Authorization") != "" || req.Header.Get("Cookie") != "" {
				t.Fatal(req.URL)
			}
			return &http.Response{StatusCode: tc.code, Header: http.Header{"Location": []string{"https://github.com/unrelated"}}, Body: io.NopCloser(strings.NewReader(tc.data)), ContentLength: -1}, nil
		})
		tag, err := checkStable501(mock, time.Second)
		if count != 1 || (err == nil) != tc.ok || (tag == "v5.10.1") != tc.ok {
			t.Fatal(tc.code, tag, err, count, runtime.GOOS)
		}
	}
	timeout := testTransport501(func(req *http.Request) (*http.Response, error) {
		<-req.Context().Done()
		return nil, req.Context().Err()
	})
	if tag, err := checkStable501(timeout, 10*time.Millisecond); err != updateError || tag != "" {
		t.Fatal("timeout", tag, err)
	}
}

func TestStableTask501(t *testing.T) {
	profileForTest5(t)
	previous := stableDesktop501
	t.Cleanup(func() { stableDesktop501 = previous })
	gate := make(chan struct{})
	var release sync.Once
	finish := func() { release.Do(func() { close(gate) }) }
	defer finish()
	var checks syncatomic.Int32
	stableDesktop501 = &stableTask501{check: func() (string, error) {
		n := checks.Add(1)
		<-gate
		if n > 1 {
			return "", updateError
		}
		return "v5.10.1", nil
	}}
	poll := func() string {
		out, e := call("stablePoll501", nil)
		raw, err := json.Marshal(out)
		if err != nil || e != nil {
			t.Fatal(e, err)
		}
		return string(raw)
	}
	if poll() != `{"state":"idle"}` {
		t.Fatal("idle")
	}
	wait := func(want string) {
		until := time.Now().Add(3 * time.Second)
		for poll() != want {
			if time.Now().After(until) {
				t.Fatal(poll(), want)
			}
			time.Sleep(time.Millisecond)
		}
	}
	// La solicitud de red está retenida mientras el editor guarda y lee.
	done := make(chan error, 1)
	go func() {
		for i := 0; i < 12; i++ {
			ok, e := call("stableStart501", nil)
			if ok != true || e != nil {
				done <- updateError
				return
			}
		}
		data := fixture("Borrador")
		if _, e := saveSample(t, data, 0); e != nil {
			done <- e
			return
		}
		out, e := call("load", []byte("{}"))
		if e != nil || out.(map[string]any)["content"] != string(data) {
			done <- updateError
			return
		}
		done <- nil
	}()
	select {
	case e := <-done:
		if e != nil {
			t.Fatal(e)
		}
	case <-time.After(5 * time.Second):
		finish()
		<-done
		t.Fatal("guardado bloqueado")
	}
	if poll() != `{"state":"pending"}` {
		t.Fatal(poll())
	}
	finish()
	wait(`{"state":"ready","tag":"v5.10.1"}`)
	if checks.Load() != 1 || poll() != `{"state":"ready","tag":"v5.10.1"}` {
		t.Fatal("sondeo duplicado")
	}
	if _, e := call("stableStart501", nil); e != nil {
		t.Fatal(e)
	}
	wait(`{"state":"error"}`)
	if checks.Load() != 2 {
		t.Fatal("reintento")
	}
}

// Prueba opcional de interoperabilidad real. La batería normal es local.
func TestStableGitHub501(t *testing.T) {
	if os.Getenv("TRAM_GITHUB_TEST501") != "1" {
		t.Skip("Activar TRAM_GITHUB_TEST501 para consultar GitHub")
	}
	tag, err := call("stableInfo", nil)
	if err != nil {
		t.Fatal(err)
	}
	t.Logf("Canal estable en GitHub: %s", tag)
}
