# Oasis TypeScript Examples (`@oasiswww/browser`)

Six self-contained, zero-Chromium TypeScript examples showing Oasis running directly inside Node.js 22 / 24 / 26.

## Quick Start

```sh
npm install
npm run pdf      # 01: HTML/CSS -> A4 vector PDF (invoice-1042.pdf)
npm run png      # 02: CSS Grid/SVG dashboard -> retina PNG + surgical @eN handle crop
npm run portal   # 03: Legacy no-API portal -> fillForm + setInputFiles + download capture
npm run sdl      # 04: Fail-closed SDL loop -> stale-revision refusal + diffSpatialScene
npm run ai       # 05: Zero-screenshot AI agent driven by ./SDL-SKILL.md + SDL (set GEMINI_API_KEY or OPENAI_API_KEY, or run built-in demo mode)
npm run reactive # 06: Zero-polling reactive Oasis.run() with orthogonal modal dismissal & css: watchers
```

All outputs are written to `./out/`.

## Notes

- Requires **Node.js >= 22.12.0** (Node 22 LTS, 24 LTS, or 26) across all 5 native platforms: **macOS (Apple Silicon)**, **Windows (x64 & ARM64)**, and **Headless Linux (x64 & ARM64, zero `apt-get`)**.
- Zero `--experimental-vm-modules` flag required: `@oasiswww/browser` works out of the box with plain `node` (the `npm run` scripts only pass `--experimental-strip-types` for Node 22 TypeScript compatibility).
- Want to watch any example live in Oasis's native GPU viewer? Set `OASIS_SHOW=1` (e.g. `OASIS_SHOW=1 npm run ai`).
- `05-ai-agent-sdl.ts` loads **`./SDL-SKILL.md`** directly as its LLM system prompt. Full agent skills for CDP & Photopea are available at https://www.oasiswww.com/start/#skills.
- For `npm run ai`, optional overrides: `GEMINI_MODEL` (default `gemini-2.5-flash`), `OPENAI_MODEL` (default `gpt-4.1-mini`), `OPENAI_BASE_URL` (for Ollama / vLLM / OpenAI-compatible endpoints).
