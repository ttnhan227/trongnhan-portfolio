import { useState } from "react";
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  ExpandIcon,
  ExternalIcon,
  TerminalIcon,
} from "./Icons";

export default function ProjectCard({
  project,
  copiedCmd,
  onCopyCommand,
  onOpenLightbox,
}) {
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
    <article id={project.id} className="project-window">
      <header className="project-titlebar">
        <div className="project-titlebar-left">
          <span className="pixel-tag project-index">{project.index}</span>
          <span className="project-kind">{project.kind}</span>
        </div>
        <span className="project-scope">{project.scope}</span>
      </header>

      <div className="project-body">
        <div className="project-grid">
          <div className="project-details">
            <h3 className="project-name">{project.title}</h3>
            <p className="project-summary">{project.summary}</p>
            <p className="project-description">{project.description}</p>

            {project.command && (
              <div className="install-strip">
                <span className="install-prompt" aria-hidden="true">
                  <TerminalIcon />
                </span>
                <code className="install-code">{project.command}</code>
                <button
                  type="button"
                  className="os-btn os-btn-sm"
                  onClick={() => onCopyCommand(project.command)}
                  aria-label={`Copy command ${project.command}`}
                >
                  {copiedCmd === project.command ? <CheckIcon /> : <CopyIcon />}
                  <span>{copiedCmd === project.command ? "Copied" : "Copy"}</span>
                </button>
              </div>
            )}

            <ul className="project-features">
              {project.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>

            {project.note && (
              <p className="project-note">
                <strong>Architecture note:</strong> {project.note}
              </p>
            )}

            <div className="stack-row" aria-label={`${project.title} technology stack`}>
              {project.stack.map((tech) => (
                <span key={tech} className="stack-chip">
                  {tech}
                </span>
              ))}
            </div>

            <div className="project-actions">
              <a
                href={project.live}
                target="_blank"
                rel="noreferrer"
                className="os-btn os-btn-primary"
              >
                <span>{project.liveLabel}</span>
                <ExternalIcon />
              </a>
              <a
                href={project.repo}
                target="_blank"
                rel="noreferrer"
                className="os-btn"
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
                  className="os-btn"
                >
                  <DownloadIcon />
                  <span>{dl.label}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="project-media">
            {project.images.length > 1 && (
              <div
                className="gallery-tabs"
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
                    className={`gallery-tab ${i === activeImageIndex ? "is-active" : ""}`}
                    onClick={() => setActiveImageIndex(i)}
                    onKeyDown={(e) => handleGalleryKeyDown(e, i)}
                  >
                    <span className="gallery-tab-idx">0{i + 1}</span>
                    <span>{img.title}</span>
                  </button>
                ))}
              </div>
            )}

            <figure className="gallery-stage">
              <button
                type="button"
                className="gallery-trigger"
                onClick={() => onOpenLightbox(currentImage)}
                aria-label={`Expand ${project.title} screenshot: ${currentImage.title}`}
              >
                <span className="gallery-frame">
                  <img
                    src={currentImage.image}
                    alt={`${project.title} — ${currentImage.title}`}
                    width={currentImage.width}
                    height={currentImage.height}
                    loading="lazy"
                    decoding="async"
                    className={`gallery-img ${currentImage.format === "phone" ? "is-phone" : ""}`}
                  />
                  <span className="gallery-expand-chip" aria-hidden="true">
                    <ExpandIcon />
                    <span>Inspect</span>
                  </span>
                </span>
              </button>
              <figcaption className="gallery-caption">
                <strong>{currentImage.title}</strong>
                {currentImage.caption ? ` — ${currentImage.caption}` : ""}
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </article>
  );
}
