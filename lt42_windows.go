// Adapta el arranque de Java a Windows. HideWindow evita abrir una consola al revisar el
// manuscrito.
package main

import (
	"os/exec"
	"syscall"
)

func init() { hide42 = func(c *exec.Cmd) { c.SysProcAttr = &syscall.SysProcAttr{HideWindow: true} } }
