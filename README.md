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
  <a href="https://www.oasiswww.com/guide/">Developer Guide</a> ·
  <a href="https://www.oasiswww.com/security/">Security &amp; Passport Office</a> ·
  <a href="https://www.oasiswww.com/gallery/">1:1 Chrome Gallery</a> ·
  <a href="https://www.oasiswww.com/live-web/">1,300+ Web Directory</a> ·
  <a href="https://www.oasiswww.com/downloads/">Downloads &amp; Whitepapers</a>
</p>

---

> **About this repository:** This is the official public **issues, discussions, examples, and AI skills hub** for [`@oasiswww/browser`](https://www.npmjs.com/package/@oasiswww/browser) and [`@oasiswww/playwright`](https://www.npmjs.com/package/@oasiswww/playwright). Oasis is currently distributed as a **free Pre-1.0 closed-source preview** (free for everyone during `0.x` — see [`LICENSE`](./LICENSE)). Star this repo to follow releases, report rendering or platform bugs, or submit websites to test!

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
# Emit deterministic vector PDFs directly from HTML, live URLs, or CSS @keyframes
npx @oasiswww/browser print https://en.wikipedia.org/wiki/Desktop_publishing -o wiki.pdf

# Start the built-in 24-tool MCP server (Cursor, Codex, Antigravity, etc.)
npx @oasiswww/browser mcp

# Start a loopback CDP 1.3 server with all 22 Oasis.* spatial & pen methods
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

## Verified Numbers (Pre-Alpha)

- **Standards & live Web:** **41,012 / 54,100** strict WPT passes (`81.08%` pixel-verified reftests), **96/100** Acid3, **141/141** Standards Atlas footholds, **1,295+** live HTTPS sites ([Web Directory](https://www.oasiswww.com/live-web/)), and **36** side-by-side Chrome 1:1 specimens ([Gallery](https://www.oasiswww.com/gallery/)).
- **Physical memory vs. Chrome 159 (`1280×800` full render, macOS `phys_footprint`):** **241.1 MB** avg vs. Chrome’s **271.0 MB** (`−11.1%`). Headless mode cuts CPU **89×–195×** on animated pages.
- **Footprint:** **~7.5 MB** first-time macOS wire (`27.5 MB` uncompressed / `5.80 MB` Brotli) vs. Chrome’s `2,375.9 MB` (`~86×` smaller).
- **Current Pre-Alpha limits:** Not a full Chrome replacement yet — no video/audio codecs, WebGL, WebRTC, or DRM yet; macOS is Apple Silicon (`arm64`) only for now; Linux renders inline in the terminal (Kitty/Sixel/ANSI) rather than a desktop window.

---

## What’s Inside This Repo

- [`examples/`](./examples/) — **6 runnable TypeScript examples** (vector PDFs, OG/chart PNGs, no-API portal subroutine, fail-closed SDL, zero-screenshot AI agent, and zero-polling reactive `Oasis.run()`).
- [`skills/`](./skills/) — Drop-in plain-text AI agent skills ([`oasis-browser/SKILL.md`](./skills/oasis-browser/SKILL.md) and [`oasis-photopea/SKILL.md`](./skills/oasis-photopea/SKILL.md)).
- [`SECURITY.md`](./SECURITY.md) — Architectural security model (host OS confinement vs. Oasis web authority & Passport Office) and private vulnerability disclosure.
- [Issues](https://github.com/oasiswww/browser/issues) — Report a bug, request a Web API/platform, or submit a website for the [Oasis Web Directory](https://www.oasiswww.com/live-web/).
- [Discussions](https://github.com/oasiswww/browser/discussions) — Architecture Q&A, benchmarks, showcase projects, and feedback.

## License

Oasis is free (`$0`) for everyone during Pre-1.0 (`0.x`) under the **Oasis Pre-1.0 Free Preview License** (PolyForm Free Trial / JetBrains EAP pattern — closed-source binary). See [`LICENSE`](./LICENSE) or https://www.oasiswww.com/license/ for full terms. Patent pending (six U.S. Provisional Applications: `64/012,540`; `64/045,067`; `64/099,276`; `64/222,265`; `64/235,318`; `64/235,337` — see https://www.oasiswww.com/patents/).
