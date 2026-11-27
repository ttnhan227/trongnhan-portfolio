import { useEffect, useRef, useState } from "react";
import { projects } from "../data/questProjects";
import { profile, skills, chapters, dialogue } from "../data/villageContent";
import { drawAvatar } from "./engine";

const CraftsmanIcon = ({ id = "default", className = "" }) => {
  if (id === "groundwork" || id === "desktop" || id.includes("diagnostic") || id.includes("storage")) {
    return (
      <svg className={"pixel-item " + className} width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="2" y="3" width="16" height="11" rx="1" fill="#20372a" stroke="#e7cb86" strokeWidth="1.5" />
        <rect x="4" y="5" width="12" height="7" fill="#12251f" />
        <line x1="10" y1="14" x2="10" y2="17" stroke="#e7cb86" strokeWidth="2" />
        <line x1="6" y1="17" x2="14" y2="17" stroke="#e7cb86" strokeWidth="1.5" />
      </svg>
    );
  }
  if (id === "recon-qa" || id === "terminal" || id.includes("practice") || id.includes("test")) {
    return (
      <svg className={"pixel-item " + className} width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="2" y="3" width="16" height="14" rx="1" fill="#12251f" stroke="#e7cb86" strokeWidth="1.5" />
        <path d="M5 7l3 3-3 3" stroke="#b5be78" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="10" y1="13" x2="14" y2="13" stroke="#e7cb86" strokeWidth="1.5" />
      </svg>
    );
  }
  if (id === "tenvora" || id === "ledger" || id.includes("front") || id.includes("mobile")) {
    return (
      <svg className={"pixel-item " + className} width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="3" y="3" width="14" height="14" rx="1" fill="#20372a" stroke="#e7cb86" strokeWidth="1.5" />
        <line x1="7" y1="3" x2="7" y2="17" stroke="#a58161" strokeWidth="1.5" />
        <line x1="10" y1="7" x2="14" y2="7" stroke="#d5d8a4" strokeWidth="1.2" />
        <line x1="10" y1="10" x2="14" y2="10" stroke="#d5d8a4" strokeWidth="1.2" />
        <line x1="10" y1="13" x2="13" y2="13" stroke="#e7cb86" strokeWidth="1.2" />
      </svg>
    );
  }
  if (id === "logiflow" || id === "freight" || id.includes("back") || id.includes("distrib")) {
    return (
      <svg className={"pixel-item " + className} width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="2" y="5" width="11" height="9" fill="#20372a" stroke="#e7cb86" strokeWidth="1.5" />
        <path d="M13 8h3l2 3v3h-5V8z" fill="#304b35" stroke="#e7cb86" strokeWidth="1.5" />
        <circle cx="5.5" cy="15.5" r="1.5" fill="#e7cb86" />
        <circle cx="15.5" cy="15.5" r="1.5" fill="#e7cb86" />
      </svg>
    );
  }
  if (id === "resume" || id === "scroll") {
    return (
      <svg className={"pixel-item " + className} width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="4" y="2" width="12" height="16" rx="1" fill="#20372a" stroke="#e7cb86" strokeWidth="1.5" />
        <line x1="7" y1="6" x2="13" y2="6" stroke="#e7cb86" strokeWidth="1.2" />
        <line x1="7" y1="9" x2="13" y2="9" stroke="#d5d8a4" strokeWidth="1.2" />
        <line x1="7" y1="12" x2="11" y2="12" stroke="#d5d8a4" strokeWidth="1.2" />
      </svg>
    );
  }
  return (
    <svg className={"pixel-item " + className} width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="3" y="4" width="14" height="5" rx="1" fill="#20372a" stroke="#e7cb86" strokeWidth="1.2" />
      <rect x="3" y="11" width="14" height="5" rx="1" fill="#20372a" stroke="#e7cb86" strokeWidth="1.2" />
      <circle cx="6" cy="6.5" r="1" fill="#b5be78" />
      <circle cx="6" cy="13.5" r="1" fill="#b5be78" />
    </svg>
  );
};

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

function Portrait() {
  const canvas = useRef(null);
  useEffect(() => {
    const ctx = canvas.current.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 32, 32);
    const img = new Image();
    img.src = "/styles/rpg/dungeon/tiles.png";
    const draw = () => {
      // Tile 86 (Kenney Craftsman Engineer) scaled 2x to 32x32
      ctx.drawImage(img, 2 * 16, 7 * 16, 16, 16, 0, 0, 32, 32);
    };
    img.onload = draw;
    if (img.complete && img.naturalWidth > 0) draw();
  }, []);
  return (
    <canvas
      width="32"
      height="32"
      ref={canvas}
      className="portrait"
      aria-label="Nhân, Craftsman Software Engineer"
      role="img"
    />
  );
}

function Conversation({ id, onClose, onSelect, onBlip }) {
  const lines = dialogue[id],
    [line, setLine] = useState(0),
    [count, setCount] = useState(0);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const skip = useRef(false);
  const current = lines[line],
    finished = reduced || count >= current.text.length;

  useEffect(() => {
    skip.current = false;
    setCount(reduced ? current.text.length : 0);
    if (reduced) return;
    let n = 0;
    const interval = setInterval(() => {
      if (skip.current) {
        clearInterval(interval);
        return;
      }
      n++;
      setCount(n);
      if (n % 3 === 0) onBlip?.();
      if (n >= current.text.length) clearInterval(interval);
    }, 24);
    return () => clearInterval(interval);
  }, [line, id]);

  function next() {
    if (!finished) {
      skip.current = true;
      setCount(current.text.length);
      return;
    }
    setLine((n) => Math.min(lines.length - 1, n + 1));
  }

  const isLastLine = line >= lines.length - 1;

  return (
    <div className="conversation">
      <div className="portrait-column">
        <Portrait expression={current.face} />
        <span className="line-progress">
          {line + 1} / {lines.length}
        </span>
      </div>
      <div className="conversation-body">
        <p className="micro">NHÂN · SOFTWARE ENGINEER</p>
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
        <div className="dialog-choices">
          {!isLastLine ? (
            <button
              data-autofocus
              className="pixel-button primary-action"
              onClick={next}
            >
              Continue →
            </button>
          ) : !finished ? (
            <button
              data-autofocus
              className="pixel-button primary-action"
              onClick={next}
            >
              Continue →
            </button>
          ) : (
            <>
              {id === "about" && (
                <button
                  className="pixel-button"
                  onClick={() => onSelect("skills")}
                >
                  Show me your toolkit
                </button>
              )}
              <button
                data-autofocus
                className="pixel-button primary-action"
                onClick={onClose}
              >
                Back to exploring
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ProjectCard({ project }) {
  const [shot, setShot] = useState(0),
    [copied, setCopied] = useState(false);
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
        <div className="equipped-tools" aria-label="Tech stack">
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
  return (
    <div className="inventory-grid">
      {skills.map((s) => (
        <section key={s.name}>
          <div className="inventory-title">
            <CraftsmanIcon id={s.name.toLowerCase()} />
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
  const [page, setPage] = useState(0),
    c = chapters[page];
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

export default function GamePanel({ id, onClose, onSelect, onBlip, visited }) {
  const ref = useRef(null),
    previous = useRef(document.activeElement);
  const project = projects.find((p) => p.id === id);
  useEffect(() => {
    ref.current.showModal();
    ref.current.querySelector("[data-autofocus]")?.focus();
    return () => {
      ref.current?.close();
      previous.current?.focus();
    };
  }, []);
  useEffect(() => {
    ref.current.scrollTop = 0;
  }, [id]);
  const title =
    project?.title ||
    {
      about: "A conversation at the workbench",
      secret: "The quiet corner",
      skills: "Everyday toolkit",
      experience: "The story so far",
      contact: "Leave a message",
      resume: "Résumé collected",
      journal: "Project journal",
      menu: "Take a breather",
    }[id];
  return (
    <dialog
      ref={ref}
      className={"rpg-dialog " + (project ? "project-dialog" : "")}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            onClose();
        }
      }}
    >
      <header className="dialog-header">
        <div className="dialog-heading">
          {project && <CraftsmanIcon id={project.id} />}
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
      {project && <ProjectCard key={id} project={project} />}{" "}
      {(id === "about" || id === "secret") && (
        <Conversation
          key={id}
          id={id}
          onClose={onClose}
          onSelect={onSelect}
          onBlip={onBlip}
        />
      )}{" "}
      {id === "skills" && <Inventory onSelect={onSelect} />}{" "}
      {id === "experience" && <ChapterBook />}{" "}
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
      )}{" "}
      {id === "resume" && (
        <div className="scroll-content">
          <CraftsmanIcon id="resume" />
          <p>
            Skills, projects, education.
            <br />
            The useful details, all in one place.
          </p>
          <Link primary href={profile.resume} download>
            Download résumé PDF
          </Link>
        </div>
      )}{" "}
      {id === "journal" && (
        <div className="journal-pages">
          {projects.map((p) => (
            <button key={p.id} onClick={() => onSelect(p.id)}>
              <CraftsmanIcon id={p.id} />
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
              <span className="journal-arrow" aria-hidden="true">→</span>
            </button>
          ))}
        </div>
      )}
    </dialog>
  );
}
