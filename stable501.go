// SPDX-License-Identifier: GPL-3.0-only
// La ventana solo recibe una etiqueta validada. Las rutas de descarga no se
// leen de la respuesta y el editor no puede elegir el destino de la consulta.
package main

import (
	"encoding/json"
	"io"
	"net/http"
	"runtime"
	"strings"
	"sync"
	"time"
)

// El ID de repositorio no cambia al renombrar el proyecto. Consultar «latest»
// respeta el canal que el mantenedor ha elegido para el botón de descargas.
const stableEndpoint501 = "https://api.github.com/repositories/1497259776/releases/latest"
const maxStable501 = 1 << 20

func stableInfo() (string, error) {
	return checkStable501(nil, 12*time.Second)
}

func checkStable501(transport http.RoundTripper, timeout time.Duration) (string, error) {
	// No seguir redirecciones, ni siquiera a otros repositorios de GitHub.
	client := http.Client{
		Transport: transport, Timeout: timeout,
		CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse },
	}
	req, err := http.NewRequest(http.MethodGet, stableEndpoint501, nil)
	if err != nil {
		return "", updateError
	}
	req.Header.Set("Accept", "application/vnd.github+json")
	req.Header.Set("User-Agent", "Tramindigo-Desktop")
	res, err := client.Do(req)
	if err != nil {
		return "", updateError
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK || res.ContentLength > maxStable501 {
		return "", updateError
	}
	raw, err := io.ReadAll(io.LimitReader(res.Body, maxStable501+1))
	if err != nil || len(raw) > maxStable501 {
		return "", updateError
	}
	return parseStable501(raw, runtime.GOOS, runtime.GOARCH)
}

func parseStable501(raw []byte, platform, arch string) (string, error) {
	// Los campos ausentes o nulos no equivalen a una publicación estable.
	var row struct {
		Tag               string `json:"tag_name"`
		Draft, Prerelease *bool
		Published         time.Time `json:"published_at"`
		Assets            []asset
	}
	if json.Unmarshal(raw, &row) != nil || row.Draft == nil || *row.Draft ||
		row.Prerelease == nil || *row.Prerelease || row.Published.IsZero() || !stableTag.MatchString(row.Tag) {
		return "", updateError
	}
	// Una publicación a medio subir no debe recomendarse al usuario ni
	// interpretarse como confirmación de que su versión está al día.
	suffix := map[string]string{
		"windows-amd64": "Windows.zip", "linux-amd64": "Linux-x86_64.flatpak",
		"darwin-amd64": "macOS-x64.zip", "darwin-arm64": "macOS-arm64.zip",
	}[platform+"-"+arch]
	if suffix != "" {
		name := "Tramindigo-" + strings.TrimPrefix(row.Tag, "v") + "-" + suffix
		for _, a := range row.Assets {
			if a.Name == name && a.State == "uploaded" && a.Size > 0 {
				return row.Tag, nil
			}
		}
	}
	return "", updateError
}

type stableResult501 struct {
	State string `json:"state"`
	Tag   string `json:"tag,omitempty"`
}

type stableTask501 struct {
	mu     sync.Mutex
	result stableResult501
	check  func() (string, error)
}

var stableDesktop501 = &stableTask501{check: stableInfo}

// Nunca esperar a la red en el bucle de WebView2 o la cola de la biblioteca.
// Los clientes concurrentes comparten una sola consulta en curso.
func (task *stableTask501) start() bool {
	task.mu.Lock()
	defer task.mu.Unlock()
	if task.result.State == "pending" {
		return true
	}
	task.result = stableResult501{State: "pending"}
	go func() {
		tag, err := task.check()
		task.mu.Lock()
		defer task.mu.Unlock()
		if err != nil || !stableTag.MatchString(tag) {
			task.result = stableResult501{State: "error"}
			return
		}
		task.result = stableResult501{State: "ready", Tag: tag}
	}()
	return true
}

// Consultar el estado no inicia peticiones nuevas ni consume el resultado.
func (task *stableTask501) poll() stableResult501 {
	task.mu.Lock()
	defer task.mu.Unlock()
	if task.result.State == "" {
		return stableResult501{State: "idle"}
	}
	return task.result
}
