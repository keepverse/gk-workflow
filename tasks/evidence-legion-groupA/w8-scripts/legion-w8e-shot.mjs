import { chromium } from "playwright-core";

const exe = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const out = "C:\\Users\\NeneScarlet\\AppData\\Local\\Temp\\opencode";
const log = (m) => console.log(m);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ executablePath: exe, headless: true });
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
page.on("pageerror", (e) => log(`[pageerror] ${e.message}`));
const activeName = async () =>
  (await page.getByTestId("legion-medallion").innerText().catch(() => "")).split("\n")[0];
const forecastVisible = async () => page.getByTestId("legion-forecast").isVisible().catch(() => false);

await page.goto("http://127.0.0.1:5199/legion.html?autostart=1", { waitUntil: "networkidle", timeout: 120000 });
await sleep(7000);
// Spearman defends; Bowman arms ranged attack and keyboard-sweeps to Gryphon.
for (let round = 0; round < 4; round++) {
  const name = await activeName();
  log(`w8e loop ${round}: ${name}`);
  if (name.startsWith("Bowman")) {
    await page.keyboard.press("2");
    await sleep(600);
    for (let i = 0; i < 30; i++) {
      if (await forecastVisible()) break;
      await page.keyboard.press(i % 3 === 2 ? "ArrowUp" : "ArrowRight");
      await sleep(90);
    }
    const fc = await page.getByTestId("legion-forecast").innerText().catch(() => "");
    log(`forecast text: ${fc.replace(/\n/g, " | ")}`);
    await page.screenshot({ path: `${out}\\w8e-farshot.png` });
    break;
  }
  if (name.startsWith("Spearman")) { await page.keyboard.press("4"); await sleep(2800); }
  else await sleep(1200);
}
await browser.close();
log("w8e done");
