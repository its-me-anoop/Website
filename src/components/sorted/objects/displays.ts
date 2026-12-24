type Screen = CanvasRenderingContext2D;

function sprite(ctx: Screen, rows: string[], scale: number, color: string) {
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  rows.forEach((row, j) => {
    [...row].forEach((on, i) => {
      if (on === "1")
        ctx.fillRect(
          256 + (i - row.length / 2) * scale,
          192 + (j - rows.length / 2) * scale,
          scale,
          scale,
        );
    });
  });
}

export function display(
  ctx: Screen,
  index: number,
  active: boolean,
  t: number,
) {
  ctx.clearRect(0, 0, 512, 384);
  ctx.shadowBlur = 12;
  switch (index) {
    case 1:
      if (!active) {
        sprite(
          ctx,
          [
            "000010000",
            "000111000",
            "000111000",
            "111111111",
            "011111110",
            "001111100",
            "001101100",
            "011000110",
          ],
          27,
          "#ffce3e",
        );
        return;
      }
      break;
    case 2:
      if (active) {
        ctx.shadowBlur = 0;
        const sky = ctx.createLinearGradient(0, 0, 0, 384);
        sky.addColorStop(0, "#6b4ada");
        sky.addColorStop(0.65, "#ff7363");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, 512, 384);
        ctx.fillStyle = "#fff394";
        ctx.beginPath();
        ctx.arc(256, 196, 87, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#22134b";
        for (let i = 0; i < 10; i++)
          ctx.fillRect(0, 217 + i * 20, 512, 6 + i * 1.4);
        return;
      }
      break;
    case 3:
      for (let i = 0; i < 23; i++) {
        const n = active
          ? 1
          : Math.floor(
              4 + 2 * Math.cos(i * 3 + t * 5) + 1.8 * Math.sin(i * 0.5 + t * 3),
            );
        for (let j = 0; j < n; j++) {
          ctx.shadowColor = ctx.fillStyle = j > 4 ? "#ff8744" : "#6affdf";
          ctx.fillRect(32 + i * 19.8, 300 - j * 35, 15, 25);
        }
      }
      return;
    case 4:
      if (!active) {
        ctx.shadowColor = ctx.strokeStyle = "#83ffe1";
        ctx.lineWidth = 18;
        ctx.strokeRect(128, 67, 256, 250);
        ctx.beginPath();
        ctx.moveTo(128, 83);
        ctx.lineTo(256, 220);
        ctx.lineTo(384, 83);
        ctx.stroke();
        return;
      }
  }
  if (active) {
    sprite(
      ctx,
      ["01100110", "11111111", "11111111", "01111110", "00111100", "00011000"],
      29,
      "#ff609c",
    );
    return;
  }
  ctx.fillStyle = "#ede6ff";
  ctx.shadowColor = "#bfa4ff";
  const blink = t % 4.5 > 4.34;
  for (const x of [170, 342])
    ctx.fillRect(x - 16, blink ? 173 : 112, 32, blink ? 12 : 78);
  ctx.fillRect(211, 263, 90, 16);
  for (const x of [1, -1]) {
    ctx.fillRect(256 + x * 57 - 12, 248, 24, 15);
    ctx.fillRect(256 + x * 76 - 7, 221, 14, 27);
  }
}
