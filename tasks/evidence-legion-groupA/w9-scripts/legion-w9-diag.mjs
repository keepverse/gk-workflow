import { chromium } from "playwright-core";

const exe = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (m) => console.log(m);

const browser = await chromium.launch({ executablePath: exe, headless: true });
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
await page.goto("http://127.0.0.1:5199/legion.html?autostart=1", { waitUntil: "networkidle", timeout: 120000 });
await sleep(7000);
const buf = await page.screenshot();
const out = await page.evaluate(async (b64) => {
  const img = new Image();
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = "data:image/png;base64," + b64; });
  const cv = document.createElement("canvas");
  cv.width = img.width; cv.height = img.height;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const px = (x, y) => { const d = ctx.getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2]]; };
  const sample = (label, x0, y0, w, h) => {
    const counts = new Map();
    for (let y = y0; y < y0 + h; y += 2) for (let x = x0; x < x0 + w; x += 2) {
      const c = px(x, y).join(",");
      counts.set(c, (counts.get(c) ?? 0) + 1);
    }
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
    return `${label}: ${top.map(([c, n]) => `${c}×${n}`).join(" | ")}`;
  };
  return [
    sample("gryphon-bar-region", 1180, 85, 110, 40),
    sample("gryphon-sprite", 1180, 130, 130, 120),
    sample("legal-overlay-mid", 500, 300, 160, 120),
    sample("grass", 600, 500, 120, 80),
  ].join("\n");
}, buf.toString("base64"));
log(out);
await browser.close();
log("diag done");
