import { lazy, Suspense, useEffect, useRef, useState } from "react";
import PlainPortfolio from "./PlainPortfolio";
import GamePanel from "./GamePanels";
import { VillageAudio } from "./audio";
import MiniMap from "./MiniMap";

const CanvasGame = lazy(() => import("./CanvasGame"));
const SAVE_KEY = "nhan-workshop-village-v1";
const PORTFOLIO_HASHES = new Set([
  "#portfolio",
  "#portfolio-top",
  "#plain-projects",
  "#plain-skills",
  "#plain-education",
  "#plain-contact",
  "#groundwork",
  "#recon-qa",
  "#tenvora",
  "#logiflow",
]);

function modeFromHash(hash) {
  if (PORTFOLIO_HASHES.has(hash)) return "list";
  if (hash === "#game") return "game";
  return "title";
}

function loadSave() {
  try {
    const v = JSON.parse(localStorage.getItem(SAVE_KEY));
    return v?.version === 1 &&
      Array.isArray(v.visited) &&
      Number.isFinite(v.position?.x) &&
      Number.isFinite(v.position?.y)
      ? v
      : null;
  } catch {
    return null;
  }
}

export default function VillageApp() {
  const [save, setSave] = useState(loadSave);
  const [mode, setMode] = useState(() => {
    if (typeof window === "undefined") return "title";
    return modeFromHash(window.location.hash);
  });
  const [initialSave, setInitialSave] = useState(() => {
    if (typeof window !== "undefined" && window.location.hash === "#game") {
      return loadSave();
    }
    return null;
  });
  const [state, setState] = useState(null);
  const [night, setNight] = useState(false);
  const [panel, setPanel] = useState(null);
  const [sound, setSound] = useState(false);
  const [crt, setCrt] = useState(false);
  const [notice, setNotice] = useState(null);

  const audio = useRef(null);
  const noticeTimer = useRef(null);
  const engine = useRef(null);
  const lastSave = useRef(0);

  useEffect(() => {
    audio.current = new VillageAudio();
    return () => {
      audio.current?.destroy();
      clearTimeout(noticeTimer.current);
    };
  }, []);

  useEffect(() => {
    if (mode !== "game") {
      audio.current?.enable(false);
      setSound(false);
    }
    const titles = {
      title: "Tran Trong Nhan — Workshop Village",
      list: "Tran Trong Nhan — Software Engineer Portfolio",
      game: "Workshop Village — Exploring Projects",
    };
    document.title = titles[mode] || "Tran Trong Nhan — Software Engineer";
  }, [mode]);

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (PORTFOLIO_HASHES.has(hash)) {
        setMode("list");
      } else if (hash === "#game") {
        setInitialSave(loadSave());
        setMode("game");
      } else if (hash === "#home" || hash === "" || hash === "#title") {
        setMode("title");
      }
    };
    window.addEventListener("hashchange", handleHash);
    window.addEventListener("popstate", handleHash);
    return () => {
      window.removeEventListener("hashchange", handleHash);
      window.removeEventListener("popstate", handleHash);
    };
  }, []);

  function achievement(title, text) {
    setNotice({ title, text });
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 5000);
  }

  const start = (resume = false) => {
    setInitialSave(resume ? loadSave() : null);
    if (!resume) {
      localStorage.removeItem(SAVE_KEY);
      setSave(null);
    }
    setState(null);
    setMode("game");
    history.replaceState(null, "", "#game");
  };

  const toList = (e) => {
    e?.preventDefault();
    setMode("list");
    history.replaceState(null, "", "#portfolio");
  };

  const toTitle = (e) => {
    e?.preventDefault();
    setMode("title");
    history.replaceState(null, "", "#home");
  };

  function update(s) {
    setState(s);
    const now = Date.now();
    if (now - lastSave.current > 450 || s.forceSave) {
      lastSave.current = now;
      const { forceSave, ...clean } = s;
      const data = { ...clean, version: 1 };
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(data));
        setSave(data);
      } catch {}
    }
  }

  useEffect(() => {
    if (mode !== "title") return;
    const key = (e) => {
      if (e.key === "Enter" && e.target === document.body) start(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [mode]);

  if (mode === "list") {
    return <PlainPortfolio onPlay={toTitle} />;
  }

  if (mode === "title") {
    return (
      <main className="title-screen">
        <div className="title-art" aria-hidden="true">
          <div className="title-village-backdrop" />
          <div className="title-village-vignette" />
        </div>

        <div className="title-content">
          <div className="title-card ui-frame-wood">
            <div className="title-crest">
              <img
                src="/styles/village/sprites/VillagerFace.png"
                alt=""
                width="64"
                height="64"
                fetchPriority="high"
                className="title-avatar"
              />
            </div>
            <p className="micro">TRAN TRONG NHAN · SOFTWARE ENGINEER</p>
            <h1>
              Workshop
              <br />
              <span>Village</span>
            </h1>
            <p className="title-description">
              An interactive 16-bit village showcasing four software engineering builds.
            </p>
            <div className="title-menu">
              <button
                className="ui-btn-parchment primary-action"
                onClick={() => start(false)}
              >
                New game
              </button>
              <button
                className="ui-btn-wood"
                onClick={() => start(true)}
                disabled={!save}
              >
                Continue
              </button>
              <a className="ui-btn-wood" href="#portfolio" onClick={toList}>
                Skip to portfolio
              </a>
            </div>
            <div className="title-footer-meta">
              <a
                className="credits-link"
                href="/styles/rpg/CREDITS.md"
                target="_blank"
                rel="noreferrer"
              >
                Art &amp; audio credits
              </a>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const visitedCount = state?.visited?.length || 0;

  return (
    <main className="village-screen">
      <div className={"game-shell" + (crt ? " crt-on" : "")}>
        {/* Top-Left Portrait + Status HUD */}
        <header className="game-hud">
          <div className="hud-location">
            <div className="hud-portrait-frame" aria-hidden="true">
              <img
                src="/styles/village/sprites/VillagerFace.png"
                alt=""
                width="38"
                height="38"
                className="hud-portrait-img"
              />
            </div>
            <MiniMap state={state} />
            <div className="hud-titles">
              <span className="micro">NHÂN’S WORKSHOP VILLAGE</span>
              <div className="hud-place-row">
                <h1>{state?.place || "Opening the village…"}</h1>
                <span className="hud-quest-pill">
                  {visitedCount}/4 projects
                </span>
              </div>
            </div>
          </div>

          <div className="hud-actions">
            <button
              className="hud-btn"
              onClick={() => setNight((v) => !v)}
              aria-pressed={night}
            >
              {night ? "Night" : "Day"}
            </button>
            <button
              className="hud-btn"
              onClick={() => setCrt((v) => !v)}
              aria-pressed={crt}
            >
              CRT
            </button>
            <button className="hud-btn" onClick={toTitle}>
              Title
            </button>
          </div>
        </header>

        <Suspense
          fallback={
            <div className="world-loading" role="status">
              <span>Opening the village…</span>
              <progress />
            </div>
          }
        >
          <CanvasGame
            save={initialSave}
            paused={!!panel}
            night={night}
            engineRef={engine}
            events={{
              state: update,
              interact: setPanel,
              sound: (id) => audio.current?.play(id),
              transition: (id) => audio.current?.setArea(id),
              achievement,
            }}
          />
        </Suspense>

        {/* Bottom RPG Hotbar + Context Status + Touch Controls */}
        <footer className="game-dock">
          <div className="game-caption" role="status">
            <span className={state?.near ? "caption-near" : ""}>
              {state?.near
                ? `[E] ${state.near.name}`
                : "Walk north to Nhân’s workshop, or click any building to explore."}
            </span>
          </div>

          <nav className="rpg-hotbar" aria-label="Village quick actions">
            <button
              className="hotbar-slot hotbar-primary"
              onClick={() => setPanel("journal")}
            >
              <img
                src="/styles/village/icons/journal.png"
                alt=""
                width="20"
                height="20"
                className="hotbar-icon"
              />
              <span>Journal</span>
            </button>
            <button
              className="hotbar-slot"
              onClick={() => setPanel("groundwork")}
            >
              <img
                src="/styles/village/icons/projects.png"
                alt=""
                width="20"
                height="20"
                className="hotbar-icon"
              />
              <span>Projects</span>
            </button>
            <button
              className="hotbar-slot"
              onClick={() => setPanel("skills")}
            >
              <img
                src="/styles/village/icons/skills.png"
                alt=""
                width="20"
                height="20"
                className="hotbar-icon"
              />
              <span>Skills</span>
            </button>
            <button
              className="hotbar-slot"
              aria-pressed={sound}
              onClick={async () => {
                try {
                  await audio.current.enable(!sound);
                  setSound(!sound);
                } catch {
                  achievement(
                    "Sound unavailable",
                    "You can keep exploring quietly.",
                  );
                }
              }}
            >
              <img
                src="/styles/village/icons/audio.png"
                alt=""
                width="20"
                height="20"
                className="hotbar-icon"
              />
              <span>{sound ? "Audio on" : "Audio"}</span>
            </button>
            <a
              className="hotbar-slot hotbar-portfolio"
              href="#portfolio"
              onClick={toList}
            >
              <img
                src="/styles/village/icons/portfolio.png"
                alt=""
                width="20"
                height="20"
                className="hotbar-icon"
              />
              <span>Portfolio list</span>
            </a>
          </nav>

          <div className="game-controls">
            <p className="desktop-key-hints">
              <kbd>WASD</kbd>/<kbd>↑↓←→</kbd> move · <kbd>E</kbd>/<kbd>Space</kbd>{" "}
              interact · click to walk
            </p>
            <div
              className="dpad"
              role="group"
              aria-label="Touch movement controls"
            >
              <div className="dpad-cross">
                {[
                  ["↑", "w", "up"],
                  ["←", "a", "left"],
                  ["↓", "s", "down"],
                  ["→", "d", "right"],
                ].map(([label, key, dir]) => (
                  <button
                    key={key}
                    className={`dpad-btn dpad-${dir}`}
                    aria-label={"Move " + dir}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.currentTarget.setPointerCapture(e.pointerId);
                      engine.current?.setInput(key, true);
                    }}
                    onPointerUp={() => engine.current?.setInput(key, false)}
                    onPointerCancel={() => engine.current?.setInput(key, false)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                className="interact-button"
                aria-label="Interact"
                onClick={() => engine.current?.interact()}
              >
                <span className="interact-key">A</span>
                <span className="interact-sub">ACTION</span>
              </button>
            </div>
          </div>
        </footer>
      </div>

      {notice && (
        <aside className="achievement-toast" role="status">
          <div className="toast-badge" aria-hidden="true">
            ★
          </div>
          <div>
            <strong>{notice.title}</strong>
            <p>{notice.text}</p>
          </div>
        </aside>
      )}

      {panel && (
        <GamePanel
          id={panel}
          onSelect={setPanel}
          onBlip={() => audio.current?.play("blip")}
          visited={state?.visited}
          onClose={() => {
            setPanel(null);
            engine.current?.canvas?.focus();
          }}
        />
      )}
    </main>
  );
}
