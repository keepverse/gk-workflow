import { chromium } from "playwright-core";

// CV human-simulation player v2 (T9.6): battlefield decisions from pixels only.
// Enemy = largest red cluster (HP bar + target outlines) right of the gold ring.
// Move targets are trial-clicked until the amber intent hexagon appears (pixel Δ).

const exe = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const out = "C:\\Users\\NeneScarlet\\AppData\\Local\\Temp\\opencode";
const log = (m) => console.log(m);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BASE = "http://127.0.0.1:5199";

async function analyze(page, buf, mode, extra = {}) {
  const b64 = buf.toString("base64");
  return page.evaluate(
    async ({ b64, mode, extra }) => {
      const img = new Image();
      await new Promise((res, rej) => {
        img.onload = res; img.onerror = rej;
        img.src = "data:image/png;base64," + b64;
      });
      const W = img.width, H = img.height;
      const cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      const ctx = cv.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, W, H).data;
      const px = (x, y) => { const i = (y * W + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };

      if (mode === "forecast") {
        let dark = 0, n = 0;
        for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) {
          const [r, g, b] = px(x, y); n++;
          if (r < 48 && g < 48 && b < 55) dark++;
        }
        return { darkFrac: dark / n };
      }
      if (mode === "victory") {
        let dark = 0, amber = 0, n = 0;
        for (let y = 380; y < 640; y += 3)
          for (let x = 450; x < 950; x += 3) {
            const [r, g, b] = px(x, y); n++;
            if (r < 55 && g < 50 && b < 55) dark++;
            if (r > 190 && g > 130 && g < 220 && b < 140) amber++;
          }
        return { darkFrac: dark / n, amberPx: amber, victory: dark / n > 0.28 && amber > 60 };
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
      if (mode === "intentPx") {
        // stateIntent amber (255,179,71): r>248 excludes the gold active ring (242,182,61)
        let n = 0;
        for (let y = 60; y < 800; y += 2)
          for (let x = 0; x < W; x += 2) {
            const [r, g, b] = px(x, y);
            if (r > 248 && g > 160 && g < 200 && b > 50 && b < 100) n++;
          }
        return { intentPx: n };
      }
      if (mode === "diff") {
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
      // scan
      const gold = { sx: 0, sy: 0, n: 0 };
      const redCells = new Map();
      const tealCells = new Map();
      const legalCells = new Map();
      for (let y = 40; y < Math.min(H, 800); y += 2) {
        for (let x = 0; x < W; x += 2) {
          const [r, g, b] = px(x, y);
          if (r > 195 && g > 140 && g < 225 && b < 135) { gold.sx += x; gold.sy += y; gold.n++; }
          if (r > 140 && g < 125 && b < 125 && r - g > 50) {
            const k = `${Math.floor(x / 16)},${Math.floor(y / 16)}`;
            redCells.set(k, (redCells.get(k) ?? 0) + 1);
          }
          if (b > r + 40 && r < 120 && b > 110) {
            const k = `${Math.floor(x / 16)},${Math.floor(y / 16)}`;
            tealCells.set(k, (tealCells.get(k) ?? 0) + 1);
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
          let pxSum = 0, cxSum = 0, cySum = 0, minX = 1e9, maxX = -1, minY = 1e9, maxY = -1;
          while (stack.length) {
            const [cx, cy] = stack.pop();
            const c = cells.get(`${cx},${cy}`) ?? 0;
            pxSum += c;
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
              box: { x: minX * cellSize, y: minY * cellSize, w: (maxX - minX + 1) * cellSize, h: (maxY - minY + 1) * cellSize },
              px: pxSum,
            });
          }
        }
        return clusters;
      };
      return {
        gold: gold.n > 20 ? { x: Math.round(gold.sx / gold.n), y: Math.round(gold.sy / gold.n), n: gold.n } : null,
        reds: flood(redCells, 16, 10).sort((a, b) => b.px - a.px).slice(0, 6),
        teals: flood(tealCells, 16, 40).sort((a, b) => b.px - a.px).slice(0, 6),
        legal: flood(legalCells, 24, 60).sort((a, b) => b.px - a.px).slice(0, 14),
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

// ---- Deployment: DOM steppers (disclosed) + click-place by canvas clicks
await page.goto(`${BASE}/legion.html`, { waitUntil: "networkidle", timeout: 120000 });
await sleep(6000);
for (let i = 0; i < 5; i++) { await page.getByRole("button", { name: "− Bowman" }).click(); await sleep(110); }
for (let i = 0; i < 2; i++) { await page.getByRole("button", { name: "+ Seraph" }).click(); await sleep(110); }
await page.getByTestId("legion-deploy-pick-fantasy.seraph").click();
await sleep(500);
let placed = false;
for (const [cx, cy] of [[201, 406], [297, 406], [105, 406], [201, 465], [201, 347]]) {
  await page.mouse.move(cx, cy);
  await sleep(350);
  await page.mouse.click(cx, cy);
  await sleep(450);
  const still = await page.getByTestId("legion-deploy-placing").isVisible().catch(() => false);
  log(`place attempt (${cx},${cy}): accepted=${!still}`);
  if (!still) { placed = true; break; }
}
log(`PLACED=${placed}`);
await page.getByTestId("legion-deploy-start").click();
await sleep(6500);
await page.screenshot({ path: `${out}\\w9cv-battle-start.png` });
const s0 = await scans();
log(`start scan gold=${JSON.stringify(s0.gold)} reds=${JSON.stringify(s0.reds)} legal=${s0.legal.length}`);
log(`SERAPH_AT_CUSTOM_ZONE: ${s0.gold && s0.gold.y > 290}`);

// ---- Battle loop
const BTN = { move: [511, 955], attack: [626, 955], defend: [862, 955] };
let moves = 0, attacks = 0, defends = 0, victory = false;
// Debug-only DOM read (decisions stay CV): who is active + any alert text.
const domState = async (label) => {
  const med = (await page.getByTestId("legion-medallion").innerText().catch(() => "")).split("\n")[0];
  const err = (await page.locator('[role="alert"]').first().innerText().catch(() => "")).trim();
  log(`${label}: active=[${med}] alert=[${err}]`);
};
// Wait until the stage is not busy (action buttons enabled) before acting —
// clicks during outcome playback are silently ignored by the stage.
const waitIdle = async () => {
  for (let i = 0; i < 40; i++) {
    const disabled = await page.getByTestId("legion-action-fantasy.move").isDisabled().catch(() => true);
    if (!disabled) return true;
    await sleep(500);
  }
  return false;
};
for (let step = 0; step < 16 && !victory; step++) {
  await waitIdle();
  await domState(`step ${step} pre`);
  const before = await shot();
  const scan = await analyze(page, before, "scan");
  const vic = await analyze(page, before, "victory");
  if (vic.victory) { victory = true; log(`step ${step}: VICTORY modal (dark=${vic.darkFrac.toFixed(2)} amber=${vic.amberPx})`); break; }
  if (!scan.gold) { log(`step ${step}: no gold ring, waiting`); await sleep(1800); continue; }
  const pickEnemy = (s) =>
    [...(s.teals ?? [])]
      .filter((c) => c.x > scan.gold.x + 60 && c.box.w < 280 && c.box.h < 280)
      .sort((a, b) => b.px - a.px)[0] ??
    [...s.reds].filter((c) => c.x > scan.gold.x + 60).sort((a, b) => b.px - a.px)[0];
  let enemyC = pickEnemy(scan);
  for (let attempt = 0; !enemyC && attempt < 3; attempt++) {
    await sleep(1600);
    const resc = await scans();
    enemyC = pickEnemy(resc);
    log(`step ${step}: enemy rescan ${attempt}: ${enemyC ? JSON.stringify(enemyC) : "none"} teals=${JSON.stringify(resc.teals)} reds=${JSON.stringify(resc.reds)}`);
  }
  if (!enemyC) { await sleep(1200); continue; }
  const enemy = { x: enemyC.x, y: enemyC.y };
  log(`step ${step}: gold=(${scan.gold.x},${scan.gold.y}) enemy≈(${enemy.x},${enemy.y}) redPx=${enemyC.px} legal=${scan.legal.length}`);

  // ONE fixed clip per activation: baseline and hover tests must compare the
  // identical region or the dark-fraction delta is meaningless (v2 bug).
  const fixedClip = {
    x: Math.max(0, Math.min(1390, enemy.x - 280)), y: Math.max(0, Math.min(990, enemy.y - 40)), width: 560, height: 300,
  };
  const baseClip = await analyze(page, await shot(fixedClip), "forecast");
  await page.mouse.click(...BTN.attack);
  await sleep(550);
  let hit = null;
  outer: for (let dy = -70; dy <= 150; dy += 30) {
    for (let dx = -130; dx <= 130; dx += 30) {
      const x = enemy.x + dx, y = enemy.y + dy;
      await page.mouse.move(x, y);
      await sleep(40);
      const f = await analyze(page, await shot(fixedClip), "forecast");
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
    const diff = await analyze(page, await shot(fieldClip), "diff", { otherB64: preClip.toString("base64") }).catch(() => ({ diffFrac: -1 }));
    log(`step ${step}: ATTACK (${hit.x},${hit.y}) fieldDiff=${diff.diffFrac.toFixed(3)}`);
    if (!(diff.diffFrac > 0.002)) throw new Error(`attack at step ${step} produced no field change (diff=${diff.diffFrac})`);
    continue;
  }
  // Move: trial-click legal-cluster points until intent hexagon pixels appear.
  await page.mouse.click(...BTN.move);
  await sleep(550);
  const baseIntent = (await analyze(page, await shot(), "intentPx")).intentPx;
  const scan2 = await scans();
  const sorted = [...scan2.legal].sort(
    (a, b) => Math.hypot(a.x - enemy.x, a.y - enemy.y) - Math.hypot(b.x - enemy.x, b.y - enemy.y),
  );
  let moved = false;
  trial: for (const cl of sorted.slice(0, 2)) {
    const pts = [];
    for (let y = cl.box.y + 18; y < cl.box.y + cl.box.h; y += 34)
      for (let x = cl.box.x + 18; x < cl.box.x + cl.box.w; x += 34) pts.push({ x, y });
    pts.sort((a, b) => Math.hypot(a.x - enemy.x, a.y - enemy.y) - Math.hypot(b.x - enemy.x, b.y - enemy.y));
    for (const p of pts.slice(0, 14)) {
      await page.mouse.move(p.x, p.y);
      await sleep(110);
      await page.mouse.click(p.x, p.y);
      await sleep(320);
      const now = (await analyze(page, await shot({ x: Math.max(0, p.x - 160), y: Math.max(0, p.y - 130), width: 320, height: 260 }), "intentPx")).intentPx;
      if (now > 25) {
        await page.mouse.click(p.x, p.y);
        moved = true;
        moves++;
        await sleep(3200);
        log(`step ${step}: MOVE locked at (${p.x},${p.y}) intentPx=${now} (base=${baseIntent})`);
        break trial;
      }
    }
  }
  if (!moved) {
    await page.keyboard.press("Escape");
    await sleep(300);
    const beforeName = (await page.getByTestId("legion-medallion").innerText().catch(() => "")).split("\n")[0];
    await page.mouse.click(...BTN.defend);
    defends++;
    await sleep(2800);
    let afterName = (await page.getByTestId("legion-medallion").innerText().catch(() => "")).split("\n")[0];
    if (afterName === beforeName) {
      // Layout click missed or was busy-swallowed: one disclosed DOM fallback click.
      await page.getByTestId("legion-action-fantasy.defend").click().catch(() => {});
      await sleep(2500);
      afterName = (await page.getByTestId("legion-medallion").innerText().catch(() => "")).split("\n")[0];
      log(`step ${step}: DEFEND layout click missed, DOM fallback -> active [${afterName}]`);
    }
    log(`step ${step}: DEFEND (no forecast, no move lock) active ${beforeName} -> ${afterName}`);
  }
}
log(`CVBOT2 victory=${victory} moves=${moves} attacks=${attacks} defends=${defends}`);
await page.screenshot({ path: `${out}\\w9cv-victory.png` });
if (victory) {
  await page.getByTestId("legion-back-to-deploy").click();
  await sleep(900);
  const y = await analyze(page, await shot(), "yellow");
  log(`back-to-deploy yellow floater pixels (expect ~0): ${y.yellowPx}`);
  await page.screenshot({ path: `${out}\\w9cv-backdeploy.png` });
}
await browser.close();
log("cvbot2 done");
