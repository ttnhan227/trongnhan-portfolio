import { useState, useRef, useEffect } from "react";
import { projects } from "../data/questProjects";
import { profile, chapters, skills } from "../data/villageContent";

function TechGlyph({ kind = "chip", className = "" }) {
  if (kind === "terminal") {
    return (
      <svg className={"tech-glyph " + className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="4 17 10 11 4 5" />
        <line x1="12" y1="19" x2="20" y2="19" />
      </svg>
    );
  }
  if (kind === "server") {
    return (
      <svg className={"tech-glyph " + className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
        <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
        <line x1="6" y1="6" x2="6.01" y2="6" />
        <line x1="6" y1="18" x2="6.01" y2="18" />
      </svg>
    );
  }
  if (kind === "desktop") {
    return (
      <svg className={"tech-glyph " + className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    );
  }
  if (kind === "database") {
    return (
      <svg className={"tech-glyph " + className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
      </svg>
    );
  }
  if (kind === "shield") {
    return (
      <svg className={"tech-glyph " + className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    );
  }
  if (kind === "network") {
    return (
      <svg className={"tech-glyph " + className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="16" y="16" width="6" height="6" rx="1" />
        <rect x="2" y="16" width="6" height="6" rx="1" />
        <rect x="9" y="2" width="6" height="6" rx="1" />
        <path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3" />
        <path d="M12 12V8" />
      </svg>
    );
  }
  if (kind === "craftsman") {
    return (
      <svg className={"tech-glyph " + className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      </svg>
    );
  }
  if (kind === "mail") {
    return (
      <svg className={"tech-glyph " + className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect width="20" height="16" x="2" y="4" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </svg>
    );
  }
  if (kind === "book") {
    return (
      <svg className={"tech-glyph " + className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    );
  }
  // default chip
  return (
    <svg className={"tech-glyph " + className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <rect x="9" y="9" width="6" height="6" />
      <line x1="9" y1="1" x2="9" y2="4" /><line x1="15" y1="1" x2="15" y2="4" />
      <line x1="9" y1="20" x2="9" y2="23" /><line x1="15" y1="20" x2="15" y2="23" />
      <line x1="20" y1="9" x2="23" y2="9" /><line x1="20" y1="15" x2="23" y2="15" />
      <line x1="1" y1="9" x2="4" y2="9" /><line x1="1" y1="15" x2="4" y2="15" />
    </svg>
  );
}

function Link({ href, children, download = false, className = "" }) {
  return (
    <a
      href={href}
      target={download || href.startsWith("mailto:") ? undefined : "_blank"}
      rel="noreferrer"
      download={download || undefined}
      className={className}
    >
      {children}
      <span aria-hidden="true">{download ? " \u2193\uFE0E" : " \u2197\uFE0E"}</span>
    </a>
  );
}

function ProjectGallery({ project, onOpenLightbox }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const currentImg = project.images[activeIdx] || project.images[0];

  const handleTabKeyDown = (e, idx) => {
    const count = project.images.length;
    let next = -1;
    if (e.key === "ArrowRight") next = (idx + 1) % count;
    else if (e.key === "ArrowLeft") next = (idx - 1 + count) % count;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = count - 1;
    if (next !== -1) {
      e.preventDefault();
      setActiveIdx(next);
      e.currentTarget.parentElement?.querySelectorAll('[role="tab"]')[next]?.focus();
    }
  };

  return (
    <div className="portfolio-gallery">
      {project.images.length > 1 && (
        <div
          className="gallery-nav"
          role="tablist"
          aria-label={`${project.title} screenshot selection`}
        >
          {project.images.map((img, i) => (
            <button
              key={img.image}
              type="button"
              role="tab"
              aria-selected={i === activeIdx}
              className={`gallery-tab-btn ${i === activeIdx ? "active" : ""}`}
              onClick={() => setActiveIdx(i)}
              onKeyDown={(e) => handleTabKeyDown(e, i)}
            >
              <span className="gallery-tab-num">0{i + 1}</span>
              <span className="gallery-tab-title">{img.title}</span>
            </button>
          ))}
        </div>
      )}
      <figure className="gallery-display-card">
        <button
          type="button"
          className="gallery-img-btn"
          onClick={() => onOpenLightbox(currentImg)}
          aria-label={`View full resolution image: ${currentImg.title}`}
        >
          <span className="gallery-img-wrapper">
            <img
              src={currentImg.image}
              alt={currentImg.title}
              width={currentImg.width}
              height={currentImg.height}
              loading="lazy"
              decoding="async"
              className={`gallery-preview-img ${currentImg.format === "phone" ? "mobile-aspect" : ""}`}
            />
            <span className="gallery-zoom-badge" aria-hidden="true">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 3 21 3 21 9" />
                <polyline points="9 21 3 21 3 15" />
                <line x1="21" y1="3" x2="14" y2="10" />
                <line x1="3" y1="21" x2="10" y2="14" />
              </svg>
              <span>Expand</span>
            </span>
          </span>
        </button>
        <figcaption className="gallery-caption">
          <strong>{currentImg.title}</strong>
          {currentImg.caption && <span> — {currentImg.caption}</span>}
        </figcaption>
      </figure>
    </div>
  );
}

export default function PlainPortfolio({ onPlay }) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(null);
  const [lightboxImg, setLightboxImg] = useState(null);
  const lightboxRef = useRef(null);
  const pressedOutsideLightbox = useRef(false);
  const emailTimer = useRef(null);
  const cmdTimer = useRef(null);

  const isOutsideLightbox = (e) => {
    const r = lightboxRef.current?.getBoundingClientRect();
    if (!r) return false;
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  useEffect(() => {
    return () => {
      clearTimeout(emailTimer.current);
      clearTimeout(cmdTimer.current);
    };
  }, []);

  useEffect(() => {
    const dialog = lightboxRef.current;
    if (!dialog) return;
    if (lightboxImg && !dialog.open) {
      dialog.showModal();
    } else if (!lightboxImg && dialog.open) {
      dialog.close();
    }
  }, [lightboxImg]);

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

  return (
    <main className="plain-portfolio" id="portfolio">
      <a href="#portfolio-top" className="visually-hidden skip-link">
        Skip to main content
      </a>

      {/* Top Banner Navigation */}
      <nav className="portfolio-top-nav" aria-label="Portfolio mode navigation">
        <a className="plain-back ui-btn-wood" href="#home" onClick={onPlay}>
          ← Back to the village
        </a>
        <div className="nav-jump-links">
          <a href="#plain-projects">Projects</a>
          <a href="#plain-skills">Skills</a>
          <a href="#plain-education">History</a>
          <a href="#plain-contact">Contact</a>
        </div>
      </nav>

      {/* Hero / Field Manual Header */}
      <header className="portfolio-header ui-frame-wood">
        <p className="micro hero-eyebrow">
          WORKSHOP FIELD MANUAL · HO CHI MINH CITY, VIETNAM
        </p>

        <h1 id="portfolio-top" tabIndex={-1} className="portfolio-title">
          {profile.name}
        </h1>

        <p className="portfolio-subtitle">
          Backend (.NET · Java · Python) &amp; QA Automation Engineer
        </p>

        <p className="portfolio-summary-statement">
          FPT Academy (Aptech) Software Engineering graduate (Distinction, 84.25/100) targeting Fresher/Junior Backend and QA Automation roles in Ho Chi Minh City—with 4 deployed/packaged systems backed by 700+ automated tests and CI/CD.
        </p>

        {/* Primary Action Buttons */}
        <div className="portfolio-action-hub">
          <a
            href={profile.resume}
            download
            className="action-btn ui-btn-parchment primary-action-btn"
          >
            Download résumé
          </a>

          <button
            type="button"
            className="action-btn ui-btn-wood secondary-action-btn"
            onClick={handleCopyEmail}
            aria-label="Copy email address"
          >
            <span>{copiedEmail ? "✓ Email Copied!" : "Copy Email"}</span>
          </button>

          <div className="real-links external-links-group">
            <Link href={profile.github} className="link-pill">
              GitHub
            </Link>
            <Link href={profile.linkedin} className="link-pill">
              LinkedIn
            </Link>
          </div>
        </div>
      </header>

      {/* Projects Section */}
      <section aria-labelledby="plain-projects-title" className="portfolio-section" id="plain-projects">
        <div className="section-title-wrap">
          <img src="/styles/village/icons/projects.png" alt="" width="24" height="24" className="manual-section-icon" />
          <h2 id="plain-projects-title">Projects</h2>
          <span className="section-count-badge">4 Featured Builds</span>
        </div>

        <div className="projects-list">
          {projects.map((p) => (
            <article key={p.id} id={p.id} className="project-entry-card ui-frame-wood">
              <div className="project-card-header">
                <div className="project-meta-top">
                  <span className="micro project-kind-tag">
                    <img src={`/styles/village/icons/${p.icon}.png`} alt="" width="24" height="24" className="manual-section-icon" />
                    {p.kind}
                  </span>
                  <span className="project-role-badge">{p.role}</span>
                </div>

                <h3 className="project-title-text">{p.title}</h3>
                <p className="project-tagline-text">{p.summary}</p>
              </div>

              <p className="project-overview-body">{p.description}</p>

              {/* Install Command if available */}
              {p.command && (
                <div className="package-install-box">
                  <span className="install-label">Package install:</span>
                  <button
                    type="button"
                    className="install-cmd-btn"
                    onClick={() => handleCopyCommand(p.command)}
                    aria-label={`Copy command: ${p.command}`}
                  >
                    <code>{p.command}</code>
                    <span className="copy-tag">
                      {copiedCmd === p.command ? "Copied!" : "Copy"}
                    </span>
                  </button>
                </div>
              )}

              {/* Technical Features & Engineering Highlights */}
              {p.features && p.features.length > 0 && (
                <div className="project-engineering-block">
                  <h4 className="engineering-block-title">Key Engineering & Architecture</h4>
                  <ul className="engineering-features-list">
                    {p.features.map((feat) => (
                      <li key={feat}>{feat}</li>
                    ))}
                  </ul>
                  {p.note && (
                    <div className="engineering-note-box">
                      <strong>Architecture Note:</strong> {p.note}
                    </div>
                  )}
                </div>
              )}

              {/* Tech Stack Chips */}
              <div className="stack-container">
                <span className="stack-label">Stack:</span>
                <div className="stack-pills-wrap">
                  {p.stack.map((tech) => (
                    <span key={tech} className="tech-badge">
                      {tech}
                    </span>
                  ))}
                </div>
                {/* Plain-stack for search / e2e compatibility */}
                <p className="plain-stack screen-reader">{p.stack.join(" · ")}</p>
              </div>

              {/* Interactive Visual Evidence / Gallery */}
              <ProjectGallery
                project={p}
                onOpenLightbox={(img) => setLightboxImg(img)}
              />

              {/* Action Destinations */}
              <div className="real-links project-links-row">
                <Link
                  href={p.live}
                  className="project-action-link ui-btn-parchment primary-project-link"
                >
                  {p.liveLabel || "View project"}
                </Link>
                <Link href={p.repo} className="project-action-link ui-btn-wood">
                  View source
                </Link>
                {p.downloads?.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    download
                    className="project-action-link ui-btn-wood download-project-link"
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Skills Section */}
      <section aria-labelledby="plain-skills-title" className="portfolio-section" id="plain-skills">
        <div className="section-title-wrap">
          <img src="/styles/village/icons/skills.png" alt="" width="24" height="24" className="manual-section-icon" />
          <h2 id="plain-skills-title">Skills & Verification</h2>
        </div>

        <p className="section-intro">
          Technologies applied in production and working projects. Each skill category is tied directly
          to verified implementation evidence.
        </p>

        <div className="skills-grid-layout">
          {skills.map((s, idx) => (
            <div key={s.name} className="skill-category-card ui-frame-wood">
              <div className="skill-card-top">
                <img
                  src={`/styles/village/icons/${["skills", "groundwork", "story", "recon"][idx % 4]}.png`}
                  alt=""
                  width="24"
                  height="24"
                  className="manual-section-icon"
                />
                <h3 className="skill-cat-name">{s.name}</h3>
              </div>

              <div className="skill-tools-list">
                {s.tools.map((t) => (
                  <span key={t} className="tool-chip">
                    {t}
                  </span>
                ))}
              </div>

              {/* Plain text representation for screen-readers & fast parsing */}
              <p className="screen-reader">
                <strong>{s.name}:</strong> {s.tools.join(" · ")}
              </p>

              {s.proof && (
                <div className="skill-proof-box">
                  <span className="proof-label">Demonstrated in:</span>
                  <div className="proof-tags">
                    {s.proof.map((title) => (
                      <a
                        key={title}
                        href={`#${projects.find((p) => p.title === title)?.id || ""}`}
                        className="proof-link-tag"
                      >
                        {title}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Education & Project History */}
      <section aria-labelledby="plain-education-title" className="portfolio-section" id="plain-education">
        <div className="section-title-wrap">
          <img src="/styles/village/icons/story.png" alt="" width="24" height="24" className="manual-section-icon" />
          <h2 id="plain-education-title">Education & project history</h2>
        </div>

        <div className="timeline-container">
          {chapters.map((c, idx) => (
            <article key={c.title} className="timeline-entry-card">
              <div className="timeline-marker" aria-hidden="true">
                <span className="marker-dot" />
                {idx < chapters.length - 1 && <span className="marker-line" />}
              </div>

              <div className="timeline-content">
                <div className="timeline-meta-row">
                  <span className="micro timeline-date">{c.date}</span>
                  {c.text.includes("Distinction") && (
                    <span className="distinction-badge">Distinction 84.25/100</span>
                  )}
                </div>

                <h3 className="timeline-title">{c.title}</h3>
                <p className="timeline-text">{c.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Recruiter Contact Card */}
      <section aria-labelledby="plain-contact-title" className="portfolio-section" id="plain-contact">
        <div className="contact-banner-card ui-frame-wood">
          <div className="section-title-wrap">
            <img src="/styles/village/icons/portfolio.png" alt="" width="24" height="24" className="manual-section-icon" />
            <h2 id="plain-contact-title">Get in Touch</h2>
          </div>

          <p className="contact-lead-text">
            Open to full-stack and backend software engineering roles. Reach out
            by email, download the 1-page CV, or inspect the source repositories.
          </p>

          <div className="contact-cta-row">
            <a
              href={"mailto:" + profile.email}
              className="action-btn ui-btn-parchment primary-action-btn"
            >
              <span>Send an Email {"\u2197\uFE0E"}</span>
            </a>

            <button
              type="button"
              className="action-btn ui-btn-wood secondary-action-btn"
              onClick={handleCopyEmail}
            >
              <span>{copiedEmail ? "✓ Email Copied!" : "Copy: " + profile.email}</span>
            </button>

            <a
              href={profile.resume}
              download
              className="action-btn ui-btn-wood secondary-action-btn"
            >
              <span>Open PDF CV {"\u2193\uFE0E"}</span>
            </a>
          </div>

          <div className="real-links contact-footer-links">
            <Link href={profile.github}>GitHub Profile</Link>
            <Link href={profile.linkedin}>LinkedIn Profile</Link>
            <a href="#portfolio" className="plain-back">
              ↑ Back to top
            </a>
          </div>
        </div>
      </section>

      {/* Native Lightbox Modal */}
      <dialog
        ref={lightboxRef}
        {...{ closedby: "any" }}
        className="lightbox-dialog"
        aria-labelledby="lightbox-title"
        onCancel={(e) => {
          e.preventDefault();
          setLightboxImg(null);
        }}
        onPointerDown={(e) => {
          pressedOutsideLightbox.current = isOutsideLightbox(e);
        }}
        onPointerUp={(e) => {
          if (pressedOutsideLightbox.current && isOutsideLightbox(e)) {
            setLightboxImg(null);
          }
          pressedOutsideLightbox.current = false;
        }}
      >
        {lightboxImg && (
          <>
            <header className="lightbox-header">
              <span id="lightbox-title" className="lightbox-title">
                {lightboxImg.title}
              </span>
              <button
                type="button"
                className="lightbox-close-btn"
                onClick={() => setLightboxImg(null)}
                aria-label="Close image preview"
              >
                ✕
              </button>
            </header>
            <div className="lightbox-content">
              <img
                src={lightboxImg.image}
                alt={lightboxImg.title}
                width={lightboxImg.width}
                height={lightboxImg.height}
                className="lightbox-image"
              />
              {lightboxImg.caption && (
                <p className="lightbox-caption">{lightboxImg.caption}</p>
              )}
            </div>
          </>
        )}
      </dialog>

      {/* Footer */}
      <footer className="portfolio-footer">
        <p className="footer-credits">
          Designed and built for Tran Trong Nhan · Ho Chi Minh City, Vietnam
        </p>
        <div className="footer-links-row">
          <Link href="/styles/rpg/CREDITS.md">Art & audio credits</Link>
          <a href="#home" onClick={onPlay}>
            Enter Village Game
          </a>
        </div>
      </footer>
    </main>
  );
}
