// SPDX-License-Identifier: GPL-3.0-only
// Vector conocido y rechazo de documentos vacíos en la constancia local.
package main

import (
 "testing"
 "encoding/json"
)

func TestConstancia52(t *testing.T) {
 v,err:=call("hash52",json.RawMessage(`{"text":"abc"}`))
 if err!=nil || v!="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad" { t.Fatal(v,err) }
 if _,err=call("hash52",json.RawMessage(`{}`));err==nil { t.Fatal("texto vacío") }
}
