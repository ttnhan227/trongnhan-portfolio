import { useState } from "react";

const CORRIDORS = [
  {
    id: "south",
    name: "Southern Mega Hub & Delta",
    badge: "HCMC Command",
    color: "#ea580c",
    coords: "10.8231°N, 106.6297°E",
    plate: "51C-842.19",
    x: "26%",
    y: "74%",
  },
  {
    id: "central",
    name: "Central Coast & Highlands",
    badge: "Da Nang Hub",
    color: "#10b981",
    coords: "16.0544°N, 108.2022°E",
    plate: "43C-209.44",
    x: "54%",
    y: "48%",
  },
  {
    id: "north",
    name: "Northern Corridor",
    badge: "Hanoi Gateway",
    color: "#2563eb",
    coords: "21.0278°N, 105.8342°E",
    plate: "29H-614.08",
    x: "76%",
    y: "24%",
  },
];

export default function LogiFlowDemo() {
  const [hubIdx, setHubIdx] = useState(0);
  const [cargoTons, setCargoTons] = useState(8.5);
  const [ocrVerified, setOcrVerified] = useState(false);
  const maxTons = 10.0;
  const overloaded = cargoTons > maxTons;
  const current = CORRIDORS[hubIdx];

  const handleNextPing = () => {
    setHubIdx((i) => (i + 1) % CORRIDORS.length);
  };

  return (
    <div className="lf-app" aria-label="LogiFlow logistics corridor prototype">
      <header className="lf-topbar">
        <div className="lf-brand">
          <img
            src="/styles/projects/logiflow/icon.svg"
            alt=""
            width={20}
            height={20}
            className="project-logo-img"
          />
          <span>
            LOGI<b className="lf-orange">FLOW</b>
          </span>
          <span className="lf-sample-tag">Sample Map · Academic Project</span>
        </div>

        <div className="lf-top-btns">
          <button
            type="button"
            className="lf-ocr-btn"
            onClick={() => setOcrVerified((v) => !v)}
          >
            {ocrVerified ? "OCR: Class FC ✓" : "Mistral OCR Scan"}
          </button>
          <button
            type="button"
            className="lf-primary-btn"
            onClick={handleNextPing}
            disabled={overloaded}
          >
            Stream GPS ▶
          </button>
        </div>
      </header>

      <div className="lf-telemetry-bar">
        STOMP /topic/gps · <strong>{current.plate}</strong> · {current.coords}
      </div>

      <div className="lf-map-stage">
        <svg
          className="lf-route-svg"
          viewBox="0 0 400 130"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M 104 96 Q 168 78, 216 62 T 304 31"
            fill="none"
            stroke="#2563eb"
            strokeWidth="3"
            strokeDasharray="6 5"
          />
        </svg>

        {CORRIDORS.map((c, idx) => (
          <button
            key={c.id}
            type="button"
            className={`lf-pin ${idx === hubIdx ? "is-active" : ""}`}
            style={{ left: c.x, top: c.y, backgroundColor: c.color }}
            onClick={() => setHubIdx(idx)}
          >
            {c.badge}
          </button>
        ))}
      </div>

      <div className="lf-corridors">
        {CORRIDORS.map((c, idx) => (
          <button
            key={c.id}
            type="button"
            className={`lf-corridor-card ${idx === hubIdx ? "is-active" : ""}`}
            style={{ borderTopColor: c.color }}
            onClick={() => setHubIdx(idx)}
          >
            <strong className="lf-corridor-name">{c.name}</strong>
            <span className="lf-corridor-pill">{c.badge}</span>
          </button>
        ))}
      </div>

      <div className="lf-cap-bar">
        <div className="lf-cap-btns">
          {[6.0, 8.5, 11.5].map((w) => (
            <button
              key={w}
              type="button"
              className={`lf-load-btn ${cargoTons === w ? "is-active" : ""}`}
              onClick={() => setCargoTons(w)}
            >
              Load {w.toFixed(1)}t
            </button>
          ))}
        </div>
        <span className={`lf-cap-status ${overloaded ? "is-err" : "is-ok"}`}>
          {overloaded
            ? `OVERLOAD BLOCKED (${cargoTons}t > 10.0t)`
            : `CAPACITY OK (${cargoTons}t / 10.0t)`}
        </span>
      </div>
    </div>
  );
}
