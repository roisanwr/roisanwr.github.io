/**
 * ============================================================================
 * SINGLE SOURCE OF TRUTH — PORTFOLIO CONFIG (EDIT SEMUA KONTEN DI SINI!)
 * ============================================================================
 * Kamu TIDAK PERLU menyentuh kode 3D, koordinat, atau perhitungan jarak terbang.
 * Cukup edit data di file ini lalu jalankan `git push` -> otomatis live!
 *
 * CARA TAMBAH PROYEK BARU:
 * Copy 1 objek di dalam `PROJECTS_CONFIG`, lalu ubah:
 *   - `year`: '2025' | '2026' | '2027' (otomatis dikelompokkan di bawah tahunnya!)
 *   - `mode`: 'case-study' (klik buka pop-up) ATAU 'portal-story' (klik masuk 3D portal)
 *   - `image`: taruh gambar di `public/images/projects/nama.png` lalu tulis '/images/projects/nama.png'
 *   - `links`: opsional `{ github?: 'https://...', live?: 'https://...' }`
 *   - `deepDive`: opsional, isi jika ingin kartu 02 Architecture punya Nested 3D Portal!
 *
 * Rumus otomatis (`src/lib/autoLayout.ts`) akan menghitung sendiri:
 *   - Nomor urut (01, 02, ...)
 *   - Jarak lintasan 3D (`u`)
 *   - Posisi kiri-kanan bergantian (`side`)
 *   - Ketinggian pesawat (`altitudeFt`)
 * ============================================================================
 */

export type ProjectCategory = 'SaaS & Platform' | 'Enterprise ERP' | 'AI & Data' | 'Product App';
export type ProjectMode = 'portal-story' | 'case-study';
export type ProjectMotif =
  | 'architecture'
  | 'network'
  | 'factory'
  | 'rag'
  | 'finance'
  | 'map'
  | 'fitness'
  | 'audio'
  | 'forecast';

export interface DeepDiveStageConfig {
  id: string;
  shortLabel: string;
  kicker: string;
  title: string;
  subtitle: string;
  summary: string;
  flowSummary?: string;
  flowNodes?: Array<{ label: string; detail: string }>;
  highlights?: string[];
  tags: string[];
  modalLead: string;
  modalBullets: string[];
}

export interface ProjectDeepDiveConfig {
  id: string;
  breadcrumbLabel: string;
  skyTitle: string;
  skySubtitle: string;
  accent: string;
  surfaceTint: string;
  ctaLabel: string;
  stages: DeepDiveStageConfig[];
}

export interface ProjectConfigItem {
  id: string;
  title: string;
  subtitle: string;
  year: string;
  category: ProjectCategory;
  role: string;
  accent: string;
  surfaceTint: string;
  mode: ProjectMode;
  motif: ProjectMotif;
  summary: string;
  architecture: string;
  highlights: string[];
  stack: string[];
  image?: string;
  links?: {
    github?: string;
    live?: string;
  };
  /** Opsional: tambahkan untuk membuat Nested 3D Portal cabang dari kartu 02 Architecture */
  deepDive?: ProjectDeepDiveConfig;
}

export interface EraConfigItem {
  id: string;
  year: string;
  chapter: string;
  subtitle: string;
  accent: string;
  /** Opsional: milestone text plaque untuk era sebelum proyek (seperti 2021-2023 & 2024) */
  milestone?: {
    id: string;
    title: string;
    detail: string;
  };
}

export interface IntroStatItem {
  value: string;
  label: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  highlights: string[];
}

export interface RecognitionItem {
  year: string;
  title: string;
  organization: string;
  detail: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export const PROFILE_CONFIG = {
  fullName: 'Taqiyuddin Rois Anwar',
  shortName: 'Rois Anwar',
  role: 'Full-Stack Engineer, Local AI Builder & 3D Web Developer',
  headline: 'Full-stack systems, local AI pipelines, and interactive 3D web.',
  subheadline:
    'I build Go and Laravel backends, React interfaces, local Qdrant RAG tools, and real-time WebGL experiences in Jakarta. Scroll to fly through five years of shipped work from 2021 to 2026.',
  location: 'Jakarta, Indonesia',
  availability: 'Available for full-stack, AI systems, and interactive 3D web roles',
  photo: '/images/fotoku.jpeg',
  introStats: [
    { value: '9 Systems', label: 'Shipped 2025-2026' },
    { value: 'Top 10', label: 'National AI Chatbot' },
    { value: '3.6 GPA', label: 'Politeknik STMI' },
  ] as IntroStatItem[],
  education: {
    institution: 'Politeknik STMI Jakarta',
    degree: 'Bachelor of Applied Science, Automotive Industry Information Systems',
    gpa: '3.6 / 4.0',
    graduation: 'Jun 2027',
  },
  contact: {
    email: 'roisanwar44@gmail.com',
    phone: '+62 812-9819-1151',
    whatsappUrl: 'https://wa.me/6281298191151',
    githubUrl: 'https://github.com/roisanwr',
    githubHandle: 'github.com/roisanwr',
    instagramUrl: 'https://instagram.com/roisanwr',
  },
  bio: [
    'I build software across the stack: Go and Laravel backends, React and TypeScript interfaces, local vector-backed AI pipelines, and real-time 3D scenes in Blender and Three.js.',
    'From leading student organizations and teaching UI/UX to shipping automotive factory ERPs and multi-tenant SaaS platforms, every project along this flight path solves a concrete operational problem.',
  ],
  experiences: [
    {
      id: 'mada-wikri',
      company: 'PT Mada Wikri Tunggal',
      role: 'Full-Stack Developer Intern',
      period: 'Feb 2026 - Present',
      location: 'Jakarta, Indonesia',
      highlights: [
        'Built a centralized full-stack production tracking system replacing paper-based plant logs.',
        'Translated factory floor requirements into relational schemas and live operational dashboards.',
        'Supported plant IT operations, local network reliability, and internal multimedia production.',
      ],
    },
    {
      id: 'azrina-solusi',
      company: 'PT Azrina Solusi Indonesia',
      role: 'Lead Full-Stack Developer',
      period: 'Oct 2024 - Jan 2025',
      location: 'Indonesia',
      highlights: [
        'Led a 3-person team shipping an attendance and automated payroll web app in native PHP.',
        'Replaced manual supervisor spreadsheets with a relational database and monthly payroll calculation rules.',
      ],
    },
    {
      id: 'pondok-it',
      company: 'Pondok IT Oase Ilmu',
      role: 'UI/UX & Multimedia Design Instructor',
      period: 'Jul 2024 - 2025',
      location: 'Indonesia',
      highlights: [
        'Wrote and taught a practical curriculum covering UI/UX wireframing, graphic design, and video editing.',
        'Mentored junior high students from initial interface sketches to finished digital projects.',
      ],
    },
  ] as ExperienceItem[],
  recognitions: [
    {
      year: '2024',
      title: 'Top 10 Finalist, Indonesian Chatbot Championship Challenge',
      organization: 'Terra AI & AI Impact',
      detail: 'Built "Moja", a generative AI chatbot with structured contextual prompting and guided conversation flows.',
    },
    {
      year: '2021 - 2023',
      title: 'President of FUTURE',
      organization: 'English Student Association',
      detail: 'Directed student programs, partnerships, and cross-team operations for two consecutive terms.',
    },
  ] as RecognitionItem[],
  skills: [
    {
      category: 'Languages',
      items: ['TypeScript', 'JavaScript', 'Go', 'PHP', 'Python', 'SQL', 'HTML / CSS'],
    },
    {
      category: 'Frameworks & 3D Web',
      items: ['React 19', 'Next.js', 'Laravel 12', 'Go Fiber', 'Three.js / R3F', 'Tailwind CSS', 'Prisma ORM'],
    },
    {
      category: 'Data, AI & Infrastructure',
      items: ['PostgreSQL', 'MySQL', 'Supabase', 'Qdrant Vector DB', 'Local LLMs & RAG', 'TensorFlow / Keras', 'Docker', 'Linux'],
    },
    {
      category: 'Creative & 3D Production',
      items: ['Blender 3D', 'UI/UX Design', 'Motion & Video Editing', 'Interactive Prototyping'],
    },
  ] as SkillGroup[],
  languages: ['Indonesian (Fluent)', 'English (Conversational)', 'Arabic Fushah (Conversational)'],
};

export const ERAS_CONFIG: EraConfigItem[] = [
  {
    id: 'gate-2021',
    year: '2021 - 2023',
    chapter: 'FOUNDATIONS',
    subtitle: 'Student Leadership & Early Web Craft',
    accent: '#2563EB',
    milestone: {
      id: 'mile-future',
      title: 'President of FUTURE',
      detail: 'Directed the English Student Association for two consecutive terms while building early web foundations.',
    },
  },
  {
    id: 'gate-2024',
    year: '2024',
    chapter: 'BREAKTHROUGH',
    subtitle: 'Teaching UI/UX, Payroll ERP & Top 10 AI Chatbot',
    accent: '#7C3AED',
    milestone: {
      id: 'mile-2024',
      title: 'Top 10 Chatbot & Lead Dev',
      detail: 'Ranked Top 10 nationally with the "Moja" AI chatbot, taught UI/UX at Pondok IT, and led PHP payroll ERP at PT Azrina.',
    },
  },
  {
    id: 'gate-2025',
    year: '2025',
    chapter: 'SYSTEMS & ML',
    subtitle: 'Factory Broadcasts & Quantitative Forecasting',
    accent: '#0F766E',
  },
  {
    id: 'gate-2026',
    year: '2026',
    chapter: 'ENTERPRISE & AI',
    subtitle: 'Factory ERP, Local RAG & Multi-Tenant SaaS',
    accent: '#1A2FFB',
  },
];

export const PROJECTS_CONFIG: ProjectConfigItem[] = [
  {
    id: 'bel-system',
    title: 'Bel System',
    subtitle: 'Industrial Digital Paging & AI TTS Broadcast',
    year: '2025',
    category: 'Enterprise ERP',
    role: 'Full-Stack Developer',
    accent: '#1D4ED8',
    surfaceTint: '#EFF6FF',
    mode: 'case-study',
    motif: 'audio',
    summary:
      'Web-based industrial paging platform built for factory floors, pairing automated VoiceRSS Text-to-Speech announcements with instant WhatsApp supervisor alerts.',
    architecture:
      'Laravel 10 and MySQL 8 backend connecting VoiceRSS speech synthesis, Fonnte WhatsApp delivery, and printable PDF shift logbooks.',
    highlights: [
      'Automated zone voice paging driven by VoiceRSS AI Text-to-Speech.',
      'Instant WhatsApp alerts via Fonnte notifying floor supervisors on trigger events.',
      'Centralized shift broadcast scheduling with exportable PDF audit records.',
    ],
    stack: ['Laravel 10', 'PHP 8.1', 'MySQL 8', 'VoiceRSS TTS', 'Fonnte WhatsApp API'],
  },
  {
    id: 'bbca-forecast',
    title: 'BBCA Return Forecast',
    subtitle: 'Hybrid ARIMA & LSTM Quantitative Stock Model',
    year: '2025',
    category: 'AI & Data',
    role: 'Data Science & ML Developer',
    accent: '#0F766E',
    surfaceTint: '#F0FDFA',
    mode: 'case-study',
    motif: 'forecast',
    summary:
      'Time-series forecasting study predicting daily stock returns for Bank Central Asia (BBCA) by benchmarking statistical ARIMA baselines against multi-layer LSTM networks.',
    architecture:
      'Python financial preprocessing pipeline pairing stationarity diagnostics and sliding-window features with TensorFlow/Keras LSTM models.',
    highlights: [
      'Structured historical market preprocessing, return normalization, and stationarity checks.',
      'Direct empirical benchmark between classical ARIMA and multi-layer LSTM networks.',
      'Reproducible quantitative backtesting workflow built for daily return evaluation.',
    ],
    stack: ['Python', 'TensorFlow', 'Keras', 'ARIMA', 'LSTM', 'Pandas', 'Scikit-learn'],
  },
  {
    id: 'mykanz',
    title: 'MyKanz',
    subtitle: 'Personal Finance & Live Investment Tracker',
    year: '2026',
    category: 'Product App',
    role: 'Creator & Full-Stack Developer',
    accent: '#047857',
    surfaceTint: '#ECFDF5',
    mode: 'portal-story',
    motif: 'finance',
    image: '/images/projects/MyKanz.png',
    summary:
      'Personal finance and multi-wallet tracker combining live pricing for equities, crypto, and gold with automated expense logging.',
    architecture:
      'Next.js and Prisma application with a Smart Wallet Routing pipeline that parses Gmail Push notifications and Telegram bot messages into ledger entries.',
    highlights: [
      'Unified cash-flow ledger across multiple wallets with savings goal tracking.',
      'Live-pricing portfolio dashboard tracking equities, cryptocurrencies, and gold.',
      'Smart Wallet Routing automating expense logging from Gmail Push and Telegram Bot.',
    ],
    stack: ['Next.js', 'Prisma ORM', 'TypeScript', 'Gmail Push API', 'Telegram Bot'],
  },
  {
    id: 'bitmove',
    title: 'BitMove',
    subtitle: 'Gamified Fitness & Daily Mission Platform',
    year: '2026',
    category: 'Product App',
    role: 'Full-Stack Developer',
    accent: '#BE123C',
    surfaceTint: '#FFF1F2',
    mode: 'case-study',
    motif: 'fitness',
    image: '/images/projects/Bitmove.png',
    summary:
      'Gamified workout and habit tracker turning daily training programs into structured quests, streaks, and weekly discipline charts.',
    architecture:
      'Next.js and React frontend backed by Next-Auth, Prisma ORM, and Supabase PostgreSQL with Recharts consistency analytics.',
    highlights: [
      'Quest-driven daily workout progression tracking discipline quotas and streaks.',
      'Relational training schema and session auth built on Next-Auth, Prisma, and Supabase.',
      'Interactive Recharts visualizations surfacing weekly consistency trends.',
    ],
    stack: ['Next.js', 'React', 'Next-Auth', 'Prisma', 'Supabase PostgreSQL', 'Recharts'],
  },
  {
    id: 'permit-portal',
    title: 'Permit & Compliance Portal',
    subtitle: 'Multi-Plant Permit Monitoring & Expiry Alerts',
    year: '2026',
    category: 'Enterprise ERP',
    role: 'Full-Stack Developer',
    accent: '#B45309',
    surfaceTint: '#FFFBEB',
    mode: 'case-study',
    motif: 'map',
    image: '/images/projects/Monitoring.png',
    summary:
      'Corporate compliance portal centralizing permit lifecycles across multiple factory plants with geographic maps and scheduled expiry reminders.',
    architecture:
      'Laravel backend with Spatie role permissions, Excel exports, interactive site maps, and scheduled jobs sending Email and WhatsApp alerts.',
    highlights: [
      'Centralized permit tracker monitoring real-time approval status across plant sites.',
      'Interactive geographic map and compliance progress views for internal audits.',
      'Scheduled expiration monitoring notifying stakeholders via Email and WhatsApp.',
    ],
    stack: ['Laravel', 'Spatie RBAC', 'Alpine.js', 'Interactive Maps', 'WhatsApp & Email API'],
  },
  {
    id: 'arcwright',
    title: 'ArcWright',
    subtitle: 'Multi-Layer Local RAG Storytelling & Scripting Studio',
    year: '2026',
    category: 'AI & Data',
    role: 'AI Systems & Frontend Engineer',
    accent: '#6D28D9',
    surfaceTint: '#F4F0FF',
    mode: 'portal-story',
    motif: 'rag',
    summary:
      'Storytelling and script generation studio driven by a five-phase local Retrieval-Augmented Generation pipeline built for controllable long-form output.',
    architecture:
      'Local AI stack pairing Qdrant vector search, PDF extraction, semantic document chunking, and local LLMs behind a React SPA with inline ScriptCards.',
    highlights: [
      'Five-stage pipeline (Mining, Enriching, Outlining, Validating, Scripting) grounded in source PDFs.',
      'Local Qdrant vector retrieval and semantic chunking with zero external cloud lock-in.',
      'Dual developer and chat workspaces featuring modular inline ScriptCards.',
    ],
    stack: ['React', 'Qdrant', 'Local LLMs', 'Python', 'RAG Pipeline', 'PDF Extraction'],
    deepDive: {
      id: 'arcwright-rag-deep-dive',
      breadcrumbLabel: '5-Phase Local RAG',
      skyTitle: 'LOCAL RAG PIPELINE',
      skySubtitle: 'Mining -> Enriching -> Outlining -> Validating -> Scripting',
      accent: '#4F46E5',
      surfaceTint: '#EEF2FF',
      ctaLabel: 'ENTER NESTED PORTAL: 5-PHASE RAG ->',
      stages: [
        {
          id: 'rag-01-ingestion',
          shortLabel: '01 PDF & Chunking',
          kicker: 'STAGE 01 // INGESTION',
          title: 'Semantic PDF Mining',
          subtitle: 'Extracting clean narrative evidence locally',
          summary:
            'Research PDFs and reference drafts are parsed locally into overlapping semantic chunks with page citations before embedding.',
          flowSummary:
            'PDF Upload -> Layout-Aware Extraction -> Semantic Chunking -> Local Embeddings -> Qdrant Vector Index',
          flowNodes: [
            { label: 'PDF PARSER', detail: 'Layout-Aware Text' },
            { label: 'CHUNKER', detail: 'Semantic Windows' },
            { label: 'QDRANT DB', detail: 'Local Vector Index' },
          ],
          tags: ['Python', 'Qdrant', 'PDF Extraction', 'Semantic Chunking'],
          modalLead:
            'Long-form scriptwriting fails when LLMs invent facts or lose track of source files. ArcWright indexes every reference PDF locally into Qdrant first.',
          modalBullets: [
            'Keeps chapter headers and page numbers attached so every script claim stays traceable.',
            'Runs 100% locally on Qdrant with zero cloud token bills or document leakage.',
            'Indexes new workspace documents incrementally without rebuilding the whole database.',
          ],
        },
        {
          id: 'rag-02-mining-enrich',
          shortLabel: '02 Mine & Enrich',
          kicker: 'STAGE 02 // PHASES 1-2',
          title: 'Mining & Enriching Context',
          subtitle: 'Separating fact retrieval from narrative expansion',
          summary:
            'Phase 1 mines verified facts from Qdrant while Phase 2 expands pacing, analogies, and visual hooks without inventing claims.',
          highlights: [
            'Phase 1 (Mining): Queries top-K semantic chunks to pull grounded facts and quotes.',
            'Phase 2 (Enriching): Expands mined facts into dramatic beats while keeping sources intact.',
            'Intermediate JSON outputs let writers inspect or override every stage.',
          ],
          tags: ['RAG Pipeline', 'Local LLMs', 'Structured Output'],
          modalLead:
            'Single-shot prompting produces thin prose on long scripts. Splitting factual Mining from creative Enriching keeps factual density high.',
          modalBullets: [
            'Mining pulls only verifiable statements, numbers, and citations from Qdrant.',
            'Enriching turns dry facts into story beats, analogies, and visual cues.',
            'Every stage writes inspectable JSON editable inside the React developer workspace.',
          ],
        },
        {
          id: 'rag-03-outline-validate',
          shortLabel: '03 Outline & Validate',
          kicker: 'STAGE 03 // PHASES 3-4',
          title: 'Outlining & Evidence Validation',
          subtitle: 'Automated fact-checking gate before scripting',
          summary:
            'Phase 3 locks the beat-by-beat narrative outline, then Phase 4 cross-checks every beat against Qdrant source chunks.',
          highlights: [
            'Phase 3 (Outlining): Structures hook timing, act transitions, and closing payoff.',
            'Phase 4 (Validating): Flags unsupported claims before prose generation begins.',
            'Reduces manual rewrite cycles during long-form video scripting.',
          ],
          tags: ['Validation Gate', 'Qdrant', 'Prompt Chaining'],
          modalLead:
            'The Validation stage acts as an automated editor: it checks every outline beat against stored Qdrant snippets and flags gaps before drafting.',
          modalBullets: [
            'Verifies narrative flow from opening hook to closing payoff.',
            'Cross-checks claims against source chunks to block fabricated statistics.',
            'Surfaces pass/warn status directly in the workspace UI.',
          ],
        },
        {
          id: 'rag-04-scriptcards',
          shortLabel: '04 ScriptCards UI',
          kicker: 'STAGE 04 // PHASE 5',
          title: 'Inline ScriptCards Studio',
          subtitle: 'Modular final scripting in a React SPA',
          summary:
            'Phase 5 streams modular inline ScriptCards inside the workspace so writers can edit or re-roll individual scenes independently.',
          tags: ['React SPA', 'Inline ScriptCards', 'Local LLMs', 'Qdrant', 'Python', 'RAG Pipeline'],
          modalLead:
            'Instead of dumping a wall of chat text, Phase 5 streams structured ScriptCards where each scene can be edited, re-rolled, or locked on its own.',
          modalBullets: [
            'Dual workspace: Chat mode for fast ideation and Developer mode for inspecting pipeline state.',
            'Scene-level regeneration preserves surrounding continuity while adjusting tone.',
            'Produces export-ready scripts grounded in local source documents.',
          ],
        },
      ],
    },
  },
  {
    id: 's2smfg',
    title: 'S2S Manufacturing',
    subtitle: 'Automotive Factory Floor ERP & QR Traceability',
    year: '2026',
    category: 'Enterprise ERP',
    role: 'Full-Stack Developer',
    accent: '#C2410C',
    surfaceTint: '#FFF3EC',
    mode: 'portal-story',
    motif: 'factory',
    summary:
      'End-to-end automotive manufacturing ERP digitizing multi-line injection and assembly operations from raw material intake through QC to fleet dispatch.',
    architecture:
      'Scan-driven Laravel 12 and MySQL architecture with Livewire and Alpine.js real-time OEE dashboards tracking machine availability, rates, defects, and single-QR lineage.',
    highlights: [
      'Single QR code traces every part from raw material intake through injection, assembly, and shipping.',
      'Live OEE dashboard reporting machine availability, throughput, and defect categories.',
      'Multi-tier Incoming, IPQC, and customer-specific Outgoing QC workflows with CAPA and GPS fleet dispatch.',
    ],
    stack: ['Laravel 12', 'PHP 8.2', 'MySQL', 'Livewire', 'Alpine.js', 'Tailwind CSS'],
  },
  {
    id: 'kitsu',
    title: 'Kitsu',
    subtitle: 'Omnichannel Notification Gateway & SSO Portal',
    year: '2026',
    category: 'SaaS & Platform',
    role: 'Backend & Platform Engineer',
    accent: '#0E7490',
    surfaceTint: '#ECFEFF',
    mode: 'portal-story',
    motif: 'network',
    summary:
      'Centralized multi-workspace notification gateway enabling SaaS products and plant apps to manage sender sessions and dispatch reliable messages across WhatsApp, Telegram, Discord, and Email.',
    architecture:
      'Workspace -> Scope & App -> Channel Session -> Target Group -> Outbox pipeline built with Go Fiber, PostgreSQL, Next.js 15, and isolated SQLite whatsmeow stores.',
    highlights: [
      'Isolated per-session WhatsApp device stores preventing cross-tenant state collision.',
      'Headless QR streaming API plus single-use expiring Hosted Connect Links for white-label onboarding.',
      'Signed HMAC-SHA256 outbound webhooks tracking delivery, retries, and session health.',
    ],
    stack: ['Go Fiber', 'Next.js 15', 'PostgreSQL', 'WhatsApp whatsmeow', 'HMAC-SHA256'],
  },
  {
    id: 'membera',
    title: 'Membera',
    subtitle: 'Multi-Tenant Gym & Fitness SaaS Platform',
    year: '2026',
    category: 'SaaS & Platform',
    role: 'System Architect & Full-Stack Developer',
    accent: '#1A2FFB',
    surfaceTint: '#EEF1FF',
    mode: 'portal-story',
    motif: 'architecture',
    summary:
      'B2B multi-tenant SaaS platform built for gyms and fitness studios with dual-track authorization, branch quotas, turnstile check-ins, and white-label theming.',
    architecture:
      'Dual-track access control combining Tenant Entitlement gating with granular user RBAC, powered by Go 1.23, PostgreSQL 17, and a React 19 + Vite TypeScript console.',
    highlights: [
      'Dual-track authorization model uniting Tenant capability entitlements with per-user RBAC permissions.',
      'Multi-branch quota enforcement and automated turnstile check-in terminals with FIFO session deduction.',
      'Cascading White-Label Theme Engine propagating platform defaults down to individual tenant branding.',
    ],
    stack: ['Go 1.23', 'React 19', 'TypeScript', 'Vite', 'Tailwind CSS v4', 'PostgreSQL 17'],
    deepDive: {
      id: 'membera-auth-deep-dive',
      breadcrumbLabel: 'Dual-Track Auth',
      skyTitle: 'DUAL-TRACK AUTH',
      skySubtitle: 'Tenant Entitlements x Granular User RBAC in Go 1.23',
      accent: '#1D4ED8',
      surfaceTint: '#EFF6FF',
      ctaLabel: 'ENTER NESTED PORTAL: DUAL-TRACK AUTH ->',
      stages: [
        {
          id: 'membera-01-entitlements',
          shortLabel: '01 Tenant Gates',
          kicker: 'CHALLENGE 01 // SUBSCRIPTION GATING',
          title: 'Tenant Capability Entitlements',
          subtitle: 'Isolating paid plan capabilities at the middleware layer',
          summary:
            'Every incoming request first checks what modules the gym tenant has purchased before evaluating individual staff permissions.',
          flowSummary:
            'JWT Claims -> Tenant Context -> Subscription Entitlement Check -> User RBAC Check -> Handler',
          flowNodes: [
            { label: 'TENANT CTX', detail: 'Workspace Scope' },
            { label: 'ENTITLEMENT', detail: 'Plan Capabilities' },
            { label: 'USER RBAC', detail: 'Role Permissions' },
          ],
          tags: ['Go 1.23', 'PostgreSQL 17', 'Multi-Tenancy'],
          modalLead:
            'In B2B SaaS, role checks alone fail when a tenant downgrades plans. Separating Tenant Entitlements from User RBAC keeps billing and access cleanly decoupled.',
          modalBullets: [
            'Enforces branch limits, turnstile hardware modules, and white-label features per tenant tier.',
            'Prevents privilege leaks when staff belong to multiple gym locations.',
            'Zero-overhead Go middleware validates both tracks before hitting domain services.',
          ],
        },
        {
          id: 'membera-02-fifo',
          shortLabel: '02 Turnstile FIFO',
          kicker: 'CHALLENGE 02 // ACCESS TERMINALS',
          title: 'Turnstile Check-In & FIFO Deduction',
          subtitle: 'Atomic session deduction under concurrent scans',
          summary:
            'Automated gym turnstile terminals verify active memberships and deduct package credits in strict FIFO order using PostgreSQL row locks.',
          highlights: [
            'Atomic SQL transactions prevent double-deduction when members tap twice quickly.',
            'FIFO ledger always consumes the soonest-expiring session pack first.',
            'Sub-second check-in feedback designed for front-desk and gate terminals.',
          ],
          tags: ['PostgreSQL 17', 'Row Locking', 'FIFO Ledger'],
          modalLead:
            'Physical turnstiles require fast, race-condition-free validation. Membera locks the member balance row inside a single PostgreSQL transaction.',
          modalBullets: [
            'Deducts credits strictly from the earliest-expiring active package.',
            'Logs every gate entry with branch ID, timestamp, and remaining balance.',
            'Handles concurrent check-in retries safely without negative balances.',
          ],
        },
        {
          id: 'membera-03-whitelabel',
          shortLabel: '03 Theme Engine',
          kicker: 'CHALLENGE 03 // WHITE-LABEL UI',
          title: 'Cascading White-Label Themes',
          subtitle: 'One React 19 codebase serving distinct studio brands',
          summary:
            'Platform defaults cascade cleanly into tenant-level CSS custom properties for logos, palettes, and member portal accents without rebuilding.',
          highlights: [
            'Resolves tenant branding dynamically at runtime from PostgreSQL configuration.',
            'Falls back cleanly to platform defaults whenever a tenant leaves a token unset.',
            'Built with React 19, Vite, and Tailwind CSS v4 CSS variables.',
          ],
          tags: ['React 19', 'TypeScript', 'Tailwind CSS v4', 'Vite'],
          modalLead:
            'Each gym chain wants its own identity on member portals. Membera resolves a cascading token hierarchy at runtime without per-client deployments.',
          modalBullets: [
            'Platform tokens -> Brand overrides -> Branch specifics cascade cleanly.',
            'Validates contrast ratios so custom tenant colors stay readable.',
            'Ships as a single static Vite bundle across all tenants.',
          ],
        },
        {
          id: 'membera-04-stack',
          shortLabel: '04 Stack Summary',
          kicker: 'CHALLENGE 04 // ARCHITECTURE STACK',
          title: 'Go 1.23 + React 19 Production Stack',
          subtitle: 'Type-safe end to end from SQL to UI',
          summary:
            'Strongly typed Go backend services paired with PostgreSQL 17 and a React 19 + Vite console built for fast multi-branch operations.',
          tags: ['Go 1.23', 'PostgreSQL 17', 'React 19', 'TypeScript', 'Vite', 'Tailwind CSS v4'],
          modalLead:
            'Combining Go 1.23 for predictable API latency with React 19 and PostgreSQL 17 keeps Membera responsive across multi-branch gym chains.',
          modalBullets: [
            'Clean domain separation across auth, billing, check-in, and branding modules.',
            'Relational integrity enforced directly inside PostgreSQL 17.',
            'Fast Vite + TypeScript frontend builds for rapid iteration.',
          ],
        },
      ],
    },
  },
];
