const ICON_MAP = {
  about: "/styles/pixel-assets/about.png",
  groundwork: "/styles/projects/groundwork/icon.svg",
  "recon-qa": "/styles/projects/recon/icon.svg",
  tenvora: "/styles/projects/tenvora/icon.svg",
  logiflow: "/styles/projects/logiflow/icon.svg",
  skills: "/styles/pixel-assets/skills.png",
  contact: "/styles/pixel-assets/contact.png",
  resume: "/styles/pixel-assets/resume.png",
};

const PROJECT_IDS = new Set(["groundwork", "recon-qa", "tenvora", "logiflow"]);

export function WinStartLogo() {
  return (
    <img
      src="/styles/pixel-assets/start.png"
      alt=""
      width={18}
      height={18}
      className="px-svg"
      decoding="async"
      aria-hidden="true"
    />
  );
}

export function DesktopIconSvg({ id, size = 32 }) {
  const src = ICON_MAP[id] || ICON_MAP.about;
  const isProjectLogo = PROJECT_IDS.has(id);
  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      className={isProjectLogo ? "project-logo-img" : "px-svg"}
      decoding="async"
      aria-hidden="true"
    />
  );
}
