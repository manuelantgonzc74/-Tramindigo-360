// Formato de proyecto y copias de recuperación. pack4 y unpack4 comparten los límites del índice y
// del archivo completo.
// La protección con contraseña envuelve el contenedor y es independiente del historial local de la
// biblioteca.
package main

import (
	"archive/zip"
	"bytes"
	"crypto/aes"
	"crypto/cipher"
	"crypto/pbkdf2"
	"crypto/rand"
	"crypto/sha256"
	"encoding/binary"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strings"
	"time"
)

const maxProject = 256 << 20
const maxIndex = 96 << 20

var projectFailure = errors.New("Archivo incompleto, excede los límites o clave incorrecta")
var openingPath string

const encryptedHeader = "TRAM4AES"

type projectPayload struct {
	Media   *mediaIndex `json:",omitempty"`
	Format  string
	Library json.RawMessage
	Hashes  map[string]string
}

func checksum(v []byte) string { h := sha256.Sum256(v); return hex.EncodeToString(h[:]) }

// projectCipher deriva una clave de 32 bytes con PBKDF2 y configura AES-GCM.
// El lector y el escritor comparten estos parámetros. Cambiarlos sin versionar
// el formato impediría abrir los archivos cifrados existentes.
func projectCipher(pass string, salt []byte) (cipher.AEAD, error) {
	key, e := pbkdf2.Key(sha256.New, pass, salt, 600000, 32)
	if e != nil {
		return nil, e
	}
	block, e := aes.NewCipher(key)
	if e != nil {
		return nil, e
	}
	return cipher.NewGCM(block)
}
func protect(raw []byte, pass string) ([]byte, error) {
	if pass == "" {
		return raw, nil
	}
	if len(pass) < 10 {
		return nil, projectFailure
	}
	h := make([]byte, 36)
	copy(h, encryptedHeader)
	if _, e := rand.Read(h[8:]); e != nil {
		return nil, e
	}
	g, e := projectCipher(pass, h[8:24])
	if e != nil {
		return nil, e
	}
	return g.Seal(h, h[24:], raw, h), nil
}
func unprotect(raw []byte, pass string) ([]byte, error) {
	if !bytes.HasPrefix(raw, []byte(encryptedHeader)) {
		if pass != "" {
			return nil, projectFailure
		}
		return raw, nil
	}
	if len(raw) < 52 || pass == "" {
		return nil, projectFailure
	}
	g, e := projectCipher(pass, raw[8:24])
	if e != nil {
		return nil, e
	}
	return g.Open(nil, raw[24:36], raw[36:], raw[:36])
}
func pack4(data json.RawMessage, pass string) ([]byte, error) {
	if len(data) > maxProject || !validLibrary(data) {
		return nil, projectFailure
	}
	var lib struct {
		Books []struct{ Voices []struct{ Key string } }
	}
	if json.Unmarshal(data, &lib) != nil {
		return nil, projectFailure
	}
	var buf bytes.Buffer
	z := zip.NewWriter(&buf)
	m := projectPayload{Format: "tramindigo-4.0", Library: data, Hashes: map[string]string{}}
	small, media, num, e := detach41(data, z)
	if e != nil {
		return nil, e
	}
	if media != nil {
		m.Format = "tramindigo-4.1"
		m.Library = small
		m.Media = media
	}
	total := len(data)
	sizes := map[string]int{}
	restoreBytes, refs := len(data), 0
	for _, book := range lib.Books {
		for _, v := range book.Voices {
			if !voiceKey.MatchString(v.Key) {
				return nil, projectFailure
			}
			refs++
			if refs > 4095 {
				return nil, projectFailure
			}
			if _, ok := m.Hashes[v.Key]; ok {
				restoreBytes += sizes[v.Key]
				if restoreBytes > maxProject {
					return nil, projectFailure
				}
				continue
			}
			f := filepath.Join(root, "Voces", v.Key)
			st, e := os.Lstat(f)
			if e != nil || !st.Mode().IsRegular() || st.Size() > 12<<20 {
				return nil, projectFailure
			}
			raw, e := os.ReadFile(f)
			if e != nil || !voiceOK(v.Key, raw) {
				return nil, projectFailure
			}
			total += len(raw)
			sizes[v.Key] = len(raw)
			restoreBytes += len(raw)
			if restoreBytes > maxProject {
				return nil, projectFailure
			}
			if total > maxProject || len(m.Hashes)+num >= 4095 {
				return nil, projectFailure
			}
			m.Hashes[v.Key] = checksum(raw)
			w, e := z.Create(v.Key)
			if e != nil {
				return nil, e
			}
			if _, e = w.Write(raw); e != nil {
				return nil, e
			}
		}
	}
	raw, e := json.Marshal(m)
	if e != nil || len(raw) > maxIndex || total-len(small)+len(raw) > maxProject {
		return nil, projectFailure
	}
	w, e := z.Create("proyecto.json")
	if e != nil {
		return nil, e
	}
	if _, e = w.Write(raw); e != nil {
		return nil, e
	}
	if e = z.Close(); e != nil || buf.Len()+52 > maxProject {
		return nil, projectFailure
	}
	return protect(buf.Bytes(), pass)
}
func voiceOK(key string, b []byte) bool {
	if len(b) < 44 {
		return false
	}
	if strings.HasSuffix(key, ".wav") {
		return string(b[:4]) == "RIFF" && string(b[8:12]) == "WAVE"
	}
	return bytes.HasPrefix(b, []byte{26, 69, 223, 163})
}

// unpack4 valida el contenedor y sus referencias. Con restore=false comprueba
// el proyecto sin crear grabaciones. Al restaurar, cada audio recibe una clave
// local nueva y se actualiza su referencia en la biblioteca devuelta.
func unpack4(raw []byte, pass string, restore bool) (json.RawMessage, error) {
	if len(raw) > maxProject {
		return nil, projectFailure
	}
	data, e := unprotect(raw, pass)
	if e != nil {
		return nil, projectFailure
	}
	archive, e := zip.NewReader(bytes.NewReader(data), int64(len(data)))
	if e != nil || len(archive.File) > 4096 {
		return nil, projectFailure
	}
	files := map[string][]byte{}
	total := 0
	for _, f := range archive.File {
		limit := 12 << 20
		if f.Name == "proyecto.json" {
			limit = maxIndex
		} else if mediaFile.MatchString(f.Name) {
			limit = 1500000
		} else if !voiceKey.MatchString(f.Name) {
			return nil, projectFailure
		}
		if _, ok := files[f.Name]; ok || f.UncompressedSize64 > uint64(limit) || !f.Mode().IsRegular() {
			return nil, projectFailure
		}
		total += int(f.UncompressedSize64)
		if total > maxProject {
			return nil, projectFailure
		}
		r, e := f.Open()
		if e != nil {
			return nil, projectFailure
		}
		b, e := io.ReadAll(io.LimitReader(r, int64(limit)+1))
		r.Close()
		if e != nil || len(b) != int(f.UncompressedSize64) {
			return nil, projectFailure
		}
		files[f.Name] = b
	}
	var m projectPayload
	if json.Unmarshal(files["proyecto.json"], &m) != nil || attach41(&m, files) != nil || m.Format != "tramindigo-4.0" || !validLibrary(m.Library) || len(files) != len(m.Hashes)+1 {
		return nil, projectFailure
	}
	for name, digest := range m.Hashes {
		if !voiceKey.MatchString(name) || !voiceOK(name, files[name]) || checksum(files[name]) != digest {
			return nil, projectFailure
		}
	}
	var library map[string]any
	dec := json.NewDecoder(bytes.NewReader(m.Library))
	dec.UseNumber()
	if dec.Decode(&library) != nil {
		return nil, projectFailure
	}
	books, ok := library["books"].([]any)
	if !ok {
		return nil, projectFailure
	}
	var refs []map[string]any
	restoreBytes := len(m.Library)
	for _, entry := range books {
		book, ok := entry.(map[string]any)
		if !ok {
			return nil, projectFailure
		}
		if book["voices"] == nil {
			continue
		}
		voices, ok := book["voices"].([]any)
		if !ok {
			return nil, projectFailure
		}
		for _, v := range voices {
			r, ok := v.(map[string]any)
			if !ok {
				return nil, projectFailure
			}
			key, _ := r["key"].(string)
			restoreBytes += len(files[key])
			if m.Hashes[key] == "" || len(refs) >= 4095 || restoreBytes > maxProject {
				return nil, projectFailure
			}
			refs = append(refs, r)
		}
	}
	if !restore {
		return m.Library, nil
	}
	// Si la importación falla a mitad del proceso, retirar únicamente los audios
	// creados en este intento para conservar los de otras novelas.
	written := []string{}
	success := false
	defer func() {
		if !success {
			for _, k := range written {
				os.Remove(filepath.Join(root, "Voces", k))
			}
		}
	}()
	for _, v := range refs {
		k := v["key"].(string)
		newkey, e := storeVoice(files[k], filepath.Ext(k)[1:])
		if e != nil {
			return nil, e
		}
		written = append(written, newkey)
		v["key"] = newkey
	}
	out, e := json.Marshal(library)
	success = e == nil
	return out, e
}

func backupFolder() string {
	v, e := os.ReadFile(filepath.Join(root, "Destino4.txt"))
	if e == nil && filepath.IsAbs(string(v)) {
		return string(v)
	}
	return filepath.Join(root, "Copias4")
}

// stageProject5 relee el temporal y lo pasa por el mismo lector que abrirá
// la novela. El nombre definitivo se asigna después de ambas comprobaciones.
func stageProject5(dir string, data json.RawMessage, pass string) (string, error) {
	raw, e := pack4(data, pass)
	if e != nil {
		return "", e
	}
	if e = os.MkdirAll(dir, 0700); e != nil {
		return "", e
	}
	tmp, e := os.CreateTemp(dir, ".tram-*.part")
	if e != nil {
		return "", e
	}
	name := tmp.Name()
	handoff := false
	defer func() {
		if !handoff {
			os.Remove(name)
		}
	}()
	if _, e = tmp.Write(raw); e != nil {
		tmp.Close()
		return "", e
	}
	if e = tmp.Sync(); e != nil {
		tmp.Close()
		return "", e
	}
	if e = tmp.Close(); e != nil {
		return "", e
	}
	check, e := os.ReadFile(name)
	if e != nil || !bytes.Equal(raw, check) {
		return "", projectFailure
	}
	if _, e = unpack4(check, pass, false); e != nil {
		return "", e
	}
	handoff = true
	return name, nil
}

// El nombre definitivo solo aparece cuando el paquete ha superado la relectura.
func writeProject(dir string, data json.RawMessage, pass string) (string, error) {
	name, e := stageProject5(dir, data, pass)
	if e != nil {
		return "", e
	}
	defer os.Remove(name)
	final := filepath.Join(dir, "Tramindigo-"+time.Now().Format("20060102-150405.000")+"-"+filepath.Base(name)[6:len(filepath.Base(name))-5]+".tramindigo")
	raw, e := os.ReadFile(name)
	if e != nil {
		return "", e
	}
	if e = publishNew5(name, final, raw); e != nil {
		return "", e
	}
	return final, nil
}
func project4(action string, payload json.RawMessage) (any, error) {
	var p struct {
		Library   json.RawMessage
		Pass, Dir string
		Data      []byte
		Startup   bool
	}
	if json.Unmarshal(payload, &p) != nil {
		return nil, projectFailure
	}
	switch action {
	case "projectInfo":
		return map[string]any{"documents": true, "dir": backupFolder(), "startup": openingPath != "", "unclean": unclean}, nil
	case "projectDestination":
		if p.Dir != "" {
			st, e := os.Stat(p.Dir)
			if !filepath.IsAbs(p.Dir) || e != nil || !st.IsDir() {
				return nil, projectFailure
			}
		}
		return true, atomic(filepath.Join(root, "Destino4.txt"), []byte(p.Dir))
	case "projectPack":
		return writeProject(backupFolder(), p.Library, p.Pass)
	case "projectOpen", "projectCheck":
		if p.Startup {
			st, e := os.Stat(openingPath)
			if e != nil || !st.Mode().IsRegular() || st.Size() > maxProject || !strings.EqualFold(filepath.Ext(openingPath), ".tramindigo") {
				return nil, projectFailure
			}
			if p.Data, e = os.ReadFile(openingPath); e != nil {
				return nil, e
			}
		}
		result, e := unpack4(p.Data, p.Pass, action == "projectOpen")
		if e != nil {
			return nil, projectFailure
		}
		if action == "projectCheck" {
			return true, nil
		}
		return result, nil
	}
	return nil, projectFailure
}

var unclean bool

func sessionStart() {
	if os.MkdirAll(root, 0700) != nil {
		return
	}
	marker := filepath.Join(root, "Sesion4")
	_, e := os.Stat(marker)
	unclean = e == nil
	var v [8]byte
	binary.BigEndian.PutUint64(v[:], uint64(time.Now().Unix()))
	atomic(marker, v[:])
}
func sessionEnd() { os.Remove(filepath.Join(root, "Sesion4")) }
func recordFailure(code string) {
	log := filepath.Join(root, "Diagnostico4.log")
	if st, e := os.Stat(log); e == nil && st.Size() > 65536 {
		os.Rename(log, log+".1")
	}
	f, e := os.OpenFile(log, os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0600)
	if e == nil {
		fmt.Fprintln(f, time.Now().UTC().Format(time.RFC3339), code)
		f.Close()
	}
}

func autoProject(data json.RawMessage, mins int) bool {
	file := filepath.Join(root, "UltimaCopia4")
	if st, e := os.Stat(file); e == nil && time.Since(st.ModTime()) < time.Duration(mins)*time.Minute {
		return true
	}
	_, err := writeProject(backupFolder(), data, "")
	if err != nil {
		recordFailure("copia-incompleta")
		return false
	}
	return atomic(file, []byte("ok")) == nil
}
