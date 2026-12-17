// Prueba el asistente en Windows. TRAM_TEST_SETUP identifica el instalador que debe abrirse
// durante la prueba.
package main

import (
	"archive/zip"
	"bytes"
	"crypto/sha256"
	"fmt"
	"golang.org/x/sys/windows"
	"os"
	"path/filepath"
	"testing"
	"time"
	"unsafe"
)

func TestWindowsWizard(t *testing.T) {
	setup := os.Getenv("TRAM_TEST_SETUP")
	if setup == "" {
		t.Skip("Only after packaging")
	}
	body, err := os.ReadFile(setup)
	if err != nil {
		t.Fatal(err)
	}
	// Exercise the production update path with this build as a prospective release.
	const tag = "v3.99.98"
	var buf bytes.Buffer
	z := zip.NewWriter(&buf)
	w, err := z.Create("Instalar-Tramindigo-" + tag[1:] + ".exe")
	if err != nil {
		t.Fatal(err)
	}
	if _, err = w.Write(body); err != nil {
		t.Fatal(err)
	}
	if err = z.Close(); err != nil {
		t.Fatal(err)
	}
	old := root
	defer func() { root = old }()
	root = t.TempDir()
	dir := filepath.Join(root, "Actualizaciones")
	if err = os.Mkdir(dir, 0700); err != nil {
		t.Fatal(err)
	}
	a := asset{Name: packageName(tag, "windows", "amd64"), Size: int64(buf.Len()), Digest: fmt.Sprintf("sha256:%x", sha256.Sum256(buf.Bytes()))}
	if err = writePackage(dir, a, bytes.NewReader(buf.Bytes())); err != nil {
		t.Fatal(err)
	}
	pendingInstaller.tag = tag
	pendingInstaller.asset = a
	cmd, err := launchVerified()
	if err != nil {
		t.Fatal(err)
	}
	defer func() { cmd.Process.Kill(); cmd.Wait(); os.RemoveAll(cmd.Dir) }()
	dll := windows.NewLazySystemDLL("user32.dll")
	visible := dll.NewProc("IsWindowVisible")
	owner := dll.NewProc("GetWindowThreadProcessId")
	enum := dll.NewProc("EnumWindows")
	found := false
	cb := windows.NewCallback(func(hwnd, lp uintptr) uintptr {
		var pid uint32
		owner.Call(hwnd, uintptr(unsafe.Pointer(&pid)))
		if int(pid) == cmd.Process.Pid {
			if v, _, _ := visible.Call(hwnd); v != 0 {
				found = true
				return 0
			}
		}
		return 1
	})
	for i := 0; i < 100; i++ {
		enum.Call(cb, 0)
		if found {
			return
		}
		time.Sleep(150 * time.Millisecond)
	}
	t.Fatal("No visible installer window")
}
