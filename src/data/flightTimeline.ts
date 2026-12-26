export type ProjectCategory = 'SaaS & Platform' | 'Enterprise ERP' | 'AI & Data' | 'Product App';
export type ProjectExperienceMode = '3c-plus' | '3c';

export interface PortalGateSpec {
  id: string;
  year: string;
  chapter: string;
  subtitle: string;
  altitudeLabel: string;
  u: number;
  accent: string;
}

export interface TunnelProject {
  id: string;
  indexLabel: string;
  title: string;
  subtitle: string;
  year: string;
  category: ProjectCategory;
  role: string;
  accent: string;
  surfaceTint: string;
  summary: string;
  architecture: string;
  highlights: string[];
  stack: string[];
  image?: string;
  motif: 'architecture' | 'network' | 'factory' | 'rag' | 'finance' | 'map' | 'fitness' | 'audio' | 'forecast';
  /** Curve progress u (0..1) where this project sits along the flight tunnel */
  u: number;
  /** Left (-1) or Right (+1) side of the flight corridor */
  side: -1 | 1;
  /** Vertical offset relative to curve centerline */
  verticalOffset: number;
  altitudeFt: number;
  /** '3c-plus' = Mini Flight Tour through 4 feature boards; '3c' = Dive-In Portal to Case Study dialog */
  experienceMode: ProjectExperienceMode;
}

export interface MilestonePlaque {
  id: string;
  year: string;
  title: string;
  detail: string;
  u: number;
  side: -1 | 1;
  accent: string;
}

export const portalGates: PortalGateSpec[] = [
  {
    id: 'gate-2021',
    year: '2021 - 2023',
    chapter: 'FOUNDATIONS',
    subtitle: 'Leadership & Early Web Craft',
    altitudeLabel: '5,400 FT',
    u: 0.085,
    accent: '#2563EB',
  },
  {
    id: 'gate-2024',
    year: '2024',
    chapter: 'BREAKTHROUGH',
    subtitle: 'Teaching UI/UX, Payroll ERP & Top 10 AI Chatbot',
    altitudeLabel: '11,200 FT',
    u: 0.195,
    accent: '#7C3AED',
  },
  {
    id: 'gate-2025',
    year: '2025',
    chapter: 'SYSTEMS & ML',
    subtitle: 'Industrial Broadcasts & Quantitative Forecasting',
    altitudeLabel: '17,600 FT',
    u: 0.305,
    accent: '#0F766E',
  },
  {
    id: 'gate-2026',
    year: '2026',
    chapter: 'ENTERPRISE & AI',
    subtitle: 'Factory ERP, Local RAG & Multi-Tenant SaaS',
    altitudeLabel: '24,800 FT',
    u: 0.445,
    accent: '#1A2FFB',
  },
];

export const milestonePlaques: MilestonePlaque[] = [
  {
    id: 'mile-future',
    year: '2021 - 2023',
    title: 'President of FUTURE',
    detail: 'Led the English Student Association for two consecutive terms while building early web foundations.',
    u: 0.135,
    side: -1,
    accent: '#2563EB',
  },
  {
    id: 'mile-2024',
    year: '2024',
    title: 'Top 10 Chatbot & Lead Dev',
    detail: 'Ranked Top 10 nationally with "Moja" AI chatbot, taught UI/UX at Pondok IT, and led PHP payroll ERP at PT Azrina.',
    u: 0.245,
    side: 1,
    accent: '#7C3AED',
  },
];

/**
 * 9 real projects positioned chronologically along the climbing S-curve Portal Gate Tunnel.
 */
export const tunnelProjects: TunnelProject[] = [
  {
    id: 'bel-system',
    indexLabel: '01',
    title: 'Bel System',
    subtitle: 'Industrial Digital Paging & AI TTS Broadcast',
    year: '2025',
    category: 'Enterprise ERP',
    role: 'Full-Stack Developer',
    accent: '#1D4ED8',
    surfaceTint: '#EFF6FF',
    summary:
      'Web-based industrial paging and announcement platform engineered for factory floors, pairing automated AI Text-to-Speech broadcasts with instant WhatsApp escalations.',
    architecture:
      'Laravel 10 and MySQL 8 backend integrating VoiceRSS speech synthesis, Fonnte WhatsApp delivery, and printable PDF operational logbooks.',
    highlights: [
      'Automated zone voice paging driven by VoiceRSS AI Text-to-Speech.',
      'Instant WhatsApp alerts via Fonnte notifying floor supervisors on trigger events.',
      'Centralized shift broadcast scheduling with exportable PDF audit records.',
    ],
    stack: ['Laravel 10', 'PHP 8.1', 'MySQL 8', 'VoiceRSS TTS', 'Fonnte WhatsApp API'],
    motif: 'audio',
    u: 0.345,
    side: -1,
    verticalOffset: 0.3,
    altitudeFt: 19200,
    experienceMode: '3c',
  },
  {
    id: 'bbca-forecast',
    indexLabel: '02',
    title: 'BBCA Return Forecast',
    subtitle: 'Hybrid ARIMA & LSTM Quantitative Stock Model',
    year: '2025',
    category: 'AI & Data',
    role: 'Data Science & ML Developer',
    accent: '#0F766E',
    surfaceTint: '#F0FDFA',
    summary:
      'Time-series forecasting study predicting daily stock returns for Bank Central Asia (BBCA) by benchmarking statistical ARIMA baselines against deep LSTM sequence networks.',
    architecture:
      'Python financial preprocessing pipeline pairing stationarity diagnostics and sliding-window feature engineering with TensorFlow/Keras LSTM models.',
    highlights: [
      'Structured historical market preprocessing, return normalization, and stationarity checks.',
      'Direct empirical comparison between classical ARIMA and multi-layer LSTM architectures.',
      'Reproducible quantitative backtesting workflow built for trend evaluation.',
    ],
    stack: ['Python', 'TensorFlow', 'Keras', 'ARIMA', 'LSTM', 'Pandas', 'Scikit-learn'],
    motif: 'forecast',
    u: 0.398,
    side: 1,
    verticalOffset: -0.2,
    altitudeFt: 21500,
    experienceMode: '3c',
  },
  {
    id: 'mykanz',
    indexLabel: '03',
    title: 'MyKanz',
    subtitle: 'Personal Finance & Live Investment Tracker',
    year: '2026',
    category: 'Product App',
    role: 'Creator & Full-Stack Developer',
    accent: '#047857',
    surfaceTint: '#ECFDF5',
    summary:
      'Personal finance and multi-wallet portfolio tracker combining live market pricing for equities, crypto, and precious metals with automated transaction ingestion.',
    architecture:
      'Next.js and Prisma application featuring a Smart Wallet Routing pipeline that parses Gmail Push notifications and Telegram bot entries into ledger rows.',
    highlights: [
      'Unified cash-flow ledger across multiple wallets with goal progress tracking.',
      'Live-pricing portfolio dashboard tracking stocks, cryptocurrencies, and gold.',
      'Smart Wallet Routing automating expense logging via Gmail Push and Telegram Bot.',
    ],
    stack: ['Next.js', 'Prisma ORM', 'TypeScript', 'Gmail Push API', 'Telegram Bot'],
    image: '/images/projects/MyKanz.png',
    motif: 'finance',
    u: 0.492,
    side: -1,
    verticalOffset: 0.4,
    altitudeFt: 25600,
    experienceMode: '3c-plus',
  },
  {
    id: 'bitmove',
    indexLabel: '04',
    title: 'BitMove',
    subtitle: 'Gamified Fitness & Daily Mission Platform',
    year: '2026',
    category: 'Product App',
    role: 'Full-Stack Developer',
    accent: '#BE123C',
    surfaceTint: '#FFF1F2',
    summary:
      'Gamified workout and habit tracking platform turning daily training programs into structured quests, streaks, and visual discipline analytics.',
    architecture:
      'Next.js and React stack secured with Next-Auth, Prisma ORM, and Supabase PostgreSQL, paired with Recharts and date-fns analytics.',
    highlights: [
      'Quest-driven daily workout progression tracking discipline quotas and streaks.',
      'End-to-end authentication and relational training schema on Next-Auth, Prisma, and Supabase.',
      'Interactive Recharts visualizations surfacing weekly consistency trends.',
    ],
    stack: ['Next.js', 'React', 'Next-Auth', 'Prisma', 'Supabase PostgreSQL', 'Recharts'],
    image: '/images/projects/Bitmove.png',
    motif: 'fitness',
    u: 0.542,
    side: 1,
    verticalOffset: -0.2,
    altitudeFt: 27100,
    experienceMode: '3c',
  },
  {
    id: 'permit-portal',
    indexLabel: '05',
    title: 'Permit & Compliance Portal',
    subtitle: 'Multi-Plant Permit Monitoring & Expiry Alerts',
    year: '2026',
    category: 'Enterprise ERP',
    role: 'Full-Stack Developer',
    accent: '#B45309',
    surfaceTint: '#FFFBEB',
    summary:
      'Corporate compliance platform centralizing permit document lifecycles across multiple plant locations with geographic mapping and proactive expiry reminders.',
    architecture:
      'Laravel backend with Spatie role permissions, Excel export pipelines, interactive maps, and scheduled background jobs dispatching Email and WhatsApp alerts.',
    highlights: [
      'Centralized permit tracking monitoring real-time approval status across plant sites.',
      'Interactive geographic map and compliance progress dashboard for fast audits.',
      'Automated expiration monitoring alerting stakeholders proactively via Email and WhatsApp.',
    ],
    stack: ['Laravel', 'Spatie RBAC', 'Alpine.js', 'Interactive Maps', 'WhatsApp & Email API'],
    image: '/images/projects/Monitoring.png',
    motif: 'map',
    u: 0.594,
    side: -1,
    verticalOffset: 0.35,
    altitudeFt: 28400,
    experienceMode: '3c',
  },
  {
    id: 'arcwright',
    indexLabel: '06',
    title: 'ArcWright',
    subtitle: 'Multi-Layer Local RAG Storytelling & Scripting Platform',
    year: '2026',
    category: 'AI & Data',
    role: 'AI Systems & Frontend Engineer',
    accent: '#6D28D9',
    surfaceTint: '#F4F0FF',
    summary:
      'Structured storytelling and script generation studio driven by a five-phase local Retrieval-Augmented Generation pipeline built for controllable long-form output.',
    architecture:
      'Local AI stack pairing Qdrant vector search, PDF extraction, semantic document chunking, and local LLMs behind a React SPA with inline ScriptCards.',
    highlights: [
      'Five-stage pipeline (Mining, Enriching, Outlining, Validating, Scripting) grounded in source evidence.',
      'Local Qdrant vector retrieval and semantic PDF chunking with zero external cloud lock-in.',
      'Dedicated developer and chat workspaces featuring inline ScriptCards for rapid iteration.',
    ],
    stack: ['React', 'Qdrant', 'Local LLMs', 'Python', 'RAG Pipeline', 'PDF Extraction'],
    motif: 'rag',
    u: 0.646,
    side: 1,
    verticalOffset: -0.15,
    altitudeFt: 29800,
    experienceMode: '3c-plus',
  },
  {
    id: 's2smfg',
    indexLabel: '07',
    title: 'S2S Manufacturing',
    subtitle: 'Automotive Factory Floor ERP & QR Traceability',
    year: '2026',
    category: 'Enterprise ERP',
    role: 'Full-Stack Developer',
    accent: '#C2410C',
    surfaceTint: '#FFF3EC',
    summary:
      'End-to-end automotive manufacturing ERP digitizing multi-line injection and assembly floor operations from raw material intake through QC to fleet dispatch.',
    architecture:
      'Scan-driven Laravel 12 and MySQL architecture with Livewire and Alpine.js real-time OEE dashboards tracking machine availability, rates, defects, and single-QR lineage.',
    highlights: [
      'Single QR code traces every part from raw material intake through injection, assembly, and outbound shipping.',
      'Live OEE monitoring dashboard surfacing machine availability, throughput, and defect categories.',
      'Multi-tier Incoming, IPQC, and customer-specific Outgoing QC workflows with CAPA and GPS fleet dispatch.',
    ],
    stack: ['Laravel 12', 'PHP 8.2', 'MySQL', 'Livewire', 'Alpine.js', 'Tailwind CSS'],
    motif: 'factory',
    u: 0.698,
    side: -1,
    verticalOffset: 0.4,
    altitudeFt: 31200,
    experienceMode: '3c-plus',
  },
  {
    id: 'kitsu',
    indexLabel: '08',
    title: 'Kitsu',
    subtitle: 'Omnichannel Notification Gateway & SSO Portal',
    year: '2026',
    category: 'SaaS & Platform',
    role: 'Backend & Platform Engineer',
    accent: '#0E7490',
    surfaceTint: '#ECFEFF',
    summary:
      'Centralized multi-workspace notification gateway enabling SaaS products and plant apps to manage sender sessions and dispatch reliable messages across WhatsApp, Telegram, Discord, and Email.',
    architecture:
      'Workspace -> Scope & Application -> Channel Session -> Target Group -> Outbox pipeline built with Go Fiber, PostgreSQL, Next.js 15, and isolated SQLite whatsmeow stores.',
    highlights: [
      'Isolated per-session WhatsApp device stores ensuring zero tenant state collision.',
      'Headless QR streaming API plus single-use expiring Hosted Connect Links for white-label onboarding.',
      'Signed HMAC-SHA256 outbound webhooks tracking delivery, failures, and session health.',
    ],
    stack: ['Go Fiber', 'Next.js 15', 'PostgreSQL', 'WhatsApp whatsmeow', 'HMAC-SHA256'],
    motif: 'network',
    u: 0.748,
    side: 1,
    verticalOffset: -0.1,
    altitudeFt: 32500,
    experienceMode: '3c-plus',
  },
  {
    id: 'membera',
    indexLabel: '09',
    title: 'Membera',
    subtitle: 'Multi-Tenant Gym & Fitness SaaS Ecosystem',
    year: '2026',
    category: 'SaaS & Platform',
    role: 'System Architect & Full-Stack Developer',
    accent: '#1A2FFB',
    surfaceTint: '#EEF1FF',
    summary:
      'B2B multi-tenant SaaS ecosystem engineered for gyms, fitness studios, and recreational facilities with dual-track authorization, branch quotas, and cascading white-label branding.',
    architecture:
      'Dual-track access control combining Tenant Entitlement gating with granular user RBAC, powered by Go 1.23, PostgreSQL 17, and a React 19 + Vite TypeScript console.',
    highlights: [
      'Dual-track authorization model uniting Tenant capability entitlements with per-user RBAC permissions.',
      'Multi-branch quota enforcement and automated turnstile check-in terminals with FIFO session deduction.',
      'Cascading White-Label Theme Engine propagating platform defaults down to individual tenant branding.',
    ],
    stack: ['Go 1.23', 'React 19', 'TypeScript', 'Vite', 'Tailwind CSS v4', 'PostgreSQL 17'],
    motif: 'architecture',
    u: 0.798,
    side: -1,
    verticalOffset: 0.35,
    altitudeFt: 33800,
    experienceMode: '3c-plus',
  },
];

export const altitudeStops = [
  { id: 'intro', label: 'INTRO', u: 0 },
  { id: 'gate-2021', label: '2021', u: 0.065 },
  { id: 'gate-2024', label: '2024', u: 0.175 },
  { id: 'gate-2025', label: '2025', u: 0.285 },
  { id: 'gate-2026', label: '2026', u: 0.425 },
  { id: 'above', label: '35K FT', u: 0.93 },
];
