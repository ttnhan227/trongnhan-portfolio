import { useState } from "react";

const FAILURES = [
  {
    id: "app-err",
    taxonomy: "APPLICATION_ERROR",
    count: 1,
    endpoint: "POST /api/v1/orders (quantity=-1)",
    trace: "6b41e3c7ca4338b3",
    detail:
      "Boundary fuzzer sent quantity=-1. Expected 422 ValidationError, got 500 Internal Server Error. Fix: enforce Pydantic Field(gt=0).",
  },
  {
    id: "auth-err",
    taxonomy: "AUTHENTICATION_FAILURE",
    count: 1,
    endpoint: "GET /api/v1/admin/audit (expired JWT)",
    trace: "9c82f1b4da1102a7",
    detail:
      "Expected 401 Unauthorized on expired bearer token, got 403 Forbidden without WWW-Authenticate header.",
  },
];

const WAVES = [
  { name: "discovery", ms: 241, pct: 72 },
  { name: "api_happy_path", ms: 118, pct: 36 },
  { name: "schema_boundary", ms: 312, pct: 92 },
  { name: "playwright_ui", ms: 268, pct: 80 },
];

const CLI_LINES = [
  "[W1] PASS  GET  /api/v1/health            200  14ms",
  "[W2] PASS  POST /api/v1/auth/token        200  38ms",
  "[W3] FAIL  POST /api/v1/orders (qty=-1)   500  91ms  trace=6b41e3c7",
  "[W3] FAIL  GET  /api/v1/admin/audit       403  44ms  trace=9c82f1b4",
  "[W4] PASS  UI   Playwright /dashboard     200 124ms",
];

export default function ReconDemo() {
  const [subView, setSubView] = useState("report");
  const [selectedId, setSelectedId] = useState("app-err");
  const [running, setRunning] = useState(false);
  const [runCount, setRunCount] = useState(1);

  const selected = FAILURES.find((f) => f.id === selectedId) || FAILURES[0];

  const handleRun = () => {
    setRunning(true);
    setTimeout(() => {
      setRunning(false);
      setRunCount((c) => c + 1);
    }, 380);
  };

  return (
    <div className="rc-app" aria-label="Recon QA HTML Report prototype">
      <header className="rc-header">
        <div className="rc-title-group">
          <span className="rc-logo-pill">RECON</span>
          <div>
            <strong className="rc-h">QA Test Report</strong>
            <div className="rc-meta">
              Target: <code>127.0.0.1:8765</code> · Run #{runCount} (Sample)
            </div>
          </div>
        </div>
        <div className="rc-head-actions">
          <button
            type="button"
            className={`rc-tab-btn ${subView === "report" ? "is-active" : ""}`}
            onClick={() => setSubView("report")}
          >
            HTML Report
          </button>
          <button
            type="button"
            className={`rc-tab-btn ${subView === "cli" ? "is-active" : ""}`}
            onClick={() => setSubView("cli")}
          >
            Live CLI
          </button>
          <button
            type="button"
            className="rc-run-btn"
            onClick={handleRun}
            disabled={running}
          >
            {running ? "Running..." : "Re-run ▶"}
          </button>
        </div>
      </header>

      {subView === "cli" ? (
        <div className="rc-cli-box">
          <div className="rc-cli-cmd">
            $ recon run --openapi sample-api.yaml --waves 4
          </div>
          {CLI_LINES.map((line) => (
            <div
              key={line}
              className={`rc-cli-line ${line.includes("FAIL") ? "is-fail" : "is-pass"}`}
            >
              {line}
            </div>
          ))}
          <div className="rc-cli-summary">
            Summary: 30 passed, 2 failed (93.8%) · Report written to ./reports/index.html
          </div>
        </div>
      ) : (
        <>
          <div className="rc-bar-wrap">
            <div className="rc-bar-labels">
              <span>Pass Rate: 93.8% (30/32 Passed)</span>
              <span className="rc-fail-txt">Failure Rate: 6.2% (2 Failed)</span>
            </div>
            <div className="rc-bar">
              <span className="rc-bar-pass" style={{ width: "93.8%" }} />
              <span className="rc-bar-fail" style={{ width: "6.2%" }} />
            </div>
          </div>

          <div className="rc-kpis">
            <div className="rc-kpi">
              <span className="rc-kpi-lbl">TOTAL TESTS</span>
              <strong className="rc-kpi-num is-blue mono-nums">32</strong>
            </div>
            <div className="rc-kpi">
              <span className="rc-kpi-lbl">PASSED</span>
              <strong className="rc-kpi-num is-green mono-nums">30</strong>
            </div>
            <div className="rc-kpi">
              <span className="rc-kpi-lbl">FAILED</span>
              <strong className="rc-kpi-num is-red mono-nums">2</strong>
            </div>
            <div className="rc-kpi">
              <span className="rc-kpi-lbl">PASS RATE</span>
              <strong className="rc-kpi-num is-red mono-nums">93.8%</strong>
            </div>
          </div>

          <div className="rc-grid">
            <div className="rc-card">
              <div className="rc-card-title">Failure Taxonomy Breakdown</div>
              <div className="rc-list">
                {FAILURES.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`rc-tax-row ${selectedId === f.id ? "is-selected" : ""}`}
                    onClick={() => setSelectedId(f.id)}
                  >
                    <span>{f.taxonomy}</span>
                    <span className="rc-count-red">{f.count}</span>
                  </button>
                ))}
              </div>
              <div className="rc-rca">
                <div className="rc-rca-ep">
                  {selected.endpoint} · Trace {selected.trace}
                </div>
                <p className="rc-rca-body">{selected.detail}</p>
              </div>
            </div>

            <div className="rc-card">
              <div className="rc-card-title">Wave Latency Timeline</div>
              <div className="rc-list">
                {WAVES.map((w) => (
                  <div key={w.name} className="rc-wave-row">
                    <div className="rc-wave-head">
                      <span>{w.name}</span>
                      <span className="mono-nums">{w.ms} ms</span>
                    </div>
                    <div className="rc-wave-track">
                      <span
                        className="rc-wave-fill"
                        style={{ width: `${w.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
