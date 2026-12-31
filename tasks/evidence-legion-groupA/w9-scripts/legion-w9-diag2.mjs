import { chromium } from "playwright-core";

const exe = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (m) => console.log(m);

const browser = await chromium.launch({ executablePath: exe, headless: true });
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
await page.goto("http://127.0.0.1:5199/legion.html?autostart=1", { waitUntil: "networkidle", timeout: 120000 });
await sleep(7000);
const buf = await page.screenshot();
// Exact bot2 scan logic (scan mode) on this buffer + raw red-pixel census.
const out = await page.evaluate(async (b64) => {
  const img = new Image();
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = "data:image/png;base64," + b64; });
  const W = img.width, H = img.height;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const d = ctx.getImageData(0, 0, W, H).data;
  const px = (x, y) => { const i = (y * W + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
  let redPx = 0;
  const redCells = new Map();
  for (let y = 60; y < Math.min(H, 800); y += 3) {
    for (let x = 0; x < W; x += 3) {
      const [r, g, b] = px(x, y);
      if (r > 150 && g < 115 && b < 115 && r - g > 60) {
        redPx++;
        const k = `${Math.floor(x / 16)},${Math.floor(y / 16)}`;
        redCells.set(k, (redCells.get(k) ?? 0) + 1);
      }
    }
  }
  const topCells = [...redCells.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
  return { redPx, distinctCells: redCells.size, topCells, imgW: W, imgH: H };
}, buf.toString("base64"));
log(JSON.stringify(out, null, 1));
await browser.close();
log("diag2 done");
