// Ilustración de paisajes para el editor. landscape dibuja el fondo en el lienzo recibido.
export function landscape(canvas) {
  let c = canvas.getContext("2d"),
    s = 43,
    r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let g = c.createLinearGradient(0, 0, 0, 270);
  ["#635aba", "#b292ed", "#ffbdab", "#473882", "#211e43"].forEach((v, i) =>
    g.addColorStop(i / 4, v),
  );
  c.fillStyle = g;
  c.fillRect(0, 0, 600, 270);
  c.fillStyle = "#fff4d9";
  c.beginPath();
  c.arc(394, 88, 38, 0, 7);
  c.fill();
  for (let i = 0; i < 120; i++) c.fillRect(r() * 600, r() * 85, r() * 3, 1.6);
  for (let [n, color] of [
    "#a384cf",
    "#7864b2",
    "#514790",
    "#322d65",
    "#201e42",
  ].entries()) {
    c.fillStyle = color;
    let y = 0;
    for (let x = 0; x < 600; x++) {
      y = y * 0.96 + r() * 5 - 2.5;
      let h =
        129 +
        n * 26 -
        Math.abs(x - 330) * 0.21 +
        18 * Math.sin(x / 58 + n * 3) +
        7 * Math.sin(x / 16 + n) +
        y;
      c.fillRect(x, h, 1, 270);
      if (n > 1 && r() < 0.16) {
        let a = (r() + 0.25) * (n - 1) * (8 + Math.abs(x - 320) * 0.08);
        for (let j = 0; j < a; j++) {
          let w = j * 0.19 * (0.45 + r() * 0.6);
          c.fillRect(x - w, h - a + j + 4, 2 * w, 2);
        }
      }
    }
  }
  for (let [x, y] of [
    [288, 50],
    [319, 38],
    [335, 61],
  ]) {
    c.beginPath();
    c.moveTo(x - 10, y - 5);
    c.lineTo(x, y);
    c.lineTo(x + 9, y - 7);
    c.lineTo(x, y + 4);
    c.fill();
  }
}
