import { mkdir, writeFile } from 'node:fs/promises';
import * as Oasis from '@oasiswww/browser';

const invoiceHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Invoice #1042 — Northstar Foundry</title>
<style>
  @page { size: A4; margin: 18mm 18mm 20mm; }
  * { box-sizing: border-box; }
  body { font-family: Georgia, "Times New Roman", serif; color: #161d18; font-size: 13px; line-height: 1.48; margin: 0; }
  .head { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #1b4332; padding-bottom: 12px; margin-bottom: 22px; }
  .brand { font: 800 22px/1 Menlo, Monaco, monospace; letter-spacing: 0.08em; color: #1b4332; }
  .meta { text-align: right; font-family: -apple-system, Helvetica, Arial, sans-serif; font-size: 11.5px; color: #526056; }
  .meta b { color: #161d18; font-size: 14px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px; font-family: -apple-system, Helvetica, Arial, sans-serif; font-size: 12px; }
  .label { text-transform: uppercase; letter-spacing: 0.08em; font-size: 10px; color: #526056; font-weight: 700; margin-bottom: 4px; }
  table { width: 100%; border-collapse: collapse; margin: 16px 0 22px; font-family: -apple-system, Helvetica, Arial, sans-serif; font-size: 12.5px; }
  th { text-align: left; padding: 8px 10px; background: #f3f1e8; border-top: 1.5px solid #1b4332; border-bottom: 1.5px solid #1b4332; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; }
  td { padding: 9px 10px; border-bottom: 1px solid #dbd6c5; }
  .num { text-align: right; font-variant-numeric: tabular-nums; }
  .total-row td { border-top: 2px solid #1b4332; border-bottom: 0; font-weight: 700; font-size: 14px; background: #faf8f1; }
  .note { margin-top: 28px; padding: 12px 14px; background: #f6f9f7; border-left: 3px solid #1b4332; font-size: 12px; color: #36453c; }
</style>
</head>
<body>
  <div class="head">
    <div class="brand">NORTHSTAR FOUNDRY</div>
    <div class="meta"><b>INVOICE #1042</b><br>Issued: 2026-12-23 · Due: Net 30</div>
  </div>
  <div class="grid">
    <div><div class="label">Bill To</div><strong>Meridian Analytics Inc.</strong><br>410 Market Street, Suite 900<br>San Francisco, CA 94105</div>
    <div><div class="label">Remit To</div><strong>Northstar Foundry LLC</strong><br>ACH Routing 021000021 · Acct 88401922<br>billing@northstar.example</div>
  </div>
  <table>
    <thead><tr><th>Description</th><th class="num">Qty</th><th class="num">Unit</th><th class="num">Amount</th></tr></thead>
    <tbody>
      <tr><td>Oasis Runtime Enterprise Evaluation License</td><td class="num">1</td><td class="num">$2,400.00</td><td class="num">$2,400.00</td></tr>
      <tr><td>High-Density PDF Publishing Cluster Integration</td><td class="num">12 hrs</td><td class="num">$175.00</td><td class="num">$2,100.00</td></tr>
      <tr><td>Dedicated Spatial Ontology Onboarding Workshop</td><td class="num">1</td><td class="num">$950.00</td><td class="num">$950.00</td></tr>
      <tr class="total-row"><td colspan="3">Total Due (USD)</td><td class="num">$5,450.00</td></tr>
    </tbody>
  </table>
  <div class="note">Typeset directly from HTML + CSS into selectable, font-deduplicated vector PDF by <b>Oasis VMPrint</b> — zero Chromium, zero PrinceXML, zero local HTTP server.</div>
</body>
</html>`;

await mkdir('out', { recursive: true });
const t0 = performance.now();
const session = await Oasis.launch({ html: invoiceHtml });
try {
  const pdf = await session.renderPdf({ format: 'A4', title: 'Invoice #1042' });
  await writeFile('out/invoice-1042.pdf', pdf);
  console.log(`Wrote out/invoice-1042.pdf (${(pdf.byteLength / 1024).toFixed(1)} KB) in ${Math.round(performance.now() - t0)} ms`);
} finally {
  await session.close();
}
