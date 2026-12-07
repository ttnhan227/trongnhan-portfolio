import { useEffect, useState } from "react";
import { DesktopIconSvg } from "./PixelIcons";

const BOOT_STEPS = [
  { pct: 25, text: "BIOS CHECK... NHAN_OS 98 OK" },
  { pct: 55, text: "MOUNTING C:\\USERS\\NHAN\\PROJECTS..." },
  { pct: 85, text: "WAKING MOCHI.PET COMPANION..." },
  { pct: 100, text: "DESKTOP READY ✦" },
];

export default function BootScreen({ onDone }) {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setStepIdx(1), 220),
      setTimeout(() => setStepIdx(2), 460),
      setTimeout(() => setStepIdx(3), 700),
      setTimeout(() => onDone(), 980),
    ];
    return () => timers.forEach(clearTimeout);
  }, [onDone]);

  const step = BOOT_STEPS[stepIdx];
  const filledBlocks = Math.round(step.pct / 10);

  return (
    <div className="boot-overlay" role="status" aria-live="polite" aria-label="Booting NHAN_OS">
      <div className="boot-card">
        <header className="boot-bar">
          <span className="boot-bar-title">NHAN_OS // BOOTLOADER</span>
          <button
            type="button"
            className="boot-skip-btn"
            onClick={onDone}
          >
            Skip ▶
          </button>
        </header>

        <div className="boot-body">
          <div className="boot-logo-row">
            <div className="boot-icon-box" aria-hidden="true">
              <DesktopIconSvg id="about" size={38} />
            </div>
            <div>
              <p className="boot-heading">NHAN_OS 98</p>
              <p className="boot-sub">Tran Trong Nhan · Software Engineer</p>
            </div>
          </div>

          <div className="boot-progress-track" aria-hidden="true">
            {Array.from({ length: 10 }).map((_, i) => (
              <span
                key={i}
                className={`boot-block ${i < filledBlocks ? "is-filled" : ""}`}
              />
            ))}
          </div>

          <div className="boot-log-row">
            <span className="boot-log-text">{step.text}</span>
            <span className="boot-pct">{step.pct}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
