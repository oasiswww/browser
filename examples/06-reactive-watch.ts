import * as Oasis from '@oasiswww/browser';

const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Oasis Reactive Demo</title>
    <style>
      body { font-family: system-ui, sans-serif; padding: 32px; background: #faf8f1; color: #173322; }
      .modal { position: fixed; inset: 0; background: rgba(0,0,0,.45); display: flex; align-items: center; justify-content: center; }
      .card { background: #fff; padding: 24px; border-radius: 8px; max-width: 360px; }
      .promo { margin: 16px 0; padding: 12px 16px; background: #fff4cc; border: 1px solid #e0c678; }
      button { padding: 8px 14px; font-size: 14px; cursor: pointer; }
      #status { margin-top: 16px; font-weight: 600; color: #0f6354; }
    </style>
  </head>
  <body>
    <h1>Quarterly Revenue Report</h1>
    <div class="promo" data-testid="promo-banner">Spring Preview Active</div>
    <button id="export-btn">Download Summary</button>
    <div id="status">Waiting...</div>
    <div class="modal" role="dialog" aria-modal="true" id="cookie-modal">
      <div class="card">
        <h2>Cookie Preferences</h2>
        <p>This popup appeared asynchronously before you could click Download.</p>
        <button id="close-modal">Close</button>
      </div>
    </div>
    <script>
      document.getElementById('close-modal').addEventListener('click', () => {
        document.getElementById('cookie-modal').remove();
      });
      document.getElementById('export-btn').addEventListener('click', () => {
        document.getElementById('status').textContent = 'Export complete: Q4-summary.pdf';
      });
    </script>
  </body>
</html>`;

const show = process.env.OASIS_SHOW === '1';

// Zero polling, zero waitForSelector, zero { handle, revision } ceremony:
const result = await Oasis.run({
  html,
  headless: !show,
  elements: {
    // Orthogonal popup handling — never breaks the main workflow
    MODAL: (modal) => {
      console.log('[reactive] Dismissing modal automatically...');
      modal.element('Close')?.click();
    },
    // CSS selector escape hatch for unlabeled generic <div> elements
    'css:[data-testid="promo-banner"]': {
      onAppear: (el) => console.log('[reactive] Saw promo banner:', el.text),
    },
    'BUTTON:Download Summary': (btn) => {
      console.log('[reactive] Clicking Download Summary...');
      btn.click();
    },
    'css:#status': {
      onChange: (el, _changes, page) => {
        if (el.text.includes('Export complete')) {
          page.done({ title: page.title, status: el.text });
        }
      },
    },
  },
});

console.log('Reactive Oasis.run() result:', result);
