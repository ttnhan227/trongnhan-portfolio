export const projects = [
  {
    id: "recon-qa",
    title: "Recon QA",
    kind: "Python QA Automation CLI / API & Browser Testing",
    icon: "recon",
    color: "#aebbea",
    summary: "From OpenAPI schema to executable tests and root-cause reports.",
    description:
      "An open-source Python QA automation tool published on PyPI that parses OpenAPI specs and web UIs to generate and execute API and Playwright browser checks, with OpenTelemetry tracing and self-contained HTML/JSON failure reports.",
    role: "Creator & maintainer",
    stack: ["Python 3.12+", "FastAPI", "Playwright", "OpenTelemetry", "PyPI"],
    features: [
      "Generate happy-path, boundary, validation, and authentication cases from OpenAPI schemas and web crawls.",
      "Run HTTP API and Playwright browser checks concurrently in a 5-wave async pipeline with SSRF/URL guards and data redaction.",
      "Verified with 117 pytest tests (ASGI + in-memory SQLite), Ruff lint/format, and strict Mypy static typing in GitHub Actions CI.",
    ],
    note: "Published on PyPI (`pip install recon-qa`). Deterministic core with optional AI root-cause analysis (Gemini, OpenAI, Mistral, Anthropic, Ollama).",
    repo: "https://github.com/ttnhan227/recon",
    live: "https://pypi.org/project/recon-qa/",
    liveLabel: "View package",
    command: "pip install recon-qa",
    images: [
      {
        image: "/styles/projects/recon/fresh/terminal.png",
        title: "Recon CLI test run",
        width: 2880,
        height: 1800,
        caption:
          "Actual terminal output from a local demo: 35 checks and two detected defects.",
      },
      {
        image: "/styles/projects/recon/recon-report.png",
        title: "OTel HTML Report",
        width: 2880,
        height: 1800,
        caption:
          "Self-contained HTML failure report with Phase 3 OpenTelemetry Trace IDs and Wave Latency Timeline.",
      },
    ],
  },
  {
    id: "tenvora",
    title: "Tenvora",
    kind: "ASP.NET Core + PostgreSQL / Multi-Tenant Web & Mobile",
    icon: "tenvora",
    color: "#e5bb7e",
    summary: "A transactional business ledger with PostgreSQL tenant isolation.",
    description:
      "Multi-tenant sales, inventory, and debt ledger deployed on Google Cloud Run (Docker) and Render, with a React web app and Flutter Android companion backed by PostgreSQL Row-Level Security and advisory transaction locks.",
    role: "Creator & full-stack developer",
    stack: ["ASP.NET Core", "C#", "PostgreSQL", "Docker", "React", "Flutter"],
    features: [
      "Manage sales, inventory, expenses, and customer/supplier balances from a bilingual (EN/VI) web and Android workspace.",
      "Protect financial consistency with PostgreSQL advisory locks, SHA-256 idempotency keys, and fail-closed Row-Level Security across 21 tenant tables.",
      "Includes an HMAC-signed transactional outbox webhook dispatcher with retries/DLQ, verified by 230 .NET, 149 Vitest, and 66 Flutter tests.",
    ],
    note: "Deployed on Google Cloud Run and Render with OpenTelemetry tracing and confirmation-gated AI assistant actions.",
    repo: "https://github.com/ttnhan227/Tenvora",
    live: "https://tenvora-client.onrender.com/",
    images: [
      {
        image: "/styles/projects/tenvora/tenvora-dashboard.png",
        title: "Bilingual Ledger & Analytics",
        width: 2880,
        height: 1800,
        caption: "Bilingual business ledger: live sales, real-time debt tracking, and transaction analytics.",
      },
      {
        image: "/styles/projects/tenvora/fresh/sales.png",
        title: "Sales notebook",
        width: 2880,
        height: 1800,
        caption: "Record sales and payments in one business ledger.",
      },
      {
        image: "/styles/projects/tenvora/fresh/mobile.png",
        title: "Mobile sales ledger",
        format: "phone",
        width: 720,
        height: 1280,
        caption: "The Flutter companion: invoices, payments and outstanding balances.",
      },
      {
        image: "/styles/projects/tenvora/tenvora-reconciliation.png",
        title: "Reconciliation & Audit",
        width: 2880,
        height: 1800,
        caption: "Double-entry reconciliation view with tenant-isolated balance checks and audit trails.",
      },
    ],
    downloads: [
      {
        label: "Android release",
        href: "https://github.com/ttnhan227/Tenvora/releases/tag/mobile-latest",
      },
    ],
  },
  {
    id: "logiflow",
    title: "LogiFlow",
    kind: "Java 21 + Spring Boot / 4-Member Team Project",
    icon: "logiflow",
    color: "#93c7c4",
    summary: "Team-built freight dispatch, RBAC, and live WebSocket tracking.",
    description:
      "A 4-member academic freight-management platform connecting admins, dispatchers, drivers, and customers. Trip workflows, live STOMP WebSocket location updates, and proof of delivery span a React console and Flutter driver app.",
    role: "Academic team project (4 members) · Team Lead & Backend/Auth",
    stack: [
      "Java 21",
      "Spring Boot",
      "Spring Security",
      "PostgreSQL",
      "WebSockets",
      "React",
      "Flutter",
    ],
    features: [
      "Led a 4-member academic team and owned JWT/HttpOnly-cookie authentication, STOMP channel RBAC, and backend REST APIs.",
      "Implemented trip state-machine workflows, assignment locking, PayPal payment capture, and live truck tracking over WebSockets.",
      "Automated driver license extraction via Mistral OCR and verified with 113 JUnit/MockMvc security and concurrency tests.",
    ],
    note: "Academic team project with Docker Compose container builds, GitHub Actions CI, and OpenTelemetry trace correlation.",
    repo: "https://github.com/ttnhan227/logiflow",
    live: "https://logiflow-client.onrender.com/",
    images: [
      {
        image: "/styles/projects/logiflow/logiflow-map.png",
        title: "Logistics Corridor & GIS Network",
        width: 2880,
        height: 1800,
        caption:
          "Pan-Vietnam shipping corridor coverage, live vehicle status indicators, and STOMP GPS telemetry streams.",
      },
      {
        image: "/styles/projects/logiflow/logiflow-mobile.png",
        title: "Mobile Driver Operations",
        format: "phone",
        width: 780,
        height: 1688,
        caption:
          "Flutter mobile interface for drivers to manage linehaul trips, inspect cargo manifests, and submit proofs of delivery.",
      },
    ],
  },
  {
    id: "groundwork",
    title: "Groundwork",
    kind: "C# / .NET 10 / Windows Storage & System Diagnostics",
    icon: "groundwork",
    color: "#b9ce91",
    summary: "Know where every gigabyte goes.",
    description:
      "A native Windows desktop toolkit built in WinUI 3 and .NET 10 for fast Win32 drive analysis, WMI/SMBIOS hardware diagnostics, guided system investigations, and reversible maintenance gated by a 10-step Safe Operation Engine.",
    role: "Creator & desktop engineer",
    stack: ["C#", ".NET 10", "WinUI 3", "Win32 API", "WMI", "xUnit"],
    features: [
      "Parallel Win32 FindFirstFileExW directory walker with bottom-up folder rollup, proportional space breakdown, and 3-stage SHA-256 duplicate detection.",
      "Live CPU, dual-GPU, RAM SPD timings, motherboard firmware, signed drivers, and active process diagnostics via WMI and Win32.",
      "10-step Safe Operation Engine gating Recycle Bin cleanup, startup/power tweaks, and rollback history, verified by 78 xUnit engine tests.",
    ],
    note: "All diagnostics, storage scanning, and duplicate detection run 100% offline. Optional AI keys are DPAPI-encrypted at rest.",
    repo: "https://github.com/ttnhan227/Groundwork",
    live: "https://groundwork-client.onrender.com/",
    images: [
      {
        image: "/styles/projects/groundwork/groundwork-in-action-poster.webp",
        title: "Overview",
        width: 1480,
        height: 920,
        caption:
          "Native WinUI 3 desktop utility: storage space maps, Storage Sense cleanup, and hardware diagnostics.",
      },
      {
        image: "/styles/projects/groundwork/groundwork-storage.png",
        title: "Storage Analyzer",
        width: 1480,
        height: 920,
        caption:
          "Proportional folder breakdown bar, hierarchical tree explorer, and multi-threaded traversal metrics.",
      },
      {
        image: "/styles/projects/groundwork/groundwork-hardware.png",
        title: "Diagnostics",
        width: 1480,
        height: 920,
        caption:
          "Live CPU topology, dual GPU metrics, RAM SPD timings, motherboard firmware, and signed drivers.",
      },
      {
        image: "/styles/projects/groundwork/groundwork-cleanup.png",
        title: "Storage Sense",
        width: 1480,
        height: 920,
        caption:
          "Dynamic reclaimable space calculation, expandable file accordions, and Recycle Bin safety protections.",
      },
      {
        image: "/styles/projects/groundwork/groundwork-apps.png",
        title: "Clean Uninstaller",
        width: 1480,
        height: 920,
        caption:
          "Catalog desktop and Store apps sorted by size, run official uninstallers, and clean residual AppData traces.",
      },
    ],
    downloads: [
      {
        label: "Windows app",
        href: "https://github.com/ttnhan227/Groundwork/releases/tag/v1.0.0",
      },
    ],
  },
];
