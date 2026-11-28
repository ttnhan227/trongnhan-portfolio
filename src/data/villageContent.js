export const profile={name:'Tran Trong Nhan',role:'Backend (.NET · Java · Python) & QA Automation Engineer',location:'Ho Chi Minh City, Vietnam',email:'ttnhan227@gmail.com',github:'https://github.com/ttnhan227',linkedin:'https://www.linkedin.com/in/trantrongnhan',resume:'/Tran_Trong_Nhan_CV.pdf'};
export const skills=[
 {name:'Backend',icon:'0116',tools:['Python · FastAPI','C# · ASP.NET Core','Java · Spring Boot'],proof:['Groundwork','Recon QA','Tenvora','LogiFlow']},
 {name:'Desktop, Web & Mobile',icon:'0087',tools:['WinUI 3 · .NET 10','React · TypeScript','Flutter'],proof:['Groundwork','Tenvora','LogiFlow']},
 {name:'Data & delivery',icon:'0089',tools:['PostgreSQL · SQLite','Docker · Cloud Run','GitHub Actions'],proof:['Groundwork','Tenvora','LogiFlow']},
 {name:'Testing & AI',icon:'0113',tools:['pytest · xUnit · JUnit','Playwright','OpenAI · Gemini · Mistral · Anthropic · Ollama'],proof:['Recon QA','Groundwork','Tenvora','LogiFlow']},
];
export const chapters=[
 {date:'2023–2026',title:'Learning the foundations',text:'FPT Academy (Aptech), Advanced Diploma in Software Engineering. Graduated with Distinction: 84.25/100.'},
 {date:'Oct 2025–Jan 2026',title:'Building with a team',text:'Collaborated in a four-person academic team on LogiFlow, taking primary responsibility for Spring Security authentication and backend APIs.'},
 {date:'Mar 2026–present',title:'Putting the ledger in order',text:'Built Tenvora across web and Android to track invoices, debts, and expenses, with configurable multi-provider AI actions and PostgreSQL transactional consistency.'},
 {date:'Jun 2026–present',title:'Inspecting drives & hardware',text:'Built Groundwork as a native WinUI 3 and .NET 10 Windows desktop app for drive storage analysis, WMI hardware diagnostics, and multi-provider local/cloud AI assistance.'},
 {date:'Aug 2026–present',title:'Making failures explain themselves',text:'Published Recon QA on PyPI. OpenAPI-based testing, Playwright browser checks, and multi-provider AI error analysis.'},
];
export const roomNpcs={
 'npc-groundwork':{projectId:'groundwork',projectTitle:'Groundwork',nameplate:'ARCHIVIST · GROUNDWORK',portrait:'/styles/village/sprites/OldManFace.png',alt:'Groundwork Archivist'},
 'npc-recon-qa':{projectId:'recon-qa',projectTitle:'Recon QA',nameplate:'QA SCOUT · RECON QA',portrait:'/styles/village/sprites/NinjaBlueFace.png',alt:'Recon QA Scout'},
 'npc-tenvora':{projectId:'tenvora',projectTitle:'Tenvora',nameplate:'SHOPKEEPER · TENVORA',portrait:'/styles/village/sprites/WomanFace.png',alt:'Tenvora Shopkeeper'},
 'npc-logiflow':{projectId:'logiflow',projectTitle:'LogiFlow',nameplate:'DISPATCHER · LOGIFLOW',portrait:'/styles/village/sprites/SamuraiFace.png',alt:'LogiFlow Dispatcher'},
};
export const dialogue={
 about:[{face:'neutral',text:'I’m Nhân. Most of what I build starts with something that’s harder than it needs to be.'},{face:'thinking',text:'Drive space disappearing without warning. A shop ledger split across notebooks. An API that works… until it doesn’t.'},{face:'smile',text:'Those became Groundwork, Tenvora, and Recon. The dispatch station is LogiFlow, an academic project I built with three teammates.'}],
 secret:[{face:'thinking',text:'This old computer still boots. Apparently, so does my curiosity.'},{face:'smile',text:'You found the quiet corner. The cat has decided you’re worth following.'}],
 'npc-groundwork':[{face:'neutral',text:'This archive runs locally on WinUI 3 and .NET 10—scanning drives with parallel Win32 FindFirstFileExW traversal and WMI hardware diagnostics.'},{face:'smile',text:'Every cleanup or system tweak is gated by a 10-step Safe Operation Engine with rollback. Open the file cabinet beside me to inspect Groundwork.'}],
 'npc-recon-qa':[{face:'neutral',text:'Recon QA turns an OpenAPI specification into executable HTTP and Playwright browser checks with deterministic pass/fail reporting.'},{face:'smile',text:'Published on PyPI (`pip install recon-qa`) with optional multi-provider AI error summaries. Check the test console next to me for details.'}],
 'npc-tenvora':[{face:'neutral',text:'Tenvora replaces scattered shop notebooks with a bilingual English and Vietnamese ledger across React web and Flutter Android.'},{face:'smile',text:'Balances stay consistent through ASP.NET Core, EF Core, and PostgreSQL transactional locks. Open the sales ledger beside me to explore it.'}],
 'npc-logiflow':[{face:'neutral',text:'LogiFlow is a four-member academic freight project where Nhân led Spring Security authentication, backend APIs, and WebSocket GPS tracking.'},{face:'smile',text:'Cargo capacity checks, Mistral OCR license extraction, and 113 JUnit/MockMvc tests keep dispatch steady. Inspect the map console next to me.'}],
};
