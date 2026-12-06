# Tran Trong Nhan — Engineering Portfolio

A fast, recruiter-first engineering portfolio styled with a tactile Retro Desktop OS interface, built with React 19 and Vite 6.

## Run

```sh
npm install
npm run dev -- --host 127.0.0.1 --port 5187 --strictPort
npm run build
npm run test:e2e
```

Open `http://127.0.0.1:5187/`. The static build is output to `dist/`.

## Architecture

- `src/App.jsx` — Retro Desktop OS window shell, sticky workspace tab bar (`Projects`, `Skills`, `History`, `Contact`), two-state Light/Dark theme toggle, and status bar.
- `src/components/ProjectCard.jsx` — Project sub-window with architecture highlights, install command copy, stack chips, keyboard-accessible screenshot gallery, and live/source/release links.
- `src/components/LightboxDialog.jsx` — Native `<dialog>` modal screenshot inspector (`showModal()`, `closedby="any"`, `overscroll-behavior: contain`, `Escape` dismissal).
- `src/data/projects.js` — Verified project data for `Groundwork`, `Recon QA`, `Tenvora`, and `LogiFlow`.
- `src/data/profile.js` — Developer profile, verified skills with project proof links, and education/project history.
- `src/styles/tokens.css` & `src/styles/retro-os.css` — Light/Dark semantic tokens (`color-scheme: light dark`), hard-offset shadows, 3D beveled controls, and responsive layout.

## Captures

Real product screenshots are stored under `public/styles/projects/` (`groundwork`, `recon`, `tenvora`, `logiflow`). See `public/styles/projects/CAPTURE_NOTES.md` for capture notes.
