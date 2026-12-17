// Ruta de actualización de Windows para versiones con instalación automática.
// La extracción depende del tamaño, la huella y el nombre comunicado para la versión. El canal
// estable 4 usa instalación manual.
package main

import (
	"archive/zip"
	"bytes"
	"crypto/sha256"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"sync"
)

var pendingInstaller struct {
	sync.Mutex
	asset asset
	tag   string
}

func unpackInstaller(data []byte, a asset, tag string) ([]byte, error) {
	if versionCode(tag) <= versionCode(currentRelease) || a.Name != packageName(tag, "windows", "amd64") ||
		int64(len(data)) != a.Size || fmt.Sprintf("sha256:%x", sha256.Sum256(data)) != a.Digest {
		return nil, updateError
	}
	archive, err := zip.NewReader(bytes.NewReader(data), int64(len(data)))
	if err != nil {
		return nil, updateError
	}
	name := "Instalar-Tramindigo-" + tag[1:] + ".exe"
	var installer *zip.File
	for _, f := range archive.File {
		if f.Name != name {
			continue
		}
		if installer != nil || !f.Mode().IsRegular() || f.UncompressedSize64 > 128<<20 {
			return nil, updateError
		}
		installer = f
	}
	if installer == nil {
		return nil, updateError
	}
	reader, err := installer.Open()
	if err != nil {
		return nil, err
	}
	defer reader.Close()
	exe, err := io.ReadAll(io.LimitReader(reader, (128<<20)+1))
	if err != nil || uint64(len(exe)) != installer.UncompressedSize64 || !bytes.HasPrefix(exe, []byte("MZ")) {
		return nil, updateError
	}
	return exe, nil
}

func prepareInstaller() (string, error) {
	pendingInstaller.Lock()
	defer pendingInstaller.Unlock()
	a, tag := pendingInstaller.asset, pendingInstaller.tag
	if a.Name == "" || a.Size <= 0 || a.Size > 128<<20 {
		return "", updateError
	}
	f, err := os.Open(filepath.Join(root, "Actualizaciones", a.Name))
	if err != nil {
		return "", err
	}
	defer f.Close()
	data, err := io.ReadAll(io.LimitReader(f, a.Size+1))
	if err != nil {
		return "", err
	}
	exe, err := unpackInstaller(data, a, tag)
	if err != nil {
		return "", err
	}
	dir, err := os.MkdirTemp("", "Tramindigo-")
	if err != nil {
		return "", err
	}
	dest := filepath.Join(dir, "Instalar-Tramindigo-"+tag[1:]+".exe")
	if err = os.WriteFile(dest, exe, 0700); err != nil {
		os.RemoveAll(dir)
		return "", err
	}
	pendingInstaller.tag = ""
	pendingInstaller.asset = asset{}
	return dest, nil
}
