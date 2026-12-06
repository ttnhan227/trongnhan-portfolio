const baseProps = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "square",
  strokeLinejoin: "miter",
  "aria-hidden": true,
};

export function SunIcon() {
  return (
    <svg {...baseProps}>
      <circle cx="12" cy="12" r="4" />
      <line x1="12" y1="2" x2="12" y2="5" />
      <line x1="12" y1="19" x2="12" y2="22" />
      <line x1="4.93" y1="4.93" x2="7.05" y2="7.05" />
      <line x1="16.95" y1="16.95" x2="19.07" y2="19.07" />
      <line x1="2" y1="12" x2="5" y2="12" />
      <line x1="19" y1="12" x2="22" y2="12" />
      <line x1="4.93" y1="19.07" x2="7.05" y2="16.95" />
      <line x1="16.95" y1="7.05" x2="19.07" y2="4.93" />
    </svg>
  );
}

export function MoonIcon() {
  return (
    <svg {...baseProps}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

export function DownloadIcon() {
  return (
    <svg {...baseProps}>
      <path d="M21 15v4H3v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

export function ExternalIcon() {
  return (
    <svg {...baseProps} width={14} height={14}>
      <path d="M18 13v6H5V6h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

export function CopyIcon() {
  return (
    <svg {...baseProps} width={15} height={15}>
      <rect x="9" y="9" width="13" height="13" />
      <path d="M5 15H4V4h11v1" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg {...baseProps} width={15} height={15}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export function ExpandIcon() {
  return (
    <svg {...baseProps} width={14} height={14}>
      <polyline points="15 3 21 3 21 9" />
      <polyline points="9 21 3 21 3 15" />
      <line x1="21" y1="3" x2="14" y2="10" />
      <line x1="3" y1="21" x2="10" y2="14" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg {...baseProps} width={16} height={16}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export function MailIcon() {
  return (
    <svg {...baseProps}>
      <rect x="2" y="4" width="20" height="16" />
      <polyline points="22 6 12 13 2 6" />
    </svg>
  );
}

export function TerminalIcon() {
  return (
    <svg {...baseProps} width={15} height={15}>
      <polyline points="4 17 10 11 4 5" />
      <line x1="12" y1="19" x2="20" y2="19" />
    </svg>
  );
}
