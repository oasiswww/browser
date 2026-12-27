import { mkdir, writeFile } from 'node:fs/promises';
import * as Oasis from '@oasiswww/browser';

const dashboardHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Q4 Revenue Snapshot</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 36px 44px; background: #fcfbf7; color: #161d18; font-family: -apple-system, "Helvetica Neue", Arial, sans-serif; }
  .top { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #1b4332; padding-bottom: 14px; margin-bottom: 24px; }
  .eyebrow { font: 700 11px/1 Menlo, monospace; letter-spacing: 0.1em; color: #2f5d3a; text-transform: uppercase; }
  h1 { margin: 6px 0 0; font: 700 32px/1.15 Georgia, serif; color: #173322; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; margin-bottom: 22px; }
  .kpi { background: #fff; border: 1px solid #cfc6a4; border-top: 3px solid #1b4332; padding: 16px 18px; }
  .kpi b { display: block; font-size: 30px; color: #173322; margin-top: 6px; font-variant-numeric: tabular-nums; }
  .kpi span { font-size: 12px; color: #526056; }
  .win { color: #1f6b43; font-weight: 700; }
  section.chart-card { background: #fff; border: 1px solid #cfc6a4; padding: 18px 22px; }
  section.chart-card h2 { margin: 0 0 12px; font-size: 15px; color: #173322; }
</style>
</head>
<body>
  <div class="top">
    <div><div class="eyebrow">Oasis In-Process Snapshot · 1200×630</div><h1>Q4 Platform Metrics</h1></div>
    <div style="font:600 13px Menlo,monospace;color:#526056">Rendered without Chromium</div>
  </div>
  <div class="grid">
    <div class="kpi"><span>Monthly Active Runs</span><b>1,482,910</b><span class="win">+38.4% QoQ</span></div>
    <div class="kpi"><span>Median Settlement</span><b>11.4 ms</b><span class="win">−41% vs Q3</span></div>
    <div class="kpi"><span>Wire Package Size</span><b>7.50 MiB</b><span class="win">Zero Chromium</span></div>
  </div>
  <section class="chart-card" aria-label="Monthly Throughput Trend">
    <h2>Monthly Throughput Trend</h2>
    <svg width="1060" height="210" viewBox="0 0 1060 210" xmlns="http://www.w3.org/2000/svg">
      <line x1="20" y1="180" x2="1040" y2="180" stroke="#d4ceb8" stroke-width="1"/>
      <line x1="20" y1="120" x2="1040" y2="120" stroke="#ebe7da" stroke-width="1"/>
      <line x1="20" y1="60" x2="1040" y2="60" stroke="#ebe7da" stroke-width="1"/>
      <polygon points="20,180 20,152 190,136 360,118 530,96 700,68 870,46 1040,22 1040,180" fill="#e6f2ec"/>
      <polyline points="20,152 190,136 360,118 530,96 700,68 870,46 1040,22" fill="none" stroke="#1b4332" stroke-width="3.5"/>
      <circle cx="1040" cy="22" r="6" fill="#c85212"/>
    </svg>
  </section>
</body>
</html>`;

await mkdir('out', { recursive: true });
const session = await Oasis.launch({ html: dashboardHtml, viewport: { width: 1200, height: 630 } });
try {
  const ogPng = await session.renderPng({ scale: 2 });
  await writeFile('out/og-card.png', ogPng);
  console.log(`Wrote out/og-card.png (${(ogPng.byteLength / 1024).toFixed(1)} KB, 2x retina)`);

  // Surgical element crop using Oasis's SDL handle (no manual pixel math!)
  const found = await session.findInScene({ query: 'Monthly Throughput Trend', kind: 'SECTION' });
  if (found.available && found.matches[0]) {
    const cropPng = await session.renderPng({ handle: found.matches[0].handle, padding: 10 });
    await writeFile('out/chart-crop.png', cropPng);
    console.log(`Wrote out/chart-crop.png (${(cropPng.byteLength / 1024).toFixed(1)} KB) via handle ${found.matches[0].handle}`);
  }
} finally {
  await session.close();
}
