# Fresh application captures — 24 November 2026

Every web and CLI image updated in this batch comes from freshly run local implementations under `D:\projects\`, rather than static mocks.

- **Tenvora (freshly captured `2026-11-24` via local Docker Compose stack + PostgreSQL with `SEED_DEMO_DATA=true`)**:
  - Verified unauthenticated `/` renders cleanly with zero error banners (`tenvora-landing.png`).
  - Captured seeded workspace views at 1440×900 @2×: `tenvora-dashboard.png`, `tenvora-ledger.png`, `fresh/sales.png`, `tenvora-settlement.png`, `tenvora-reconciliation.png`, `tenvora-risk.png`, and animated walkthrough `tenvora-in-action.gif` (synced with `D:\projects\Tenvora\docs\tenvora-demo.gif`).
  - **Preserved mobile assets**: `tenvora-mobile-demo.gif` and `fresh/mobile.png` were preserved from the prior verified Android emulator capture because no Android emulator / ADB device is attached on this host.
- **LogiFlow (freshly captured `2026-11-24` via local Docker Compose stack `compose.yaml` + PostgreSQL + `APP_SEED_ENABLED=true`)**:
  - Verified public `/` renders immediately without blocking on `/api/auth/me`.
  - Captured fresh 1440×900 @2× web screenshots (`logiflow-home-hero.png`, `logiflow-map.png`, `logiflow-reports.png`, `logiflow-dashboard.png`), synced with `D:\projects\logiflow\docs\screenshots\{01_home_desktop,06_coverage_network,11_dispatch_orders,13_dispatch_trips,14_dispatch_reports,16_admin_dashboard}.png`.
  - **Preserved mobile assets**: `logiflow-mobile.png` (and `docs/screenshots/mobile_01..09`) were preserved because no live Flutter mobile device/emulator capture is attached on this host.
- **Recon QA (freshly captured `2026-11-24` via local FastAPI test target + Phase 3 OpenTelemetry tracing)**:
  - Executed `recon test http://127.0.0.1:8765 --no-ai` against the local FastAPI demo target and captured the live CLI output (`recon-terminal.png`, `fresh/terminal.png`, and `D:\projects\recon\docs\assets\demo.gif`) plus the generated Phase 3 HTML report (`recon-report.png`) showing OpenTelemetry Trace ID and Wave Latency Timeline.
- **Groundwork (verified `2026-11-24`)**:
  - **Preserved WinUI 3 desktop assets**: `groundwork-in-action.gif`, `groundwork-storage.png`, `groundwork-hardware.png`, `groundwork-cleanup.png`, and `groundwork-apps.png` (and `D:\projects\Groundwork\client\public\groundwork-in-action.gif`) were preserved untouched because this session runs headlessly without interactive Windows desktop UI-automation for WinUI 3 window capture.

Captured through Chromium at 1440 × 900 with a 2× device scale. Capture scripts for portfolio upgrades are retained under `scripts/`. The résumé PDF is copied directly from `CVs/master/Tran_Trong_Nhan_CV.pdf`.
