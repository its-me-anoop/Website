/**
 * Renders the two 1200×630 social cards.
 *
 *   node scripts/og-card.mjs   →  public/og-flutterly.png   (the studio)
 *                                 public/og-healthcare.png  (GP, care-home and Clear Path pages)
 *
 * Each is a headline beside the mark, drawn as the site draws it: a
 * flock of small butterflies. Needs no running server. See
 * `site.ogImage` and `site.healthcareOgImage`.
 */
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("..", import.meta.url);
const path = (p) => fileURLToPath(new URL(p, root));
const asset = (p) => readFileSync(path(p)).toString("base64");
const logo = `data:image/png;base64,${asset("public/flutterly-logo.png")}`;
const font = (family, file, extra) =>
  `@font-face { font-family: ${family}; src: url(data:font/woff2;base64,${asset(`src/fonts/${file}`)}) format("woff2"); ${extra} }`;

const card = ({ ground, headline, size, line }) => `<!doctype html><style>
${font("Anybody", "anybody-latin-var.woff2", "font-weight: 100 900; font-stretch: 50% 150%;")}
${font("Hanken", "hanken-grotesk-latin-var.woff2", "font-weight: 100 900;")}
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; background: ${ground}; color: #17104d; font: 600 27px/1.35 Hanken; }
canvas { position: absolute; right: -40px; top: 40px; }
main { position: relative; height: 100%; padding: 52px 60px; display: flex; flex-direction: column; }
.brand { align-self: flex-start; display: flex; align-items: center; gap: 12px; padding: 10px 24px 10px 14px; background: #fff; border-radius: 24px 5px 24px 5px; font: 800 34px Anybody; letter-spacing: -.045em; }
.brand img { width: 46px; }
h1 { margin: auto 0; font: 800 ${size}px/.92 Anybody; font-stretch: 84%; letter-spacing: -.045em; }
h1 b { font-weight: 800; font-stretch: 128%; }
p { max-width: 640px; }
</style><canvas width="640" height="560"></canvas>
<main><div class="brand"><img src="${logo}" alt="">Flutterly</div><h1>${headline}</h1><p>${line}</p></main>`;

/** Runs in the page: scatters small copies of the logo over the shape of a large one. */
async function drawFlock(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const canvas = document.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  const tall = (width * image.naturalHeight) / image.naturalWidth;
  ctx.drawImage(image, 0, (height - tall) / 2, width, tall);
  const { data } = ctx.getImageData(0, 0, width, height);
  ctx.clearRect(0, 0, width, height);
  let seed = 7;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let placed = 0; placed < 1500; ) {
    const x = next() * width;
    const y = next() * height;
    const inside = data[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] > 140;
    if (!inside && next() > 0.004) continue;
    const size = 17 + next() * 13;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((next() - 0.5) * 1.8);
    ctx.scale(0.45 + next() * 0.55, 1);
    ctx.drawImage(image, -size / 2, -size / 2, size, size);
    ctx.restore();
    placed++;
  }
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [file, content] of [
  ["public/og-flutterly.png", { ground: "#a3dcff", size: 106, headline: "Your digital<br>side,<br><b>sorted.</b>", line: "Websites, apps, IT support, social media and SEO. flutterly.co.uk" }],
  ["public/og-healthcare.png", { ground: "#a9e6a4", size: 84, headline: "Healthcare<br>websites,<br><b>beautifully<br>built.</b>", line: "Accessible, fast websites for GP practices and care homes. flutterly.co.uk" }],
]) {
  await page.setContent(card(content));
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(drawFlock, logo);
  await page.screenshot({ path: path(file) });
  console.log(`Wrote ${path(file)}`);
}
await browser.close();
