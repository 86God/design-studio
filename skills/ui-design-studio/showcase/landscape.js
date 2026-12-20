// Seeded, offline artwork. Draw a print once per palette, reuse its bitmap.
function landscape(index) {
  const canvas = document.createElement("canvas");
  const w = (canvas.width = 1260),
    h = (canvas.height = 840);
  const g = canvas.getContext("2d");
  let seed = 163 + index * 8;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const [sky, light, sun, ...colors] = [
    [
      "#df7052",
      "#ffd293",
      "#fff5ce",
      "#ec9361",
      "#d06a43",
      "#934833",
      "#583536",
      "#232d31",
      "#152327",
    ],
    [
      "#518597",
      "#d2e1d7",
      "#fdf6da",
      "#90aeb6",
      "#668491",
      "#3e6978",
      "#294d61",
      "#183343",
      "#0d1c26",
    ],
    [
      "#a5b678",
      "#fff3c2",
      "#fff7d8",
      "#a6b579",
      "#758f65",
      "#446452",
      "#28483e",
      "#17352c",
      "#10251f",
    ],
  ][index];
  const gradient = (a, b, y, end) => {
    const fill = g.createLinearGradient(0, y, 0, end);
    fill.addColorStop(0, a);
    fill.addColorStop(1, b);
    return fill;
  };
  const horizon = 555,
    sx = [862, 395, 765][index];
  g.fillStyle = gradient(sky, light, 0, horizon);
  g.fillRect(0, 0, w, h);
  g.fillStyle = sun;
  g.beginPath();
  g.arc(sx, 270, 105, 0, Math.PI * 2);
  g.fill();
  for (let i = 0; i < 80; i++) {
    g.fillStyle = "rgba(255,244,202,.08)";
    g.fillRect(
      random() * w,
      90 + random() * 305,
      random() * 320,
      1 + random() * 4,
    );
  }
  function ridge(left, right, roughness) {
    const points = [left];
    function split(a, b, noise, n) {
      if (!n) {
        points.push(b);
        return;
      }
      const mid = (a + b) / 2 + (random() - 0.5) * noise;
      split(a, mid, noise * 0.57, n - 1);
      split(mid, b, noise * 0.57, n - 1);
    }
    split(left, right, roughness, 10);
    return points;
  }
  function pine(x, y, size) {
    g.fillRect(x - size * 0.014, y - size, size * 0.028, size);
    for (let i = 0; i < 8; i++) {
      const scale = (i + 3) * size * 0.016,
        top = y - size + i * 0.09 * size;
      g.beginPath();
      g.moveTo(x, top);
      for (let j = -1; j <= 1; j += 0.2)
        g.lineTo(x + j * scale, top + size * (0.18 + random() * 0.07));
      g.fill();
    }
  }
  function mountain(i, left, right, noise, bottom, trees) {
    const r = ridge(left, right, noise);
    g.fillStyle = colors[i];
    g.beginPath();
    g.moveTo(0, bottom);
    r.forEach((y, x) => g.lineTo((x * w) / 1024, Math.min(y, bottom)));
    g.lineTo(w, bottom);
    g.fill();
    if (trees)
      r.forEach((y, x) => {
        if (y < bottom && random() > 0.45)
          pine((x * w) / 1024, y + 4, 4 + trees * random() ** 3);
      });
  }
  mountain(0, 330, 252, 320, horizon);
  mountain(1, 155, 465, 250, horizon);
  mountain(2, 480, 344, 230, horizon, 17);
  mountain(3, 342, 650, 115, horizon, 30);
  mountain(4, 690, 397, 120, horizon, 44);
  g.fillStyle = gradient(light, colors[2], horizon, h);
  g.fillRect(0, horizon, w, h - horizon);
  for (let i = 0; i < 2100; i++) {
    const y = random() ** 1.65,
      x = random() * w;
    g.fillStyle =
      Math.abs(x - sx) < 30 + y * 210
        ? "rgba(255,250,190,.62)"
        : "rgba(55,42,40,.09)";
    g.fillRect(x, horizon + y * 285, 5 + random() * 70 * y, 1 + y * 3);
  }
  mountain(4, 620, 1030, 115, h, 33);
  mountain(5, 525, 1240, 90, h, 105);
  mountain(5, 1150, 656, 114, h, 106);
  g.strokeStyle = colors[4];
  g.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const x = 600 + random() * 163,
      y = 172 + random() * 107,
      size = 5 + random() * 11;
    g.beginPath();
    g.moveTo(x - size, y - 7);
    g.quadraticCurveTo(x - 3, y - 6, x, y);
    g.quadraticCurveTo(x + 3, y - 7, x + size, y - 10);
    g.stroke();
  }
  const pixels = g.getImageData(0, 0, w, h);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const delta = (random() - 0.5) * 20;
    for (let j = 0; j < 3; j++) pixels.data[i + j] += delta;
  }
  g.putImageData(pixels, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.93);
}
