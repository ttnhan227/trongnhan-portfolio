import { useEffect, useRef, useState } from "react";
import { projects } from "../data/questProjects";
import { profile, skills, chapters, dialogue, roomNpcs } from "../data/villageContent";

const PixelAssetIcon = ({ icon = "projects", className = "" }) => (
  <img
    src={`/styles/village/icons/${icon}.png`}
    alt=""
    width="24"
    height="24"
    className={"pixel-item " + className}
  />
);

const PixelArrowIcon = ({ download = false }) =>
  download ? (
    <svg
      className="pixel-inline-icon"
      width="11"
      height="11"
      viewBox="0 0 11 11"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M5 1h1v6H5V1zm-2 4h1v1H3V5zm4 0h1v1H7V5zM4 6h1v1H4V6zm2 0h1v1H6V6zM2 9h7v1H2V9z" />
    </svg>
  ) : (
    <svg
      className="pixel-inline-icon"
      width="11"
      height="11"
      viewBox="0 0 11 11"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M4 2h5v5H8V4H6V3H4V2zm3 2h1v1H7V4zM6 5h1v1H6V5zM5 6h1v1H5V6zM4 7h1v1H4V7zM3 8h1v1H3V8z" />
    </svg>
  );

const Link = ({ href, children, primary = false, download = false }) => (
  <a
    className={primary ? "pixel-button primary-action" : "real-link"}
    href={href}
    target={download || href.startsWith("mailto:") ? undefined : "_blank"}
    rel="noreferrer"
    download={download || undefined}
  >
    <span>{children}</span>
    <PixelArrowIcon download={download} />
  </a>
);

function SpeakerPortrait({ id }) {
  const npcMeta = roomNpcs[id];
  const src =
    npcMeta?.portrait ||
    (id === "secret"
      ? "/styles/village/sprites/CatFace.png"
      : "/styles/village/sprites/InspectorFace.png");
  const alt =
    npcMeta?.alt ||
    (id === "secret"
      ? "Village cat companion"
      : "Nhân, Software Engineer");
  return (
    <div className="dialogue-portrait-frame">
      <img
        src={src}
        alt={alt}
        width="64"
        height="64"
        className="dialogue-portrait-img"
      />
    </div>
  );
}

function ParchmentDialogue({ id, onClose, onSelect, onBlip }) {
  const npcMeta = roomNpcs[id];
  const lines = dialogue[id] || dialogue.about;
  const [line, setLine] = useState(0);
  const [count, setCount] = useState(0);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const skipRef = useRef(false);
  const current = lines[line];
  const finished = reduced || count >= current.text.length;
  const isLastLine = line >= lines.length - 1;

  useEffect(() => {
    skipRef.current = false;
    setCount(reduced ? current.text.length : 0);
    if (reduced) return;
    let n = 0;
    const interval = setInterval(() => {
      if (skipRef.current) {
        clearInterval(interval);
        return;
      }
      n++;
      setCount(n);
      if (n % 3 === 0) onBlip?.();
      if (n >= current.text.length) clearInterval(interval);
    }, 22);
    return () => clearInterval(interval);
  }, [line, id]);

  function advance() {
    if (!finished) {
      skipRef.current = true;
      setCount(current.text.length);
      return;
    }
    if (!isLastLine) {
      setLine((n) => n + 1);
    } else {
      onClose();
    }
  }

  return (
    <div className="parchment-dialogue">
      <div className="dialogue-nameplate">
        <span id="dialog-title">
          {npcMeta?.nameplate ||
            (id === "secret" ? "QUIET CORNER · CAT" : "NHÂN · SOFTWARE ENGINEER")}
        </span>
        <span className="dialogue-step">
          {line + 1}/{lines.length}
        </span>
      </div>

      <div className="dialogue-body">
        <SpeakerPortrait id={id} />
        <div className="dialogue-text-col">
          <div className="spoken-line-box">
            <p className="spoken-line-ghost" aria-hidden="true">
              {current.text}
            </p>
            <p className="spoken-line" aria-hidden="true">
              {current.text.slice(0, reduced ? current.text.length : count)}
              <span className={!finished ? "text-cursor" : ""} />
            </p>
          </div>
          <p className="screen-reader" aria-live="polite">
            {current.text}
          </p>

          <div className="dialogue-actions">
            {!isLastLine || !finished ? (
              <>
                <button
                  data-autofocus
                  className="pixel-button primary-action"
                  onClick={advance}
                >
                  Next →
                </button>
                <button className="pixel-button" onClick={onClose}>
                  Skip
                </button>
              </>
            ) : (
              <>
                {id === "about" && (
                  <button
                    className="pixel-button"
                    onClick={() => onSelect("skills")}
                  >
                    Inspect toolkit
                  </button>
                )}
                {npcMeta && (
                  <button
                    className="pixel-button primary-action"
                    onClick={() => onSelect(npcMeta.projectId)}
                  >
                    Inspect {npcMeta.projectTitle} →
                  </button>
                )}
                <button
                  data-autofocus
                  className={
                    npcMeta ? "pixel-button" : "pixel-button primary-action"
                  }
                  onClick={onClose}
                >
                  Back to exploring
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProjectCard({ project }) {
  const [shot, setShot] = useState(0);
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className="project-card">
      <div className="project-story">
        <p className="micro">{project.kind}</p>
        <h3>{project.summary}</h3>
        <p>{project.description}</p>
        <div className="real-links">
          <Link primary href={project.live}>
            {project.liveLabel || "Play / view project"}
          </Link>
          <Link href={project.repo}>View source</Link>
          {project.downloads?.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </div>
        <div className="equipped-tools" role="group" aria-label="Tech stack">
          {project.stack.map((tool) => (
            <span key={tool} className="tech-chip">
              {tool}
            </span>
          ))}
        </div>
        <p className="project-role">{project.role}</p>
        <details className="implementation" open>
          <summary>Architecture &amp; Engineering Details</summary>
          <ul>
            {project.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <p className="implementation-note">{project.note}</p>
        </details>
        {project.command && (
          <button
            className="install-command"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(project.command);
                setCopied(true);
                clearTimeout(timer.current);
                timer.current = setTimeout(() => setCopied(false), 2000);
              } catch {
                setCopied(false);
              }
            }}
          >
            <code>$ {project.command}</code>
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        )}
      </div>

      <div className="project-captures">
        {project.images.length > 1 && (
          <div
            className="capture-switch"
            role="group"
            aria-label="Project screenshots"
          >
            {project.images.map((s, i) => (
              <button
                key={s.image}
                aria-pressed={i === shot}
                onClick={() => setShot(i)}
              >
                {s.title}
              </button>
            ))}
          </div>
        )}
        <figure className="capture-frame">
          <img
            className={
              "project-capture " +
              (project.images[shot].format === "phone" ? "mobile-capture" : "")
            }
            src={project.images[shot].image}
            alt={project.images[shot].title}
            width={project.images[shot].width}
            height={project.images[shot].height}
          />
          {project.images[shot].caption && (
            <figcaption className="capture-caption">
              {project.images[shot].caption}
            </figcaption>
          )}
        </figure>
      </div>
    </div>
  );
}

function Inventory({ onSelect }) {
  const skillIcons = ["skills", "groundwork", "story", "recon"];
  return (
    <div className="inventory-grid">
      {skills.map((s, idx) => (
        <section key={s.name}>
          <div className="inventory-title">
            <PixelAssetIcon icon={skillIcons[idx % skillIcons.length]} />
            <h3>{s.name}</h3>
          </div>
          <div className="inventory-tools-list">
            {s.tools.map((t) => (
              <span key={t} className="tech-chip">
                {t}
              </span>
            ))}
          </div>
          <div
            className="proof-pips"
            role="img"
            aria-label={"Applied in " + s.proof.length + " projects"}
          >
            {Array.from({ length: 4 }, (_, i) => (
              <i key={i} className={i < s.proof.length ? "earned" : ""} />
            ))}
            <span>{s.proof.length} project applications</span>
          </div>
          <div className="proof-links">
            {s.proof.map((title) => (
              <button
                key={title}
                onClick={() =>
                  onSelect(projects.find((p) => p.title === title).id)
                }
              >
                {title} →
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function ChapterBook() {
  const [page, setPage] = useState(0);
  const c = chapters[page];
  return (
    <div className="chapter-book">
      <div className="chapter-spine">
        {chapters.map((ch, i) => (
          <button
            key={ch.title}
            aria-pressed={i === page}
            onClick={() => setPage(i)}
          >
            <span>0{i + 1}</span>
            {ch.title}
          </button>
        ))}
      </div>
      <article>
        <p className="micro">
          CHAPTER 0{page + 1} · {c.date}
        </p>
        <h3>{c.title}</h3>
        <p>{c.text}</p>
        <div className="chapter-actions">
          <button
            className="pixel-button"
            disabled={page === 0}
            onClick={() => setPage((p) => p - 1)}
          >
            ← Previous
          </button>
          <span>
            {page + 1} / {chapters.length}
          </span>
          <button
            className="pixel-button"
            disabled={page === chapters.length - 1}
            onClick={() => setPage((p) => p + 1)}
          >
            Next →
          </button>
        </div>
      </article>
    </div>
  );
}

const LEDGER_TABS = [
  { id: "journal", label: "Journal", icon: "journal" },
  { id: "skills", label: "Skills", icon: "skills" },
  { id: "experience", label: "Story", icon: "story" },
  { id: "contact", label: "Contact", icon: "portfolio" },
];

export default function GamePanel({ id, onClose, onSelect, onBlip, visited }) {
  const ref = useRef(null);
  const previous = useRef(document.activeElement);
  const pressedOutside = useRef(false);
  const project = projects.find((p) => p.id === id);
  const isDialogue = id === "about" || id === "secret" || id in roomNpcs;
  const isTabbedLedger = LEDGER_TABS.some((t) => t.id === id);

  const isOutsideDialog = (e) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return false;
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  useEffect(() => {
    ref.current.showModal();
    ref.current.querySelector("[data-autofocus]")?.focus();
    return () => {
      ref.current?.close();
      previous.current?.focus();
    };
  }, []);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.scrollTop = 0;
    if (!dialog.contains(document.activeElement)) {
      const target =
        dialog.querySelector("[data-autofocus]") ||
        dialog.querySelector(".dialog-close");
      target?.focus();
    }
  }, [id]);

  const title =
    project?.title ||
    {
      about: "Nhân’s Workshop",
      secret: "The quiet corner",
      skills: "Everyday toolkit",
      experience: "The story so far",
      contact: "Leave a message",
      resume: "Résumé collected",
      journal: "Project journal",
    }[id];

  const handleTabKeyDown = (e, idx) => {
    let next = -1;
    if (e.key === "ArrowRight") next = (idx + 1) % LEDGER_TABS.length;
    else if (e.key === "ArrowLeft") next = (idx - 1 + LEDGER_TABS.length) % LEDGER_TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = LEDGER_TABS.length - 1;
    if (next !== -1) {
      e.preventDefault();
      onSelect(LEDGER_TABS[next].id);
      e.currentTarget.parentElement?.querySelectorAll('[role="tab"]')[next]?.focus();
    }
  };

  return (
    <dialog
      ref={ref}
      {...{ closedby: "any" }}
      className={
        isDialogue
          ? "rpg-dialogue-box"
          : "rpg-dialog " + (project ? "project-dialog" : "ledger-dialog")
      }
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onPointerDown={(e) => {
        pressedOutside.current = isOutsideDialog(e);
      }}
      onPointerUp={(e) => {
        if (pressedOutside.current && isOutsideDialog(e)) {
          onClose();
        }
        pressedOutside.current = false;
      }}
    >
      {isDialogue ? (
        <ParchmentDialogue
          key={id}
          id={id}
          onClose={onClose}
          onSelect={onSelect}
          onBlip={onBlip}
        />
      ) : (
        <>
          <header className="dialog-header">
            <div className="dialog-heading">
              {project && <PixelAssetIcon icon={project.icon} />}
              {!project && <PixelAssetIcon icon="journal" />}
              <h2 id="dialog-title">{title}</h2>
            </div>
            <button
              className="dialog-close"
              aria-label="Back to exploring"
              onClick={onClose}
            >
              ×
            </button>
          </header>

          {/* Tabbed Parchment/Wood RPG Ledger Bar */}
          {(isTabbedLedger || project) && (
            <div className="rpg-tabs" role="tablist" aria-label="Village ledger tabs">
              {LEDGER_TABS.map((tab, idx) => {
                const active = id === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={active}
                    className={"rpg-tab" + (active ? " is-active" : "")}
                    onClick={() => onSelect(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  >
                    <PixelAssetIcon icon={tab.icon} className="tab-icon" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
              {project && (
                <span className="rpg-tab-breadcrumb" aria-current="page">
                  / {project.title}
                </span>
              )}
            </div>
          )}

          {project && <ProjectCard key={id} project={project} />}
          {id === "skills" && <Inventory onSelect={onSelect} />}
          {id === "experience" && <ChapterBook />}
          {id === "contact" && (
            <div className="mailbox-content">
              <p>
                I’m open to full-stack and backend engineering roles.
                <br />
                Tell me what you’re working on.
              </p>
              <Link primary href={"mailto:" + profile.email}>
                Write an email
              </Link>
              <p className="mail-address">{profile.email}</p>
              <div className="real-links">
                <Link href={profile.github}>GitHub</Link>
                <Link href={profile.linkedin}>LinkedIn</Link>
                <Link href={profile.resume}>Résumé</Link>
              </div>
            </div>
          )}
          {id === "resume" && (
            <div className="scroll-content">
              <PixelAssetIcon icon="journal" />
              <p>
                Skills, projects, education.
                <br />
                The useful details, all in one place.
              </p>
              <Link primary href={profile.resume} download>
                Download résumé PDF
              </Link>
            </div>
          )}
          {id === "journal" && (
            <div className="journal-pages">
              {projects.map((p) => (
                <button key={p.id} onClick={() => onSelect(p.id)}>
                  <PixelAssetIcon icon={p.icon} />
                  <div>
                    <span
                      className={
                        "micro " +
                        (visited?.includes(p.id)
                          ? "status-discovered"
                          : "status-unexplored")
                      }
                    >
                      {visited?.includes(p.id) ? "DISCOVERED" : "UNEXPLORED"}
                    </span>
                    <h3>{p.title}</h3>
                    <p>{p.summary}</p>
                  </div>
                  <span className="journal-arrow" aria-hidden="true">
                    →
                  </span>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </dialog>
  );
}
