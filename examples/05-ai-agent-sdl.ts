import { readFileSync } from 'node:fs';
import * as Oasis from '@oasiswww/browser';

/**
 * Zero-Screenshot AI Agent piloted strictly through Oasis SDL + a plain-text SKILL file.
 *
 * - Loads ./SDL-SKILL.md directly as the LLM system prompt (no hardcoded UI selectors).
 * - Sends ONLY compact SDL text (~300 bytes) — 0 screenshots, 0 vision tokens.
 * - Works even with text-only LLMs.
 * - Supports GEMINI_API_KEY (default: gemini-2.5-flash) or OPENAI_API_KEY
 *   (plus optional OPENAI_BASE_URL for OpenAI-compatible local/cloud endpoints)
 *   via Node's built-in fetch().
 * - Runs a deterministic built-in dry-run planner if no API key is set so you
 *   can inspect the exact SDL observation -> tool action -> fail-closed loop immediately.
 */

const SKILL_PROMPT = readFileSync(new URL('./SDL-SKILL.md', import.meta.url), 'utf8').trim();

const taskHtml = `<!doctype html>
<html><head><title>Cloud Compute Order</title><style>
  body { font-family: Arial, sans-serif; max-width: 580px; margin: 32px auto; background: #fcfbf7; color: #161d18; }
  .card { border: 1px solid #cfc6a4; background: #fff; padding: 18px 20px; }
  label { display: block; margin: 12px 0 4px; font-size: 13px; font-weight: 700; }
  input { width: 100%; padding: 8px; box-sizing: border-box; font-size: 14px; }
  .plans { display: flex; gap: 10px; margin: 12px 0; }
  button { padding: 9px 14px; border: 1px solid #1b4332; background: #fff; color: #1b4332; font-weight: 700; cursor: pointer; }
  button.active, button.primary { background: #1b4332; color: #fff; }
  #receipt { margin-top: 16px; font-weight: 700; color: #1b4332; }
</style></head><body>
  <div class="card">
    <h1>Provision Compute Cluster</h1>
    <p id="summary">Selected plan: Starter ($29/mo)</p>
    <div class="plans">
      <button id="plan-starter" class="active" type="button">Starter ($29/mo)</button>
      <button id="plan-pro" type="button">Pro GPU ($199/mo)</button>
    </div>
    <label for="cluster">Cluster Name</label>
    <input id="cluster" placeholder="e.g. prod-east-1" />
    <div style="margin-top:16px"><button id="launch" class="primary" type="button">Confirm &amp; Provision</button></div>
    <div id="receipt"></div>
  </div>
  <script>
    let plan = 'Starter ($29/mo)';
    document.getElementById('plan-starter').onclick = () => {
      plan = 'Starter ($29/mo)';
      document.getElementById('summary').textContent = 'Selected plan: ' + plan;
    };
    document.getElementById('plan-pro').onclick = () => {
      plan = 'Pro GPU ($199/mo)';
      document.getElementById('summary').textContent = 'Selected plan: ' + plan;
    };
    document.getElementById('launch').onclick = () => {
      const name = document.getElementById('cluster').value.trim();
      document.getElementById('receipt').textContent = name
        ? 'Provisioned ' + name + ' on ' + plan
        : 'Error: enter a cluster name first';
    };
  </script>
</body></html>`;

type AgentAction =
  | { action: 'click'; handle: string; reason: string }
  | { action: 'type'; handle: string; text: string; reason: string }
  | { action: 'done'; summary: string };

const GOAL =
  'Select the "Pro GPU ($199/mo)" plan, enter cluster name "oasis-prod-01", and click "Confirm & Provision". ' +
  'Return {"action":"done",...} once the page confirms "Provisioned oasis-prod-01 on Pro GPU ($199/mo)".';

async function decideNextAction(
  goal: string,
  sdlText: string,
  history: string[]
): Promise<{ decision: AgentAction; provider: string; promptChars: number }> {
  const systemPrompt = SKILL_PROMPT;
  const userPrompt = `Goal: ${goal}\n\nRecent actions:\n${history.join('\n') || '(none)'}\n\nCurrent SDL:\n${sdlText}`;

  const geminiKey = process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim();
  if (geminiKey) {
    const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'x-goog-api-key': geminiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0,
        },
      }),
    });
    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      error?: { message?: string };
    };
    const raw = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('').trim();
    const text = raw?.match(/\{[\s\S]*\}/)?.[0];
    if (!res.ok || !text) {
      throw new Error(`Gemini error (${res.status}): ${json.error?.message || JSON.stringify(json)}`);
    }
    return { decision: JSON.parse(text) as AgentAction, provider: `gemini:${model}`, promptChars: userPrompt.length };
  }

  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiKey) {
    const model = process.env.OPENAI_MODEL?.trim() || 'gpt-4.1-mini';
    const baseUrl = (process.env.OPENAI_BASE_URL?.trim() || 'https://api.openai.com/v1').replace(/\/+$/, '');
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${openaiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      error?: { message?: string };
    };
    const raw = json.choices?.[0]?.message?.content?.trim();
    const text = raw?.match(/\{[\s\S]*\}/)?.[0];
    if (!res.ok || !text) {
      throw new Error(`OpenAI error (${res.status}): ${json.error?.message || JSON.stringify(json)}`);
    }
    return { decision: JSON.parse(text) as AgentAction, provider: `openai:${model}`, promptChars: userPrompt.length };
  }

  // Deterministic built-in demo planner (zero API key required)
  const findHandle = (pattern: RegExp): string => {
    const line = sdlText.split('\n').find((l) => pattern.test(l));
    const match = line?.match(/@e\d+/);
    if (!match) throw new Error(`Demo planner could not find handle for ${pattern} in:\n${sdlText}`);
    return match[0];
  };
  let decision: AgentAction;
  if (sdlText.includes('Provisioned oasis-prod-01 on Pro GPU')) {
    decision = { action: 'done', summary: 'Cluster oasis-prod-01 provisioned on Pro GPU ($199/mo).' };
  } else if (!sdlText.includes('Selected plan: Pro GPU')) {
    decision = { action: 'click', handle: findHandle(/BUTTON.*Pro GPU/), reason: 'Select Pro GPU plan' };
  } else if (!sdlText.includes('oasis-prod-01')) {
    decision = { action: 'type', handle: findHandle(/INPUT/), text: 'oasis-prod-01', reason: 'Fill cluster name' };
  } else {
    decision = { action: 'click', handle: findHandle(/BUTTON.*Confirm/), reason: 'Submit order' };
  }
  return {
    decision,
    provider: 'built-in-demo (set GEMINI_API_KEY or OPENAI_API_KEY for live LLM)',
    promptChars: userPrompt.length,
  };
}

const session = await Oasis.launch({ html: taskHtml, headless: process.env.OASIS_SHOW !== '1' });
try {
  const history: string[] = [];
  let totalPromptChars = 0;

  for (let step = 1; step <= 6; step += 1) {
    const obs = await session.observeSpatialScene({ mode: 'viewport' });
    if (!obs.available) throw new Error(obs.reason);
    const rev = obs.provenance.revisionToken;

    const { decision, provider, promptChars } = await decideNextAction(GOAL, obs.sketch, history);
    totalPromptChars += promptChars;
    console.log(`\n[Step ${step} · ${provider} · ${promptChars} chars · 0 screenshots]`);
    console.log('Decision:', JSON.stringify(decision));

    if (decision.action === 'done') {
      console.log(
        `\nDone in ${step} turns · total text sent: ${totalPromptChars} chars (~${Math.round(totalPromptChars / 4)} tokens) · 0 vision tokens!`
      );
      break;
    }

    if (decision.action === 'click') {
      const res = await session.clickHandle({ handle: decision.handle, revision: rev });
      history.push(`Step ${step}: click ${decision.handle} -> ok=${res.ok}`);
    } else if (decision.action === 'type') {
      const res = await session.typeIntoHandle({
        handle: decision.handle,
        text: decision.text,
        clear: true,
        revision: rev,
      });
      history.push(`Step ${step}: type "${decision.text}" into ${decision.handle} -> ok=${res.ok}`);
    }
  }
} finally {
  await session.close();
}
