<p align="center">
  <a href="https://www.oasiswww.com/">
    <img src="./assets/banner.webp" width="729" alt="Oasis — Clark the cat and a mermaid relaxing in the desert">
  </a>
</p>

<h1 align="center">Oasis (Pre-Alpha)</h1>

<p align="center">
  <strong>The world’s first browser engine built in JavaScript. Made for JavaScript.</strong><br>
  Zero Chromium. Zero WebKit. Zero Gecko. ~7.5 MB across 5 native platforms.
</p>

<p align="center">
  <a href="https://www.oasiswww.com/">Website</a> ·
  <a href="https://www.oasiswww.com/start/">Get Started</a> ·
  <a href="https://www.oasiswww.com/for-agents/"><strong>Hand This to Your AI (<code>/llms.txt</code>)</strong></a> ·
  <a href="https://www.oasiswww.com/guide/">Developer Guide</a> ·
  <a href="https://www.oasiswww.com/spatial/excalidraw/">Excalidraw Zero-Skill Video</a> ·
  <a href="https://www.oasiswww.com/security/">Security &amp; Passport Office</a> ·
  <a href="https://www.oasiswww.com/changelog/">Updates &amp; News</a>
</p>

---

> **About this repository:** This is the official public **issues, discussions, examples, and AI skills hub** for [`@oasiswww/browser`](https://www.npmjs.com/package/@oasiswww/browser) and [`@oasiswww/playwright`](https://www.npmjs.com/package/@oasiswww/playwright). Oasis is currently distributed as a **free Pre-1.0 closed-source preview** (free `$0` for everyone during `0.x` — see [`LICENSE`](./LICENSE)); its underlying layout engine, [VMPrint](https://github.com/cosmiciron/vmprint), is open source. Star this repo to follow releases, report rendering or platform bugs, or submit websites to test!
>
> **Evaluating with an AI coding agent?** Point Cursor, Codex, Antigravity, or any LLM straight at **[`oasiswww.com/for-agents/`](https://www.oasiswww.com/for-agents/)** (or pure Markdown **[`oasiswww.com/llms.txt`](https://www.oasiswww.com/llms.txt)**) for a single-read technical briefing, decision matrix, honest limits, copy-paste code recipes, and 30-second self-verification commands.

## Quick Start (Node.js 22 / 24 / 26)

Launch the interactive Oasis browser (zero install, zero Chromium download):

```sh
npx @oasiswww/browser
```

Or embed Oasis directly in your Node.js / TypeScript application:

```sh
npm install @oasiswww/browser
```

```ts
import * as Oasis from '@oasiswww/browser'

// Zero-polling reactive Web programming (zero Node flags)
const titles = await Oasis.run('https://example.com', {
  elements: {
    MODAL: (m) => m.element('Close')?.click(),
    'BUTTON:Download': (btn) => btn.click(),
    'css:[data-testid="promo"]': { onAppear: (el) => el.element('Dismiss')?.click() },
  },
  onReady(page) {
    page.done(page.elements('HEADING').map((h) => h.text))
  },
})
```

### Other Built-In Entry Points

```sh
# 3-tier AI observation: layout-filtered Markdown, ultra-lean Compact/Interactive SDL, or full 100x100 visual SDL
npx @oasiswww/browser fetch https://www.oasiswww.com --dump=markdown --selector="main"
npx @oasiswww/browser fetch https://news.ycombinator.com --interactive
npx @oasiswww/browser fetch https://news.ycombinator.com

# Emit deterministic vector PDFs (paginated collapsed-border tables, @page :first, custom trims, R2L books, @keyframes decks)
npx @oasiswww/browser print https://en.wikipedia.org/wiki/Desktop_publishing -o wiki.pdf --preset=report --format=A4
npx @oasiswww/browser print book.html -o book.pdf --preset=report --format=92mmx192mm --direction=r2l --no-margins

# Start the built-in 25-tool MCP server (Cursor, Codex, Antigravity, etc.)
npx @oasiswww/browser mcp

# Start a loopback CDP 1.3 server with all 24 Oasis.* spatial, Markdown & pen methods
npx @oasiswww/browser serve --port=9222

# Launch with the experimental out-of-process Passport Office (revocable cookie & HTTP authority)
npx @oasiswww/browser passport https://example.org/

# Optional 25 KB drop-in Playwright bridge (keep unmodified playwright-core scripts)
npm install @oasiswww/browser @oasiswww/playwright playwright-core
```

---

## Five Native Platforms, One `npx` Command

Oasis puts the entire Web Platform in portable JavaScript + a **1.01 MB** (Brotli) spatiotemporal physics layout engine (**VMPrint**) behind thin stateless native appliances — zero HarfBuzz, Skia, Cairo, `libcurl`, or `apt-get`:

| Platform | npm Package (auto-selected) | Native Stack | Mode |
| --- | --- | --- | --- |
| **macOS Apple Silicon** | `@oasiswww/browser-darwin-arm64` | Metal · IOSurface · CoreText · URLSession | Interactive GPU viewer (`show`/`hide`) + headless |
| **Windows x64** | `@oasiswww/browser-win32-x64` | DXGI / D3D11 · DirectWrite · Direct2D · Rust HTTP/2 | Interactive GPU viewer (`show`/`hide`) + headless |
| **Windows ARM64** | `@oasiswww/browser-win32-arm64` | Native ARM64 DXGI / DirectWrite / Direct2D | Interactive GPU viewer + headless (verified on Snapdragon X / Surface Pro 11) |
| **Linux x64** | `@oasiswww/browser-linux-x64` | Pure-Rust `rustybuzz` · `tiny-skia` · `rustls` (`libc`-only) | Headless + inline terminal graphics (`show` / `show full` via Kitty/Sixel/ANSI) — bare `node:22-slim`, **zero `apt-get`** |
| **Linux ARM64** | `@oasiswww/browser-linux-arm64` | Pure-Rust `rustybuzz` · `tiny-skia` · `rustls` (`libc`-only) | Headless + inline terminal graphics (Kitty/Sixel/ANSI) — AWS Graviton / Docker / Pi, **zero `apt-get`** |

---

## Verified Numbers & Showcases (Pre-Alpha)

- **Standards & live Web:** **41,012 / 54,100** strict WPT passes (`81.08%` pixel-verified reftests), **96/100** Acid3, **141/141** Standards Atlas footholds, **1,300+** live HTTPS sites ([Web Directory](https://www.oasiswww.com/live-web/)), and **36** side-by-side Chrome 1:1 specimens ([Gallery](https://www.oasiswww.com/gallery/)).
- **Zero-skill AI piloting:** Verified blind with **0 site-specific skills** and **0 pilot screenshots** on live [Excalidraw](https://www.oasiswww.com/spatial/excalidraw/) (6-node dashed-VPC diagram, generation-stable `canvas=@e50` locked across 96 CDP calls) and [Photopea](https://www.oasiswww.com/spatial/photopea/) (**2.7×–57×** fewer tokens than ARIA+Vision / DOM+Vision).
- **Desktop-publishing vector PDFs:** Single-pass **459-page** traditional vertical Chinese book in **11.73 s** (`7.4 MB`, native `/Direction /R2L`), plus automatic multi-page `border-collapse` table pagination with repeating `<thead>`/`<tfoot>` ([4-page A4 quotation sample](https://www.oasiswww.com/changelog/#prealpha-30)).
- **Physical memory vs. Chrome 159 (`1280×800` full render, macOS `phys_footprint`):** **241.1 MB** avg vs. Chrome’s **271.0 MB** (`−11.1%`). Headless mode cuts CPU **89×–195×** on animated pages.
- **Footprint:** **~7.5 MB** first-time macOS wire (`27.5 MB` uncompressed / `5.80 MB` Brotli) vs. Chrome’s `2,375.9 MB` (`~86×` smaller).
- **Current Pre-Alpha limits:** Comfortable for pages, PDFs & agents, but far slower than Chrome’s C++ engine on heavy web apps (this is pure JS; a native Rust core is underway). No video/audio codecs, WebGL, WebRTC, or DRM yet; macOS is Apple Silicon (`arm64`) only for now; Linux renders inline in the terminal (Kitty/Sixel/ANSI) rather than a desktop window.

---

## What’s Inside This Repo

- [`examples/`](./examples/) — **6 runnable TypeScript examples** (vector PDFs, OG/chart PNGs, no-API portal subroutine, fail-closed SDL, zero-screenshot AI agent, and zero-polling reactive `Oasis.run()`).
- [`skills/oasis-browser/SKILL.md`](./skills/oasis-browser/SKILL.md) — **Single universal AI agent skill** covering full/compact/interactive SDL, layout-filtered Markdown, generation-stable `@eN` handles, `0..100` handle coordinates, `Oasis.insertText`, fail-closed `strictRevision`, and surgical `10×10` crops *(supersedes the archived [`oasis-photopea/SKILL.md`](./skills/oasis-photopea/SKILL.md))*.
- [`SECURITY.md`](./SECURITY.md) — Architectural security model (host OS confinement vs. Oasis web authority & Passport Office) and private vulnerability disclosure.
- [Issues](https://github.com/oasiswww/browser/issues) — Report a bug, request a Web API/platform, or submit a website for the [Oasis Web Directory](https://www.oasiswww.com/live-web/).
- [Discussions](https://github.com/oasiswww/browser/discussions) — Architecture Q&A, benchmarks, showcase projects, and feedback.

## License

Oasis is free (`$0`) for everyone during Pre-1.0 (`0.x`) under the **Oasis Pre-1.0 Free Preview License** (PolyForm Free Trial / JetBrains EAP pattern — closed-source binary; commercial licensing for hosted AI infrastructure & agencies post-1.0). The underlying layout engine **[VMPrint](https://github.com/cosmiciron/vmprint)** is open source. See [`LICENSE`](./LICENSE) or https://www.oasiswww.com/license/ for full terms. Patent pending (six U.S. Provisional Applications: `64/012,540`; `64/045,067`; `64/099,276`; `64/222,265`; `64/235,318`; `64/235,337` — see https://www.oasiswww.com/patents/).
