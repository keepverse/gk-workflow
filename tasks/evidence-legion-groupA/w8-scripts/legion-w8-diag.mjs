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
// Probe only: arm attack, arrow-sweep for forecast; report, then disarm.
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

for (let round = 0; round < 10 && !(await isVictory()); round++) {
  const name = await activeName();
  log(`diag loop ${round}: ${name}`);
  if (!name) { await sleep(1500); continue; }
  if (name.startsWith("Spearman")) {
    if (await probeForecast(18)) {
      log("diag: Spearman adjacency probe forecast VISIBLE");
      await page.screenshot({ path: `${out}\\w8-diag-adjacent.png` });
      break;
    }
    await kbMoveRight(4);
  } else if (name.startsWith("Bowman")) {
    await page.keyboard.press("4");
    await sleep(2800);
  } else {
    await sleep(1500);
  }
}
await page.screenshot({ path: `${out}\\w8-diag-final.png` });
log(`diag final active: ${await activeName()}`);
await browser.close();
log("diag done");
