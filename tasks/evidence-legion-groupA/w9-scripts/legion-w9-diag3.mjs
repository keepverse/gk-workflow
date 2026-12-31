import { chromium } from "playwright-core";

const exe = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const out = "C:\\Users\\NeneScarlet\\AppData\\Local\\Temp\\opencode";
const log = (m) => console.log(m);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ executablePath: exe, headless: true });
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
page.on("pageerror", (e) => log(`[pageerror] ${e.message}`));
page.on("console", (m) => { if (m.type() === "error") log(`[console.error] ${m.text()}`); });
page.on("response", (r) => { if (r.url().includes("/step") || r.url().includes("/sessions")) log(`[http] ${r.status()} ${r.request().method()} ${r.url()}`); });

await page.goto("http://127.0.0.1:5199/legion.html", { waitUntil: "networkidle", timeout: 120000 });
await sleep(6000);
for (let i = 0; i < 5; i++) { await page.getByRole("button", { name: "− Bowman" }).click(); await sleep(110); }
for (let i = 0; i < 2; i++) { await page.getByRole("button", { name: "+ Seraph" }).click(); await sleep(110); }
await page.getByTestId("legion-deploy-pick-fantasy.seraph").click();
await sleep(400);
await page.mouse.click(201, 406);
await sleep(500);
log(`placing after click: ${await page.getByTestId("legion-deploy-placing").isVisible().catch(() => false)}`);
await page.getByTestId("legion-deploy-start").click();
await sleep(6500);
const state = async (label) => {
  const med = (await page.getByTestId("legion-medallion").innerText().catch(() => "")).replace(/\n/g, " | ");
  const err = (await page.locator('[role="alert"]').first().innerText().catch(() => "")).trim();
  log(`${label}: medallion=[${med}] alert=[${err}]`);
};
await state("after start");
// Bot's exact defend click coordinates from medallion layout.
await page.mouse.click(862, 955);
await sleep(1500);
await state("after defend click (862,955) #1");
await sleep(2500);
await state("after +2.5s");
// Try the DOM button directly (diagnostic only).
await page.getByTestId("legion-action-fantasy.defend").click().catch((e) => log(`dom defend click failed: ${e.message}`));
await sleep(3000);
await state("after DOM defend click");
await page.screenshot({ path: `${out}\\w9-diag3.png` });
await browser.close();
log("diag3 done");
