// Prueba del asistente en Chromium con respuestas simuladas. Permite revisar el contexto enviado
// sin iniciar un modelo.
import { chromium } from "playwright";
let browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || undefined,
});
try {
  let p = await browser.newPage();
  p.setDefaultTimeout(4000);
  p.on("pageerror", console.error);
  p.on("console", (m) => {
    if (m.type() === "warning") console.log(m.text().slice(0, 120));
  });
  let data = null;
  let status = {},
    legacy = "",
    prompt = "";
  await p.exposeFunction("plumaAPI", (_, a, v) => {
    if (a === "load") return { rev: 0, content: data };
    if (a === "legacy") return legacy;
    if (a === "save") {
      data = JSON.stringify(v.library);
      return { rev: v.rev + 1 };
    }
    if (a === "aiModels") status = { models: ["prueba"] };
    if (a === "aiChat") {
      prompt = v.prompt;
      status = { text: "Capítulo nuevo <b>texto</b>" };
    }
    if (a === "aiStatus") return status;
    return true;
  });
  await p.route("http://localhost:3000/test", (r) =>
    r.fulfill({ path: "editor.html", contentType: "text/html" }),
  );
  await p.goto("http://localhost:3000/test");;await p.click('#resume35');
  await p.waitForSelector("#text");
  await p.getByText("Ayuda",{exact:true}).click();
  await p.click(".bar details[open] [data-a=about]");
  await p.waitForSelector(".about svg");
  if (!(await p.innerText(".identity")).includes("4.3.0")) throw Error("version");
  await p.screenshot({path:"Acerca.png"});
  await p.keyboard.press("Escape");
  await p.keyboard.press("F1");
  await p.click("dialog [title='Cerrar ficha']");
  await p.click(".brand");
  await p.keyboard.press("Escape");
  if (
    (await p.innerText("#text")) ||
    (await p.locator(".chapters button").count()) !== 1
  )
    throw Error("not blank");
  await p.fill("#text", "Texto secreto. Mi historia.");
  await p.evaluate(() => {
    const n = document.querySelector("#text").firstChild;
    getSelection().setBaseAndExtent(n, 15, n, 27);
  });
  await p.click(".aiLaunch");
  console.log(await p.inputValue("#context"));
  await p.click("#detect");
  await p.click("#generate");
  await p.waitForSelector("#response textarea");
  console.log(prompt);
  if (prompt.includes("secreto") || !prompt.includes("Mi historia"))
    throw Error("context");
  await p.click("#keepNote");
  await p.click(".aiLaunch");
  await p.click("#detect");
  await p.click("#generate");
  p.on("dialog", (d) => d.accept());
  await p.click("#appendAI");
  await p.waitForSelector("dialog", { state: "hidden" });
  await p.evaluate(() => window.closePluma());
  if (!JSON.parse(data).books[0].lists[4].length || !data.includes("&lt;b&gt;"))
    throw Error("save");
  const entry = (title, body = "", note = "") => ({ title, body, note });
  const novel = (title) => ({
    title,
    goal: 60000,
    index: 0,
    lists: [[entry("Sin título")], [], [], [], []],
  });
  let demo = novel("La última marea");
  demo.lists = [
    [
      entry(
        "El regreso",
        `<p>El mar seguía allí, como si no hubieran pasado quince años. Desde la ventanilla del autobús, Clara reconoció la curva del acantilado, las casas blancas aferradas a la ladera y, al fondo, la silueta solitaria del faro.</p><p>Había prometido no volver. Se lo había prometido a sí misma una tarde de septiembre, con una maleta demasiado grande y el corazón demasiado pequeño para tanto silencio.</p><p>—Última parada —anunció el conductor.</p><p>Clara bajó los escalones y el viento le revolvió el pelo. Olía a sal, a madera húmeda y a algo más que no supo nombrar. Quizá era eso lo que llamaban nostalgia.</p><p>En el bolsillo del abrigo llevaba la carta de su padre. La había leído tantas veces que el papel comenzaba a romperse por los dobleces. Apenas tres líneas, escritas con aquella letra inclinada que conocía tan bien.</p><p><em>Clara, hay cosas que solo se pueden contar frente al mar. Te espero en casa.</em></p><p>La carta había llegado tres días después del entierro.</p>`,
        "Clara vuelve al pueblo tras recibir una carta inesperada.",
      ),
      entry(
        "La casa vacía",
        "<p>La llave seguía debajo de la tercera maceta.</p>",
      ),
      entry("Cartas de sal"),
      entry("El farero"),
      entry("La tormenta"),
      entry("Bajo el agua"),
    ],
    [],
    [
      entry(
        "Clara Vidal",
        "Protagonista. Regresa al pueblo después de quince años.",
      ),
      entry("Tomás Vidal", "Padre de Clara. Fue el último guardián del faro."),
    ],
    [
      entry(
        "El faro",
        "En lo alto del acantilado, a dos kilómetros del pueblo.",
      ),
    ],
    [
      entry(
        "El misterio de la carta",
        "¿Quién envió la carta después del entierro?",
      ),
    ],
  ];

  const old = JSON.parse(data);
  old.books.push(demo);
  legacy = JSON.stringify(old);
  data = null;
  await p.reload();;await p.click('#resume35');
  await p.waitForSelector("#text");
  await p.evaluate(() => window.closePluma());
  if (
    data.includes("La última marea") ||
    JSON.parse(data).books.length !== 2 ||
    !data.includes("secreto")
  )
    throw Error("migrate");
  await p.click(".aiLaunch");
  await p.click("#detect");
  await p.waitForSelector("#generate:enabled");
  await p.screenshot({ path: "Tramindigo-IA.png" });
  console.log("ok");
} finally {
  await browser.close();
}
