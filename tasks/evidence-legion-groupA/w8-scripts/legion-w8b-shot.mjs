import { chromium } from "playwright-core";

const exe = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const out = "C:\\Users\\NeneScarlet\\AppData\\Local\\Temp\\opencode";
const log = (m) => console.log(m);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BASE = "http://127.0.0.1:5199";

const browser = await chromium.launch({ executablePath: exe, headless: true });
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
page.on("pageerror", (e) => log(`[pageerror] ${e.message}`));
const activeName = async () =>
  (await page.getByTestId("legion-medallion").innerText().catch(() => "")).split("\n")[0];
const isVictory = async () => page.getByTestId("legion-victory").isVisible().catch(() => false);
const forecastVisible = async () => page.getByTestId("legion-forecast").isVisible().catch(() => false);
const intentVisible = async () => page.getByTestId("legion-intent").isVisible().catch(() => false);

await page.goto(`${BASE}/legion.html?autostart=1`, { waitUntil: "networkidle", timeout: 120000 });
await sleep(7000);

async function kbMoveRight(n) {
  await page.keyboard.press("1");
  await sleep(300);
  for (let i = 0; i < n; i++) await page.keyboard.press("ArrowRight");
  await sleep(150);
  await page.keyboard.press("Enter");
  await sleep(400);
  if (await intentVisible()) await page.keyboard.press("Enter");
  await sleep(2800);
}
async function probeForecast(maxPresses) {
  await page.keyboard.press("2");
  await sleep(600);
  for (let i = 0; i < maxPresses; i++) {
    if (await forecastVisible()) return true;
    await page.keyboard.press(i % 3 === 2 ? "ArrowUp" : "ArrowRight");
    await sleep(90);
  }
  const found = await forecastVisible();
  await page.keyboard.press("Escape");
  await sleep(300);
  await page.keyboard.press("Escape");
  await sleep(300);
  return found;
}

// Same deterministic prefix as the diagnostic run: adjacency at Round 2 Spearman.
let adjacent = false;
for (let round = 0; round < 10 && !(await isVictory()); round++) {
  const name = await activeName();
  log(`prefix loop ${round}: ${name}`);
  if (!name) { await sleep(1500); continue; }
  if (name.startsWith("Spearman")) {
    if (await probeForecast(18)) { adjacent = true; break; }
    await kbMoveRight(4);
  } else if (name.startsWith("Bowman")) {
    await page.keyboard.press("4");
    await sleep(2800);
  } else {
    await sleep(1500);
  }
}
log(`adjacent: ${adjacent}`);

// Mouse-hover the Gryphon (attack still armed from the probe) in a narrow box.
let hit = null;
outer: for (let y = 280; y <= 460; y += 18) {
  for (let x = 740; x <= 960; x += 18) {
    await page.mouse.move(x, y);
    await sleep(45);
    if (await forecastVisible()) { hit = { x, y }; break outer; }
  }
}
log(`mouse hit: ${JSON.stringify(hit)}`);
if (hit) {
  // Threat ticks live on the threatened heads around the Spearman hexes.
  await page.screenshot({ path: `${out}\\w8b-crop-threat.png`, clip: { x: 320, y: 50, width: 340, height: 260 } });
  await page.screenshot({ path: `${out}\\w8b-full-threat.png` });
  log("threat crop saved");
  await page.mouse.click(hit.x, hit.y);
  await sleep(600);
  log(`intent locked: ${await intentVisible()}`);
  await page.mouse.move(700, 620);
  await sleep(500);
  await page.screenshot({ path: `${out}\\w8b-crop-intent.png`, clip: { x: 620, y: 210, width: 340, height: 260 } });
  await page.screenshot({ path: `${out}\\w8b-full-intent.png` });
  log("intent crop saved");
}

// Range rings: fresh battle, Bowman arms ranged attack; clip includes the arc + target.
await page.goto(`${BASE}/legion.html?autostart=1`, { waitUntil: "networkidle", timeout: 120000 });
await sleep(7000);
for (let round = 0; round < 4; round++) {
  const name = await activeName();
  if (name.startsWith("Bowman")) {
    await page.keyboard.press("2");
    await sleep(700);
    await page.screenshot({ path: `${out}\\w8b-crop-rings.png`, clip: { x: 980, y: 60, width: 420, height: 640 } });
    await page.screenshot({ path: `${out}\\w8b-full-rings.png` });
    log("rings crop saved");
    break;
  }
  if (name.startsWith("Spearman")) { await page.keyboard.press("4"); await sleep(2800); }
  else await sleep(1200);
}

// Boot glyph: exact CURSOR_BOOT SVG at native 28px, clipped around canvas centre.
const bootSvg =
  "<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28'><path d='M6 5 L14 5 L14 17 L24 20 L24 24 L6 24 Z' fill='#ffd75e' stroke='#fff' stroke-width='1'/></svg>";
await page.setContent(
  `<body style="margin:0;background:#5a7d3c;display:flex;align-items:center;justify-content:center;height:100vh"><div>${bootSvg}</div></body>`,
);
await sleep(400);
await page.screenshot({ path: `${out}\\w8b-crop-boot.png`, clip: { x: 530, y: 370, width: 340, height: 260 } });
log("boot crop saved");

await browser.close();
log("w8b done");
