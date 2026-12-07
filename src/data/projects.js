export const projects = [
  {
    id: "groundwork",
    index: "01",
    date: "Jun 2026",
    category: "desktop",
    categoryLabel: "Desktop & Systems",
    title: "Groundwork",
    kind: "Windows Desktop · Storage & Diagnostics",
    scope: "Personal project",
    summary: "Know where every gigabyte goes.",
    description:
      "A native Windows desktop toolkit built in WinUI 3 and .NET 10 for fast Win32 drive analysis, WMI/SMBIOS hardware diagnostics, guided system investigations, and reversible maintenance gated by a 10-step Safe Operation Engine.",
    stack: ["WinUI 3", "C#", ".NET 10", "Win32 API", "WMI"],
    features: [
      "Parallel Win32 FindFirstFileExW directory walker with bottom-up folder rollup, proportional space breakdown, and flat largest-files view.",
      "Live CPU, dual-GPU, RAM SPD timings, motherboard firmware, signed drivers, and active process diagnostics via WMI and Win32.",
      "10-step Safe Operation Engine gating Recycle Bin cleanup, startup/power tweaks, and reversible file organization with one-click rollback.",
      "Guided system investigations (Performance, Storage, Network, Windows Health) plus optional local Ollama or cloud LLM tool-calling.",
    ],
    note: "All diagnostics, storage scanning, and duplicate detection run 100% offline. Optional AI keys are DPAPI-encrypted at rest.",
    repo: "https://github.com/ttnhan227/Groundwork",
    live: "https://groundwork-client.onrender.com/",
    liveLabel: "Visit overview",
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
        label: "Windows release",
        href: "https://github.com/ttnhan227/Groundwork/releases/tag/v1.0.0",
      },
    ],
  },
  {
    id: "recon-qa",
    index: "02",
    date: "Aug 2026",
    category: "qa",
    categoryLabel: "QA & Tooling",
    title: "Recon QA",
    kind: "Python Package · Automated API & Browser QA",
    scope: "Personal open-source package",
    summary: "From API schema to answers.",
    description:
      "An OpenAPI specification becomes executable checks and a self-contained failure report. Deterministic testing comes first; optional AI root-cause analysis supports Gemini, OpenAI, Mistral, Anthropic, and local Ollama.",
    stack: ["Python 3.12+", "FastAPI", "HTTPX", "Playwright", "PyPI"],
    features: [
      "Generate happy-path, boundary, validation, and authentication cases from OpenAPI schemas and web crawls.",
      "Run HTTP API and Playwright browser checks concurrently with standalone HTML and JSON reports.",
      "Optional multi-provider AI error analysis (Gemini, OpenAI, Mistral, Anthropic, Ollama) to summarize failures and suggest fixes.",
    ],
    note: "Published on PyPI (pip install recon-qa). Try the included demo without an API key.",
    repo: "https://github.com/ttnhan227/recon",
    live: "https://pypi.org/project/recon-qa/",
    liveLabel: "View on PyPI",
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
        title: "HTML Failure Report",
        width: 2880,
        height: 1800,
        caption:
          "Self-contained HTML failure report with OpenTelemetry Trace IDs and Wave Latency Timeline.",
      },
    ],
  },
  {
    id: "tenvora",
    index: "03",
    date: "Mar 2026",
    category: "fullstack",
    categoryLabel: "Full-Stack & Mobile",
    title: "Tenvora",
    kind: "Web + Mobile · Bilingual Business Ledger",
    scope: "Personal project",
    summary: "A better ledger for local businesses.",
    description:
      "Sales, customer debts, supplier payments, and receipts in one bilingual workspace. A React web app and Flutter companion replace scattered notebooks with a consistent business record.",
    stack: ["ASP.NET Core", "C#", "React", "Flutter", "PostgreSQL"],
    features: [
      "Manage sales, inventory, expenses, and customer/supplier balances from a bilingual English and Vietnamese web and Android workspace.",
      "Configurable multi-provider AI assistant (Gemini, OpenAI, Mistral, Ollama, or custom OpenAI-compatible APIs) to search records and draft actions with manual confirmation.",
      "Transactional consistency with EF Core and PostgreSQL locks to prevent race conditions during payment updates and balance calculations.",
    ],
    note: "English and Vietnamese interfaces, USD and multi-currency ledger, and a configurable multi-provider AI business assistant.",
    repo: "https://github.com/ttnhan227/Tenvora",
    live: "https://tenvora-client.onrender.com/",
    liveLabel: "Open live app",
    images: [
      {
        image: "/styles/projects/tenvora/tenvora-dashboard.png",
        title: "Bilingual Ledger & Analytics",
        width: 2880,
        height: 1800,
        caption:
          "Bilingual business ledger: live sales, real-time debt tracking, and transaction analytics.",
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
        caption:
          "The Flutter companion: invoices, payments, and outstanding balances.",
      },
      {
        image: "/styles/projects/tenvora/tenvora-reconciliation.png",
        title: "Reconciliation & Audit",
        width: 2880,
        height: 1800,
        caption:
          "Double-entry reconciliation view with tenant-isolated balance checks and audit trails.",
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
    index: "04",
    date: "Oct 2025",
    category: "fullstack",
    categoryLabel: "Full-Stack & Mobile",
    title: "LogiFlow",
    kind: "Web + Mobile · Logistics & Dispatch",
    scope: "Academic team project (4 members) · Team Lead, Backend & Auth",
    summary: "Keep the whole delivery in view.",
    description:
      "An academic freight-management application connecting dispatchers, drivers, and customers. Trip workflows, live location updates, and proof of delivery span a React console and Flutter driver app.",
    stack: [
      "Java 21",
      "Spring Boot",
      "React",
      "Flutter",
      "PostgreSQL",
      "WebSockets",
    ],
    features: [
      "Led Spring Security JWT authentication, STOMP RBAC, and backend APIs in a 4-member academic team.",
      "Built dispatch workflows checking cargo weight against vehicle capacity and streaming live truck locations to Leaflet maps over WebSockets.",
      "Automated driver license text extraction using Mistral OCR API, backed by over 60 JUnit unit and integration tests.",
    ],
    note: "Academic team project with sample operational data, sandbox payments, and Mistral OCR driver license extraction.",
    repo: "https://github.com/ttnhan227/logiflow",
    live: "https://logiflow-client.onrender.com/",
    liveLabel: "Open live app",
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
];
