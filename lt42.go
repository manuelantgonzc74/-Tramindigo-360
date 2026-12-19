// Instalación y ejecución del corrector opcional. Los paquetes de Java dependen del sistema y la
// arquitectura.
// motor42.js consulta el estado mientras el trabajo de descarga o revisión avanza en segundo
// plano.
package main

import (
	"archive/tar"
	"archive/zip"
	"bufio"
	"compress/gzip"
	"context"
	"crypto/sha256"
	_ "embed"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"time"
)

//go:embed motor/Trama.class
var bridge42 []byte

type bundle42 struct{ url, hash string }

var engine42 = bundle42{"https://languagetool.org/download/LanguageTool-6.6.zip", "53600506b399bb5ffe1e4c8dec794fd378212f14aaf38ccef9b6f89314d11631"}

func runtime42() bundle42 {
	p := map[string][2]string{
		"linuxamd64":   {"x64_linux", "18f44fab9065217f3ba61d0eef8a7b5f3c3713aa7293001b0d4ac10ede3850f0"},
		"windowsamd64": {"x64_windows", "e15ee1e54a5a3b38027a09cedfa87bc3348d7dd3ce50866dd3d9671d7fffc6c1"},
		"darwinarm64":  {"aarch64_mac", "848feb1906c7de79de4f8391636042193fbd46eff86e26299506c4656f62c260"},
		"darwinamd64":  {"x64_mac", "10cee6ba4cd83fd4613a3f0bb3ef9dddd68c68d5f3ccfcc7e456707c9e1eafe0"},
	}[runtime.GOOS+runtime.GOARCH]
	ext := ".tar.gz"
	if runtime.GOOS == "windows" {
		ext = ".zip"
	}
	return bundle42{"https://github.com/adoptium/temurin21-binaries/releases/download/jdk-21.0.13.1%2B2/OpenJDK21U-jre_" + p[0] + "_hotspot_21.0.13.1_2" + ext, p[1]}
}

var err42 = errors.New("No se pudo verificar o iniciar LanguageTool local")

// unpack42 verifica el SHA-256 del paquete antes de extraerlo. El límite de
// datos extraídos es independiente del límite de descarga de fetch42.
func unpack42(dir, file string, b bundle42) error {
	f, e := os.Open(file)
	if e != nil {
		return e
	}
	defer f.Close()
	h := sha256.New()
	if _, e = io.Copy(h, f); e != nil || fmt.Sprintf("%x", h.Sum(nil)) != b.hash {
		return err42
	}
	left := int64(700 << 20)
	write := func(name string, size int64, r io.Reader) error {
		if !filepath.IsLocal(name) || strings.Contains(name, "\\") || size < 0 || size > left {
			return err42
		}
		left -= size
		path := filepath.Join(dir, name)
		if e := os.MkdirAll(filepath.Dir(path), 0700); e != nil {
			return e
		}
		mode := os.FileMode(0600)
		if strings.HasSuffix(name, "/bin/java") {
			mode = 0700
		}
		out, e := os.OpenFile(path, os.O_CREATE|os.O_EXCL|os.O_WRONLY, mode)
		if e != nil {
			return e
		}
		n, e := io.Copy(out, io.LimitReader(r, size+1))
		ce := out.Close()
		if e != nil || n != size {
			return err42
		}
		return ce
	}
	if strings.HasSuffix(b.url, ".zip") {
		info, e := f.Stat()
		if e != nil {
			return e
		}
		z, e := zip.NewReader(f, info.Size())
		if e != nil {
			return e
		}
		for _, item := range z.File {
			if item.FileInfo().IsDir() {
				continue
			}
			if !item.Mode().IsRegular() {
				return err42
			}
			r, e := item.Open()
			if e != nil {
				return e
			}
			e = write(item.Name, int64(item.UncompressedSize64), r)
			r.Close()
			if e != nil {
				return e
			}
		}
		return nil
	}
	if _, e = f.Seek(0, 0); e != nil {
		return e
	}
	gz, e := gzip.NewReader(f)
	if e != nil {
		return e
	}
	defer gz.Close()
	t := tar.NewReader(gz)
	for {
		a, e := t.Next()
		if e == io.EOF {
			return nil
		}
		if e != nil {
			return e
		}
		if a.Typeflag == tar.TypeReg {
			if e = write(a.Name, a.Size, t); e != nil {
				return e
			}
		}
	}
}
func fetch42(ctx context.Context, dir string, b bundle42) error {
	req, e := http.NewRequestWithContext(ctx, "GET", b.url, nil)
	if e != nil || b.hash == "" {
		return err42
	}
	client := http.Client{CheckRedirect: func(r *http.Request, via []*http.Request) error {
		if len(via) > 5 || r.URL.Scheme != "https" {
			return err42
		}
		return nil
	}}
	res, e := client.Do(req)
	if e != nil {
		return e
	}
	defer res.Body.Close()
	if res.StatusCode != 200 {
		return err42
	}
	f, e := os.CreateTemp(dir, "bundle")
	if e != nil {
		return e
	}
	defer os.Remove(f.Name())
	n, e := io.Copy(f, io.LimitReader(res.Body, 300<<20))
	ce := f.Close()
	if e != nil || ce != nil || n >= 300<<20 {
		return err42
	}
	return unpack42(dir, f.Name(), b)
}
func java42(dir string) string {
	home := filepath.Join(dir, "jdk-21.0.13.1+2-jre")
	if runtime.GOOS == "darwin" {
		home = filepath.Join(home, "Contents", "Home")
	}
	if runtime.GOOS == "windows" {
		return filepath.Join(home, "bin", "java.exe")
	}
	return filepath.Join(home, "bin", "java")
}

type worker42 struct {
	cmd *exec.Cmd
	in  io.WriteCloser
	out *bufio.Scanner
}

func (w *worker42) close() {
	if w.cmd != nil {
		w.in.Close()
		w.cmd.Process.Kill()
		w.cmd.Wait()
		w.cmd = nil
	}
}
// run reutiliza el proceso Java. Cada línea del canal privado lleva una cadena
// JSON completa, incluidos los saltos de párrafo escapados. El otro extremo
// del protocolo está en motor/Trama.java.
func (w *worker42) run(ctx context.Context, dir, text string) ([]byte, error) {
	if w.cmd == nil {
		cp := strings.Join([]string{".", "LanguageTool-6.6/languagetool-commandline.jar", "LanguageTool-6.6/libs/*"}, string(os.PathListSeparator))
		c := exec.Command(java42(dir), "-Xmx512m", "-Djava.awt.headless=true", "-Dfile.encoding=UTF-8", "-Dstdout.encoding=UTF-8", "-cp", cp, "Trama")
		c.Dir = dir
		c.Env = []string{"LANG=C.UTF-8"}
		for _, k := range []string{"SystemRoot", "TEMP", "TMP", "HOME", "USERPROFILE", "TMPDIR"} {
			if s := os.Getenv(k); s != "" {
				c.Env = append(c.Env, k+"="+s)
			}
		}
		hide42(c)
		input, e := c.StdinPipe()
		if e != nil {
			return nil, e
		}
		output, e := c.StdoutPipe()
		if e != nil {
			input.Close()
			return nil, e
		}
		if e = c.Start(); e != nil {
			return nil, e
		}
		w.cmd = c
		w.in = input
		w.out = bufio.NewScanner(output)
		w.out.Buffer(nil, 4000000)
	}
	process := w.cmd.Process
	stop := context.AfterFunc(ctx, func() { process.Kill() })
	defer stop()
	if json.NewEncoder(w.in).Encode(text) != nil || !w.out.Scan() {
		w.close()
		return nil, err42
	}
	return w.out.Bytes(), nil
}

var hide42 = func(*exec.Cmd) {}

// install42 prepara ambos paquetes en un directorio temporal y comprueba
// una respuesta en español antes de publicar el directorio del motor.
func install42(ctx context.Context, dest string, phase func(string)) error {
	if e := os.MkdirAll(filepath.Dir(dest), 0700); e != nil {
		return e
	}
	dir, e := os.MkdirTemp(filepath.Dir(dest), "instalacion-")
	if e != nil {
		return e
	}
	defer os.RemoveAll(dir)
	for _, b := range []bundle42{engine42, runtime42()} {
		if b == engine42 {
			phase("Descargando y verificando LanguageTool…")
		} else {
			phase("Descargando y verificando Java…")
		}
		if e = fetch42(ctx, dir, b); e != nil {
			return e
		}
	}
	phase("Probando el motor en español…")
	if e = os.WriteFile(filepath.Join(dir, "Trama.class"), bridge42, 0600); e != nil {
		return e
	}
	var w worker42
	data, e := w.run(ctx, dir, "La casa son bonito.")
	w.close()
	if e != nil || !json.Valid(data) || ctx.Err() != nil {
		return err42
	}
	return os.Rename(dir, dest)
}

type state42 struct {
	Installed, Enabled, Live, Busy bool
	Phase                          string
	ID                             int
	Matches                        []finding
	Failed                         bool
}

var mu42 sync.Mutex
var status42 state42
var cancel42 context.CancelFunc
var proc42 worker42
var idle42 *time.Timer

func motor42(raw json.RawMessage) (state42, error) {
	mu42.Lock()
	defer mu42.Unlock()
	var q struct {
		Op    string
		Lines []string
		Live  bool
	}
	if json.Unmarshal(raw, &q) != nil {
		return state42{}, err42
	}
	base, e := os.UserConfigDir()
	if e != nil {
		return state42{}, e
	}
	dir := filepath.Join(base, "Tramindigo", "LanguageTool-6.6-21.13.1")
	pref := filepath.Join(dir, "activo")
	_, e = os.Stat(java42(dir))
	status42.Installed = e == nil
	data, e := os.ReadFile(pref)
	status42.Enabled = status42.Installed && e == nil
	status42.Live = status42.Enabled && string(data) == "live"
	if q.Op == "status" {
		return status42, nil
	}
	if q.Op == "cancel" && status42.Busy {
		cancel42()
		return status42, nil
	}
	if status42.Busy {
		return state42{}, errors.New("Motor ocupado")
	}
	if idle42 != nil {
		idle42.Stop()
	}
	status42.ID++
	status42.Matches = nil
	status42.Failed = false
	status42.Phase = ""
	switch q.Op {
	case "off", "on", "remove":
		proc42.close()
		if q.Op == "remove" {
			if e = os.RemoveAll(dir); e != nil {
				return state42{}, e
			}
			status42.Installed = false
		}
		if q.Op == "off" {
			if e = os.Remove(pref); e != nil && !os.IsNotExist(e) {
				return state42{}, e
			}
		}
		if q.Op == "on" {
			if !status42.Installed {
				return state42{}, err42
			}
			v := "manual"
			if q.Live {
				v = "live"
			}
			if e = os.WriteFile(pref, []byte(v), 0600); e != nil {
				return state42{}, e
			}
		}
		status42.Enabled = q.Op == "on"
		status42.Live = status42.Enabled && q.Live
		return status42, nil
	case "install":
		if status42.Installed {
			return state42{}, err42
		}
	case "check":
		if !status42.Enabled || len(q.Lines) > 500 || len(raw) > 200000 {
			return state42{}, err42
		}
	default:
		return state42{}, err42
	}
	timeout := 60 * time.Second
	if q.Op == "install" {
		timeout = 20 * time.Minute
	}
	ctx, cancel := context.WithTimeout(context.Background(), timeout)
	cancel42 = cancel
	status42.Busy = true
	status42.Phase = "Preparando el motor…"
	go func() {
		defer cancel()
		var err error
		var result []finding
		if q.Op == "install" {
			err = install42(ctx, dir, func(s string) { mu42.Lock(); status42.Phase = s; mu42.Unlock() })
			if err == nil {
				err = os.WriteFile(pref, []byte("manual"), 0600)
			}
		} else {
			var data []byte
			data, err = proc42.run(ctx, dir, strings.Join(q.Lines, "\n\n"))
			if err == nil {
				result, err = parse42(q.Lines, strings.NewReader(string(data)))
			}
		}
		mu42.Lock()
		defer mu42.Unlock()
		status42.Busy = false
		status42.Phase = ""
		status42.Matches = result
		if err != nil {
			proc42.close()
			status42.Failed = true
			status42.Phase = "No se pudo completar la operación. Comprueba la conexión, el espacio libre y los permisos. Puedes usar la revisión integrada."
		}
		if ctx.Err() == context.Canceled {
			status42.Phase = "Operación cancelada."
		}
		id := status42.ID
		idle42 = time.AfterFunc(3*time.Minute, func() {
			mu42.Lock()
			defer mu42.Unlock()
			if status42.ID == id {
				proc42.close()
				status42.Matches = nil
			}
		})
	}()
	return status42, nil
}
