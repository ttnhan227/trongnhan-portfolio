# Nhân’s Workshop Village — Engineering Portfolio

**Live Site:** https://trongnhan-portfolio-mu.vercel.app/ · **CV:** [Tran_Trong_Nhan_CV.pdf](./public/Tran_Trong_Nhan_CV.pdf)

A dual-mode engineering portfolio built with **React 19**, **Vite 6**, and **Phaser 3**:
1. **Recruiter View (`#portfolio`):** Fast-loading Field Manual showcasing verified projects, architectures, live demos, and a 1-page résumé tailored for **Backend (.NET · Java · Python)** and **QA Automation / SDET** roles.
2. **Playable Village (`#game`):** Full-bleed responsive (`100vw × 100dvh`) 16×16 **Phaser 3** (`Scale.RESIZE`, `pixelArt: true`) village using Tiled JSON maps (`village.json`, `interior.json`) and CC0 *Ninja Adventure* pixel-art assets, with five enterable buildings, room NPCs, tap-to-walk pathfinding, and accessible native `<dialog>` panels.

---

## Featured Projects

| Project | Stack | Verification & Deployment | Links |
|---|---|---|---|
| **Recon QA** | Python 3.12+, FastAPI, Playwright, OpenTelemetry | `117` pytest, Ruff, Mypy; published on PyPI | [PyPI](https://pypi.org/project/recon-qa/) · [GitHub](https://github.com/ttnhan227/recon) |
| **Tenvora** | ASP.NET Core (.NET 10), C#, PostgreSQL (RLS), Docker, React, Flutter | `230` .NET + `149` Vitest + `66` Flutter tests; Cloud Run & Render | [Live Demo](https://tenvora-client.onrender.com/) · [GitHub](https://github.com/ttnhan227/Tenvora) |
| **LogiFlow** *(4-Member Team Lead)* | Java 21, Spring Boot, Spring Security, WebSockets, PostgreSQL, React, Flutter | `113` JUnit/MockMvc security & concurrency tests; Render & Docker | [Live Demo](https://logiflow-client.onrender.com/) · [GitHub](https://github.com/ttnhan227/logiflow) |
| **Groundwork** | C#, .NET 10, WinUI 3, Win32 API, WMI, DPAPI | `78` xUnit engine tests + `20` portal tests; Windows Release | [Website](https://groundwork-client.onrender.com/) · [GitHub](https://github.com/ttnhan227/Groundwork) |

---

## Run & Verify Locally

```sh
npm install
npm run dev -- --host 127.0.0.1 --port 5187 --strictPort
npm run build
npm run test:e2e
```

- `npm run build` outputs the static bundle to `dist/` (Phaser 3 is lazy-loaded only when entering `#game`).
- `npm run test:e2e` runs the 6-test Playwright suite (`e2e/portfolio-showcase.spec.js`), verifying lazy-loading, localStorage save/restore, room NPC/project interactions, solid furniture collisions, and zero horizontal overflow at `360×800` and `390×844`.

## Architecture & Key Files

- `src/game/VillageApp.jsx`: Root mode router (`#title`, `#portfolio`, `#game`), lazy-loading `CanvasGame`.
- `src/game/PlainPortfolio.jsx`: Accessible recruiter Field Manual (`9` `<article>` entries, native `<dialog>` lightbox, `/Tran_Trong_Nhan_CV.pdf`).
- `src/game/phaserEngine.js` & `src/game/world.js`: Full-bleed `Phaser.Scale.RESIZE` scene, Tiled JSON loader, BFS tap-to-walk pathfinding, Day/Night lighting, and room NPCs.
- `src/game/GamePanels.jsx`: Accessible native `<dialog>` RPG panels (Bottom Parchment Dialogue, Journal, Skills, Story, Contact) using CC0 *Ninja Adventure* frames and icons.
- `scripts/generate-maps.mjs` → `public/styles/maps/{village,interior}.json`: Structured Tiled JSON tilemaps.
- `src/data/questProjects.js` & `src/data/villageContent.js`: Verified project descriptions, captures, skills, chapters, and room NPC dialogue.
- `public/styles/rpg/CREDITS.md`: CC0 *Ninja Adventure* (Pixel-Boy & AAA) asset attribution.
