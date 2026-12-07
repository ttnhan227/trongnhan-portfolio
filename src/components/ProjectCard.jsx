import { useState } from "react";
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  ExpandIcon,
  ExternalIcon,
  TerminalIcon,
} from "./Icons";
import { PixelProjectIcon } from "./PixelIcons";

export default function ProjectCard({
  project,
  index,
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
    <article
      id={project.id}
      className="blog-post-card project-window"
      style={{ "--i": index }}
    >
      <header className="post-titlebar">
        <div className="post-titlebar-left">
          <span className="os-dots" aria-hidden="true">
            <span className="os-dot os-dot-red" />
            <span className="os-dot os-dot-yellow" />
            <span className="os-dot os-dot-green" />
          </span>
          <span className="pixel-tag post-file-tag">
            LOG_{project.index}.MD
          </span>
          <span className="post-date-pill">{project.date}</span>
        </div>
        <span className="post-category-badge">{project.categoryLabel}</span>
      </header>

      <div className="post-inner">
        <div className="post-header-row">
          <div className="px-icon-box" aria-hidden="true">
            <PixelProjectIcon id={project.id} />
          </div>
          <div className="post-heading-group">
            <div className="post-meta-line">
              <span className="post-kind">{project.kind}</span>
              <span aria-hidden="true">·</span>
              <span className="post-scope">{project.scope}</span>
            </div>
            <h3 className="post-title">{project.title}</h3>
            <p className="post-tagline">{project.summary}</p>
          </div>
        </div>

        <div className="dash-divider" aria-hidden="true" />

        <div className="post-media-block">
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

          <figure className="photo-card">
            <span className="photo-tape" aria-hidden="true" />
            <button
              type="button"
              className="photo-trigger"
              onClick={() => onOpenLightbox(currentImage)}
              aria-label={`Expand ${project.title} screenshot: ${currentImage.title}`}
            >
              <span className="photo-frame">
                <img
                  src={currentImage.image}
                  alt={`${project.title} — ${currentImage.title}`}
                  width={currentImage.width}
                  height={currentImage.height}
                  loading="lazy"
                  decoding="async"
                  className={`gallery-img ${currentImage.format === "phone" ? "is-phone" : ""}`}
                />
                <span className="photo-shine" aria-hidden="true" />
                <span className="photo-inspect-badge" aria-hidden="true">
                  <ExpandIcon />
                  <span>INSPECT</span>
                </span>
              </span>
            </button>
            <figcaption className="photo-caption">
              <strong>{currentImage.title}</strong>
              {currentImage.caption ? ` — ${currentImage.caption}` : ""}
            </figcaption>
          </figure>
        </div>

        <p className="post-body-copy">{project.description}</p>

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

        <div className="post-notes-box">
          <h4 className="post-notes-title">Engineering Notes</h4>
          <ul className="post-features">
            {project.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
          {project.note && (
            <p className="post-arch-note">
              <strong>Architecture note:</strong> {project.note}
            </p>
          )}
        </div>

        <div className="stack-row" aria-label={`${project.title} technology stack`}>
          {project.stack.map((tech) => (
            <span key={tech} className="stack-chip">
              {tech}
            </span>
          ))}
        </div>

        <div className="dash-divider" aria-hidden="true" />

        <div className="post-actions">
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
            className="os-btn os-btn-sky"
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
              className="os-btn os-btn-warm"
            >
              <DownloadIcon />
              <span>{dl.label}</span>
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}
