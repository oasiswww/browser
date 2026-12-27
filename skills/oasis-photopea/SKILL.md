---
name: oasis-photopea
description: Pilot Photopea (and similar complex canvas/desktop web apps) through Oasis (@oasiswww/browser) Spatial Description Language (SDL) over loopback CDP with zero pilot-required screenshots. Use when creating, editing, styling, painting, or exporting graphics in Photopea via Oasis.
---

# Piloting Photopea via Oasis SDL

Oasis settles Photopea's full UI through VMPrint and exposes menus, toolbars, modals, `<select>` options, layer thumbnails, and styled color swatches (`BUTTON bg:#rrggbb`) directly in compact SDL text — letting you execute multi-step graphic design workflows with **0 screenshots required for piloting** and tiny inline diffs on every action.

> For general Oasis SDL/CDP reference, see https://www.oasiswww.com/skills/oasis-browser/SKILL.md

## 1. Launching Oasis for Photopea

Start headless Oasis with its loopback CDP server (`127.0.0.1`), an explicit `--profile-dir`, and `--downloads-dir` for exports:

```sh
npx @oasiswww/browser serve https://www.photopea.com \
  --port=9229 \
  --profile-dir=./photopea-profile \
  --downloads-dir=./exports \
  --viewport=1280x800
```

- **Why `--profile-dir` matters**: `oasis serve` defaults to an ephemeral temp profile unless `--profile-dir` is passed explicitly. Using a persistent profile directory lets Photopea retain workspace state (including `_ppp` preferences so repeat sessions open straight into the editor).
- **Downloads**: Pass `--downloads-dir=/abs/path` at launch or call `Oasis.setDownloadBehavior` (`{"behavior":"allow","downloadPath":"/abs/path"}`) before exporting.

## 2. Economical SDL Piloting Loop

1. **Observe once** after load:
   `Oasis.observeSpatialScene` with `{"mode":"viewport"}` → returns the initial `@eN` handles and `revision`.
2. **Chain actions with inline diffs (`"includeDiff":true`)**:
   Pass `"includeDiff":true` on `Oasis.clickHandle`, `Oasis.clickPoint`, and `Oasis.selectOption` to receive added/changed/removed handles (new menus, modals, color pickers, options bars) in the **same round-trip** — no separate observe call needed.
3. **Use `Oasis.diffSpatialScene`** after `Oasis.drag`, `Oasis.pressKey`, or `Input.insertText` to see what changed in a few hundred bytes.
4. **Use `Oasis.findInScene`** (`{"query":"Drop Shadow"}`) to locate a control or menu item without re-reading the full scene.
5. **Reserve `Oasis.captureViewportImage` / `Page.captureScreenshot` for visual QA only**:
   Normal UI piloting needs **0 screenshots**. Take a surgical cropped PNG (or inspect the exported file) only to judge visual composition.

## 3. Verified Photopea Recipes & Idioms

### A. Create a New Document (`File -> New...`)
1. Click `File` (`Oasis.clickHandle` with `"includeDiff":true`), then click `New...` (`"includeDiff":true`).
2. Fill Name, Width, and Height in **one round-trip** using `Oasis.fillForm`:
   ```json
   {
     "fields": [
       {"handle": "@eName", "text": "BenchCard", "clear": true},
       {"handle": "@eWidth", "text": "800", "clear": true},
       {"handle": "@eHeight", "text": "600", "clear": true}
     ],
     "revision": "<rev>"
   }
   ```
3. Optionally select Background via `Oasis.selectOption` (`{"handle":"@eBgSelect","label":"White"}`).
4. Click `BUTTON "Create"` (`"includeDiff":true`).

### B. Fill Background or Layer (`Edit -> Fill...`)
1. Click `Edit` (`"includeDiff":true`) → click `Fill...` (`"includeDiff":true`).
2. In the Fill modal, the `<select>` already lists its options in SDL (`options=["Foreground","Background","Custom",...]`). Select `"Custom"`:
   ```json
   {"handle": "@eFillSelect", "label": "Custom", "includeDiff": true}
   ```
3. The custom color swatch appears directly in the diff as an empty styled button, e.g. `BUTTON @e10 [x,y wxh] bg:#000000`. Click it (`"includeDiff":true`) to open the **Color Picker** modal.
4. **Color Picker trap**: Photopea's Color Picker has **three** inputs labeled `"B:"` (HSB Brightness, RGB Blue, Lab b). Always target the **Hex** input (`"#:"`) via `Oasis.typeIntoHandle` (`{"handle":"@eHex","text":"1a2b4c","clear":true,"submit":true}`), or click one of the preset swatch `BUTTON bg:#rrggbb` handles directly.
5. **Confirming Color Picker**: Confirm and close with `Oasis.pressKey` (`{"key":"Enter"}`), then click `BUTTON "OK"` on the Fill modal (`"includeDiff":true`).

### C. Draw & Recolor Shapes (Rectangle Tool `U`)
1. Press `u` (`Oasis.pressKey` with `{"key":"u"}`) to activate the Rectangle tool.
2. Locate the main `CANVAS` handle's `cssRect` (from your initial snapshot or `Oasis.resolveSceneHandle`), then drag across the artboard with `Oasis.drag`:
   ```json
   {
     "from": {"x": 300, "y": 220},
     "to": {"x": 740, "y": 540},
     "steps": 10,
     "coordinateSpace": "viewport"
   }
   ```
3. **Recoloring a shape**: Double-click the shape's layer thumbnail `CANVAS` handle in the Layers panel (`Oasis.clickHandle` with `{"handle":"@eLayerThumb","clickCount":2,"includeDiff":true}`) to open its Fill Color Picker directly, set the hex (`"#:"`), and confirm with `Oasis.pressKey` (`{"key":"Enter"}`).

### D. Add & Style Text (Type Tool `T`)
1. Press `t` (`Oasis.pressKey` with `{"key":"t"}`) and call `Oasis.diffSpatialScene` to read the Type options bar handles (`Size:`, alignment, and text color swatch `BUTTON bg:#rrggbb`).
2. **Set `Size`, color, and alignment *before* clicking the canvas** — editing `Size:` *after* `clickPoint` blurs Photopea's hidden text-editing `<textarea>` and drops `Input.insertText`:
   - Set font size via `Oasis.typeIntoHandle` (`{"handle":"@eSize","text":"64","clear":true,"submit":true}`).
   - Set text color by clicking the `BUTTON bg:#...` swatch (`"includeDiff":true`) → `typeIntoHandle` `"ffffff"` on `"#:"` → `Oasis.pressKey` (`{"key":"Enter"}`).
3. Click the target spot on the canvas in **one round-trip** with `Oasis.clickPoint`:
   ```json
   {"x": 520, "y": 380, "coordinateSpace": "viewport", "includeDiff": true}
   ```
4. Immediately insert text with `Input.insertText` (`{"text":"OASIS"}`).
5. Commit by clicking `BUTTON "Confirm"` (`"includeDiff":true`) or pressing `Meta+Enter` (`Oasis.pressKey` with `{"key":"Meta+Enter"}`).

### E. Apply Layer Styles & Filters (`Layer -> Layer Style -> Drop Shadow`)
1. Click `Layer` (`"includeDiff":true`) → **click** `Layer Style` (`Oasis.clickHandle` with `"includeDiff":true`; `hoverHandle` only highlights submenus without opening them) → click `Drop Shadow` (`"includeDiff":true`).
2. Adjust parameters if desired, then click `BUTTON "OK"` (`"includeDiff":true`).

### F. Export as PNG & Verify Download (`File -> Export as -> PNG`)
1. Click `File` (`"includeDiff":true`).
2. **Click** `Export as` using `Oasis.clickHandle` (`"includeDiff":true`) to open the format submenu.
3. Click `PNG` (`"includeDiff":true`) to open Photopea's **Save for web** modal.
4. Click `BUTTON "Save"`. Oasis captures the `blob:` download automatically and returns it inline in the `clickHandle` response:
   ```json
   {
     "ok": true,
     "downloads": [{"filename": "BenchCard.png", "path": "/abs/path/to/exports/BenchCard.png", "byteLength": 16391}]
   }
   ```
   You can also query `Oasis.listDownloads` (`{"waitForPending":true}`).

## 4. Natural Drawing & Painting (Visual-Motor Loop)

For expressive digital painting and illustration, pair SDL UI control with Oasis's W3C Pen `PointerEvent` kinematics (`Oasis.stroke`, `Oasis.strokeBatch`) and gridded canvas check-ins (`Oasis.captureViewportImage` with `"grid":"10x10"`):

1. **Activate `Brush Tool (B)`**: If the `B` slot is on Pencil Tool, right-click `BUTTON "Pencil Tool (B)"` (`{"button":"right","includeDiff":true}`) and click `TEXT "Brush Tool"`.
2. **Enable Pen Pressure Dynamics (1-click in SDL)**:
   - Click `BUTTON "Stylus Pressure controls Size"` (`"includeDiff":true`) for tapered ink/calligraphy/foliage strokes.
   - Click `BUTTON "Stylus Pressure controls Opacity"` (`"includeDiff":true`) for soft painterly washes and glow blends.
   - Tune `INPUT "Opacity:"`, `INPUT "Flow:"`, `INPUT "Smooth:"`, or `SELECT "Blend Mode:"`.
3. **Brush Presets, Hotkeys & Layers**:
   - Open `BUTTON "Brush"` on the right rail for presets (`"Soft Round"`, `"Hard Round"`, `"Inking"`, `"Wet Shader Basic"`).
   - Fast hotkeys (also usable inside `Oasis.strokeBatch`): `[` / `]` (brush size), `1`–`0` (`10%`–`100%` opacity), `x` (swap Foreground/Background color).
   - Click `BUTTON "New Layer"` and choose Layer Blend Modes (`Normal`, `Multiply`, `Screen`, `Overlay`) to separate washes, glows, shadows, and ink.
4. **Coarse-to-Fine Visual-Motor Loop (`Oasis.strokeBatch` + `grid: "10x10"`)**:
   - Paint a full pass in **one round-trip** using `Oasis.strokeBatch` with `handle: "@eCanvas"` (`0..100` normalized coordinates), `curve: "catmull-rom"` / `"bezier"`, `pressureProfile: "taper-both"` / `"taper-end"` / `"flat"`, `pointerType: "pen"`, and subtle `jitter`:
     ```json
     {
       "handle": "@eCanvas",
       "revision": "<rev>",
       "defaults": {"pointerType": "pen", "curve": "catmull-rom", "pressureProfile": "taper-both", "spacingPx": 6, "jitter": 0.12},
       "actions": [
         {"type": "pressKey", "key": "5"},
         {"type": "stroke", "points": [{"x": 15, "y": 35}, {"x": 50, "y": 28}, {"x": 85, "y": 36}]},
         {"type": "pressKey", "key": "]", "repeat": 2},
         {"type": "stroke", "points": [{"x": 20, "y": 48}, {"x": 55, "y": 42}, {"x": 82, "y": 50}]}
       ]
     }
     ```
   - After each major pass, capture a **tiny surgical gridded crop** (`{"handle":"@eCanvas","revision":"<rev>","grid":"10x10","scale":0.5}`) — `0..100` grid labels map 1:1 to `Oasis.strokeBatch` handle coordinates without mutating the page.

## 5. Guardrails

- **Stationary handles survive background ad ticks**: If a target genuinely moves (>24px), mutates, or unmounts, Oasis fails closed with `stale-revision` — re-observe or read the latest `diff` and retry with the fresh handle.
- **Subtree zoom**: If a dense dialog is truncated, call `Oasis.observeSpatialScene` with `{"mode":"subtree","handle":"@eModal"}`.
- **Clean up**: Terminate your background `oasis serve` process once your export is verified.
