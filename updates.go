// Consulta de versiones de GitHub. stableInfo identifica el canal estable. Las funciones de
// descarga conservan el flujo anterior.
// El nombre de cada paquete debe coincidir con el que publica el proceso de compilación.
package main

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"runtime"
	"strconv"
	"sync"
	"time"
)

const currentRelease = "v3.8.1"
const releaseAPI = "https://api.github.com/repositories/1497259776/releases?per_page=30"
const releaseBase = "https://github.com/manuelantgonzc74/-Tramindigo-360/releases/download/"

var releasePattern = regexp.MustCompile(`^v3\.(0|[1-9][0-9]{0,5})\.(0|[1-9][0-9]{0,5})$`)
var updateError = errors.New("No se pudo verificar la actualización")
var downloadLock sync.Mutex

type asset struct {
	Name, Digest, State string
	Size                int64
}
type release struct {
	Tag    string `json:"tag_name"`
	Draft  bool
	Assets []asset
}

func versionCode(s string) int64 {
	parts := releasePattern.FindStringSubmatch(s)
	if parts == nil {
		return -1
	}
	minor, _ := strconv.ParseInt(parts[1], 10, 64)
	patch, _ := strconv.ParseInt(parts[2], 10, 64)
	return minor*1000000 + patch
}

func packageName(tag, platform, arch string) string {
	if versionCode(tag) < 0 {
		return ""
	}
	base := "Tramindigo-" + tag[1:]
	switch platform + "-" + arch {
	case "windows-amd64":
		return base + "-Windows.zip"
	case "linux-amd64":
		return base + "-1-Ubuntu-amd64.deb"
	case "darwin-amd64":
		return base + "-macOS-x64.zip"
	case "darwin-arm64":
		return base + "-macOS-arm64.zip"
	}
	return ""
}

func (r release) file() asset {
	name := packageName(r.Tag, runtime.GOOS, runtime.GOARCH)
	for _, a := range r.Assets {
		if name != "" && a.Name == name && a.State == "uploaded" && a.Size > 0 && a.Size <= 512<<20 && regexp.MustCompile(`^sha256:[0-9a-f]{64}$`).MatchString(a.Digest) {
			return a
		}
	}
	return asset{}
}
func chooseRelease(rows []release) release {
	var best release
	for _, r := range rows {
		if !r.Draft && versionCode(r.Tag) > versionCode(best.Tag) && r.file().Name != "" {
			best = r
		}
	}
	return best
}

func safeRedirect(u *url.URL) bool {
	if u.Scheme != "https" || u.User != nil {
		return false
	}
	switch u.Host {
	case "github.com", "api.github.com", "release-assets.githubusercontent.com", "objects.githubusercontent.com":
		return true
	}
	return false
}
func githubClient(timeout time.Duration) *http.Client {
	return &http.Client{Timeout: timeout, CheckRedirect: func(req *http.Request, via []*http.Request) error {
		if len(via) > 4 || !safeRedirect(req.URL) {
			return updateError
		}
		return nil
	}}
}
func fetchRelease() (release, error) {
	res, err := githubClient(12 * time.Second).Get(releaseAPI)
	if err != nil {
		return release{}, updateError
	}
	defer res.Body.Close()
	var rows []release
	if res.StatusCode != 200 || json.NewDecoder(io.LimitReader(res.Body, 4<<20)).Decode(&rows) != nil {
		return release{}, updateError
	}
	best := chooseRelease(rows)
	if best.Tag == "" {
		return best, updateError
	}
	return best, nil
}
func latestVersion() (string, error) {
	r, err := fetchRelease()
	return r.Tag, err
}

func writePackage(dir string, a asset, body io.Reader) error {
	f, err := os.CreateTemp(dir, ".descarga-")
	if err != nil {
		return err
	}
	defer os.Remove(f.Name())
	defer f.Close()
	h := sha256.New()
	n, err := io.Copy(io.MultiWriter(f, h), io.LimitReader(body, a.Size+1))
	if err != nil || n != a.Size || "sha256:"+hex.EncodeToString(h.Sum(nil)) != a.Digest {
		return updateError
	}
	if f.Sync() != nil || f.Close() != nil {
		return updateError
	}
	return os.Rename(f.Name(), filepath.Join(dir, a.Name))
}
func downloadUpdate(payload json.RawMessage) (string, error) {
	if !downloadLock.TryLock() {
		return "", updateError
	}
	defer downloadLock.Unlock()
	var p struct{ Tag string }
	if json.Unmarshal(payload, &p) != nil || versionCode(p.Tag) <= versionCode(currentRelease) {
		return "", updateError
	}
	r, err := fetchRelease()
	if err != nil || r.Tag != p.Tag {
		return "", updateError
	}
	a := r.file()
	res, err := githubClient(15 * time.Minute).Get(releaseBase + r.Tag + "/" + a.Name)
	if err != nil {
		return "", updateError
	}
	defer res.Body.Close()
	if res.StatusCode != 200 || (res.ContentLength >= 0 && res.ContentLength != a.Size) {
		return "", updateError
	}
	dir := filepath.Join(root, "Actualizaciones")
	if os.MkdirAll(dir, 0700) != nil || writePackage(dir, a, res.Body) != nil {
		return "", updateError
	}
	if runtime.GOOS == "windows" {
		pendingInstaller.Lock()
		pendingInstaller.asset = a
		pendingInstaller.tag = r.Tag
		pendingInstaller.Unlock()
	}
	return a.Name, nil
}

// Keep network I/O off the WebView2 message loop and the library IPC queue.
var updateTask struct {
	sync.Mutex
	running bool
	result  string
	err     error
}

func updateJob(action string, payload json.RawMessage) (any, error) {
	updateTask.Lock()
	defer updateTask.Unlock()
	if action == "updateStatus" {
		if updateTask.running {
			return "", nil
		}
		return updateTask.result, updateTask.err
	}
	if updateTask.running {
		return nil, updateError
	}
	updateTask.running = true
	go func() {
		var result string
		var err error
		if action == "downloadUpdate" {
			result, err = downloadUpdate(payload)
		} else {
			result, err = latestVersion()
		}
		updateTask.Lock()
		updateTask.result, updateTask.err, updateTask.running = result, err, false
		updateTask.Unlock()
	}()
	return true, nil
}

// Las versiones estables del escritorio abren la página de GitHub. La descarga
// automática del canal anterior no se habilita al cambiar de versión mayor.
var stableTag = regexp.MustCompile(`^v([1-9][0-9]{0,4})\.(0|[1-9][0-9]{0,5})\.(0|[1-9][0-9]{0,5})$`)

type stableRelease5 struct {
	Tag               string `json:"tag_name"`
	Draft, Prerelease bool
}

func stableInfo() (string, error) {
	res, e := githubClient(12 * time.Second).Get(releaseAPI)
	if e != nil {
		return "", updateError
	}
	defer res.Body.Close()
	var rows []stableRelease5
	if res.StatusCode != 200 || json.NewDecoder(io.LimitReader(res.Body, 4<<20)).Decode(&rows) != nil {
		return "", updateError
	}
	return chooseStable5(rows)
}

// Comparar componentes enteros evita confundir 5.10 con 5.1. Una respuesta vacía
// se comunica como error para no afirmar que se comprobó la última versión.
func chooseStable5(rows []stableRelease5) (string, error) {
	var order int64
	var best string
	for _, r := range rows {
		parts := stableTag.FindStringSubmatch(r.Tag)
		if r.Draft || r.Prerelease || parts == nil {
			continue
		}
		var code int64
		for _, s := range parts[1:] {
			v, _ := strconv.ParseInt(s, 10, 64)
			code = code*1000000 + v
		}
		if code > order {
			order, best = code, r.Tag
		}
	}
	if best == "" {
		return "", updateError
	}
	return best, nil
}
