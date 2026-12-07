const pxProps = {
  width: 24,
  height: 24,
  viewBox: "0 0 16 16",
  shapeRendering: "crispEdges",
  className: "px-svg",
  "aria-hidden": true,
};

export function PixelWorkstationIcon() {
  return (
    <svg {...pxProps} width={34} height={34}>
      <rect x="2" y="2" width="12" height="9" fill="#2b3a34" />
      <rect x="3" y="3" width="10" height="7" fill="#52c494" />
      <rect x="4" y="4" width="4" height="1" fill="#fffdf7" />
      <rect x="4" y="6" width="6" height="1" fill="#17382b" />
      <rect x="4" y="8" width="3" height="1" fill="#ffd07b" />
      <rect x="6" y="11" width="4" height="2" fill="#2b3a34" />
      <rect x="4" y="13" width="8" height="1" fill="#2b3a34" />
    </svg>
  );
}

export function PixelProjectIcon({ id }) {
  if (id === "groundwork") {
    return (
      <svg {...pxProps}>
        <rect x="2" y="3" width="12" height="10" fill="#2b3a34" />
        <rect x="3" y="4" width="10" height="8" fill="#a7e3c5" />
        <rect x="4" y="5" width="5" height="3" fill="#2c8f66" />
        <rect x="10" y="5" width="2" height="3" fill="#ffd07b" />
        <rect x="4" y="9" width="8" height="2" fill="#fffdf7" />
        <rect x="5" y="10" width="3" height="1" fill="#2b3a34" />
      </svg>
    );
  }
  if (id === "recon-qa") {
    return (
      <svg {...pxProps}>
        <rect x="2" y="2" width="12" height="12" fill="#2b3a34" />
        <rect x="3" y="3" width="10" height="10" fill="#1d2b26" />
        <rect x="4" y="5" width="1" height="1" fill="#5ee0aa" />
        <rect x="5" y="6" width="1" height="1" fill="#5ee0aa" />
        <rect x="6" y="7" width="1" height="1" fill="#5ee0aa" />
        <rect x="5" y="8" width="1" height="1" fill="#5ee0aa" />
        <rect x="4" y="9" width="1" height="1" fill="#5ee0aa" />
        <rect x="8" y="9" width="4" height="1" fill="#ffd07b" />
        <rect x="8" y="5" width="3" height="1" fill="#93c5fd" />
      </svg>
    );
  }
  if (id === "tenvora") {
    return (
      <svg {...pxProps}>
        <rect x="3" y="2" width="10" height="12" fill="#2b3a34" />
        <rect x="4" y="3" width="8" height="10" fill="#ffe2b0" />
        <rect x="5" y="4" width="6" height="2" fill="#e69f4c" />
        <rect x="5" y="7" width="6" height="1" fill="#2b3a34" />
        <rect x="5" y="9" width="4" height="1" fill="#2c8f66" />
        <rect x="5" y="11" width="5" height="1" fill="#2b3a34" />
      </svg>
    );
  }
  return (
    <svg {...pxProps}>
      <rect x="1" y="5" width="9" height="6" fill="#2b3a34" />
      <rect x="2" y="6" width="7" height="4" fill="#93c5fd" />
      <rect x="10" y="7" width="4" height="4" fill="#2b3a34" />
      <rect x="11" y="8" width="2" height="2" fill="#fffdf7" />
      <rect x="3" y="11" width="2" height="2" fill="#2b3a34" />
      <rect x="10" y="11" width="2" height="2" fill="#2b3a34" />
      <rect x="3" y="3" width="3" height="1" fill="#52c494" />
      <rect x="7" y="3" width="4" height="1" fill="#ffd07b" />
    </svg>
  );
}

export function PixelSectionIcon({ kind }) {
  if (kind === "skills") {
    return (
      <svg {...pxProps} width={20} height={20}>
        <rect x="3" y="3" width="10" height="10" fill="#2b3a34" />
        <rect x="4" y="4" width="8" height="8" fill="#ffd8a8" />
        <rect x="6" y="6" width="4" height="4" fill="#2c8f66" />
        <rect x="7" y="1" width="2" height="2" fill="#2b3a34" />
        <rect x="7" y="13" width="2" height="2" fill="#2b3a34" />
        <rect x="1" y="7" width="2" height="2" fill="#2b3a34" />
        <rect x="13" y="7" width="2" height="2" fill="#2b3a34" />
      </svg>
    );
  }
  if (kind === "history") {
    return (
      <svg {...pxProps} width={20} height={20}>
        <rect x="3" y="2" width="10" height="12" fill="#2b3a34" />
        <rect x="4" y="3" width="8" height="10" fill="#fffdf7" />
        <rect x="5" y="5" width="6" height="1" fill="#52c494" />
        <rect x="5" y="7" width="5" height="1" fill="#2b3a34" />
        <rect x="5" y="9" width="6" height="1" fill="#2b3a34" />
        <rect x="5" y="11" width="4" height="1" fill="#e69f4c" />
      </svg>
    );
  }
  if (kind === "contact") {
    return (
      <svg {...pxProps} width={20} height={20}>
        <rect x="2" y="3" width="12" height="10" fill="#2b3a34" />
        <rect x="3" y="4" width="10" height="8" fill="#cde4ff" />
        <rect x="4" y="5" width="2" height="1" fill="#2b3a34" />
        <rect x="6" y="6" width="1" height="1" fill="#2b3a34" />
        <rect x="7" y="7" width="2" height="1" fill="#2b3a34" />
        <rect x="9" y="6" width="1" height="1" fill="#2b3a34" />
        <rect x="10" y="5" width="2" height="1" fill="#2b3a34" />
      </svg>
    );
  }
  return (
    <svg {...pxProps} width={20} height={20}>
      <rect x="2" y="3" width="5" height="2" fill="#2b3a34" />
      <rect x="2" y="5" width="12" height="8" fill="#2b3a34" />
      <rect x="3" y="6" width="10" height="6" fill="#a7e3c5" />
      <rect x="3" y="4" width="3" height="1" fill="#ffd07b" />
    </svg>
  );
}
