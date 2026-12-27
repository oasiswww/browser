---
name: oasis-browser
description: Pilot the Oasis browser (@oasiswww/browser) over its loopback CDP server, TypeScript SDK, or optional @oasiswww/playwright bridge using VMPrint Spatial Description Language (SDL) and surgical viewport images. Use when navigating, inspecting, automating, printing, or interacting with any web page or web app through Oasis.
---

# Piloting Oasis via Spatial Description Language (SDL)

Oasis (`@oasiswww/browser`) is a visual-first browser engine built in JavaScript and powered by VMPrint. Instead of scraping blind DOM trees or taking full-screen screenshots on every step, Oasis settles the visual world first and exposes **what is actually rendered on screen** as a compact, deterministic `100×100` Spatial Description Language (SDL) sketch — paired with revision-bound fail-closed `@eN` handles and surgical viewport-cropped PNGs only when pixels actually matter.

## 1. Launching & Talking to Oasis

### Option A — Headless Loopback CDP Server (`oasis serve`)
Start headless Oasis with its loopback Chrome DevTools Protocol 1.3 server (`127.0.0.1` only):

```sh
# Quickest way to start on a URL (defaults to --headless and --port=9222):
npx @oasiswww/browser serve https://example.com --port=9229 --viewport=1280x800

# Persist localStorage, IndexedDB, cookies, and ./vfs/ across runs
# (oasis serve defaults to an ephemeral profile unless --profile-dir is passed;
#  private-network/loopback egress is denied by default for SSRF safety — pass --allow-private-network to opt out):
npx @oasiswww/browser serve https://example.com --port=9229 \
  --profile-dir=./oasis-profile --downloads-dir=./downloads \
  --allow-private-network --proxy=http://127.0.0.1:8888
```

Query `http://127.0.0.1:9229/json/version` (or `/json/list`) to obtain `webSocketDebuggerUrl`, then send standard CDP JSON-RPC messages over WebSocket:

```js
// Minimal Node.js 22+ CDP helper (zero extra dependencies)
const [{ webSocketDebuggerUrl }] = await fetch('http://127.0.0.1:9229/json/list').then(r => r.json());
const ws = new WebSocket(webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let nextId = 1;
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = nextId++;
  const onMsg = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id !== id) return;
    ws.removeEventListener('message', onMsg);
    msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
  };
  ws.addEventListener('message', onMsg);
  ws.send(JSON.stringify({ id, method, params }));
});
```

### Option B — Direct In-Process TypeScript / Node.js SDK
```ts
import * as Oasis from '@oasiswww/browser';

const session = await Oasis.launch({ url: 'https://example.com', profileDir: './oasis-profile' });
const obs = await session.observeSpatialScene({ mode: 'viewport' });
if (obs.available) console.log(obs.sketch);
await session.close();
```
*(Run Node scripts with `node --experimental-vm-modules` or `NODE_OPTIONS="--experimental-vm-modules"`.)*

### Option C — One-Shot CLI (`oasis fetch` / `oasis print`)
```sh
npx @oasiswww/browser fetch https://news.ycombinator.com            # compact SDL to stdout
npx @oasiswww/browser fetch https://news.ycombinator.com --json     # structured SDL JSON
npx @oasiswww/browser print https://example.com -o out.pdf --preset=report --format=A4
```

### Option D — Optional Playwright Bridge (`@oasiswww/playwright`, 25 KB)
For unmodified `playwright` / `playwright-core`, Python/Java/.NET Playwright, or Playwright MCP:
```sh
npm install @oasiswww/browser @oasiswww/playwright playwright-core
npx @oasiswww/playwright serve --port 9222
# or when @oasiswww/playwright is installed alongside @oasiswww/browser:
npx oasis serve --playwright --port 9222
```
Inside any Playwright session, drop down to Oasis SDL via `const cdp = await page.context().newCDPSession(page); const scene = await cdp.send('Oasis.observeSpatialScene');`.

## 2. Reading a Spatial Scene Sketch (SDL)

Example output from `Oasis.observeSpatialScene`:

```text
SCENE 100x100 mode=viewport url="https://example.com" title="Example" rev=g1:s42:w2:g2:p1:v0:f viewport=1280x800 scroll=0,0 doc=1280x2400
rect=[x,y wxh] 0..100 visual units; @eN=handle; muted/color/bg/bold=visual cues; z:front/z:top-layer=overlay
FOCUS @e8
HEADER @e2 [0,0 100x8] bg:#ff6600
  LINK @e3 [8,2 10x3] bold "Home" href="/"
MAIN @e5 [8,10 84x90] clipped
  TEXT @e6 [10,12 70x4] muted "Secondary or grayed-out text"
  LINK @e7 [10,18 20x2] color:#3c963c "profile" href="/u/profile"
  INPUT @e8 [10,24 25x4] focused "Search" val="oasis"
  SELECT @e9 [10,30 20x4] "Region" val="US" options=["US","EU","APAC"]
MODAL @e20 [25,20 50x40] z:top-layer "Confirm?"
  overlaps: @e5, @e6, @e7
OFFSCREEN below: SECTION "Pricing", FOOTER
ORDER logical=HEADER(@e2)>MAIN(@e5)>NAV(@e12) visual-reading=HEADER(@e2)>NAV(@e12)>MAIN(@e5)
```

- **`[x,y wxh]`**: Integer coordinates normalized to `0..100` in the current aperture (`viewport`, `document`, or `subtree`). `x` increases left→right (nesting/indentation is directly visible), `y` increases top→bottom.
- **`@eN`**: Revision-bound handle for clicking, typing, scrolling to, zooming into, or capturing a cropped PNG of that exact node. Always pass `revision` when acting.
- **Visual cues** (emitted only when non-default): `bg:#rrggbb`, `border:#rrggbb`, `muted`, `color:#rrggbb`, `bold`, `size:Npx`. Styled icon/swatch/close controls with `cursor: pointer` and a visible surface/border/`title` are exposed directly as `BUTTON` handles with their visual cues.
- **Browser-truth flags**: `z:top-layer` / `z:front` + `overlaps:` (overlays covering earlier nodes), `occluded` (covered by a front layer — dismiss or interact with the overlay first), `clipped`, `scrollable(y:cur/max)`, `focused`, `disabled`, `checked`/`unchecked`, `selected`, `expanded`/`collapsed`, `open`, `required`, `readonly`, `val="..."`, `placeholder="..."`, `options=[...]` (`<select>` choices), `href="..."` (same-origin links are compacted relative to `url`; cross-origin links stay absolute).
- **`OFFSCREEN`**: Summarizes landmarks and headings outside the current viewport so you know where to scroll.
- **`ORDER`**: Emitted only when DOM logical order diverges from visual reading order.

## 3. Recommended Universal Agent Loop

1. **Navigate:** `Page.navigate` with `{"url":"https://..."}` (or `session.open(url)`).
2. **Observe viewport first (default eye):** `Oasis.observeSpatialScene` with `{"mode":"viewport"}` → returns the compact `100×100` sketch, `@eN` handles, `revision`, and `OFFSCREEN` summary.
3. **Explore tall or dense pages cheaply (without dumping the whole document):**
   - **Find by text or control kind anywhere on the page:** `Oasis.findInScene` with `{"query":"pricing"}` (ranks `HEADING`/`SECTION` matches ahead of nav `LINK`s by default; pass `"kind":"BUTTON"` / `"INPUT"` / `"LINK"` to filter explicitly) → returns structured matches (`handle`, `kind`, `name`, `rect`, `scrollTargetY`, `revision`).
   - **Jump directly to a match:** `Oasis.scrollToHandle` with `{"handle":"@e42","revision":"..."}` → scrolls into view and returns the new viewport sketch in one call.
   - **Peek without scrolling:** `Oasis.observeSpatialScene` with `{"mode":"viewport","camera":{"x":0,"y":1200,"width":1280,"height":800}}`.
   - **Zoom into a card, table, dialog, or panel (untruncated text):** `Oasis.observeSpatialScene` with `{"mode":"subtree","handle":"@e14"}`.
   - **Manual scroll:** `Oasis.scroll` with `{"deltaY":600}` or `{"y":0}` → scrolls and returns both the new viewport `sketch` and a compact `diff` in one call.
4. **Act via handles (pass `revision` + `"includeDiff":true` to save round-trips):**
   - **Click controls / menus / links:** `Oasis.clickHandle` (`{"handle":"@e7","revision":"...","button":"left|right","clickCount":1,"modifiers":["Shift"],"ratioX":0.5,"ratioY":0.5,"includeDiff":true}`) — performs standard W3C pointer move → press → release, supports right-click (`contextmenu`), double-click (`dblclick`), modifiers, and sub-box `ratioX`/`ratioY` or `offsetX`/`offsetY`. Returns inline `diff` / `sketch` when requested and `downloads: [...]` automatically if the click triggered any downloads.
   - **Click exact coordinates (canvases, maps, custom widgets):** `Oasis.clickPoint` (`{"x":420,"y":300,"coordinateSpace":"viewport|document","button":"left|right","clickCount":1,"modifiers":[],"includeDiff":true}`).
   - **Select `<select>` options:** `Oasis.selectOption` (`{"handle":"@e9","label":"EU","revision":"...","includeDiff":true}` or `"value"` / `"index"`) — selects via authentic trusted keyboard selection and returns an optional inline `diff`.
   - **Hover menus / tooltips:** `Oasis.hoverHandle` (`{"handle":"@e7","revision":"..."}`) — returns effective CSS `cursor` plus the updated `sketch` and compact `diff`.
   - **Fill forms in one round-trip:** `Oasis.fillForm` (`{"fields":[{"handle":"@e8","text":"123 Main St","clear":true},{"handle":"@e9","text":"San Francisco","clear":true}],"revision":"...","submit":false}`) — resolves all handles upfront against one `revision`.
   - **Type into a single input:** `Oasis.typeIntoHandle` (`{"handle":"@e8","text":"query","revision":"...","clear":true,"keystrokes":false,"submit":true}`) — set `"keystrokes":true` for JS widgets that depend on per-character `keydown`/`keyup` events (clears via `Meta+a` + `Backspace`).
   - **Keyboard shortcuts & modal navigation:** `Oasis.pressKey` (`{"key":"Escape"}` or `{"key":"Meta+k"}` or `{"key":"Enter","handle":"@e10","revision":"..."}`) — supports `Tab`, `Escape`, `Enter`, arrows, and chorded modifiers (`Meta+a`, `Control+Shift+Z`).
   - **Upload files:** `Oasis.setInputFiles` (`{"handle":"@e10","files":["/abs/path/doc.pdf"],"revision":"..."}`) — attaches local files to `<input type="file">` and dispatches trusted `input`/`change` events.
   - **Drag sliders, Kanban cards, or simple paths:** `Oasis.drag` (`{"fromHandle":"@e10","toHandle":"@e12","steps":8,"revision":"..."}` or `{"from":{"x":100,"y":100},"path":[{"x":150,"y":120},{"x":220,"y":180}]}`).
   - **Smooth canvas / whiteboard / signature strokes:** `Oasis.stroke` (`{"handle":"@eCanvas","revision":"...","points":[{"x":10,"y":50},{"x":50,"y":20},{"x":90,"y":50}],"curve":"catmull-rom|bezier|linear","pressureProfile":"taper-both|taper-start|taper-end|flat","pointerType":"pen|mouse|touch","spacingPx":4,"jitter":0.15}`) — dispatches W3C `PointerEvent` kinematics (`pointerType`, `pressure`, `tiltX`/`tiltY`, `twist`). With `handle`, `points` use `0..100` handle coordinates (aligned 1:1 with `grid: "10x10"`). Use `Oasis.strokeBatch` to execute multiple strokes and interleaved `pressKey` actions in a single round-trip.
   - **Downloads:** `Oasis.setDownloadBehavior` (`{"behavior":"allow","downloadPath":"/abs/path/downloads"}`) and `Oasis.listDownloads` (`{"waitForPending":true}`) capture `<a download>` (`blob:`, `data:`, `http(s):`) and `Content-Disposition: attachment` downloads to disk.
   - **History:** `Oasis.back` / `Oasis.forward`.
5. **Observe compact deltas when needed:** `Oasis.diffSpatialScene` with `{"sinceRevision":"..."}` (useful after `Oasis.pressKey`, `Oasis.drag`, `Input.insertText`, or async page updates).
6. **Use surgical viewport images only when pixels matter (charts, maps, photos, SVGs, canvases, visual QA):**
   `Oasis.captureViewportImage` with `{"handle":"@e14","revision":"...","padding":8}` (or `{"rect":{"x":0,"y":0,"width":600,"height":400}}`) renders **only that cropped region** from VMPrint into a small PNG. Pass `"grid":"10x10"` (and optional `"scale":0.5`) to composite a translucent `0..100` coordinate grid and edge labels onto the PNG (defaults `padding: 0` on a `handle` so `0..100` maps 1:1 to `Oasis.stroke` handle coordinates without mutating page state). Standard `Page.captureScreenshot` (with optional `clip`) is also available.

## 4. Scripting & Reliability Best Practices

- **Prefer `Oasis.findInScene` (or `includeSnapshot: true`) over regexing SDL text:** Dynamic flags like `focused`, `bg:#...`, `z:front`, or `clipped` appear inline between `[x,y wxh]` and `"Name"`, so raw line regexes break when focus or style changes. Use `Oasis.findInScene` for programmatic handle lookup.
- **Stationary handles survive background ticks:** Animations, timers, ad sidebars, and canvas redraws advance the page revision without invalidating stationary handles (Oasis retains 48 recent revisions on the same page generation). If a target is removed, navigated away, moved/resized by >24px, or its control value/text changed, Oasis fails closed with `stale-revision` — re-observe or check the latest `diff` and retry with the fresh handle.
- **Respect `occluded` and `overlaps:`:** If a target is marked `occluded`, a cookie banner, modal, dropdown, or toast is in front of it; dismiss or interact with the `z:top-layer` / `z:front` element first.
- **Subtree zoom for truncated dialogs/panels:** When `truncatedNodeCount > 0`, call `Oasis.observeSpatialScene` with `{"mode":"subtree","handle":"@eContainer"}` to inspect that panel at full detail.
- **Recovery & cleanup:** `Page.reload` and `Page.navigate` recover cleanly even if a page's presentation became unavailable. Always stop any background `oasis serve` process when your task finishes.

## 5. Supported CDP 1.3 Scope

- **Native `Oasis.*` domain (22 methods):** `observeSpatialScene`, `diffSpatialScene`, `findInScene`, `resolveSceneHandle`, `clickHandle`, `clickPoint`, `selectOption`, `hoverHandle`, `drag`, `stroke`, `strokeBatch`, `pressKey`, `typeIntoHandle`, `fillForm`, `setInputFiles`, `setDownloadBehavior`, `listDownloads`, `scroll`, `scrollToHandle`, `captureViewportImage`, `back`, `forward`.
- **Standard domains:** `Browser` (`getVersion`, `setDownloadBehavior`), `Target` (`getBrowserContexts`, `getTargets`, `setDiscoverTargets`, `attachToTarget`, `detachFromTarget`), `Network` (`enable`, `disable`, `getCookies`, `setCookie`, `deleteCookies`, `clearBrowserCookies`), `Fetch` (`enable`, `disable`, `requestPaused`, `continueRequest`, `failRequest`, `fulfillRequest`), `Page` (`enable`, `disable`, `navigate`, `reload`, `getFrameTree`, `captureScreenshot`, `printToPDF`), `Input` (`dispatchMouseEvent` with pen kinematics, `dispatchKeyEvent`, `insertText`), `Emulation` (`setDeviceMetricsOverride`).
- **SSRF protection:** `oasis serve` and `Oasis.launch()` deny private-network / loopback / RFC1918 / cloud-metadata egress by default using DNS-rebinding-safe pinned-IP connections (pass `--allow-private-network` or `allowPrivateNetwork: true` to opt out).
- `Runtime.*` and `DOM.*` are intentionally not exposed on the default `oasis serve` adapter (`-32601`); install optional `@oasiswww/playwright` (`npx oasis serve --playwright`) when full Playwright `Runtime.*`/`DOM.*` CDP support is needed.
- Full specification: https://www.oasiswww.com/spatial/protocol/
