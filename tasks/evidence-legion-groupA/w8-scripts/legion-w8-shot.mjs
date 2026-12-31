import { chromium } from "playwright-core";

const exe = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const out = "C:\\Users\\NeneScarlet\\AppData\\Local\\Temp\\opencode";
const log = (m) => console.log(m);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BASE = "http://127.0.0.1:5199";
const clampClip = (x, y, w, h) => ({
  x: Math.max(0, Math.min(1390, x)),
  y: Math.max(0, Math.min(990, y)),
  width: w,
  height: h,
});

const browser = await chromium.launch({ executablePath: exe, headless: true });
const activeName = async (page) =>
  (await page.getByTestId("legion-medallion").innerText().catch(() => "")).split("\n")[0];
const isVictory = async (page) => page.getByTestId("legion-victory").isVisible().catch(() => false);
const forecastVisible = async (page) => page.getByTestId("legion-forecast").isVisible().catch(() => false);
const intentVisible = async (page) => page.getByTestId("legion-intent").isVisible().catch(() => false);

const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
page.on("pageerror", (e) => log(`[pageerror] ${e.message}`));
await page.goto(`${BASE}/legion.html?autostart=1`, { waitUntil: "networkidle", timeout: 120000 });
await sleep(7000);

async function kbMoveRight(n) {
  await page.keyboard.press("1");
  await sleep(300);
  for (let i = 0; i < n; i++) await page.keyboard.press("ArrowRight");
  await sleep(150);
  await page.keyboard.press("Enter");
  await sleep(400);
  if (await intentVisible(page)) await page.keyboard.press("Enter");
  await sleep(2800);
}

// Advance Spearman next to Gryphon (same keyboard approach as W6 verification).
for (let round = 0; round < 8; round++) {
  const name = await activeName(page);
  log(`advance loop ${round}: ${name}`);
  if (!name) { await sleep(1200); continue; }
  if (name.startsWith("Spearman")) { await kbMoveRight(4); continue; }
  if (name.startsWith("Bowman")) { await page.keyboard.press("4"); await sleep(2800); continue; }
  await sleep(1200);
}

// Arm melee attack with the mouse button, hover-sweep for the forecast point.
// Retry the whole arm+sweep if playback was still busy on the first click.
let hit = null;
for (let attempt = 0; attempt < 3 && !hit; attempt++) {
  if (!(await activeName(page)).startsWith("Spearman")) { await sleep(1500); continue; }
  await page.getByTestId("legion-action-fantasy.basic-attack").click();
  await sleep(700);
  const hintText = await page.getByTestId("legion-medallion").innerText().catch(() => "");
  log(`arm attempt ${attempt} medallion tail: ${hintText.split("\n").slice(-2).join(" | ")}`);
  outer: for (let y = 110; y <= 640; y += 22) {
    for (let x = 130; x <= 1340; x += 22) {
      await page.mouse.move(x, y);
      await sleep(45);
      if (await forecastVisible(page)) { hit = { x, y }; break outer; }
    }
  }
  if (!hit) { await page.keyboard.press("Escape"); await sleep(600); }
}
if (hit) {
  log(`glyph hover hit: ${JSON.stringify(hit)}`);
  if (hit) {
    // Threat ticks: hover state, clip excludes the forecast card (starts at hit+16).
    await page.screenshot({
      path: `${out}\\w8-crop-threat.png`,
      clip: clampClip(hit.x - 280, hit.y - 230, 260, 210),
    });
    await page.screenshot({ path: `${out}\\w8-full-threat.png` });
    log("threat crop saved");
    // Intent lock: click locks; move pointer away (card PINs, pulse stays at approach hex).
    await page.mouse.click(hit.x, hit.y);
    await sleep(600);
    log(`intent locked visible: ${await intentVisible(page)}`);
    await page.mouse.move(700, 620);
    await sleep(500);
    await page.screenshot({
      path: `${out}\\w8-crop-intent.png`,
      clip: clampClip(hit.x - 330, hit.y - 260, 300, 280),
    });
    await page.screenshot({ path: `${out}\\w8-full-intent.png` });
    log("intent crop saved");
    await page.keyboard.press("Escape");
    await sleep(400);
  }
}

// Range rings: fresh battle, Bowman arms ranged attack (no hover, no forecast card).
await page.goto(`${BASE}/legion.html?autostart=1`, { waitUntil: "networkidle", timeout: 120000 });
await sleep(7000);
for (let round = 0; round < 4; round++) {
  const name = await activeName(page);
  if (name.startsWith("Bowman")) {
    await page.getByTestId("legion-action-fantasy.basic-attack").click();
    await sleep(700);
    await page.screenshot({ path: `${out}\\w8-full-rings.png` });
    await page.screenshot({
      path: `${out}\\w8-crop-rings.png`,
      clip: { x: 0, y: 60, width: 1050, height: 620 },
    });
    log("rings crop saved");
    break;
  }
  if (name.startsWith("Spearman")) { await page.keyboard.press("4"); await sleep(2800); }
  else await sleep(1200);
}

// Boot cursor: headless screenshots do not composite the OS cursor (verified in
// the previous run), so render the exact CURSOR_BOOT SVG from LegionStage.tsx
// at its native 28px placement size on a battlefield-green ground. The method
// is disclosed in REVIEW Addendum 6; the shape under test is byte-identical.
const bootSvg =
  "<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28'><path d='M6 5 L14 5 L14 17 L24 20 L24 24 L6 24 Z' fill='#ffd75e' stroke='#fff' stroke-width='1'/></svg>";
await page.setContent(
  `<body style="margin:0;background:#5a7d3c;display:flex;align-items:center;justify-content:center;height:100vh"><div>${bootSvg}</div></body>`,
);
await sleep(400);
await page.screenshot({ path: `${out}\\w8-crop-boot.png` });
log("boot crop saved (isolated glyph render)");
await page.close();

// Paired wings: stream down -> placeholder Gryphon with twin wing silhouettes.
const wp = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
wp.on("pageerror", (e) => log(`[wings pageerror] ${e.message}`));
await wp.route("**/assets/vcmi/**", (route) => route.abort());
await wp.goto(`${BASE}/legion.html?autostart=1`, { waitUntil: "networkidle", timeout: 120000 });
await sleep(8000);
await wp.screenshot({ path: `${out}\\w8-full-wings.png` });
await wp.screenshot({
  path: `${out}\\w8-crop-wings.png`,
  clip: { x: 1060, y: 110, width: 300, height: 190 },
});
log("wings crop saved");
await wp.close();

// ---------- SC3 fusion-pack replay ----------
const fp = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
fp.on("pageerror", (e) => log(`[fusion pageerror] ${e.message}`));
await fp.goto(`${BASE}/legion.html?pack=fusion`, { waitUntil: "networkidle", timeout: 120000 });
await sleep(6500);
log(`fusion deploy visible: ${await fp.getByTestId("legion-deploy").isVisible().catch(() => false)}`);
log(`fusion tray: ${((await fp.getByTestId("legion-deploy").innerText().catch(() => "")) || "").replace(/\n/g, " | ")}`);
await fp.screenshot({ path: `${out}\\w8-fusion-deploy.png` });
for (let i = 0; i < 10; i++) { await fp.getByRole("button", { name: "+ Pea Guard" }).click(); await sleep(90); }
for (let i = 0; i < 5; i++) { await fp.getByRole("button", { name: "+ Spiker" }).click(); await sleep(90); }
await fp.getByTestId("legion-deploy-start").click();
await sleep(6500);
log(`fusion roster: ${((await fp.getByTestId("legion-roster-squad").innerText().catch(() => "")) || "").replace(/\n/g, " | ")}`);

async function kbAttackF(page, maxPresses) {
  await page.keyboard.press("2");
  await sleep(600);
  for (let i = 0; i < maxPresses; i++) {
    if (await forecastVisible(page)) break;
    await page.keyboard.press(i % 3 === 2 ? "ArrowUp" : "ArrowRight");
    await sleep(90);
  }
  if (!(await forecastVisible(page))) {
    await page.keyboard.press("Escape");
    await sleep(300);
    await page.keyboard.press("Escape");
    await sleep(300);
    return false;
  }
  for (let attempt = 0; attempt < 3; attempt++) {
    await page.keyboard.press("Enter");
    await sleep(500);
    if (await intentVisible(page)) {
      await page.keyboard.press("Enter");
      await sleep(3000);
      return true;
    }
    await page.keyboard.press("ArrowRight");
    await sleep(200);
  }
  await page.keyboard.press("Escape");
  await sleep(300);
  return false;
}
async function kbMoveRightF(page, n) {
  await page.keyboard.press("1");
  await sleep(300);
  for (let i = 0; i < n; i++) await page.keyboard.press("ArrowRight");
  await sleep(150);
  await page.keyboard.press("Enter");
  await sleep(400);
  if (await intentVisible(page)) await page.keyboard.press("Enter");
  await sleep(2800);
}
const fActive = async () => (await fp.getByTestId("legion-medallion").innerText().catch(() => "")).split("\n")[0];
for (let round = 0; round < 30 && !(await isVictory(fp)); round++) {
  const name = await fActive();
  log(`fusion loop ${round} active: ${name}`);
  if (!name) { await sleep(1500); continue; }
  if (name.includes("ranged")) {
    if (!(await kbAttackF(fp, 30))) { await fp.keyboard.press("4"); await sleep(2800); }
  } else if (name.startsWith("Pea Guard")) {
    if (!(await kbAttackF(fp, 18))) await kbMoveRightF(fp, 4);
  } else {
    await sleep(2000);
  }
}
log(`fusion victory: ${await isVictory(fp)}`);
await fp.screenshot({ path: `${out}\\w8-fusion-victory.png` });
await fp.close();

await browser.close();
log("w8 shot done");
