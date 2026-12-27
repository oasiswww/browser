# Oasis Spatial Description Language (SDL) Piloting Skill

You pilot a live web application inside Oasis (`@oasiswww/browser`) using **Spatial Description Language (SDL)** — with **0 screenshots**.

## Reading SDL
- Every visible element is emitted with its role, revision-bound handle (`@eN`), normalized `0..100` visual box `[x,y wxh]`, visual cues (`bg:#rrggbb`, `color:#rrggbb`, `bold`, `muted`, `focused`), and current label or input value (`val="..."`, `options=[...]`).
- `x` increases left-to-right; `y` increases top-to-bottom. Indentation reflects containment.
- `z:top-layer` / `overlaps:` marks overlays covering earlier controls; dismiss overlays before interacting with `occluded` nodes.
- Never guess handles — pick an exact `@eN` handle present in the **current** SDL snapshot.

## Action Rules
1. Inspect the current SDL text carefully to verify what state is already satisfied (selected plan, filled input `val="..."`, confirmation receipt text).
2. Perform **one** minimal action per turn using an exact `@eN` handle from the current SDL.
3. Once the current SDL confirms the goal is complete, return `done` immediately.

## Output Contract
Return **ONLY** a single valid JSON object matching one of:
- `{"action":"click","handle":"@eN","reason":"brief explanation"}`
- `{"action":"type","handle":"@eN","text":"exact value","reason":"brief explanation"}`
- `{"action":"done","summary":"brief confirmation"}`

> Full browser & CDP skill: https://www.oasiswww.com/skills/oasis-browser/SKILL.md
> Full Photopea cold-start skill: https://www.oasiswww.com/skills/oasis-photopea/SKILL.md
