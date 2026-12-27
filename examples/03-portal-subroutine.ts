import http from 'node:http';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import * as Oasis from '@oasiswww/browser';

// Self-contained demo "legacy web portal" (form + file upload + file download)
function startDemoPortal(): Promise<{ url: string; close(): Promise<void> }> {
  const html = `<!doctype html>
  <html><head><title>Legacy CSV Converter Portal</title><style>
    body { font-family: Arial, sans-serif; max-width: 560px; margin: 36px auto; color: #1a241e; }
    label { display: block; margin: 12px 0 4px; font-weight: 700; font-size: 13px; }
    input, button { font-size: 14px; padding: 7px 10px; }
    button { margin-top: 16px; background: #1b4332; color: #fff; border: 0; cursor: pointer; }
  </style></head><body>
    <h1>Legacy CSV-to-JSON Portal</h1>
    <label for="acct">Account Code</label>
    <input id="acct" placeholder="Enter account code" />
    <label for="csv">Source CSV File</label>
    <input id="csv" type="file" accept=".csv,text/csv" />
    <div><button id="convert" type="button">Convert &amp; Download JSON</button></div>
    <p id="status">Waiting for file...</p>
    <script>
      document.getElementById('convert').addEventListener('click', async () => {
        const acct = document.getElementById('acct').value.trim();
        const file = document.getElementById('csv').files[0];
        if (!acct || !file) { document.getElementById('status').textContent = 'Missing account or file'; return; }
        const text = await file.text();
        const rows = text.trim().split(/\\r?\\n/).slice(1).map((line) => {
          const [sku, qty] = line.split(',');
          return { sku, qty: Number(qty) };
        });
        const blob = new Blob([JSON.stringify({ account: acct, rows }, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = acct.toLowerCase() + '-converted.json';
        document.body.appendChild(a);
        a.click();
        document.getElementById('status').textContent = 'Exported ' + rows.length + ' rows';
      });
    </script>
  </body></html>`;

  const server = http.createServer((_req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address() as { port: number };
      resolve({
        url: `http://127.0.0.1:${addr.port}/`,
        close: () => new Promise<void>((r) => server.close(() => r())),
      });
    });
  });
}

// Wrapped as a clean, typed TypeScript subroutine
async function convertViaPortal(portalUrl: string, accountCode: string, csvPath: string): Promise<string> {
  const session = await Oasis.launch({ url: portalUrl, downloadsDir: path.resolve('out/downloads') });
  try {
    const inputs = await session.findInScene({ kind: 'INPUT' });
    if (!inputs.available || inputs.matches.length < 2) throw new Error('Expected account + file inputs');

    const acctInput = inputs.matches[0]!;
    const fileInput = inputs.matches[1]!;

    const typed = await session.fillForm({ fields: [{ handle: acctInput.handle, text: accountCode }] });
    if (!typed.ok) throw new Error(typed.message);

    const attached = await session.setInputFiles({ handle: fileInput.handle, files: [csvPath] });
    if (!attached.ok) throw new Error(attached.message);

    const btn = await session.findInScene({ query: 'Convert', kind: 'BUTTON' });
    if (!btn.available || !btn.matches[0]) throw new Error('Convert button not found');

    const clicked = await session.clickHandle({ handle: btn.matches[0].handle });
    if (!clicked.ok) throw new Error(clicked.message);

    const downloads = await session.listDownloads({ waitForPending: true });
    if (!downloads[0]) throw new Error('Expected downloaded JSON file');
    return downloads[0].savedPath;
  } finally {
    await session.close();
  }
}

await mkdir('out', { recursive: true });
const sampleCsv = path.resolve('out/sample-orders.csv');
await writeFile(sampleCsv, 'sku,qty\nOASIS-CORE,4\nVMPRINT-PRO,2\n');

const portal = await startDemoPortal();
try {
  const savedPath = await convertViaPortal(portal.url, 'ACME-42', sampleCsv);
  console.log('Portal subroutine downloaded:', savedPath);
} finally {
  await portal.close();
}
