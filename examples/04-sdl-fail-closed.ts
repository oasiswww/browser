import * as Oasis from '@oasiswww/browser';

const interactiveHtml = `<!doctype html>
<html><head><title>Approval Queue</title><style>
  body { font-family: Arial, sans-serif; max-width: 620px; margin: 36px auto; background: #fcfbf7; color: #161d18; }
  .banner { display: none; padding: 14px; background: #fff0c2; border: 1px solid #d4a72c; margin-bottom: 18px; font-weight: 700; }
  .banner.open { display: block; }
  button { padding: 10px 16px; margin-right: 10px; font-weight: 700; border: 0; cursor: pointer; }
  .safe { background: #1b4332; color: #fff; }
  .danger { background: #a4262c; color: #fff; }
</style></head><body>
  <div id="alert" class="banner">Layout shifted! An urgent notice pushed the buttons down.</div>
  <h1>Deployment Approval</h1>
  <p id="state">Status: Ready</p>
  <button id="approve" class="safe">Approve Deploy</button>
  <button id="delete" class="danger">Delete Production DB</button>
  <script>
    document.getElementById('approve').addEventListener('click', () => {
      document.getElementById('state').textContent = 'Status: Approved safely';
    });
    document.getElementById('delete').addEventListener('click', () => {
      document.getElementById('state').textContent = 'Status: DISASTER — deleted DB!';
    });
  </script>
</body></html>`;

const session = await Oasis.launch({ html: interactiveHtml, headless: process.env.OASIS_SHOW !== '1' });
try {
  // 1. Observe settled spatial scene + immutable revision token r0
  const obs0 = await session.observeSpatialScene({ mode: 'viewport' });
  if (!obs0.available) throw new Error(obs0.reason);
  const rev0 = obs0.provenance.revisionToken;
  console.log('=== Initial SDL Scene ===\n' + obs0.sketch);

  const approveBtn = await session.findInScene({ query: 'Approve Deploy', kind: 'BUTTON' });
  if (!approveBtn.available || !approveBtn.matches[0]) throw new Error('Button missing');
  const handle = approveBtn.matches[0].handle;

  // 2. Simulate an unexpected layout shift (banner injects above the buttons!)
  await session.evaluate('document.getElementById("alert").classList.add("open")');

  // 3. Attempt click with stale revision rev0 -> Oasis REFUSES fail-closed!
  const staleAttempt = await session.clickHandle({ handle, revision: rev0 });
  console.log('\n=== Fail-Closed Refusal on Stale Revision ===');
  console.log(staleAttempt);

  // 4. Inspect compact inline diff instead of re-reading the whole page
  const diff = await session.diffSpatialScene({ mode: 'viewport', sinceRevision: rev0 });
  if (diff.available && !diff.baselineMissing) {
    console.log('\n=== Compact SDL Diff ===\n' + diff.diff.text);
  }

  // 5. Re-resolve at fresh revision and click safely
  const freshBtn = await session.findInScene({ query: 'Approve Deploy', kind: 'BUTTON' });
  if (!freshBtn.available || !freshBtn.matches[0]) throw new Error('Button missing');
  const safeClick = await session.clickHandle({ handle: freshBtn.matches[0].handle, revision: freshBtn.revision });
  console.log('\n=== Safe Click Result ===', safeClick);
  console.log('Final page state:', await session.evaluate<string>('document.getElementById("state").textContent'));
} finally {
  await session.close();
}
