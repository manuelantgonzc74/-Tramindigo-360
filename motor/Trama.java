// Adaptador del motor de español. El proceso de Go envía una cadena JSON por línea y espera una
// respuesta JSON.
// Reservar la salida original para las respuestas evita mezclar diagnósticos de Java con el
// protocolo.
import com.google.gson.Gson;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import org.languagetool.*;

public class Trama {
 public static void main(String[] args) throws Exception {
  var out = System.out;
  System.setOut(System.err);
  var lt = new JLanguageTool(Languages.getLanguageForShortCode("es"));
  var gson = new Gson();
  var input = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.UTF_8));
  String line;
  while ((line=input.readLine())!=null) {
   var result = new ArrayList<Object>();
   for(var match:lt.check(gson.fromJson(line,String.class))) {
    var fixes=match.getSuggestedReplacements().stream().limit(5).map(s->Map.of("value",s)).toList();
    result.add(Map.of("offset",match.getFromPos(),"length",match.getToPos()-match.getFromPos(),
      "message",match.getMessage().replace("<suggestion>","«").replace("</suggestion>","»"),
      "replacements",fixes,"rule",Map.of("issueType",match.getRule().getLocQualityIssueType().toString())));
   }
   out.println(gson.toJson(Map.of("matches",result)));
   out.flush();
  }
 }
}
