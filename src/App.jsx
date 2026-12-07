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
import {
  PixelSectionIcon,
  PixelWorkstationIcon,
} from "./components/PixelIcons";
import LightboxDialog from "./components/LightboxDialog";
import ProjectCard from "./components/ProjectCard";

const TABS = [
  { id: "projects", index: "01", label: "Devlog & Projects", short: "Projects", subtitle: "4 featured builds" },
  { id: "skills", index: "02", label: "Skills & Proof", short: "Skills", subtitle: "Verified stack" },
  { id: "history", index: "03", label: "Timeline & Edu", short: "History", subtitle: "2023–2026 log" },
  { id: "contact", index: "04", label: "Resume & Contact", short: "Contact", subtitle: "CV & direct links" },
];

const CATEGORIES = [
  { id: "all", label: "All posts", count: projects.length },
  { id: "desktop", label: "Desktop & Systems", count: projects.filter((p) => p.category === "desktop").length },
  { id: "qa", label: "QA & Tooling", count: projects.filter((p) => p.category === "qa").length },
  { id: "fullstack", label: "Full-Stack & Mobile", count: projects.filter((p) => p.category === "fullstack").length },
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
  const [activeCategory, setActiveCategory] = useState("all");
  const [renderedScheme, setRenderedScheme] = useState(getResolvedScheme);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);

  const emailTimer = useRef(null);
  const cmdTimer = useRef(null);

  const filteredProjects =
    activeCategory === "all"
      ? projects
      : projects.filter((p) => p.category === activeCategory);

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
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (idx + 1) % count;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (idx - 1 + count) % count;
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
    setActiveCategory("all");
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
      {/* Subtle ambient drifting pixel motifs on desktop wallpaper */}
      <div className="ambient-pixels" aria-hidden="true">
        <span className="ambient-spark s1">✦</span>
        <span className="ambient-spark s2">+</span>
        <span className="ambient-spark s3">◇</span>
        <span className="ambient-spark s4">✦</span>
        <span className="ambient-spark s5">+</span>
      </div>

      <a href="#main-workspace" className="skip-link">
        Skip to main content
      </a>

      {/* Top Retro OS Menubar */}
      <header className="os-topbar">
        <div className="os-topbar-inner">
          <div className="os-topbar-left">
            <span className="os-dots" aria-hidden="true">
              <span className="os-dot os-dot-red" />
              <span className="os-dot os-dot-yellow" />
              <span className="os-dot os-dot-green" />
            </span>
            <span className="os-window-name">NHAN_OS // DEVLOG.EXE</span>
          </div>

          <div className="os-topbar-right">
            <span className="status-chip">
              <span className="status-pulse" aria-hidden="true" />
              <span>OPEN TO ROLES</span>
            </span>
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
              <span>{renderedScheme === "dark" ? "Light" : "Dark"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Two-Column Retro OS Blog Layout */}
      <div className="blog-layout">
        {/* Left Sticky Sidebar */}
        <aside className="blog-sidebar" aria-label="Author profile and directory">
          {/* Author Profile Card Window */}
          <section className="os-card profile-card" style={{ "--i": 0 }}>
            <header className="card-titlebar">
              <span className="pixel-tag">ABOUT_ME.SYS</span>
              <span className="os-dots os-dots-sm" aria-hidden="true">
                <span className="os-dot os-dot-red" />
                <span className="os-dot os-dot-yellow" />
                <span className="os-dot os-dot-green" />
              </span>
            </header>

            <div className="card-body">
              <div className="author-badge-row">
                <div className="author-avatar" aria-hidden="true">
                  <PixelWorkstationIcon />
                </div>
                <div className="author-identity">
                  <h1 className="author-name">{profile.name}</h1>
                  <p className="author-role">{profile.role}</p>
                  <p className="author-loc">{profile.location}</p>
                </div>
              </div>

              <p className="author-bio">{profile.summary}</p>

              <div className="author-cta-grid">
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
                  <span>{copiedEmail ? "Copied!" : "Copy email"}</span>
                </button>

                <a
                  href={profile.github}
                  target="_blank"
                  rel="noreferrer"
                  className="os-btn os-btn-sky"
                >
                  <span>GitHub</span>
                  <ExternalIcon />
                </a>

                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="os-btn os-btn-sky"
                >
                  <span>LinkedIn</span>
                  <ExternalIcon />
                </a>
              </div>
            </div>
          </section>

          {/* Directory Navigation Window (ii-nya.com style icon rows) */}
          <nav className="os-card directory-card" aria-label="Portfolio sections" style={{ "--i": 1 }}>
            <header className="card-titlebar">
              <span className="pixel-tag">DIRECTORY.DIR</span>
              <span className="pixel-tag muted-tag">4 SECTORS</span>
            </header>

            <div className="directory-list" role="tablist" aria-orientation="vertical">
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
                    className={`dir-row ${selected ? "is-active" : ""}`}
                    onClick={() => setActiveTab(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  >
                    <span className="dir-icon-box" aria-hidden="true">
                      <PixelSectionIcon kind={tab.id} />
                    </span>
                    <span className="dir-text">
                      <span className="dir-label">{tab.short}</span>
                      <span className="dir-sub">{tab.subtitle}</span>
                    </span>
                    <span className="dir-go" aria-hidden="true">
                      {selected ? "▶ ON" : "▶ GO"}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Mini Retro Dev HUD Widget (inspired by ii-nya.com bottom-left HUD) */}
          <section className="os-card hud-card" aria-label="Active workspace status" style={{ "--i": 2 }}>
            <header className="card-titlebar">
              <span className="pixel-tag">NOW_BUILDING.LOG</span>
              <span className="eq-bars" aria-hidden="true">
                <span className="eq-bar b1" />
                <span className="eq-bar b2" />
                <span className="eq-bar b3" />
                <span className="eq-bar b4" />
                <span className="eq-bar b5" />
                <span className="eq-bar b6" />
              </span>
            </header>

            <div className="card-body hud-body">
              <div className="hud-track-row">
                <span className="pixel-tag hud-badge">ACTIVE</span>
                <span className="hud-track-text">Groundwork · Recon QA · Tenvora</span>
              </div>
              <div className="hud-stat-row">
                <span className="hud-stat-label">SHIPPED</span>
                <div className="hud-meter" aria-hidden="true">
                  <span className="hud-meter-fill" />
                </div>
                <span className="pixel-tag hud-stat-val">4/4</span>
              </div>
              <p className="hud-footnote">
                FPT Academy Distinction · 84.25/100
              </p>
            </div>
          </section>
        </aside>

        {/* Right Main Blog Feed */}
        <main id="main-workspace" className="blog-feed">
          {activeTab === "projects" && (
            <section
              id="panel-projects"
              role="tabpanel"
              aria-labelledby="tab-projects"
              className="feed-section"
            >
              {/* Pinned Blog Banner & Category Filter */}
              <div className="os-card feed-banner" style={{ "--i": 0 }}>
                <header className="card-titlebar">
                  <span className="pixel-tag">DEVLOG // PINNED</span>
                  <span className="pixel-tag muted-tag">
                    {filteredProjects.length} ENTRIES
                  </span>
                </header>
                <div className="card-body feed-banner-body">
                  <h2 className="feed-heading">
                    Engineering Devlog &amp; Projects
                    <span className="blink-cursor" aria-hidden="true">_</span>
                  </h2>
                  <p className="feed-intro">
                    Build notes, real screenshots, and source code from native Windows utilities,
                    open-source QA tooling, and full-stack web &amp; mobile systems.
                  </p>

                  <div className="filter-pills" role="group" aria-label="Filter projects by category">
                    {CATEGORIES.map((cat) => {
                      const active = activeCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          className={`filter-pill ${active ? "is-active" : ""}`}
                          aria-pressed={active}
                          onClick={() => setActiveCategory(cat.id)}
                        >
                          <span>{cat.label}</span>
                          <span className="filter-count">{cat.count}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Blog Post Feed */}
              <div className="posts-feed">
                {filteredProjects.map((project, idx) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    index={idx + 1}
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
              className="feed-section"
            >
              <div className="os-card feed-banner" style={{ "--i": 0 }}>
                <header className="card-titlebar">
                  <span className="pixel-tag">SKILLS // VERIFIED</span>
                  <span className="pixel-tag muted-tag">4 DOMAINS</span>
                </header>
                <div className="card-body feed-banner-body">
                  <h2 className="feed-heading">
                    Skills &amp; Project Proof
                    <span className="blink-cursor" aria-hidden="true">_</span>
                  </h2>
                  <p className="feed-intro">
                    Every technology listed below is tied directly to shipped source code in the devlog.
                  </p>
                </div>
              </div>

              <div className="skills-grid">
                {skills.map((group, idx) => (
                  <article
                    key={group.name}
                    className="os-card skill-card"
                    style={{ "--i": idx + 1 }}
                  >
                    <header className="card-titlebar">
                      <span className="pixel-tag">0{idx + 1} // {group.name}</span>
                    </header>

                    <div className="card-body">
                      <ul className="skill-tools">
                        {group.tools.map((tool) => (
                          <li key={tool} className="tool-chip">
                            {tool}
                          </li>
                        ))}
                      </ul>

                      <div className="dash-divider" aria-hidden="true" />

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
                                className="os-btn os-btn-sm proof-btn"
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
              className="feed-section"
            >
              <div className="os-card feed-banner" style={{ "--i": 0 }}>
                <header className="card-titlebar">
                  <span className="pixel-tag">ARCHIVE // 2023–2026</span>
                  <span className="pixel-tag muted-tag">{timeline.length} LOGS</span>
                </header>
                <div className="card-body feed-banner-body">
                  <h2 className="feed-heading">
                    Education &amp; Project History
                    <span className="blink-cursor" aria-hidden="true">_</span>
                  </h2>
                  <p className="feed-intro">
                    Academic foundations and chronological engineering milestones.
                  </p>
                </div>
              </div>

              <div className="timeline-list">
                {timeline.map((item, idx) => (
                  <article
                    key={item.title}
                    className="os-card timeline-card"
                    style={{ "--i": idx + 1 }}
                  >
                    <header className="card-titlebar">
                      <span className="timeline-date">{item.date}</span>
                      {item.badge && (
                        <span className="distinction-pill">{item.badge}</span>
                      )}
                    </header>
                    <div className="card-body">
                      <h3 className="timeline-title">{item.title}</h3>
                      <p className="timeline-text">{item.text}</p>
                      {item.projectId && (
                        <button
                          type="button"
                          className="os-btn os-btn-sm os-btn-sky timeline-jump"
                          onClick={() => jumpToProject(item.projectId)}
                        >
                          Read devlog entry ▶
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
              className="feed-section"
            >
              <div className="os-card contact-window" style={{ "--i": 0 }}>
                <header className="card-titlebar">
                  <span className="pixel-tag">CONTACT.TXT</span>
                  <span className="pixel-tag muted-tag">DIRECT</span>
                </header>

                <div className="card-body contact-body">
                  <h2 className="feed-heading">
                    Resume &amp; Direct Contact
                    <span className="blink-cursor" aria-hidden="true">_</span>
                  </h2>
                  <p className="contact-lead">
                    Open to full-stack and backend software engineering roles.
                    Download the 1-page PDF resume, email directly, or inspect
                    the source repositories.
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
                      className="os-btn os-btn-warm"
                    >
                      <DownloadIcon />
                      <span>Download PDF resume</span>
                    </a>
                  </div>

                  <div className="dash-divider" aria-hidden="true" />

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
      </div>

      {/* Footer Status Strip */}
      <footer className="os-footer">
        <div className="os-footer-inner">
          <span>{profile.name} · {profile.location}</span>
          <span className="footer-right">
            <span className="pixel-tag">4 VERIFIED BUILDS ✦</span>
          </span>
        </div>
      </footer>

      <LightboxDialog
        image={lightboxImage}
        onClose={() => setLightboxImage(null)}
      />
    </div>
  );
}
