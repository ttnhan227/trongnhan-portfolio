import { useEffect, useRef, useState } from "react";
import { profile, skills } from "./data/profile";
import { projects } from "./data/projects";
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  ExternalIcon,
  MailIcon,
  MoonIcon,
  SunIcon,
} from "./components/Icons";
import { DesktopIconSvg, WinStartLogo } from "./components/PixelIcons";
import LightboxDialog from "./components/LightboxDialog";
import BootScreen from "./components/BootScreen";
import FloatingCharms from "./components/FloatingCharms";
import PixelMascot from "./components/PixelMascot";
import ProjectWindowContent from "./components/ProjectWindowContent";
import Win95Window from "./components/Win95Window";

const DESKTOP_FILES = [
  { id: "about", label: "About_Me.txt", title: "About_Me.txt — Portfolio", path: "C:\\Users\\Nhan\\Desktop\\About_Me.txt", icon: "about", kind: "window" },
  { id: "groundwork", label: "Groundwork.exe", title: "Groundwork.exe — Storage & Diagnostics", path: "C:\\Users\\Nhan\\Projects\\Groundwork.exe", icon: "groundwork", kind: "project" },
  { id: "recon-qa", label: "Recon_QA.py", title: "Recon_QA.py — API & Browser QA", path: "C:\\Users\\Nhan\\Projects\\Recon_QA.py", icon: "recon-qa", kind: "project" },
  { id: "tenvora", label: "Tenvora.app", title: "Tenvora.app — Bilingual Ledger", path: "C:\\Users\\Nhan\\Projects\\Tenvora.app", icon: "tenvora", kind: "project" },
  { id: "logiflow", label: "LogiFlow.log", title: "LogiFlow.log — Logistics & Dispatch", path: "C:\\Users\\Nhan\\Projects\\LogiFlow.log", icon: "logiflow", kind: "project" },
  { id: "skills", label: "Skills.sys", title: "Skills.sys — System Properties", path: "C:\\Windows\\System\\Skills.sys", icon: "skills", kind: "window" },
  { id: "contact", label: "Contact.eml", title: "Contact.eml — Direct Mail", path: "C:\\Users\\Nhan\\Mail\\Contact.eml", icon: "contact", kind: "window" },
  { id: "resume", label: "Resume.pdf", title: "Tran_Trong_Nhan_CV.pdf", icon: "resume", kind: "download", href: profile.resume },
];

const FILE_BY_ID = Object.fromEntries(DESKTOP_FILES.map((f) => [f.id, f]));
const PROJECT_BY_ID = Object.fromEntries(projects.map((p) => [p.id, p]));

function getSystemScheme() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getStoredScheme() {
  try {
    const val = localStorage.getItem("color-scheme");
    return val === "light" || val === "dark" ? val : null;
  } catch {
    return null;
  }
}

function getResolvedScheme() {
  return getStoredScheme() ?? getSystemScheme();
}

function applySchemeMeta(stored) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.content = stored ?? "light dark";
  }
}

function formatClock(date) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default function App() {
  const [windows, setWindows] = useState([
    {
      id: "about",
      minimized: false,
      maximized: false,
      zIndex: 10,
      position: { x: 276, y: 18 },
    },
  ]);
  const [activeId, setActiveId] = useState("about");
  const [selectedIcon, setSelectedIcon] = useState("about");
  const [startOpen, setStartOpen] = useState(false);
  const [renderedScheme, setRenderedScheme] = useState(getResolvedScheme);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [clock, setClock] = useState(() => formatClock(new Date()));
  const [sparkles, setSparkles] = useState(4);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth <= 860,
  );
  const [booting, setBooting] = useState(() => {
    try {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return false;
      }
      return sessionStorage.getItem("nhan-os-booted") !== "1";
    } catch {
      return false;
    }
  });

  const topZ = useRef(12);
  const emailTimer = useRef(null);
  const cmdTimer = useRef(null);

  const handleBootDone = () => {
    setBooting(false);
    try {
      sessionStorage.setItem("nhan-os-booted", "1");
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const mobileMq = window.matchMedia("(max-width: 860px)");

    const handleMediaChange = () => {
      if (!getStoredScheme()) {
        setRenderedScheme(getSystemScheme());
      }
    };
    const handleMobileChange = (e) => setIsMobile(e.matches);
    const handleStorage = (e) => {
      if (e.key === "color-scheme") {
        const stored = getStoredScheme();
        applySchemeMeta(stored);
        setRenderedScheme(stored ?? getSystemScheme());
      }
    };
    const clockInterval = setInterval(() => {
      setClock(formatClock(new Date()));
    }, 30_000);

    media.addEventListener("change", handleMediaChange);
    mobileMq.addEventListener("change", handleMobileChange);
    window.addEventListener("storage", handleStorage);
    return () => {
      media.removeEventListener("change", handleMediaChange);
      mobileMq.removeEventListener("change", handleMobileChange);
      window.removeEventListener("storage", handleStorage);
      clearInterval(clockInterval);
      clearTimeout(emailTimer.current);
      clearTimeout(cmdTimer.current);
    };
  }, []);

  const openWindow = (id) => {
    setStartOpen(false);
    setSelectedIcon(id);
    topZ.current += 1;
    const nextZ = topZ.current;

    setWindows((prev) => {
      const exists = prev.find((w) => w.id === id);
      if (exists) {
        return prev.map((w) =>
          w.id === id ? { ...w, minimized: false, zIndex: nextZ } : w,
        );
      }
      const offset = (prev.length % 3) * 14;
      return [
        ...prev,
        {
          id,
          minimized: false,
          maximized: false,
          zIndex: nextZ,
          position: { x: 272 + offset, y: 18 + offset },
        },
      ];
    });
    setActiveId(id);

    if (isMobile) {
      requestAnimationFrame(() => {
        document
          .getElementById(`win-${id}`)
          ?.scrollIntoView({ behavior: "auto", block: "start" });
      });
    }
  };

  const focusWindow = (id) => {
    setStartOpen(false);
    topZ.current += 1;
    const nextZ = topZ.current;
    setWindows((prev) =>
      prev.map((w) =>
        w.id === id ? { ...w, minimized: false, zIndex: nextZ } : w,
      ),
    );
    setActiveId(id);
  };

  const minimizeWindow = (id) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, minimized: true } : w)),
    );
    if (activeId === id) {
      setActiveId(null);
    }
  };

  const toggleMaximizeWindow = (id) => {
    topZ.current += 1;
    const nextZ = topZ.current;
    setWindows((prev) =>
      prev.map((w) =>
        w.id === id
          ? { ...w, maximized: !w.maximized, minimized: false, zIndex: nextZ }
          : w,
      ),
    );
    setActiveId(id);
  };

  const closeWindow = (id) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
    if (activeId === id) {
      setActiveId(null);
    }
  };

  const moveWindow = (id, x, y) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, position: { x, y } } : w)),
    );
  };

  const handleTaskbarClick = (win) => {
    setStartOpen(false);
    if (win.minimized || activeId !== win.id) {
      focusWindow(win.id);
    } else {
      minimizeWindow(win.id);
    }
  };

  const handleToggleTheme = () => {
    const target = renderedScheme === "dark" ? "light" : "dark";
    const system = getSystemScheme();
    const nextStored = target === system ? null : target;

    try {
      if (nextStored) {
        localStorage.setItem("color-scheme", nextStored);
      } else {
        localStorage.removeItem("color-scheme");
      }
    } catch {
      // Theme still applies to meta even when storage is unavailable
    }

    applySchemeMeta(nextStored);
    setRenderedScheme(target);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      clearTimeout(emailTimer.current);
      emailTimer.current = setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleCopyCommand = async (cmd) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedCmd(cmd);
      clearTimeout(cmdTimer.current);
      cmdTimer.current = setTimeout(() => setCopiedCmd(null), 2000);
    } catch {
      setCopiedCmd(null);
    }
  };

  const renderWindowContent = (id) => {
    if (PROJECT_BY_ID[id]) {
      return (
        <ProjectWindowContent
          project={PROJECT_BY_ID[id]}
          copiedCmd={copiedCmd}
          onCopyCommand={handleCopyCommand}
          onOpenLightbox={setLightboxImage}
        />
      );
    }

    if (id === "about") {
      return (
        <div className="explorer-body">
          <div className="explorer-hero">
            <div className="explorer-hero-top">
              <div className="explorer-avatar" aria-hidden="true">
                <DesktopIconSvg id="about" size={40} />
              </div>
              <div>
                <h1 className="explorer-name">{profile.name}</h1>
                <p className="explorer-role">
                  {profile.role} · {profile.focus}
                </p>
                <p className="explorer-loc">{profile.location}</p>
              </div>
            </div>

            <p className="explorer-summary">{profile.summary}</p>

            <div className="explorer-actions">
              <a
                href={profile.resume}
                download
                className="win95-btn win95-btn-primary"
              >
                <DownloadIcon />
                <span>Download CV</span>
              </a>

              <button
                type="button"
                className="win95-btn"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
              >
                {copiedEmail ? <CheckIcon /> : <CopyIcon />}
                <span>{copiedEmail ? "Email copied" : "Copy email"}</span>
              </button>

              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                className="win95-btn"
              >
                <span>GitHub</span>
                <ExternalIcon />
              </a>

              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                className="win95-btn"
              >
                <span>LinkedIn</span>
                <ExternalIcon />
              </a>
            </div>
          </div>

          <div className="explorer-pane">
            <div className="explorer-pane-header">
              <span>Launch Interactive Project Demos</span>
              <span>FPT Academy · Distinction 84.25/100</span>
            </div>

            <div className="explorer-file-grid is-compact">
              {projects.map((p) => {
                const fileMeta = FILE_BY_ID[p.id];
                return (
                  <button
                    key={p.id}
                    type="button"
                    className="explorer-file-card is-compact"
                    onClick={() => openWindow(p.id)}
                  >
                    <span className="explorer-file-icon" aria-hidden="true">
                      <DesktopIconSvg id={p.id} size={28} />
                    </span>
                    <span className="explorer-file-info">
                      <span className="explorer-file-title">{p.title}</span>
                      <span className="explorer-file-name">
                        {fileMeta?.label || p.title}
                      </span>
                    </span>
                    <span className="explorer-open-tag" aria-hidden="true">
                      Demo ▶
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="explorer-quick-row">
            <button
              type="button"
              className="win95-btn"
              onClick={() => openWindow("skills")}
            >
              <DesktopIconSvg id="skills" size={16} />
              <span>Skills.sys</span>
            </button>
            <button
              type="button"
              className="win95-btn"
              onClick={() => openWindow("contact")}
            >
              <DesktopIconSvg id="contact" size={16} />
              <span>Contact.eml</span>
            </button>
          </div>
        </div>
      );
    }

    if (id === "skills") {
      return (
        <div className="win-panel-stack">
          <p className="win-panel-intro">
            Verified technical skills mapped directly to shipped repositories.
            Click any project file below to launch its interactive demo.
          </p>
          <div className="win-skills-grid">
            {skills.map((group) => (
              <fieldset key={group.name} className="win95-groupbox">
                <legend>{group.name}</legend>
                <ul className="win-tools-list">
                  {group.tools.map((tool) => (
                    <li key={tool} className="win-stack-tag">
                      {tool}
                    </li>
                  ))}
                </ul>
                <div className="win-proof-row">
                  <span className="win-proof-label">Verified in:</span>
                  <div className="win-proof-btns">
                    {group.proof.map((title) => {
                      const match = projects.find((p) => p.title === title);
                      return (
                        <button
                          key={title}
                          type="button"
                          className="win95-btn"
                          onClick={() => match && openWindow(match.id)}
                        >
                          {title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </fieldset>
            ))}
          </div>
        </div>
      );
    }

    if (id === "contact") {
      return (
        <div className="win-panel-stack">
          <fieldset className="win95-groupbox">
            <legend>Direct Contact</legend>
            <p className="win-panel-intro">
              Open to full-stack and backend software engineering roles. Reach
              out by email, download the 1-page PDF resume, or inspect the
              repositories.
            </p>

            <div className="win-actions-bar">
              <a
                href={`mailto:${profile.email}`}
                className="win95-btn win95-btn-primary"
              >
                <MailIcon />
                <span>Email {profile.email}</span>
              </a>
              <button
                type="button"
                className="win95-btn"
                onClick={handleCopyEmail}
              >
                {copiedEmail ? <CheckIcon /> : <CopyIcon />}
                <span>{copiedEmail ? "Email copied" : "Copy email"}</span>
              </button>
              <a href={profile.resume} download className="win95-btn">
                <DownloadIcon />
                <span>Download PDF resume</span>
              </a>
            </div>

            <dl className="win-contact-meta">
              <div>
                <dt>Location</dt>
                <dd>{profile.location}</dd>
              </div>
              <div>
                <dt>GitHub</dt>
                <dd>
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noreferrer"
                    className="win-link"
                  >
                    github.com/ttnhan227
                  </a>
                </dd>
              </div>
              <div>
                <dt>LinkedIn</dt>
                <dd>
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="win-link"
                  >
                    linkedin.com/in/trantrongnhan
                  </a>
                </dd>
              </div>
            </dl>
          </fieldset>
        </div>
      );
    }

    return null;
  };

  const visibleWindows = windows.filter((w) => {
    if (w.minimized) return false;
    if (isMobile && activeId && w.id !== activeId) return false;
    return true;
  });

  return (
    <div
      className="win95-desktop"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setStartOpen(false);
        }
      }}
    >
      {/* Clickable Floating Pixel Dev Charms */}
      <FloatingCharms onCollect={() => setSparkles((s) => s + 1)} />

      <a href="#desktop-workspace" className="skip-link">
        Skip to desktop workspace
      </a>

      {/* Classic Desktop File Icons */}
      <nav
        className="desktop-icons"
        aria-label="Desktop files and applications"
      >
        {DESKTOP_FILES.map((file) => {
          if (file.kind === "download") {
            return (
              <a
                key={file.id}
                href={file.href}
                download
                className={`desktop-icon ${selectedIcon === file.id ? "is-selected" : ""}`}
                onClick={() => setSelectedIcon(file.id)}
              >
                <span className="desktop-icon-art" aria-hidden="true">
                  <DesktopIconSvg id={file.icon} size={34} />
                </span>
                <span className="desktop-icon-label">{file.label}</span>
              </a>
            );
          }

          return (
            <button
              key={file.id}
              type="button"
              className={`desktop-icon ${selectedIcon === file.id ? "is-selected" : ""}`}
              onClick={() => openWindow(file.id)}
            >
              <span className="desktop-icon-art" aria-hidden="true">
                <DesktopIconSvg id={file.icon} size={34} />
              </span>
              <span className="desktop-icon-label">{file.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Open Windows Layer */}
      <main id="desktop-workspace" className="windows-layer">
        {visibleWindows.map((win) => {
          const meta = FILE_BY_ID[win.id];
          const project = PROJECT_BY_ID[win.id];
          return (
            <Win95Window
              key={win.id}
              id={win.id}
              iconId={meta?.icon || "about"}
              title={meta?.title || win.id}
              pathText={meta?.path}
              statusLeft={
                project
                  ? `${project.scope} · ${project.stack.length} technologies`
                  : "Ready · Click desktop icons to open project demos"
              }
              statusRight={project ? project.date : "NHAN_OS 98"}
              isActive={activeId === win.id}
              isMaximized={win.maximized}
              position={win.position}
              zIndex={win.zIndex}
              onFocus={() => focusWindow(win.id)}
              onMove={(x, y) => moveWindow(win.id, x, y)}
              onMinimize={() => minimizeWindow(win.id)}
              onToggleMaximize={() => toggleMaximizeWindow(win.id)}
              onClose={() => closeWindow(win.id)}
            >
              {renderWindowContent(win.id)}
            </Win95Window>
          );
        })}

        {windows.every((w) => w.minimized) && (
          <div className="desktop-empty-hint">
            <button
              type="button"
              className="win95-btn"
              onClick={() => openWindow("about")}
            >
              <DesktopIconSvg id="about" size={16} />
              <span>Open About_Me.txt</span>
            </button>
          </div>
        )}
      </main>

      {/* Bottom-Left Mini Pixel Status HUD */}
      <aside className="pixel-status-hud" aria-label="System status HUD">
        <div className="hud-top-row">
          <span className="hud-track-label">♪ NHAN_OS · 98</span>
          <button
            type="button"
            className="hud-reboot-btn"
            onClick={() => setBooting(true)}
            title="Replay retro OS boot animation"
          >
            BOOT ↻
          </button>
        </div>
        <div className="hud-bar-row">
          <span className="hud-lv">BUILDS</span>
          <div className="hud-blocks" aria-hidden="true">
            <span className="hud-blk is-on" />
            <span className="hud-blk is-on" />
            <span className="hud-blk is-on" />
            <span className="hud-blk is-on" />
          </div>
          <span className="hud-score">✦ {sparkles}</span>
        </div>
      </aside>

      {/* Cute Interactive Pixel Cat Mascot */}
      <PixelMascot activeWindowId={activeId} />

      {/* Classic Start Menu */}
      {startOpen && (
        <div
          className="win95-startmenu"
          role="menu"
          aria-label="Start menu"
        >
          <div className="startmenu-banner" aria-hidden="true">
            <span>NHAN_OS 98</span>
          </div>
          <div className="startmenu-items">
            <div className="startmenu-section-label">Projects</div>
            {projects.map((p) => (
              <button
                key={p.id}
                type="button"
                role="menuitem"
                className="startmenu-item"
                onClick={() => openWindow(p.id)}
              >
                <DesktopIconSvg id={p.id} size={18} />
                <span>{FILE_BY_ID[p.id]?.label}</span>
              </button>
            ))}

            <div className="startmenu-sep" aria-hidden="true" />

            {["about", "skills", "contact"].map((id) => (
              <button
                key={id}
                type="button"
                role="menuitem"
                className="startmenu-item"
                onClick={() => openWindow(id)}
              >
                <DesktopIconSvg id={id} size={18} />
                <span>{FILE_BY_ID[id]?.label}</span>
              </button>
            ))}

            <div className="startmenu-sep" aria-hidden="true" />

            <a
              href={profile.resume}
              download
              role="menuitem"
              className="startmenu-item"
              onClick={() => setStartOpen(false)}
            >
              <DesktopIconSvg id="resume" size={18} />
              <span>Download Resume.pdf</span>
            </a>
          </div>
        </div>
      )}

      {/* Classic Windows 95 Bottom Taskbar */}
      <footer className="win95-taskbar">
        <button
          type="button"
          className={`win95-btn win95-start-btn ${startOpen ? "is-pressed" : ""}`}
          aria-expanded={startOpen}
          aria-haspopup="menu"
          onClick={() => setStartOpen((v) => !v)}
        >
          <WinStartLogo />
          <span>Start</span>
        </button>

        <div className="taskbar-divider" aria-hidden="true" />

        <div className="taskbar-windows" aria-label="Open windows">
          {windows.map((win) => {
            const meta = FILE_BY_ID[win.id];
            const pressed = !win.minimized && activeId === win.id;
            return (
              <button
                key={win.id}
                type="button"
                className={`win95-btn taskbar-win-btn ${pressed ? "is-pressed" : ""}`}
                onClick={() => handleTaskbarClick(win)}
              >
                <DesktopIconSvg id={meta?.icon || "about"} size={16} />
                <span className="taskbar-win-label">{meta?.label || win.id}</span>
              </button>
            );
          })}
        </div>

        <div className="taskbar-tray">
          <span className="tray-eq" aria-hidden="true">
            <span className="tray-eq-bar b1" />
            <span className="tray-eq-bar b2" />
            <span className="tray-eq-bar b3" />
            <span className="tray-eq-bar b4" />
          </span>
          <button
            type="button"
            className="tray-theme-btn"
            onClick={handleToggleTheme}
            aria-label={
              renderedScheme === "dark"
                ? "Switch to light theme"
                : "Switch to dark theme"
            }
            title="Toggle Light / Dark theme"
          >
            {renderedScheme === "dark" ? <SunIcon /> : <MoonIcon />}
          </button>
          <span className="tray-pulse" aria-hidden="true" />
          <span className="tray-clock">{clock}</span>
        </div>
      </footer>

      {booting && <BootScreen onDone={handleBootDone} />}

      <LightboxDialog
        image={lightboxImage}
        onClose={() => setLightboxImage(null)}
      />
    </div>
  );
}
