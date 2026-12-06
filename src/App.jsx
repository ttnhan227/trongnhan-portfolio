import { useEffect, useRef, useState } from "react";
import { profile, skills, timeline } from "./data/profile";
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
import LightboxDialog from "./components/LightboxDialog";
import ProjectCard from "./components/ProjectCard";

const TABS = [
  { id: "projects", index: "01", label: "Projects" },
  { id: "skills", index: "02", label: "Skills" },
  { id: "history", index: "03", label: "History" },
  { id: "contact", index: "04", label: "Contact" },
];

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

export default function App() {
  const [activeTab, setActiveTab] = useState("projects");
  const [renderedScheme, setRenderedScheme] = useState(getResolvedScheme);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);

  const emailTimer = useRef(null);
  const cmdTimer = useRef(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleMediaChange = () => {
      if (!getStoredScheme()) {
        setRenderedScheme(getSystemScheme());
      }
    };
    const handleStorage = (e) => {
      if (e.key === "color-scheme") {
        const stored = getStoredScheme();
        applySchemeMeta(stored);
        setRenderedScheme(stored ?? getSystemScheme());
      }
    };

    media.addEventListener("change", handleMediaChange);
    window.addEventListener("storage", handleStorage);
    return () => {
      media.removeEventListener("change", handleMediaChange);
      window.removeEventListener("storage", handleStorage);
      clearTimeout(emailTimer.current);
      clearTimeout(cmdTimer.current);
    };
  }, []);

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

  const handleTabKeyDown = (e, idx) => {
    const count = TABS.length;
    let next = -1;
    if (e.key === "ArrowRight") next = (idx + 1) % count;
    else if (e.key === "ArrowLeft") next = (idx - 1 + count) % count;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = count - 1;
    if (next !== -1) {
      e.preventDefault();
      setActiveTab(TABS[next].id);
      e.currentTarget.parentElement
        ?.querySelectorAll('[role="tab"]')
        [next]?.focus();
    }
  };

  const jumpToProject = (projectId) => {
    setActiveTab("projects");
    requestAnimationFrame(() => {
      const target = document.getElementById(projectId);
      if (target) {
        target.scrollIntoView({ behavior: "auto", block: "start" });
      }
    });
  };

  return (
    <div className="os-desktop">
      <a href="#main-workspace" className="skip-link">
        Skip to main content
      </a>

      <div className="os-window">
        {/* Retro OS Titlebar */}
        <header className="os-titlebar">
          <div className="os-titlebar-left">
            <span className="os-dots" aria-hidden="true">
              <span className="os-dot os-dot-red" />
              <span className="os-dot os-dot-yellow" />
              <span className="os-dot os-dot-green" />
            </span>
            <span className="os-window-name">NHAN_OS // PORTFOLIO.EXE</span>
          </div>

          <div className="os-titlebar-right">
            <span className="os-location-pill">{profile.location}</span>
            <button
              type="button"
              className="os-btn os-btn-sm os-theme-btn"
              onClick={handleToggleTheme}
              aria-label={
                renderedScheme === "dark"
                  ? "Switch to light theme"
                  : "Switch to dark theme"
              }
            >
              {renderedScheme === "dark" ? <SunIcon /> : <MoonIcon />}
              <span className="os-theme-label">
                {renderedScheme === "dark" ? "Light" : "Dark"}
              </span>
            </button>
          </div>
        </header>

        {/* Recruiter-First Hero Band */}
        <section className="os-hero" aria-label="Developer overview">
          <div className="os-hero-main">
            <h1 className="os-hero-name">{profile.name}</h1>
            <p className="os-hero-role">
              {profile.role} · {profile.focus}
            </p>
            <p className="os-hero-summary">{profile.summary}</p>
          </div>

          <div className="os-hero-actions">
            <a
              href={profile.resume}
              download
              className="os-btn os-btn-primary"
            >
              <DownloadIcon />
              <span>Download CV</span>
            </a>

            <button
              type="button"
              className="os-btn"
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
              className="os-btn"
            >
              <span>GitHub</span>
              <ExternalIcon />
            </a>

            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              className="os-btn"
            >
              <span>LinkedIn</span>
              <ExternalIcon />
            </a>
          </div>
        </section>

        {/* Sticky OS Workspace Tab Bar */}
        <nav className="os-tabbar" aria-label="Portfolio sections">
          <div className="os-tablist" role="tablist">
            {TABS.map((tab, idx) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  className={`os-tab ${selected ? "is-active" : ""}`}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                >
                  <span className="pixel-tag os-tab-num">{tab.index}</span>
                  <span>{tab.label}</span>
                  {tab.id === "projects" && (
                    <span className="os-tab-count">{projects.length}</span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Active Workspace Content */}
        <main id="main-workspace" className="os-workspace">
          {activeTab === "projects" && (
            <section
              id="panel-projects"
              role="tabpanel"
              aria-labelledby="tab-projects"
              className="os-panel"
            >
              <div className="panel-toolbar">
                <h2 className="panel-heading">Selected Engineering Work</h2>
                <div className="project-jump-bar" aria-label="Jump to project">
                  {projects.map((p) => (
                    <a key={p.id} href={`#${p.id}`} className="jump-pill">
                      <span className="pixel-tag">{p.index}</span>
                      <span>{p.title}</span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="projects-stack">
                {projects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    copiedCmd={copiedCmd}
                    onCopyCommand={handleCopyCommand}
                    onOpenLightbox={setLightboxImage}
                  />
                ))}
              </div>
            </section>
          )}

          {activeTab === "skills" && (
            <section
              id="panel-skills"
              role="tabpanel"
              aria-labelledby="tab-skills"
              className="os-panel"
            >
              <div className="panel-toolbar">
                <h2 className="panel-heading">Skills &amp; Project Proof</h2>
                <p className="panel-lead">
                  Every technology listed below is backed by shipped source code
                  in the projects tab.
                </p>
              </div>

              <div className="skills-grid">
                {skills.map((group, idx) => (
                  <article key={group.name} className="sub-window skill-card">
                    <header className="sub-titlebar">
                      <span className="pixel-tag">0{idx + 1}</span>
                      <h3 className="sub-title">{group.name}</h3>
                    </header>

                    <div className="sub-body">
                      <ul className="skill-tools">
                        {group.tools.map((tool) => (
                          <li key={tool} className="tool-chip">
                            {tool}
                          </li>
                        ))}
                      </ul>

                      <div className="proof-row">
                        <span className="proof-label">Verified in:</span>
                        <div className="proof-links">
                          {group.proof.map((title) => {
                            const match = projects.find(
                              (p) => p.title === title,
                            );
                            return (
                              <button
                                key={title}
                                type="button"
                                className="proof-btn"
                                onClick={() =>
                                  match && jumpToProject(match.id)
                                }
                              >
                                {title}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {activeTab === "history" && (
            <section
              id="panel-history"
              role="tabpanel"
              aria-labelledby="tab-history"
              className="os-panel"
            >
              <div className="panel-toolbar">
                <h2 className="panel-heading">Education &amp; Project History</h2>
                <p className="panel-lead">
                  Academic foundations and chronological build log.
                </p>
              </div>

              <div className="timeline-list">
                {timeline.map((item) => (
                  <article key={item.title} className="sub-window timeline-card">
                    <header className="sub-titlebar timeline-bar">
                      <span className="timeline-date">{item.date}</span>
                      {item.badge && (
                        <span className="distinction-pill">{item.badge}</span>
                      )}
                    </header>
                    <div className="sub-body">
                      <h3 className="timeline-title">{item.title}</h3>
                      <p className="timeline-text">{item.text}</p>
                      {item.projectId && (
                        <button
                          type="button"
                          className="os-btn os-btn-sm timeline-jump"
                          onClick={() => jumpToProject(item.projectId)}
                        >
                          Inspect project
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {activeTab === "contact" && (
            <section
              id="panel-contact"
              role="tabpanel"
              aria-labelledby="tab-contact"
              className="os-panel"
            >
              <div className="sub-window contact-window">
                <header className="sub-titlebar">
                  <span className="pixel-tag">04</span>
                  <h2 className="sub-title">Resume &amp; Direct Contact</h2>
                </header>

                <div className="sub-body contact-body">
                  <p className="contact-lead">
                    Open to full-stack and backend software engineering roles.
                    Download the 1-page PDF resume, email directly, or review
                    the repositories.
                  </p>

                  <div className="contact-actions">
                    <a
                      href={`mailto:${profile.email}`}
                      className="os-btn os-btn-primary"
                    >
                      <MailIcon />
                      <span>Email {profile.email}</span>
                    </a>

                    <button
                      type="button"
                      className="os-btn"
                      onClick={handleCopyEmail}
                    >
                      {copiedEmail ? <CheckIcon /> : <CopyIcon />}
                      <span>
                        {copiedEmail ? "Email copied" : "Copy email address"}
                      </span>
                    </button>

                    <a
                      href={profile.resume}
                      download
                      className="os-btn"
                    >
                      <DownloadIcon />
                      <span>Download PDF resume</span>
                    </a>
                  </div>

                  <dl className="contact-meta">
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
                          className="inline-link"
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
                          className="inline-link"
                        >
                          linkedin.com/in/trantrongnhan
                        </a>
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </section>
          )}
        </main>

        {/* Retro OS Status Bar */}
        <footer className="os-statusbar">
          <div className="statusbar-left">
            <span className="status-indicator" aria-hidden="true" />
            <span>READY · 4 VERIFIED PROJECTS</span>
          </div>
          <div className="statusbar-right">
            <span>{profile.name}</span>
            <span aria-hidden="true">·</span>
            <a href={profile.resume} download className="status-link">
              CV.PDF
            </a>
          </div>
        </footer>
      </div>

      <LightboxDialog
        image={lightboxImage}
        onClose={() => setLightboxImage(null)}
      />
    </div>
  );
}
