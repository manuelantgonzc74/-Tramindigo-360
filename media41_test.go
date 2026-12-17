// Verifica la separación y reconstrucción de imágenes en el contenedor de proyecto.
package main
import("testing";"bytes";"encoding/json";"strings")
func TestMedia41(t *testing.T){
 img:="data:image/jpeg;base64,"+strings.Repeat("ABCD",30000)
 v:=bytes.Replace(fixture("Ensayo"),[]byte(`"goal":500`),[]byte(`"goal":500,"photos":["`+img+`","`+img+`"]`),1)
 for _,pass:=range []string{"","ClaveLarga1234"}{
 raw,e:=pack4(v,pass);if e!=nil{t.Fatal(e)}
 got,e:=unpack4(raw,pass,false);if e!=nil||!bytes.Equal(v,got){t.Fatal("roundtrip",e)}
 if _,e:=unpack4(raw[:len(raw)/2],pass,true);e==nil{t.Fatal("truncated")}
 }
 m:=projectPayload{Format:"tramindigo-4.1",Media:&mediaIndex{Parts:[]part41{{-1,"x"}}},Library:json.RawMessage("{}")}
 if attach41(&m,nil)==nil{t.Fatal("bad offset")}
}
