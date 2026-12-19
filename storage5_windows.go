// SPDX-License-Identifier: GPL-3.0-only
// En Windows el renombrado sin reemplazo permite crear en NTFS y exFAT
// sin dejar un archivo parcial visible al sincronizador.
package main

import "golang.org/x/sys/windows"

func syncDir5(string) {}
func publishNew5(source, dest string, _ []byte) error {
	from, e := windows.UTF16PtrFromString(source)
	if e != nil {
		return e
	}
	to, e := windows.UTF16PtrFromString(dest)
	if e != nil {
		return e
	}
	return windows.MoveFileEx(from, to, windows.MOVEFILE_WRITE_THROUGH)
}
