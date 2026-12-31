import { chromium } from "playwright-core";

// CV human-simulation player (T9.6): battlefield decisions come from pixel
// analysis of screenshots only — gold active ring, red HP bars, cyan legal
// overlay clusters, forecast-card darkness, victory modal density — executed
// in-page over the captured PNG. HUD steppers/start/buttons use DOM/layout
// coordinates (disclosed in logs), like a player who knows the UI layout.

const exe = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const out = "C:\\Users\\NeneScarlet\\AppData\\Local\\Temp\\opencode";
const log = (m) => console.log(m);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BASE = "http://127.0.0.1:5199";

// In-page pixel analysis. modes: scan | forecast | victory | diff | yellow
async function analyze(page, buf, mode, extra = {}) {
  const b64 = buf.toString("base64");
  return page.evaluate(
    async ({ b64, mode, extra }) => {
      const img = new Image();
      await new Promise((res, rej) => {
        img.onload = res;
        img.onerror = rej;
        img.src = "data:image/png;base64," + b64;
      });
      const W = img.width, H = img.height;
      const cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      const ctx = cv.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, W, H).data;
      const px = (x, y) => { const i = (y * W + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
      const inRegion = (x, y, r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;

      if (mode === "forecast") {
        let dark = 0, red = 0, n = 0;
        for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) {
          const [r, g, b] = px(x, y); n++;
          if (r < 48 && g < 48 && b < 55) dark++;
          if (r > 140 && g < 135 && b < 135) red++;
        }
        return { darkFrac: dark / n, redFrac: red / n };
      }
      if (mode === "victory") {
        const reg = { x: 450, y: 380, w: 500, h: 260 };
        let dark = 0, amber = 0, n = 0;
        for (let y = reg.y; y < reg.y + reg.h; y += 3)
          for (let x = reg.x; x < reg.x + reg.w; x += 3) {
            const [r, g, b] = px(x, y); n++;
            if (r < 55 && g < 50 && b < 55) dark++;
            if (r > 190 && g > 130 && g < 220 && b < 140) amber++;
          }
        return { darkFrac: dark / n, amberPx: amber, victory: dark / n > 0.5 && amber > 40 };
      }
      if (mode === "yellow") {
        let n = 0;
        for (let y = 60; y < 800; y += 3)
          for (let x = 0; x < W; x += 3) {
            const [r, g, b] = px(x, y);
            if (r > 205 && g > 185 && b < 130) n++;
          }
        return { yellowPx: n };
      }
      if (mode === "diff") {
        // extra.otherB64: previous frame (same clip size as current buffer)
        const img2 = new Image();
        await new Promise((res, rej) => {
          img2.onload = res; img2.onerror = rej;
          img2.src = "data:image/png;base64," + extra.otherB64;
        });
        const cv2 = document.createElement("canvas");
        cv2.width = W; cv2.height = H;
        const ctx2 = cv2.getContext("2d", { willReadFrequently: true });
        ctx2.drawImage(img2, 0, 0);
        const d2 = ctx2.getImageData(0, 0, W, H).data;
        let diff = 0, n = 0;
        for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) {
          const i = (y * W + x) * 4; n++;
          if (Math.abs(d[i] - d2[i]) + Math.abs(d[i + 1] - d2[i + 1]) + Math.abs(d[i + 2] - d2[i + 2]) > 60) diff++;
        }
        return { diffFrac: diff / n };
      }
      // mode === "scan": gold ring centroid, red HP bars, legal overlay clusters
      const gold = { sx: 0, sy: 0, n: 0 };
      const redCells = new Map(); // "cx,cy" -> count (cell 16px)
      const legalCells = new Map(); // cell 24px
      for (let y = 60; y < Math.min(H, 800); y += 3) {
        for (let x = 0; x < W; x += 3) {
          const [r, g, b] = px(x, y);
          if (r > 195 && g > 140 && g < 225 && b < 135) { gold.sx += x; gold.sy += y; gold.n++; }
          if (r > 165 && g < 95 && b < 95) {
            const k = `${Math.floor(x / 16)},${Math.floor(y / 16)}`;
            redCells.set(k, (redCells.get(k) ?? 0) + 1);
          }
          if (b > r + 35 && g > r + 25 && b > 120) {
            const k = `${Math.floor(x / 24)},${Math.floor(y / 24)}`;
            legalCells.set(k, (legalCells.get(k) ?? 0) + 1);
          }
        }
      }
      const flood = (cells, cellSize, minPx) => {
        const seen = new Set();
        const clusters = [];
        for (const start of cells.keys()) {
          if (seen.has(start)) continue;
          const [sx, sy] = start.split(",").map(Number);
          const stack = [[sx, sy]];
          seen.add(start);
          let pxSum = 0, cxSum = 0, cySum = 0, minX = 1e9, maxX = -1, minY = 1e9, maxY = -1, cnt = 0;
          while (stack.length) {
            const [cx, cy] = stack.pop();
            const c = cells.get(`${cx},${cy}`) ?? 0;
            pxSum += c; cnt++;
            cxSum += (cx * cellSize + cellSize / 2) * c;
            cySum += (cy * cellSize + cellSize / 2) * c;
            minX = Math.min(minX, cx); maxX = Math.max(maxX, cx);
            minY = Math.min(minY, cy); maxY = Math.max(maxY, cy);
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
              const nk = `${cx + dx},${cy + dy}`;
              if (!seen.has(nk) && cells.has(nk)) { seen.add(nk); stack.push([cx + dx, cy + dy]); }
            }
          }
          if (pxSum >= minPx) {
            clusters.push({
              x: Math.round(cxSum / pxSum), y: Math.round(cySum / pxSum),
              w: (maxX - minX + 1) * cellSize, h: (maxY - minY + 1) * cellSize, px: pxSum,
            });
          }
        }
        return clusters;
      };
      const bars = flood(redCells, 16, 6).filter((c) => c.w >= 24 && c.h <= 40)
        .sort((a, b) => b.px - a.px).slice(0, 6);
      const legal = flood(legalCells, 24, 30).sort((a, b) => b.px - a.px).slice(0, 14);
      return {
        gold: gold.n > 20 ? { x: Math.round(gold.sx / gold.n), y: Math.round(gold.sy / gold.n), n: gold.n } : null,
        bars,
        legal,
      };
    },
    { b64, mode, extra },
  );
}

const browser = await chromium.launch({ executablePath: exe, headless: true });
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
page.on("pageerror", (e) => log(`[pageerror] ${e.message}`));
const shot = (clip) => page.screenshot(clip ? { clip } : {});
const scans = async () => analyze(page, await shot(), "scan");

// ---- Deployment (DOM steppers disclosed; placement by CV-guided canvas clicks)
await page.goto(`${BASE}/legion.html`, { waitUntil: "networkidle", timeout: 120000 });
await sleep(6000);
for (let i = 0; i < 5; i++) { await page.getByRole("button", { name: "− Bowman" }).click(); await sleep(110); }
for (let i = 0; i < 2; i++) { await page.getByRole("button", { name: "+ Seraph" }).click(); await sleep(110); }
await page.getByTestId("legion-deploy-pick-fantasy.seraph").click();
await sleep(500);
log(`placing hint visible: ${await page.getByTestId("legion-deploy-placing").isVisible().catch(() => false)}`);
// Estimated col1/row4 neighbourhood from measured fit framing; retry offsets until accepted.
const candidates = [
  [201, 406], [297, 406], [105, 406], [201, 465], [201, 347], [249, 436], [153, 376], [297, 465],
];
let placed = false;
for (const [cx, cy] of candidates) {
  await page.mouse.move(cx, cy);
  await sleep(350);
  await page.screenshot({ path: `${out}\\w9-cv-ghost.png`, clip: { x: Math.max(0, cx - 170), y: Math.max(0, cy - 130), width: 340, height: 260 } });
  await page.mouse.click(cx, cy);
  await sleep(450);
  const still = await page.getByTestId("legion-deploy-placing").isVisible().catch(() => false);
  log(`place attempt (${cx},${cy}): accepted=${!still}`);
  if (!still) { placed = true; break; }
}
log(`PLACED=${placed}`);
await page.screenshot({ path: `${out}\\w9-cv-deploy.png` });
await page.getByTestId("legion-deploy-start").click();
await sleep(6500);
await page.screenshot({ path: `${out}\\w9-cv-battle-start.png` });
const s0 = await scans();
log(`battle start scan: gold=${JSON.stringify(s0.gold)} bars=${JSON.stringify(s0.bars)} legalClusters=${s0.legal.length}`);
const seraphCustom = s0.gold && s0.gold.y > 290;
log(`SERAPH_AT_CUSTOM_ZONE (gold/first-active y>290): ${seraphCustom}`);

// ---- Battle loop: pure CV decisions on the field
const BTN = { move: [511, 955], attack: [626, 955], defend: [862, 955] }; // medallion layout (measured W7)
let moves = 0, attacks = 0, defends = 0;
let victory = false;
for (let step = 0; step < 40 && !victory; step++) {
  const before = await shot();
  const scan = await analyze(page, before, "scan");
  const vic = await analyze(page, before, "victory");
  if (vic.victory) { victory = true; log(`step ${step}: VICTORY modal detected (dark=${vic.darkFrac.toFixed(2)} amber=${vic.amberPx})`); break; }
  if (!scan.gold) { log(`step ${step}: no gold ring found, waiting`); await sleep(1800); continue; }
  const enemyBar = [...scan.bars].filter((b) => b.x > scan.gold.x + 120).sort((a, b) => b.x - a.x)[0];
  if (!enemyBar) { log(`step ${step}: no enemy bar right of active; bars=${JSON.stringify(scan.bars)}`); await sleep(1500); continue; }
  const enemy = { x: enemyBar.x, y: enemyBar.y + 85 };
  log(`step ${step}: active gold=(${scan.gold.x},${scan.gold.y}) enemy≈(${enemy.x},${enemy.y}) legal=${scan.legal.length}`);

  const clipFor = (x, y) => ({
    x: Math.max(0, Math.min(1390, x - 280)), y: Math.max(0, Math.min(990, y - 40)), width: 560, height: 300,
  });
  const baseClip = await analyze(page, await shot(clipFor(enemy.x, enemy.y)), "forecast");
  await page.mouse.click(...BTN.attack);
  await sleep(550);
  let hit = null;
  outer: for (let dy = -80; dy <= 80; dy += 24) {
    for (let dx = -110; dx <= 110; dx += 24) {
      const x = enemy.x + dx, y = enemy.y + dy;
      await page.mouse.move(x, y);
      await sleep(55);
      const f = await analyze(page, await shot(clipFor(x, y)), "forecast");
      if (f.darkFrac - baseClip.darkFrac > 0.12) { hit = { x, y }; break outer; }
    }
  }
  if (hit) {
    const fieldClip = { x: 0, y: 60, width: 1400, height: 720 };
    const preClip = await shot(fieldClip);
    await page.mouse.click(hit.x, hit.y);
    await sleep(450);
    await page.mouse.click(hit.x, hit.y);
    attacks++;
    await sleep(3200);
    const after = await shot(fieldClip);
    const diff = await analyze(page, after, "diff", { otherB64: preClip.toString("base64") }).catch(() => ({ diffFrac: -1 }));
    log(`step ${step}: ATTACK at (${hit.x},${hit.y}) fieldDiff=${diff.diffFrac.toFixed(3)}`);
    continue;
  }
  // No forecast: move toward enemy along legal clusters.
  await page.mouse.click(...BTN.move);
  await sleep(550);
  const scan2 = await scans();
  const cands = scan2.legal.filter((c) => Math.hypot(c.x - scan2.gold.x, c.y - scan2.gold.y) > 30)
    .sort((a, b) => Math.hypot(a.x - enemy.x, a.y - enemy.y) - Math.hypot(b.x - enemy.x, b.y - enemy.y));
  if (cands.length) {
    const t = cands[0];
    await page.mouse.click(t.x, t.y);
    await sleep(450);
    await page.mouse.click(t.x, t.y);
    moves++;
    await sleep(3200);
    log(`step ${step}: MOVE to legal cluster (${t.x},${t.y}) (nearest of ${cands.length})`);
  } else {
    await page.mouse.click(...BTN.defend);
    defends++;
    await sleep(2800);
    log(`step ${step}: DEFEND (no legal clusters / no forecast)`);
  }
}
log(`CVBOT victory=${victory} moves=${moves} attacks=${attacks} defends=${defends}`);
await page.screenshot({ path: `${out}\\w9-cv-victory.png` });
if (victory) {
  await page.getByTestId("legion-back-to-deploy").click();
  await sleep(900);
  const y = await analyze(page, await shot(), "yellow");
  log(`back-to-deploy yellow floater pixels in field (expect ~0): ${y.yellowPx}`);
  await page.screenshot({ path: `${out}\\w9-cv-backdeploy.png` });
}
await browser.close();
log("cvbot done");
