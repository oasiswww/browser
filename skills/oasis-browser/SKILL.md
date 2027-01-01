---
name: oasis-browser
description: Pilot the Oasis browser over its loopback CDP server using VMPrint visual spatial scenes and surgical viewport images. Use when navigating, inspecting, or interacting with any web page or web app through Oasis.
---

# Piloting Oasis via Spatial Scene CDP (SDL)

Oasis is a visual-first browser powered by VMPrint. Instead of scraping blind DOM trees or taking full-screen screenshots on every step, Oasis settles the visual world first and exposes **what is actually rendered on screen** as a compact, deterministic Spatial Scene Description Language (SDL) sketch — paired with surgical viewport-cropped PNG capture only when opaque pixels (canvases, icons, charts, photos, visual QA) actually matter.

## 1. Launching & Talking to Oasis

Start headless Oasis with its loopback CDP server (`127.0.0.1` only):

```sh
# Quickest way to start on a URL (defaults to --headless and --port=9222):
npm run oasis -- serve https://example.com --port=9229 --viewport=1280x800

# Persist localStorage, IndexedDB, cookies, and ./vfs/ across runs
# (Oasis defaults to an ephemeral profile unless --profile-dir / --cwd is passed):
npm run oasis -- serve https://example.com --port=9229 --profile-dir=/abs/path/to/profile

# Configure downloads or cookies independently:
npm run oasis -- --headless --remote-debugging-port=9229 \
  --downloads-dir=/abs/path/to/downloads \
  --cookies-file=/abs/path/to/cookies.json
```

Send any CDP command using the bundled helper:

```sh
node scripts/oasis-cdp-client.mjs 9229 <Method> '<json-params>'
```

- `--sketch` prints only the `sketch` or `text` field directly (cleanest for reading).
- `--diff` prints only the compact `diff` field (ideal with `Oasis.scroll`, `Oasis.diffSpatialScene`, or actions with `"includeDiff":true`).
- `--save-png /abs/path/to/crop.png` with `Oasis.captureViewportImage` or `Page.captureScreenshot` writes the decoded PNG to disk and prints metadata (`width`, `height`, `rect`, `byteLength`).

## 2. Reading a Spatial Scene Sketch (SDL)

Example output from `Oasis.observeSpatialScene` (`detail: "full"`, the default):

```text
SCENE 100x100 mode=viewport url="https://example.com" title="Example" rev=g1:s42:w2:g2:p1:v0:c3:f viewport=1280x800 scroll=0,0 doc=1280x2400
rect=[x,y wxh] 0..100 visual units; @eN=handle; muted/color/bg/border/bold=visual cues; z:front/z:top-layer=overlay
FOCUS @e8
HEADER @e2 [0,0 100x8] bg:#ff6600
  LINK @e3 [8,2 10x3] bold "Home" href="/"
MAIN @e5 [8,10 84x90] clipped
  TEXT @e6 [10,12 70x4] muted "Secondary or grayed-out text"
  LINK @e7 [10,18 20x2] color:#3c963c "profile" href="/u/profile"
  INPUT @e8 [10,24 25x4] focused "Search" val="oasis"
  SELECT @e9 [10,30 20x4] "Region" val="US" options=["US","EU","APAC"]
  BUTTON @e10 [38,30 4x4] bg:#1a2b4c border:#334155 contextmenu
  CANVAS @e11 [10,40 80x45] clickable dblclick
MODAL @e20 [25,20 50x40] z:top-layer "Confirm?"
  overlaps: @e5, @e6, @e7
OFFSCREEN below: SECTION "Pricing", FOOTER
ORDER logical=HEADER(@e2)>MAIN(@e5)>NAV(@e12) visual-reading=HEADER(@e2)>NAV(@e12)>MAIN(@e5)
```

- **`[x,y wxh]`**: Integer coordinates normalized to `0..100` in the current aperture (`viewport`, `document`, or `subtree`). `x` increases left→right (nesting/indentation is directly visible), `y` increases top→bottom.
- **`detail` tiers**:
  - `"full"` (default): Full `100x100` spatial coordinates, visual cues, and overlap truth. Use this for unfamiliar desktop/canvas UIs, dense dialogs, or layout reasoning.
  - `"compact"`: Drops legend, coordinates, and structural wrappers while keeping `@eN` handles, state flags, and content. Ideal for reading and standard web forms.
  - `"interactive"`: Actionable controls, affordance-bearing surfaces (`clickable`/`dblclick`/`contextmenu`), dialogs, and alerts only.
- **`@eN`**: Stable per-element handle within the current page generation for clicking, typing, scrolling to, zooming into, or capturing a cropped PNG of that exact node. Handles keep their `@eN` ID across DOM mutations/toolbar swaps and are never silently reassigned to a different element. Always pass `revision` when acting.
- **Visual cues** (emitted only when non-default): `bg:#rrggbb`, `border:#rrggbb`, `muted`, `color:#rrggbb`, `bold`, `size:Npx`. Custom `<div>`/`<span>` controls with `cursor: pointer`, `tabindex`, or `click`/`mousedown`/`pointerdown` listeners (including color swatches, icon buttons, and custom menu items) are promoted directly to `BUTTON`.
- **Interaction affordances**: `clickable` (on interactive `CANVAS`/`IMG`/`SVG`/items), `dblclick`, and `contextmenu` (right-click sub-menus/tools) are emitted directly when listeners or pointer cues are present.
- **Focus truth**: `FOCUS @eN` marks visible focus; when a canvas or rich-text web app focuses an offscreen/hidden text sink (`<textarea>` / `<input>`), SDL emits `FOCUS (hidden TEXTAREA ...)` and reports focus transitions in inline diffs so you know immediately when text-input mode is entered or lost.
- **Browser-truth flags**: `z:top-layer` / `z:front` + `overlaps:` (overlays covering earlier nodes), `occluded` (covered by a front layer — dismiss or interact with the overlay first), `clipped`, `scrollable(y:cur/max)`, `focused`, `disabled`, `checked`/`unchecked`, `pressed=true|false|mixed`, `selected`, `expanded`/`collapsed`, `open`, `required`, `readonly`, `val="..."`, `placeholder="..."`, `options=[...]` (`<select>` choices), `href="..."` (same-origin links are compacted relative to `url`; cross-origin links stay absolute).
- **Priority overlays under tight budgets**: If a dense viewport exceeds `maxBytes`, SDL preserves active `MODAL`/`DIALOG`/`z:top-layer`/`z:front` overlays and the focused control in a `PRIORITY OVERLAYS / FOCUS` block rather than dropping them behind background chrome.
- **`OFFSCREEN`**: Summarizes landmarks and headings outside the current viewport so you know where to scroll.
- **`ORDER`**: Emitted only when DOM logical order diverges from visual reading order.

## 3. Recommended Universal Agent Loop

1. **Navigate:**
   `Page.navigate` with `{"url":"https://..."}`
2. **Observe viewport first (default eye):**
   `Oasis.observeSpatialScene` with `{"mode":"viewport"}` → returns the compact `100x100` sketch, `@eN` handles, `revision`, and `OFFSCREEN` summary.
3. **Explore tall or dense pages cheaply (without dumping the whole document):**
   - **Find by text or control kind anywhere on the page:** `Oasis.findInScene` with `{"query":"pricing"}` (ranks `HEADING`/`SECTION` matches ahead of nav `LINK`s by default; pass `"kind":"BUTTON"` / `"INPUT"` / `"LINK"` to filter explicitly) → returns structured matches (`handle`, `kind`, `name`, `rect`, `scrollTargetY`, `revision`).
   - **Jump directly to a match:** `Oasis.scrollToHandle` with `{"handle":"@e42","revision":"..."}` → scrolls into view and returns the new viewport sketch in one call.
   - **Peek without scrolling:** `Oasis.observeSpatialScene` with `{"mode":"viewport","camera":{"x":0,"y":1200,"width":1280,"height":800}}`.
   - **Zoom into a card, table, dialog, or panel (untruncated text):** `Oasis.observeSpatialScene` with `{"mode":"subtree","handle":"@e14"}`.
   - **Manual scroll:** `Oasis.scroll` with `{"deltaY":600}` or `{"y":0}` → scrolls and directly returns both the new viewport `sketch` and a compact `diff` in one call.
4. **Act via handles (pass `revision` + `"includeDiff":true` to save round-trips):**
   - **Click controls / menus / links:** `Oasis.clickHandle` (`{"handle":"@e7","revision":"...","button":"left|right","clickCount":1,"modifiers":["Shift"],"ratioX":0.5,"ratioY":0.5,"includeDiff":true}`) — performs standard W3C pointer move → press → release, supports right-click (`contextmenu`), double-click (`dblclick`), modifiers, and sub-box `ratioX`/`ratioY` or `offsetX`/`offsetY`. Returns inline `diff` / `sketch` when requested and `downloads: [...]` automatically if the click triggered any downloads.
   - **Click exact coordinates (canvases, maps, custom widgets):** `Oasis.clickPoint` (`{"x":420,"y":300,"coordinateSpace":"viewport|document","button":"left|right","clickCount":1,"modifiers":[],"includeDiff":true}`, or pass `"handle":"@eCanvas"` to use `0..100` normalized handle coordinates matching `grid: "10x10"`).
   - **Select `<select>` options:** `Oasis.selectOption` (`{"handle":"@e9","label":"EU","revision":"...","includeDiff":true}` or `"value"` / `"index"`) — selects via authentic trusted keyboard selection and returns an optional inline `diff`.
   - **Hover menus / tooltips:** `Oasis.hoverHandle` (`{"handle":"@e7","revision":"..."}`) — returns effective CSS `cursor` plus the updated `sketch` and compact `diff`. If a menu highlights on hover without opening a submenu, click it instead (`Oasis.clickHandle` with `"includeDiff":true`).
   - **Fill forms in one round-trip:** `Oasis.fillForm` (`{"fields":[{"handle":"@e8","text":"123 Main St","clear":true},{"handle":"@e9","text":"San Francisco","clear":true}],"revision":"...","submit":false,"includeDiff":true}`) — resolves all handles upfront against one `revision`.
   - **Type into a single input:** `Oasis.typeIntoHandle` (`{"handle":"@e8","text":"query","revision":"...","clear":true,"keystrokes":false,"submit":true,"includeDiff":true}`) — set `"keystrokes":true` for JS widgets that depend on per-character `keydown`/`keyup` events (clears via `Meta+a` + `Backspace`).
   - **Type into canvas / hidden-focus editors:** Watch `FOCUS (hidden TEXTAREA ...)` in the inline diff after activating text mode, insert text via `Oasis.insertText` (`{"text":"...","includeDiff":true}` — returns `revision` + inline `diff` confirmation, unlike raw `Input.insertText`), and commit with the visible confirm control or `Oasis.pressKey` (`Enter` / `Meta+Enter` with `"includeDiff":true`).
   - **Keyboard shortcuts & modal navigation:** `Oasis.pressKey` (`{"key":"Escape","includeDiff":true}` or `{"key":"Meta+k"}` or `{"key":"Enter","handle":"@e10","revision":"...","includeDiff":true}`) — supports `Tab`, `Escape`, `Enter`, arrows, and chorded modifiers (`Meta+a`, `Control+Shift+Z`).
   - **Upload files:** `Oasis.setInputFiles` (`{"handle":"@e10","files":["/abs/path/doc.pdf"],"revision":"..."}`) — attaches local files to `<input type="file">` and dispatches trusted `input`/`change` events.
   - **Drag sliders, Kanban cards, or canvas shapes:** `Oasis.drag` (`{"fromHandle":"@e10","toHandle":"@e12","steps":8,"modifiers":["Shift"],"revision":"...","includeDiff":true}`, `{"handle":"@eCanvas","from":{"x":20,"y":35},"to":{"x":45,"y":60},"steps":8,"modifiers":["Shift"],"revision":"...","includeDiff":true}` in `0..100` handle coordinates matching `grid: "10x10"`, or raw `from`/`to`/`path` in `viewport`/`document` CSS px). If a handle-scoped drag/click starts under a foreground sidebar or modal, Oasis reports `occludedAtStart` / `occludedBy` in the response.
   - **Downloads:** `Oasis.setDownloadBehavior` (`{"behavior":"allow","downloadPath":"/abs/path/downloads"}`) and `Oasis.listDownloads` (`{"waitForPending":true}`) capture `<a download>` (`blob:`, `data:`, `http(s):`) and `Content-Disposition: attachment` downloads to disk.
   - **History:** `Oasis.back` / `Oasis.forward`.
5. **Observe compact deltas when needed:**
   `Oasis.diffSpatialScene` with `{"sinceRevision":"..."}` (useful after `Oasis.pressKey`, `Oasis.drag`, `Input.insertText`, or async page updates).
6. **Use surgical viewport images whenever opaque pixels matter (canvases, unlabelled icons/composite swatches, charts, maps, visual QA):**
   - Do not guess what is drawn inside an unlabelled `CANVAS`, `SVG`, or icon-only `BUTTON` — crop **only that handle** with `Oasis.captureViewportImage` (`{"handle":"@e14","revision":"...","padding":4}`), inspect the tiny PNG once, and then continue piloting in SDL.
   - For canvas drawing/painting/whiteboard apps, pair SDL UI control with a **coarse-to-fine visual-motor loop**:
     - Execute multi-stroke passes and interleaved hotkeys in one round-trip via `Oasis.stroke` / `Oasis.strokeBatch` (`{"handle":"@eCanvas","revision":"...","includeDiff":true,"defaults":{"pointerType":"pen","curve":"catmull-rom","pressureProfile":"taper-both","spacingPx":6,"jitter":0.1},"actions":[{"type":"pressKey","key":"[","repeat":2},{"type":"stroke","points":[{"x":15,"y":35},{"x":50,"y":28},{"x":85,"y":36}]}]}` — with `handle`, `points` use `0..100` handle coordinates; `"type":"pressKey"` or `"type":"key"` both dispatch hotkeys).
     - After a major visual pass, capture a compact gridded canvas crop (`{"handle":"@eCanvas","revision":"...","grid":"10x10","scale":0.5}`) — `grid: "10x10"` defaults `padding` to `0` on a `handle` so the `0..100` grid labels map **1:1** to `Oasis.stroke` / `Oasis.strokeBatch` coordinates without mutating page state.

## 4. Scripting & Reliability Best Practices

- **Prefer `Oasis.findInScene` (or `includeSnapshot: true`) over regexing SDL text:** Dynamic flags like `focused`, `bg:#...`, `border:#...`, `z:front`, or `clickable` appear inline between `[x,y wxh]` and `"Name"`, so raw line regexes break when focus or style changes. Use `Oasis.findInScene` for programmatic handle lookup.
- **Stationary handles survive background ticks:** Animations, timers, ad sidebars, and canvas redraws advance the page revision without invalidating stationary handles (Oasis retains recent revisions on the same page generation). If a target is removed, navigated away, moved/resized by >24px, or its control value/text changed, Oasis fails closed with `stale-revision` — re-observe or check the latest `diff` and retry with the fresh handle.
- **Respect `occluded` and `overlaps:`:** If a target is marked `occluded`, a cookie banner, modal, dropdown, or toast is in front of it; dismiss or interact with the `z:top-layer` / `z:front` element first.
- **Subtree zoom for truncated dialogs/panels:** When `truncatedNodeCount > 0` or a modal is dense, call `Oasis.observeSpatialScene` with `{"mode":"subtree","handle":"@eContainer"}` to inspect that panel at full detail.
- **Recovery & cleanup:** `Page.reload` and `Page.navigate` recover cleanly even if a page's presentation became unavailable. Always stop any background `oasis serve` process when your task finishes.

## 5. Current CDP Scope

Supported domains:
- **`Oasis`**: `observeSpatialScene`, `getMarkdown`, `diffSpatialScene`, `findInScene`, `resolveSceneHandle`, `clickHandle`, `clickPoint`, `selectOption`, `hoverHandle`, `drag`, `stroke`, `strokeBatch`, `pressKey`, `insertText`, `typeIntoHandle`, `fillForm`, `setInputFiles`, `setDownloadBehavior`, `listDownloads`, `scroll`, `scrollToHandle`, `captureViewportImage`, `back`, `forward`
- **`Page`**: `enable`, `disable`, `navigate`, `reload`, `getFrameTree`, `captureScreenshot`, `printToPDF`
- **`Input`**: `dispatchMouseEvent` (with optional `pointerType`/`pressure`/`tiltX`/`tiltY`/`twist`), `dispatchKeyEvent`, `insertText`
- **`Network`**: `enable`, `disable`, `getCookies`, `setCookie`, `deleteCookies`, `clearBrowserCookies`
- **`Fetch`**: `enable`, `disable`, `continueRequest`, `failRequest`, `fulfillRequest`
- **`Emulation`**: `setDeviceMetricsOverride`
- **`Browser`**: `getVersion`, `setDownloadBehavior`
- **`Target`**: `getBrowserContexts`, `getTargets`, `setDiscoverTargets`, `attachToTarget`, `detachFromTarget`

`Runtime.*` and `DOM.*` are intentionally not exposed on this adapter (`-32601`).
