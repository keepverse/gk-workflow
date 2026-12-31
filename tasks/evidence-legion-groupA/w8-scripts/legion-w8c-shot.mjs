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

await page.goto("http://127.0.0.1:5199/legion.html?autostart=1", { waitUntil: "networkidle", timeout: 120000 });
await sleep(7000);
for (let round = 0; round < 4; round++) {
  const name = await activeName();
  log(`w8c loop ${round}: ${name}`);
  if (name.startsWith("Bowman")) {
    await page.keyboard.press("2");
    await sleep(800);
    await page.screenshot({ path: `${out}\\w8c-crop-rings.png`, clip: { x: 980, y: 60, width: 420, height: 640 } });
    await page.screenshot({ path: `${out}\\w8c-full-rings.png` });
    log("rings v2 crop saved");
    break;
  }
  if (name.startsWith("Spearman")) { await page.keyboard.press("4"); await sleep(2800); }
  else await sleep(1200);
}
await browser.close();
log("w8c done");
