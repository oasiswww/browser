# Security Policy

## Architectural Security Model

**The host controls the execution environment. Oasis controls the rules of the web.**

Oasis deliberately separates **machine confinement** from **web authority**:

- **Machine confinement (OS-level sandboxing)** is left to the embedding host — containers, microVMs, OS sandboxes, network policies, and host secret management. Modern server backends and AI agent runtimes already run inside purpose-built isolation boundaries; embedding a second, conflicting OS sandbox inside a browser library is unnecessary.
- **Web authority** is what Oasis owns: origins, redirects, cookies, CORS, default-deny SSRF egress guards, fail-closed `requestPolicy` interception, and separating web credentials from disposable browser processes.

For the complete architecture, boundaries, and threat model, read the full documentation at **[oasiswww.com/security](https://www.oasiswww.com/security/)**.

### Built-In Protections Today

- **Default-deny SSRF private-network guard** (`Oasis.launch()` and `oasis serve`): blocks loopback, RFC 1918/LAN, CGNAT, link-local, and cloud-metadata (`169.254.169.254`) egress by default using DNS-rebinding-safe pinned-IP sockets and WebSocket route admission.
- **Fail-closed `requestPolicy` hook:** audit, deny, or mock (`fulfill`) navigations, redirects, subresources, iframes, workers, and WebSockets before connect.
- **Host-API-free page realms & crash-isolated pools (`Oasis.createPool()`):** page JavaScript runs inside `node:vm` realms without Node/Bun host globals (`process`, `require`, `module`, `Buffer`), and `executionMode: 'isolated'` evicts synchronous infinite loops (`while (true) {}`) and crashes via `SIGKILL` without disturbing the host Node.js process.
- **Experimental Passport Office (`0.1.0-prealpha.22+`):** opt-in out-of-process HTTP and cookie authority (`npx @oasiswww/browser passport <url>` or `import { createOffice } from '@oasiswww/browser/passport-office'`) that keeps `HttpOnly` cookies and brokered HTTP outside disposable browser processes so browser instances can crash, be discarded, and be recreated while the host retains control of the web identity.

### Explicit Limits

- Oasis does **not** provide operating-system sandboxing or per-site process isolation; `node:vm` is not a V8 escape boundary.
- When running untrusted web content, deploy Oasis inside your own OS/container/microVM confinement boundary, keep host secrets out of the browser process's environment, and restrict direct outbound network access where required.
- Passport Office is **experimental**, covers brokered HTTP and cookies with the native viewer (verified on macOS; Windows unverified; Linux headless), and provides no OS-level confinement.

## Reporting a Vulnerability

Please **do not** report security vulnerabilities through public GitHub issues or discussions.

Instead, email **`cosmic.iron@gmail.com`** with **`[SECURITY]`** in the subject line and include:

1. The affected version (`@oasiswww/browser` or `@oasiswww/playwright`) and OS/architecture.
2. A minimal reproduction (HTML snippet, URL, or script) and the observed security impact.
3. Any relevant details on the execution mode (`in-process`, `isolated`, `passport`, `serve`, or `mcp`).

We will acknowledge receipt promptly and coordinate a fix before public disclosure.
