import { useState } from "react";

const BASE_FOLDERS = [
  {
    id: "games",
    name: "Games",
    pct: 46.4,
    gb: 68.4,
    files: "1,420",
    color: "#6366f1",
    children: [
      { name: "SteamLibrary", gb: 49.2, pct: 33.4 },
      { name: "ShaderCache", gb: 19.2, pct: 13.0 },
    ],
  },
  {
    id: "projects",
    name: "Projects",
    pct: 21.8,
    gb: 32.1,
    files: "18,920",
    color: "#3b82f6",
    children: [
      { name: "Groundwork (.NET 10)", gb: 12.4, pct: 8.4 },
      { name: "Tenvora (React + Flutter)", gb: 11.5, pct: 7.8 },
      { name: "Recon + LogiFlow", gb: 8.2, pct: 5.6 },
    ],
  },
  {
    id: "appdata",
    name: "AppData",
    pct: 12.6,
    gb: 18.6,
    files: "42,100",
    color: "#8b5cf6",
    children: [
      { name: "Local\\Temp & Cache", gb: 4.1, pct: 2.8 },
      { name: "NuGet & npm-cache", gb: 14.5, pct: 9.8 },
    ],
  },
  { id: "docs", name: "Documents", pct: 8.4, gb: 12.4, files: "1,240", color: "#f59e0b" },
  { id: "downloads", name: "Downloads", pct: 5.6, gb: 8.2, files: "84", color: "#ec4899" },
  { id: "media", name: "Media", pct: 3.5, gb: 5.1, files: "32", color: "#10b981" },
];

const SAMPLE_SPECS = [
  { label: "CPU Topology", value: "8 Cores / 16 Threads · WMI Win32_Processor" },
  { label: "Memory (SPD)", value: "16 GB DDR4 · Dual Channel · 3200 MHz" },
  { label: "Storage", value: "NVMe SSD 250 GB · NTFS · SMART Healthy" },
  { label: "Safety Engine", value: "10-Step Safe Operation Engine · Local-First" },
];

export default function GroundworkDemo() {
  const [tab, setTab] = useState("analyzer");
  const [filter, setFilter] = useState("");
  const [expandedId, setExpandedId] = useState("projects");
  const [scanning, setScanning] = useState(false);
  const [cleaned, setCleaned] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [statusLine, setStatusLine] = useState(
    "Scan finished: 63,806 files, 6,564 folders in 0.48s (132,929 files/sec) · Sample C:",
  );

  const folders = BASE_FOLDERS.map((f) =>
    f.id === "appdata" && cleaned ? { ...f, gb: 14.5, pct: 9.8 } : f,
  ).filter((f) => f.name.toLowerCase().includes(filter.trim().toLowerCase()));

  const handleScan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setStatusLine(
        "Re-scanned sample C:\\ via Win32 FindFirstFileExW (132,929 files/sec)",
      );
    }, 360);
  };

  const handleConfirmClean = () => {
    setCleaned(true);
    setConfirming(false);
    setStatusLine(
      "Step 8/10 Verified: Moved 4.1 GB AppData cache to Recycle Bin (Rollback ready)",
    );
  };

  const handleRollback = () => {
    setCleaned(false);
    setStatusLine("Step 10/10 Rollback: Restored 4.1 GB AppData cache");
  };

  return (
    <div className="gw-app" aria-label="Groundwork WinUI 3 prototype">
      <header className="gw-topbar">
        <div className="gw-brand">
          <img
            src="/styles/projects/groundwork/icon.svg"
            alt=""
            width={18}
            height={18}
            className="project-logo-img"
          />
          <strong>Groundwork</strong>
          <span className="gw-ver">v1.0.0</span>
        </div>
        <nav className="gw-nav" aria-label="Groundwork modules">
          <button
            type="button"
            className={`gw-nav-btn ${tab === "analyzer" ? "is-active" : ""}`}
            onClick={() => setTab("analyzer")}
          >
            Storage Analyzer
          </button>
          <button
            type="button"
            className={`gw-nav-btn ${tab === "cleanup" ? "is-active" : ""}`}
            onClick={() => setTab("cleanup")}
          >
            Storage Cleanup
          </button>
          <button
            type="button"
            className={`gw-nav-btn ${tab === "hardware" ? "is-active" : ""}`}
            onClick={() => setTab("hardware")}
          >
            Hardware
          </button>
        </nav>
      </header>

      {tab === "analyzer" && (
        <div className="gw-content">
          <div className="gw-drive-bar">
            <span className="gw-drive-pill">
              Windows (C:) · {cleaned ? "146.6" : "142.5"} GB free / 250 GB
            </span>
            <input
              type="search"
              className="gw-search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter folders..."
              aria-label="Filter sample folders"
            />
            <button
              type="button"
              className="gw-primary-btn"
              onClick={handleScan}
              disabled={scanning}
            >
              {scanning ? "Scanning..." : "Scan"}
            </button>
          </div>

          <div className="gw-prop-wrap">
            <div className="gw-prop-bar">
              {BASE_FOLDERS.map((f) => (
                <span
                  key={f.id}
                  style={{ width: `${f.pct}%`, backgroundColor: f.color }}
                  title={`${f.name}: ${f.gb} GB`}
                />
              ))}
            </div>
            <div className="gw-legend">
              {BASE_FOLDERS.map((f) => (
                <span key={f.id} className="gw-legend-item">
                  <i style={{ backgroundColor: f.color }} />
                  {f.name}{" "}
                  <b>{f.id === "appdata" && cleaned ? "14.5" : f.gb} GB</b>
                </span>
              ))}
            </div>
          </div>

          <div className="gw-table">
            <div className="gw-thead">
              <span>Folder / File Name</span>
              <span>% of Drive</span>
              <span>Size</span>
              <span className="gw-col-files">Files</span>
            </div>
            {folders.map((f) => {
              const isOpen = expandedId === f.id && f.children;
              return (
                <div key={f.id}>
                  <button
                    type="button"
                    className={`gw-trow gw-trow-btn ${isOpen ? "is-open" : ""}`}
                    onClick={() =>
                      f.children &&
                      setExpandedId(isOpen ? null : f.id)
                    }
                  >
                    <span className="gw-tname">
                      <span className="gw-caret" aria-hidden="true">
                        {f.children ? (isOpen ? "▾" : "▸") : "·"}
                      </span>
                      <i className="gw-dot-sm" style={{ backgroundColor: f.color }} />
                      {f.name}
                    </span>
                    <span className="gw-pct-cell mono-nums">
                      <i
                        className="gw-pct-bar"
                        style={{
                          width: `${Math.min(100, f.pct * 1.8)}%`,
                          backgroundColor: f.color,
                        }}
                      />
                      {f.pct.toFixed(1)}%
                    </span>
                    <strong className="gw-tsize mono-nums">
                      {f.gb.toFixed(1)} GB
                    </strong>
                    <span className="gw-col-files mono-nums">{f.files}</span>
                  </button>

                  {isOpen &&
                    f.children.map((sub) => (
                      <div key={sub.name} className="gw-trow gw-subrow">
                        <span className="gw-tname gw-subname">└ {sub.name}</span>
                        <span className="mono-nums">{sub.pct.toFixed(1)}%</span>
                        <span className="mono-nums">{sub.gb.toFixed(1)} GB</span>
                        <span className="gw-col-files mono-nums">—</span>
                      </div>
                    ))}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "cleanup" && (
        <div className="gw-content">
          <div className="gw-cleanup-card">
            <div>
              <strong>AppData Shader &amp; Temp Cache</strong>
              <p className="gw-cleanup-sub">
                Reclaimable: {cleaned ? "0.0 GB (Cleaned)" : "4.1 GB"} · Gated by
                10-Step Safe Operation Engine
              </p>
            </div>
            {!cleaned ? (
              <button
                type="button"
                className="gw-primary-btn"
                onClick={() => setConfirming(true)}
              >
                Safe Clean (4.1 GB)
              </button>
            ) : (
              <button
                type="button"
                className="gw-secondary-btn"
                onClick={handleRollback}
              >
                Undo / Rollback
              </button>
            )}
          </div>

          {confirming && (
            <div className="gw-confirm-box">
              <strong>Step 6/10: Explicit User Approval Required</strong>
              <p>
                Move 4.1 GB sample cache to Recycle Bin (`SHFileOperationW`).
                Original paths logged for one-click rollback.
              </p>
              <div className="gw-confirm-actions">
                <button
                  type="button"
                  className="gw-primary-btn"
                  onClick={handleConfirmClean}
                >
                  Approve &amp; Clean
                </button>
                <button
                  type="button"
                  className="gw-secondary-btn"
                  onClick={() => setConfirming(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "hardware" && (
        <div className="gw-content">
          <div className="gw-hw-grid">
            {SAMPLE_SPECS.map((s) => (
              <div key={s.label} className="gw-hw-card">
                <span className="gw-hw-lbl">{s.label}</span>
                <strong className="gw-hw-val">{s.value}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      <footer className="gw-footer">{statusLine}</footer>
    </div>
  );
}
