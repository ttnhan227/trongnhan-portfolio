import { useState } from "react";
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  ExpandIcon,
  ExternalIcon,
  TerminalIcon,
} from "./Icons";
import { DesktopIconSvg } from "./PixelIcons";
import GroundworkDemo from "./demos/GroundworkDemo";
import LogiFlowDemo from "./demos/LogiFlowDemo";
import ReconDemo from "./demos/ReconDemo";
import TenvoraDemo from "./demos/TenvoraDemo";

function ProjectDemoRunner({ id }) {
  if (id === "groundwork") return <GroundworkDemo />;
  if (id === "recon-qa") return <ReconDemo />;
  if (id === "tenvora") return <TenvoraDemo />;
  if (id === "logiflow") return <LogiFlowDemo />;
  return null;
}

export default function ProjectWindowContent({
  project,
  copiedCmd,
  onCopyCommand,
  onOpenLightbox,
}) {
  const [viewMode, setViewMode] = useState("demo");
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const currentImage = project.images[activeImageIndex] || project.images[0];

  const handleGalleryKeyDown = (e, idx) => {
    const count = project.images.length;
    let next = -1;
    if (e.key === "ArrowRight") next = (idx + 1) % count;
    else if (e.key === "ArrowLeft") next = (idx - 1 + count) % count;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = count - 1;
    if (next !== -1) {
      e.preventDefault();
      setActiveImageIndex(next);
      e.currentTarget.parentElement
        ?.querySelectorAll('[role="tab"]')
        [next]?.focus();
    }
  };

  return (
    <article className="win-project-doc" id={project.id}>
      <div className="win-doc-top-row">
        <div className="win-doc-header">
          <div className="win-doc-icon" aria-hidden="true">
            <DesktopIconSvg id={project.id} size={34} />
          </div>
          <div className="win-doc-titles">
            <div className="win-doc-meta">
              <span>{project.date}</span>
              <span aria-hidden="true">·</span>
              <span>{project.scope}</span>
            </div>
            <h2 className="win-doc-h2">{project.title}</h2>
            <p className="win-doc-tagline">{project.summary}</p>
          </div>
        </div>

        <div
          className="win-mode-tabs"
          role="tablist"
          aria-label={`${project.title} view mode`}
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "demo"}
            className={`win95-btn win-tab-btn ${viewMode === "demo" ? "is-pressed" : ""}`}
            onClick={() => setViewMode("demo")}
          >
            ▶ Interactive Demo
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "specs"}
            className={`win95-btn win-tab-btn ${viewMode === "specs" ? "is-pressed" : ""}`}
            onClick={() => setViewMode("specs")}
          >
            Screenshots &amp; Specs
          </button>
        </div>
      </div>

      {viewMode === "demo" ? (
        <ProjectDemoRunner id={project.id} />
      ) : (
        <div className="win-project-split">
          <div className="win-project-left">
            <p className="win-doc-lead">{project.description}</p>

            {project.command && (
              <div className="win-cmd-box">
                <span className="win-cmd-prompt" aria-hidden="true">
                  <TerminalIcon />
                </span>
                <code className="win-cmd-code">{project.command}</code>
                <button
                  type="button"
                  className="win95-btn"
                  onClick={() => onCopyCommand(project.command)}
                  aria-label={`Copy command ${project.command}`}
                >
                  {copiedCmd === project.command ? <CheckIcon /> : <CopyIcon />}
                  <span>{copiedCmd === project.command ? "Copied" : "Copy"}</span>
                </button>
              </div>
            )}

            <div className="win-notes-panel">
              <h3 className="win-section-h3">Engineering &amp; Architecture Notes</h3>
              <ul className="win-features-list">
                {project.features.map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>
              {project.note && (
                <p className="win-arch-note">
                  <strong>Note:</strong> {project.note}
                </p>
              )}
            </div>

            <div className="win-stack-row" aria-label={`${project.title} stack`}>
              {project.stack.map((tech) => (
                <span key={tech} className="win-stack-tag">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="win-gallery-section">
            {project.images.length > 1 && (
              <div
                className="win-gallery-tabs"
                role="tablist"
                aria-label={`${project.title} screenshots`}
              >
                {project.images.map((img, i) => (
                  <button
                    key={img.image}
                    type="button"
                    role="tab"
                    aria-selected={i === activeImageIndex}
                    tabIndex={i === activeImageIndex ? 0 : -1}
                    className={`win95-btn win-tab-btn ${i === activeImageIndex ? "is-pressed" : ""}`}
                    onClick={() => setActiveImageIndex(i)}
                    onKeyDown={(e) => handleGalleryKeyDown(e, i)}
                  >
                    <span>0{i + 1}</span>
                    <span>{img.title}</span>
                  </button>
                ))}
              </div>
            )}

            <figure className="win-photo-stage">
              <button
                type="button"
                className="win-photo-btn"
                onClick={() => onOpenLightbox(currentImage)}
                aria-label={`Expand ${project.title} screenshot: ${currentImage.title}`}
              >
                <span className="win-photo-frame">
                  <img
                    src={currentImage.image}
                    alt={`${project.title} — ${currentImage.title}`}
                    width={currentImage.width}
                    height={currentImage.height}
                    loading="lazy"
                    decoding="async"
                    className={`gallery-img ${currentImage.format === "phone" ? "is-phone" : ""}`}
                  />
                  <span className="win-photo-shine" aria-hidden="true" />
                  <span className="win-zoom-pill" aria-hidden="true">
                    <ExpandIcon />
                    <span>Full size</span>
                  </span>
                </span>
              </button>
              <figcaption className="win-photo-caption">
                <strong>{currentImage.title}</strong>
                {currentImage.caption ? ` — ${currentImage.caption}` : ""}
              </figcaption>
            </figure>
          </div>
        </div>
      )}

      <div className="win-actions-bar">
        <a
          href={project.live}
          target="_blank"
          rel="noreferrer"
          className="win95-btn win95-btn-primary"
        >
          <span>{project.liveLabel}</span>
          <ExternalIcon />
        </a>
        <a
          href={project.repo}
          target="_blank"
          rel="noreferrer"
          className="win95-btn"
        >
          <span>View source</span>
          <ExternalIcon />
        </a>
        {project.downloads?.map((dl) => (
          <a
            key={dl.href}
            href={dl.href}
            target="_blank"
            rel="noreferrer"
            className="win95-btn"
          >
            <DownloadIcon />
            <span>{dl.label}</span>
          </a>
        ))}
      </div>
    </article>
  );
}
