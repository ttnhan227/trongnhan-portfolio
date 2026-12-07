import { useEffect, useState } from "react";

const MASCOT_LINES = {
  about: "Meow! Click any desktop file to inspect Nhan's builds ✦",
  groundwork: "Groundwork walks drives with Win32 FindFirstFileExW & 10-step safety!",
  "recon-qa": "Recon QA turns OpenAPI specs into live checks. Try pip install recon-qa!",
  tenvora: "Tenvora keeps bilingual ledgers consistent with PostgreSQL locks ♪",
  logiflow: "LogiFlow streams live truck GPS over WebSockets (4-member team project)!",
  skills: "Every skill chip links straight to real shipped project code ✦",
  history: "FPT Academy Distinction (84.25/100) + 4 full engineering builds!",
  contact: "Download the 1-page PDF CV or copy Nhan's email in one click ♪",
};

const PET_LINES = [
  "Purr~ Thanks for visiting NHAN_OS! ♥",
  "Meow! Try clicking any project file to run its live demo ✦",
  "Tip: You can drag windows around or maximize them! ♪",
  "Purr~ Click BOOT ↻ in the bottom-left HUD to replay the boot screen!",
];

// Authentic oneko.gif 32x32 frame coordinates (scaled 2x -> 64px per cell)
const IDLE_FRAMES = [
  [-3, -3], // idle sit
  [-3, -3],
  [-3, -2], // yawn/blink
  [-3, -3],
  [-5, 0],  // scratch 1
  [-6, 0],  // scratch 2
];

export default function PixelMascot({ activeWindowId }) {
  const [petCount, setPetCount] = useState(0);
  const [isHappy, setIsHappy] = useState(false);
  const [customLine, setCustomLine] = useState(null);
  const [frameIdx, setFrameIdx] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setFrameIdx((i) => (i + 1) % IDLE_FRAMES.length);
    }, 650);
    return () => clearInterval(interval);
  }, []);

  const speech =
    customLine || MASCOT_LINES[activeWindowId] || MASCOT_LINES.about;

  const handlePet = () => {
    const next = petCount + 1;
    setPetCount(next);
    setIsHappy(true);
    setCustomLine(PET_LINES[(next - 1) % PET_LINES.length]);
    setTimeout(() => setIsHappy(false), 750);
  };

  // Alert/happy frame (-7, -3) when petted, else cycle idle frames
  const [col, row] = isHappy ? [-7, -3] : IDLE_FRAMES[frameIdx];

  return (
    <aside className="mascot-dock" aria-label="Pixel desk companion">
      <div className="mascot-bubble" role="status" aria-live="polite">
        <span className="mascot-name-tag">ONEKO.PET</span>
        <p className="mascot-speech">{speech}</p>
      </div>

      <button
        type="button"
        className={`mascot-btn ${isHappy ? "is-happy" : ""}`}
        onClick={handlePet}
        aria-label="Pet pixel cat mascot"
        title="Click to pet Oneko!"
      >
        {isHappy && (
          <span className="mascot-hearts" aria-hidden="true">
            <span className="m-heart h1">♥</span>
            <span className="m-heart h2">✦</span>
          </span>
        )}

        <span
          className="oneko-sprite"
          style={{
            backgroundPosition: `${col * 64}px ${row * 64}px`,
          }}
          aria-hidden="true"
        />
      </button>
    </aside>
  );
}
