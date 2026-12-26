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
 *   - `links`: opsional `{ github?: 'https://...', live?: 'https://...' }` (hanya repo Public!)
 *   - `deepDive`: opsional, isi jika ingin kartu 02 Architecture punya Nested 3D Portal!
 *
 * Rumus otomatis (`src/lib/autoLayout.ts`) menghitung sendiri:
 *   - Nomor urut (01, 02, ...), jarak lintasan 3D (`u`), posisi kiri-kanan (`side`), & ketinggian (`FT`)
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
  role: 'Full-Stack Engineer, AI Systems Builder & 3D Web Developer',
  headline: 'Full-stack systems, multi-agent AI, and real-time 3D web.',
  subheadline:
    'I build Go and Laravel backends, React and Next.js interfaces, local LangGraph + Qdrant pipelines, and Blender WebGL experiences in Jakarta. Scroll to fly through five years of shipped software.',
  location: 'Jakarta, Indonesia',
  availability: 'Available for full-stack, AI engineering, and interactive 3D web roles',
  photo: '/images/fotoku.jpeg',
  introStats: [
    { value: '2,388+', label: 'GitHub Contribs / Yr' },
    { value: '49 Repos', label: 'Go · Laravel · AI · 3D' },
    { value: 'Top 10', label: 'AI Chatbot · 3.6 GPA' },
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
    linkedinUrl: 'https://linkedin.com/in/roisanwar/',
    instagramUrl: 'https://instagram.com/roisanwr',
    cvUrl: '/cv/Taqiyuddin-Rois-Anwar-CV.pdf',
  },
  bio: [
    'I engineer software from database schema to 3D viewport: Go and Laravel backends, Next.js and React 19 frontends, local LangGraph and Qdrant AI pipelines, plus procedural 3D scenes in Blender and Three.js.',
    'At PT Mada Wikri Tunggal and across independent SaaS builds, I replace manual spreadsheets and fragile workflows with traceable factory ERPs, multi-tenant platforms, and local-first AI tools.',
  ],
  experiences: [
    {
      id: 'mada-wikri',
      company: 'PT Mada Wikri Tunggal',
      role: 'Full-Stack Developer Intern',
      period: 'Feb 2026 - Present',
      location: 'Jakarta, Indonesia',
      highlights: [
        'Replaced paper shop-floor logs and manual factory bells with S2S Manufacturing ERP, Hybrid Audio Bel System, Permit Monitoring, and e-Tiket QR attendance serving plant operations and automotive clients including AHM and INOAC.',
        'Delivered end-to-end single-QR part traceability, live OEE visibility, and automated WhatsApp/SMTP expiry alerts in Laravel 12, MySQL 8, and Alpine.js.',
        'Maintained plant IT infrastructure, network monitoring, and internal programmatic video production workflows.',
      ],
    },
    {
      id: 'azrina-solusi',
      company: 'PT Azrina Solusi Indonesia',
      role: 'Lead Full-Stack Developer',
      period: 'Oct 2024 - Jan 2025',
      location: 'Indonesia',
      highlights: [
        'Led a 3-person team shipping an attendance, construction ERP, and automated payroll web app in PHP and MySQL.',
        'Replaced manual field supervisor spreadsheets with a relational database and automated monthly payroll rules.',
      ],
    },
    {
      id: 'pondok-it',
      company: 'Pondok IT Oase Ilmu',
      role: 'UI/UX & Multimedia Design Instructor',
      period: 'Jul 2024 - 2025',
      location: 'Indonesia',
      highlights: [
        'Wrote and taught a hands-on curriculum covering UI/UX wireframing, graphic design, and video editing.',
        'Mentored junior high students from early interface sketches to finished digital products.',
      ],
    },
  ] as ExperienceItem[],
  recognitions: [
    {
      year: '2026',
      title: 'IBM AI Builders Challenge: ArcWright',
      organization: 'IBM Granite & IBM Bob',
      detail: 'Built a 5-phase, 9-agent LangGraph writers room backed by 9,270 Qdrant semantic chunks from 28 storytelling books.',
    },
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
      items: ['TypeScript', 'JavaScript', 'Go', 'PHP', 'Python', 'Dart', 'SQL'],
    },
    {
      category: 'Frameworks & 3D Web',
      items: ['React 19', 'Next.js 16', 'Laravel 12', 'Go Chi & Fiber', 'Three.js / R3F', 'Expo / React Native', 'Tailwind v4', 'Prisma 7'],
    },
    {
      category: 'AI, Data & Infrastructure',
      items: ['PostgreSQL 17', 'MySQL 8', 'Qdrant Vector DB', 'LangGraph & FastAPI', 'IBM Granite & Local LLMs', 'TensorFlow / Keras', 'MediaPipe / OpenCV', 'Docker'],
    },
    {
      category: 'Creative & Programmatic Media',
      items: ['Blender 5.2', 'Remotion 4', 'HyperFrames', 'UI/UX Systems', 'OKLCH Theming'],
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
    subtitle: 'Factory Hybrid Audio Paging & Deep LSTM Forecasting',
    accent: '#0F766E',
  },
  {
    id: 'gate-2026',
    year: '2026',
    chapter: 'ENTERPRISE & AI',
    subtitle: 'Automotive ERP, 9-Agent Local RAG & Multi-Tenant SaaS',
    accent: '#1A2FFB',
  },
];

export const PROJECTS_CONFIG: ProjectConfigItem[] = [
  {
    id: 'bel-system',
    title: 'Bel System',
    subtitle: 'Hybrid Factory Audio Paging & WhatsApp Dispatch',
    year: '2025',
    category: 'Enterprise ERP',
    role: 'Full-Stack Developer · PT Mada Wikri Tunggal',
    accent: '#1D4ED8',
    surfaceTint: '#EFF6FF',
    mode: 'case-study',
    motif: 'audio',
    image: '/images/projects/bel-system.png',
    summary:
      'Web-based factory floor paging platform replacing manual plant bells with zero-latency concatenated voice clips, VoiceRSS AI fallback, and instant WhatsApp group alerts.',
    architecture:
      'Laravel and MySQL backend with a Hybrid Audio Engine that concatenates local MP3 clips first, falls back to VoiceRSS Indonesian TTS ("Intan") with number-to-word conversion, and dispatches Fonnte WhatsApp alerts.',
    highlights: [
      'Zero-latency Hybrid Audio Engine prioritizes pre-recorded MP3 clips and falls back to VoiceRSS AI TTS for dynamic HRD name calls.',
      'Automatic Indonesian number-to-text conversion ("Mesin 5" -> "Mesin lima") plus post-playback temp audio cleanup.',
      'Real-time WhatsApp group escalation via Fonnte with delivery logs and hourly/daily/monthly analytics.',
    ],
    stack: ['Laravel', 'PHP 8.2', 'MySQL', 'VoiceRSS TTS AI', 'Fonnte WhatsApp API'],
  },
  {
    id: 'bbca-forecast',
    title: 'Asset Price LSTM',
    subtitle: 'Multi-Asset Deep Learning Forecasting Dashboard',
    year: '2025',
    category: 'AI & Data',
    role: 'ML & Full-Stack Developer',
    accent: '#0F766E',
    surfaceTint: '#F0FDFA',
    mode: 'case-study',
    motif: 'forecast',
    image: '/images/projects/bbca-forecast.png',
    links: {
      github: 'https://github.com/roisanwr/Asset-Price-Prediction-using-LSTM',
    },
    summary:
      'Quantitative forecasting web app serving five trained LSTM neural networks for Indonesian equities, US tech stocks, and crypto (BBCA.JK, BBRI.JK, AAPL, NVDA, BTC-USD).',
    architecture:
      'Python Flask server loading saved TensorFlow/Keras .h5 models and MinMaxScaler .pkl pipelines over live yfinance market feeds, rendered in Chart.js.',
    highlights: [
      'Trains and serves five dedicated LSTM sequence models (BBCA.JK, BBRI.JK, AAPL, NVDA, BTC-USD) with matched scalers.',
      'Pulls live market series via yfinance and benchmarks statistical ARIMA baselines against multi-layer LSTM networks.',
      'Interactive Flask + Chart.js web dashboard visualizing historical closes alongside predicted return curves.',
    ],
    stack: ['Python', 'Flask', 'TensorFlow / Keras', 'LSTM & ARIMA', 'yfinance', 'Scikit-learn', 'Chart.js'],
  },
  {
    id: 'drowsiness-cv',
    title: 'Driver Drowsiness CV',
    subtitle: 'Real-Time MediaPipe Eye & Yawn Safety Detector',
    year: '2025',
    category: 'AI & Data',
    role: 'Computer Vision Developer',
    accent: '#0284C7',
    surfaceTint: '#F0F9FF',
    mode: 'case-study',
    motif: 'network',
    image: '/images/projects/drowsiness-cv.png',
    links: {
      github: 'https://github.com/roisanwr/Deteksi-Ngantuk-MediaPine',
    },
    summary:
      'Real-time computer vision safety monitor detecting driver fatigue and yawning from live webcam feeds using MediaPipe facial landmarks and instant Pygame audio alerts.',
    architecture:
      'Python Flask streaming backend running OpenCV frame processing, MediaPipe Face Mesh landmark tracking, and SciPy Euclidean Eye Aspect Ratio (EAR) / Mouth Aspect Ratio (MAR) thresholds.',
    highlights: [
      'Computes real-time Eye Aspect Ratio (EAR) and Mouth Aspect Ratio (MAR) via SciPy Euclidean distance over MediaPipe landmarks.',
      'Triggers immediate Pygame acoustic warnings when sustained eye closure or repeated yawning crosses safety thresholds.',
      'Streams annotated live webcam frames through a lightweight Flask web dashboard.',
    ],
    stack: ['Python', 'Flask', 'OpenCV', 'MediaPipe', 'SciPy', 'Pygame'],
  },
  {
    id: 'mykanz',
    title: 'MyKanz',
    subtitle: 'Personal Finance, Live Portfolio & Mobile Companion',
    year: '2026',
    category: 'Product App',
    role: 'Creator & Full-Stack Developer',
    accent: '#047857',
    surfaceTint: '#ECFDF5',
    mode: 'portal-story',
    motif: 'finance',
    image: '/images/projects/MyKanz.png',
    links: {
      live: 'https://mykanz.vercel.app',
      github: 'https://github.com/roisanwr/mykanz',
    },
    summary:
      'Multi-wallet finance and investment tracker spanning web and Expo mobile, pairing live pricing for stocks, crypto, and gold with automated Gmail Push and Telegram expense ingestion.',
    architecture:
      'Next.js 16, React 19, and Prisma 7 over PostgreSQL with Gmail Push webhooks, scheduled watch renewal crons, Telegram bot ingestion, OpenAI parsing, and an Expo 57 React Native companion.',
    highlights: [
      'Unified fiat and asset ledgers tracking wallets, budgets, savings goals, equities, crypto, and gold.',
      'Automated transaction ingestion via Gmail Push webhooks (/api/webhook/gmail-push) and Telegram Bot.',
      'Cross-platform build with a dedicated Expo 57 / React Native mobile companion (mykanz_mobile).',
    ],
    stack: ['Next.js 16', 'React 19', 'Prisma 7', 'PostgreSQL', 'Expo / React Native', 'Gmail Push API', 'OpenAI SDK'],
  },
  {
    id: 'bitmove',
    title: 'BitMove',
    subtitle: 'Life-RPG Fitness Quests & Discipline Tracker',
    year: '2026',
    category: 'Product App',
    role: 'Full-Stack Developer',
    accent: '#BE123C',
    surfaceTint: '#FFF1F2',
    mode: 'case-study',
    motif: 'fitness',
    image: '/images/projects/Bitmove.png',
    links: {
      live: 'https://bitmove.vercel.app',
      github: 'https://github.com/roisanwr/BitMove',
    },
    summary:
      'Gamified workout and habit tracker converting daily training programs into XP, levels, streaks, and redeemable reward points with automated daily and weekly cycle resets.',
    architecture:
      'Next.js 16, React 19, Prisma 7, and Supabase PostgreSQL secured with NextAuth v5, paired with automated reset cron endpoints and Recharts analytics.',
    highlights: [
      'Life-RPG progression schema tracking player levels, current XP, reward point logs, and max streaks.',
      'Structured exercise library and custom training programs with automated daily and weekly cron resets.',
      'Responsive Tailwind CSS v4 interface with SWR caching and interactive Recharts consistency graphs.',
    ],
    stack: ['Next.js 16', 'React 19', 'Prisma 7', 'Supabase PostgreSQL', 'NextAuth v5', 'Tailwind v4', 'Recharts'],
  },
  {
    id: 'permit-portal',
    title: 'Permit & Compliance Portal',
    subtitle: 'Zero-Expired-Permit Multi-Plant HSE Monitoring',
    year: '2026',
    category: 'Enterprise ERP',
    role: 'Full-Stack Developer · PT Mada Wikri Tunggal',
    accent: '#B45309',
    surfaceTint: '#FFFBEB',
    mode: 'case-study',
    motif: 'map',
    image: '/images/projects/Monitoring.png',
    summary:
      'Enterprise HSE compliance platform tracking SIUP, NPWP, SIA, SIO, KIR, K3, and APAR permits across factory plants with interactive floor-plan pins and proactive renewal alerts.',
    architecture:
      'Laravel 12 and MySQL 8 backend using JSON dynamic custom fields without migrations, XY floor-plan markers, immutable renewal snapshots, and runtime DB-stored SMTP + WhatsApp alerts.',
    highlights: [
      'Dynamic custom fields per permit category stored in MySQL 8 JSON columns and rendered live with Alpine.js.',
      'Visual XY coordinate markers on factory floor plans plus immutable read-only audit snapshots on every renewal.',
      'Automated daily lead-time cron with Traffic Light status indicators and runtime DB-configurable SMTP + WhatsApp alerts.',
    ],
    stack: ['Laravel 12', 'MySQL 8 JSON', 'Spatie RBAC', 'Alpine.js', 'Tailwind CSS', 'WhatsApp & SMTP'],
  },
  {
    id: 'arcwright',
    title: 'ArcWright',
    subtitle: '9-Agent LangGraph Writers Room & 8-Layer Local RAG',
    year: '2026',
    category: 'AI & Data',
    role: 'AI Systems & Frontend Engineer · IBM AI Builders Challenge',
    accent: '#6D28D9',
    surfaceTint: '#F4F0FF',
    mode: 'portal-story',
    motif: 'rag',
    image: '/images/projects/arcwright.png',
    links: {
      live: 'https://youtu.be/1eiolJgwbFk',
      github: 'https://github.com/roisanwr/Arcwright',
    },
    summary:
      'Virtual writers room built for the IBM AI Builders Challenge that turns lived moments into publication-ready scripts via a 5-phase, 9-agent LangGraph workflow backed by 9,270 Qdrant storytelling chunks.',
    architecture:
      'Python FastAPI + SSE streaming server orchestrating a 9-agent LangGraph state machine over IBM Granite models and Arcwright Forge (9,270 BGE-M3 1024-d vectors in Qdrant from 28 storytelling books).',
    highlights: [
      '5-phase, 9-agent LangGraph state machine (Story Miner "Yui", Deep Dive, Web Researcher, RAG Librarian, Outline Writer, Validator, Script Writer/Reviser).',
      'Arcwright Forge 8-layer RAG pipeline indexing 28 mastercraft storytelling books (McKee, Campbell, Snyder, Truby) into 9,270 Qdrant vectors.',
      '0-50 Validator debate loop (scores under 35 loop back to Story Miner, max 3 rounds; 35+ triggers Human-in-the-Loop approval) with inline ScriptCards.',
    ],
    stack: ['Python FastAPI', 'LangGraph', 'Qdrant (9,270 chunks)', 'BGE-M3 Embeddings', 'IBM Granite', 'React / TypeScript'],
    deepDive: {
      id: 'arcwright-rag-deep-dive',
      breadcrumbLabel: '9-Agent Local RAG',
      skyTitle: 'ARCWRIGHT FORGE',
      skySubtitle: '9,270 Qdrant Chunks · 9-Agent LangGraph · 0-50 Validator Loop',
      accent: '#4F46E5',
      surfaceTint: '#EEF2FF',
      ctaLabel: 'ENTER NESTED PORTAL: 9-AGENT RAG ->',
      stages: [
        {
          id: 'rag-01-forge',
          shortLabel: '01 8-Layer Forge',
          kicker: 'STAGE 01 // ARCWRIGHT FORGE',
          title: '28 Books -> 9,270 Qdrant Vectors',
          subtitle: '8-layer semantic chunking with GPU topic-shift detection',
          summary:
            'Arcwright Forge ingests 28 storytelling mastercraft books (McKee, Campbell, Snyder, Truby) through 8 refinement layers into 9,270 1024-d BGE-M3 vectors in Qdrant.',
          flowSummary:
            '28 PDFs -> Extract & Cleanup -> Boundary Detection -> LLM Strategy -> GPU Cosine Topic-Shift Refinement -> Contextual Enhancement -> 9,270 BGE-M3 Vectors in Qdrant',
          flowNodes: [
            { label: '28 BOOKS', detail: 'McKee & Truby' },
            { label: '8-LAYER FORGE', detail: 'GPU Topic-Shift' },
            { label: 'QDRANT DB', detail: '9,270 BGE-M3' },
          ],
          tags: ['Python', 'Qdrant', 'BGE-M3 1024-d', 'GPU Cosine Similarity'],
          modalLead:
            'Naive fixed-size PDF chunking cuts narrative concepts in half. Arcwright Forge runs an 8-layer pipeline with GPU cosine-similarity topic-shift detection to preserve complete craft principles.',
          modalBullets: [
            'Indexes 28 foundational screenwriting and storytelling books into 9,270 high-precision semantic chunks.',
            'Uses 1024-dimensional BGE-M3 embeddings stored locally in Qdrant for sub-second craft retrieval.',
            'Contextual LLM enhancement attaches book, chapter, and narrative technique metadata to every chunk.',
          ],
        },
        {
          id: 'rag-02-mining-enrich',
          shortLabel: '02 Mine & Enrich',
          kicker: 'STAGE 02 // PHASES 1-2',
          title: 'Story Miner "Yui" & 5-Angle Enricher',
          subtitle: 'Socratic interviewing before drafting a single line',
          summary:
            'Phase 1 interviews the creator with Socratic prompts ("Yui") to extract raw lived moments, then Phase 2 runs 5-perspective Deep Dive and Web Researcher agents.',
          highlights: [
            'Phase 1 (Mining): Story Miner "Yui" extracts concrete memories, stakes, and emotional turns.',
            'Phase 2 (Enriching): Deep Dive (5 perspectives) and Web Researcher ground the story in real context.',
            'All agents read and write through a shared typed LangGraph ArcwrightState blackboard.',
          ],
          tags: ['LangGraph', 'IBM Granite 3.1', 'Multi-Agent'],
          modalLead:
            'Asking one LLM to invent a script from a two-line prompt produces generic clichés. ArcWright separates human story mining from multi-perspective enrichment.',
          modalBullets: [
            'Socratic Story Miner pulls authentic personal anecdotes before any structure is imposed.',
            '5-perspective Deep Dive examines tension, audience payoff, counter-arguments, and visual hooks.',
            'Streams real-time agent thoughts and phase transitions over FastAPI Server-Sent Events (SSE).',
          ],
        },
        {
          id: 'rag-03-validator',
          shortLabel: '03 0-50 Validator',
          kicker: 'STAGE 03 // PHASES 3-4',
          title: 'RAG Outliner & Debate Validation Loop',
          subtitle: 'Automated 0-50 rubric gate with max 3 debate rounds',
          summary:
            'RAG Librarian + Outline Writer craft beat sheets grounded in Qdrant craft theory, then the Validator scores 0-50 across 5 criteria before Human-in-the-Loop approval.',
          highlights: [
            'Scores outlines 0-50 across 5 narrative criteria using IBM Granite Guard & Instruct.',
            'Scores below 35 trigger an autonomous debate loop back to Story Miner (up to 3 rounds).',
            'Scores 35+ pause at a Human-in-the-Loop gate so the writer approves the beat sheet before scripting.',
          ],
          tags: ['IBM Granite Guard', 'Debate Loop', 'Human-in-the-Loop'],
          modalLead:
            'Instead of blindly generating weak scripts, ArcWright forces its agents to debate and revise any outline scoring below 35/50 before asking the human creator to approve.',
          modalBullets: [
            'RAG Librarian retrieves matching narrative structures directly from the 9,270 Qdrant chunks.',
            'Validator critiques weak hooks or flat pacing and routes targeted feedback back to Phase 1.',
            'Human-in-the-Loop gate gives the writer final control over beats before Phase 5 drafting.',
          ],
        },
        {
          id: 'rag-04-scriptcards',
          shortLabel: '04 ScriptCards',
          kicker: 'STAGE 04 // PHASE 5',
          title: 'Inline ScriptCards & Live Revision',
          subtitle: 'Multi-format scripts for YouTube, TikTok, Podcast & Blog',
          summary:
            'Phase 5 pairs Script Writer and Script Reviser agents streaming modular inline ScriptCards into the React SPA so creators tune scenes individually.',
          tags: ['FastAPI SSE', 'React / TypeScript', 'Inline ScriptCards', 'IBM Granite'],
          modalLead:
            'Phase 5 delivers publication-ready scripts as interactive inline ScriptCards rather than a wall of chat output, supporting per-scene revision without losing voice.',
          modalBullets: [
            'Dedicated Chat and Developer workspaces expose both clean creative cards and raw LangGraph state.',
            'Script Reviser refines pacing, hooks, and tone for TikTok, YouTube, Podcast, or Blog formats.',
            'Live demo video published for the IBM AI Builders Challenge (link in sidebar).',
          ],
        },
      ],
    },
  },
  {
    id: 's2smfg',
    title: 'S2S Manufacturing',
    subtitle: 'Automotive Factory ERP, MES & QR Lineage',
    year: '2026',
    category: 'Enterprise ERP',
    role: 'Full-Stack Developer · PT Mada Wikri Tunggal',
    accent: '#C2410C',
    surfaceTint: '#FFF3EC',
    mode: 'portal-story',
    motif: 'factory',
    image: '/images/projects/s2smfg.png',
    summary:
      'End-to-end automotive manufacturing ERP and MES connecting raw material receiving through injection, assembly, multi-tier QC, and GPS fleet dispatch for clients including AHM and INOAC.',
    architecture:
      'Scan-driven Laravel 12, MySQL, and Alpine.js platform paired with companion Flutter Print Bridge and Driver Logistics apps for single-QR traceability and real-time OEE.',
    highlights: [
      'Single finished-good QR traces back to exact production session, machine, mold, operator, QC log, and raw material supplier.',
      'Shift-by-shift matrix planning with timer-driven sessions tracking live OEE (Availability, Performance, Quality).',
      'Customer-specific OQC workflows (AHM, INOAC, Export), CAPA tracking, SPK scan-to-dispatch, and Flutter GPS driver tracking.',
    ],
    stack: ['Laravel 12', 'PHP 8.2', 'MySQL', 'Alpine.js', 'Tailwind CSS', 'Flutter Print & GPS Apps'],
  },
  {
    id: 'kitsu',
    title: 'Kitsu',
    subtitle: 'Multi-Workspace Omnichannel Notification Gateway',
    year: '2026',
    category: 'SaaS & Platform',
    role: 'Backend & Platform Engineer',
    accent: '#0E7490',
    surfaceTint: '#ECFEFF',
    mode: 'portal-story',
    motif: 'network',
    image: '/images/projects/kitsu.png',
    summary:
      'Centralized omnichannel notification gateway powering SaaS products (like Membera) and plant apps across WhatsApp, Telegram, Discord, and Email with isolated per-session device stores.',
    architecture:
      'Workspace -> Scope & Application -> Channel Session -> Target Group -> Outbox architecture built in Go Fiber, PostgreSQL (Goose migrations), Next.js 15, Python SDK, and isolated SQLite whatsmeow stores.',
    highlights: [
      'Isolated per-session SQLite whatsmeow device stores (WA_STORE_DIR/<session_id>.db) eliminate cross-tenant WhatsApp collisions.',
      'Headless SSE QR streaming API (/api/v1/sessions/:id/qr-stream) plus single-use expiring Hosted Connect Links (/connect/<token>).',
      'Multi-channel Target Group fan-out with signed HMAC-SHA256 webhooks (kts_whsec_...) and replay protection.',
    ],
    stack: ['Go Fiber', 'PostgreSQL', 'Next.js 15', 'Python SDK', 'WhatsApp whatsmeow', 'HMAC-SHA256', 'Docker'],
  },
  {
    id: 'remodio',
    title: 'Remodio',
    subtitle: 'Storyboard-Driven Programmatic AI Video Engine',
    year: '2026',
    category: 'Product App',
    role: 'Creator & Creative Engineer',
    accent: '#9333EA',
    surfaceTint: '#FAF5FF',
    mode: 'case-study',
    motif: 'audio',
    image: '/images/projects/remodio.png',
    links: {
      github: 'https://github.com/roisanwr/remodio',
    },
    summary:
      'Programmatic video production engine generating deterministic motion-graphics compositions from Zod-validated JSON storyboards with automated VoiceStudio TTS narration.',
    architecture:
      'Remotion 4, React, TypeScript, Tailwind CSS v4, and Zod 4 schemas driving frame-accurate useCurrentFrame(), spring(), and interpolate() animations plus TTS audio generation scripts.',
    highlights: [
      'Schema-validated storyboard compositions powered by Zod 4 and Remotion 4 for repeatable 60fps video renders.',
      'Deterministic frame-by-frame animation primitives using useCurrentFrame(), spring(), and interpolate().',
      'Integrated TTS pipeline (scripts/generate-tts.ts) pairing generated voiceovers directly with timed visual scenes.',
    ],
    stack: ['Remotion 4', 'TypeScript', 'React', 'Tailwind CSS v4', 'Zod 4', 'VoiceStudio TTS'],
  },
  {
    id: 'membera',
    title: 'Membera',
    subtitle: 'Multi-Tenant B2B Gym & Fitness SaaS Platform',
    year: '2026',
    category: 'SaaS & Platform',
    role: 'System Architect & Full-Stack Developer',
    accent: '#1A2FFB',
    surfaceTint: '#EEF1FF',
    mode: 'portal-story',
    motif: 'architecture',
    image: '/images/projects/membera.png',
    links: {
      live: 'https://membera-landing.vercel.app',
    },
    summary:
      'Multi-tenant B2B gym and fitness SaaS featuring Dual-Track Access Control (19 granular permissions + SaaS tier quotas), automated turnstile FIFO check-in, and an OKLCH white-label theme engine.',
    architecture:
      'Go 1.23 + Chi Router v5 + pgxpool + PostgreSQL 17 backend paired with a React 19 + Vite 8 + Tailwind CSS v4 + Zustand 5 + TanStack Query v5 PWA console.',
    highlights: [
      'Dual-Track Access Control (TenantHasCapability && UserHasPermission) pairing Starter/Growth/Enterprise quotas with 19 Tri-Modal RBAC permissions.',
      'Frontdesk QR turnstile check-in opens gates automatically, tracks locker handovers, and deducts PT quotas in strict FIFO expiration order.',
      'Cascading HEX-to-OKLCH Tonal Scale Theme Engine propagating platform defaults to tenant staff consoles and member PWAs.',
    ],
    stack: ['Go 1.23 (Chi v5)', 'PostgreSQL 17 (pgx)', 'React 19', 'Vite 8', 'Tailwind v4 (OKLCH)', 'TanStack Query v5'],
    deepDive: {
      id: 'membera-auth-deep-dive',
      breadcrumbLabel: 'Dual-Track Auth',
      skyTitle: 'DUAL-TRACK AUTH',
      skySubtitle: 'TenantHasCapability && UserHasPermission in Go 1.23 + Chi v5',
      accent: '#1D4ED8',
      surfaceTint: '#EFF6FF',
      ctaLabel: 'ENTER NESTED PORTAL: DUAL-TRACK AUTH ->',
      stages: [
        {
          id: 'membera-01-entitlements',
          shortLabel: '01 Dual-Track Gate',
          kicker: 'CHALLENGE 01 // MACRO + MICRO GATING',
          title: 'Tenant Entitlements x 19 RBAC Permissions',
          subtitle: 'Decoupling SaaS billing tiers from staff role overrides',
          summary:
            'Every Go Chi request checks Macro-Gating (Starter/Growth/Enterprise tier quotas) before Micro-Gating (19 granular permissions via Preset, Override, or Custom Roles).',
          flowSummary:
            'JWT + Bcrypt -> Tenant Context -> Macro Tier Entitlement Check -> 19-Permission Tri-Modal RBAC -> PostgreSQL 17 Handler',
          flowNodes: [
            { label: 'MACRO GATE', detail: 'Tier & Quotas' },
            { label: 'TRI-MODAL RBAC', detail: '19 Permissions' },
            { label: 'PERSONA SIM', detail: '1-Click Audit' },
          ],
          tags: ['Go 1.23', 'Chi Router v5', 'pgxpool', 'PostgreSQL 17'],
          modalLead:
            'Role checks alone break when a gym downgrades plans. Membera enforces TenantHasCapability && UserHasPermission in middleware plus a 1-click 3-Tier Persona Simulator in the header.',
          modalBullets: [
            'Enforces branch, staff, and member quotas per SaaS tier (Starter / Growth / Enterprise).',
            'Tri-Modal RBAC supports Preset Roles, Manual Per-Staff Overrides, and Custom Role Builder on dedicated full-page routes.',
            'Composite-key PostgreSQL 17 guards prevent cross-tenant data leaks at the SQL layer.',
          ],
        },
        {
          id: 'membera-02-fifo',
          shortLabel: '02 Turnstile FIFO',
          kicker: 'CHALLENGE 02 // HARDWARE CHECK-IN',
          title: 'QR Turnstile & FIFO Quota Deduction',
          subtitle: 'Atomic gate validation and locker handover',
          summary:
            'Frontdesk QR terminals validate active memberships, trigger turnstile gates, log locker keys, and deduct PT session packs strictly by nearest expiration date (FIFO).',
          highlights: [
            'PostgreSQL transactions prevent double-deduction on rapid duplicate QR scans.',
            'FIFO ledger always consumes the soonest-expiring PT session pack first.',
            'Handles gate open signals and physical locker handovers in one frontdesk flow.',
          ],
          tags: ['PostgreSQL 17', 'FIFO Ledger', 'Turnstile QR'],
          modalLead:
            'Physical gym turnstiles demand sub-second, race-condition-free checks. Membera locks the member balance row inside a single PostgreSQL transaction.',
          modalBullets: [
            'Consumes credits strictly from the earliest-expiring active package.',
            'Records branch ID, gate timestamp, and locker assignment atomically.',
            'Zero-modal full-page ergonomics built for 375px mobile and tablet reception kiosks (44px touch targets).',
          ],
        },
        {
          id: 'membera-03-oklch',
          shortLabel: '03 OKLCH Themes',
          kicker: 'CHALLENGE 03 // WHITE-LABEL ENGINE',
          title: 'HEX-to-OKLCH Cascading Theme Engine',
          subtitle: 'Perceptually uniform white-label branding across PWAs',
          summary:
            'Global defaults in platform_settings JSONB cascade into Growth/Enterprise tenant overrides, generating full OKLCH tonal scales at runtime for staff and member PWAs.',
          highlights: [
            'Generates perceptually balanced OKLCH light/dark tonal ramps from a single tenant HEX brand color.',
            'Cascades cleanly from platform SSOT defaults to tenant staff consoles and member PWAs.',
            'Ships as one React 19 + Vite 8 + vite-plugin-pwa bundle with zero per-client rebuilds.',
          ],
          tags: ['OKLCH Color Space', 'Tailwind CSS v4', 'React 19', 'PWA'],
          modalLead:
            'Standard HSL shading breaks contrast when gyms pick bright brand colors. Membera converts tenant HEX picks into perceptually uniform OKLCH tonal scales at runtime.',
          modalBullets: [
            'Global Theme SSOT stored in PostgreSQL JSONB with instant tenant cascade.',
            'Preserves WCAG button and text readability regardless of chosen studio accent color.',
            'Powers both the admin console and installable member PWA portals.',
          ],
        },
        {
          id: 'membera-04-stack',
          shortLabel: '04 Production Stack',
          kicker: 'CHALLENGE 04 // SYSTEM STACK',
          title: 'Go 1.23 + React 19 Strict Stack',
          subtitle: 'Type-safe end to end with Zustand 5 & TanStack Query v5',
          summary:
            'Built with Go 1.23, Chi v5, pgxpool, and PostgreSQL 17 on the backend, paired with React 19, Vite 8, strict TypeScript 5, Zustand 5, and TanStack Query v5.',
          tags: ['Go 1.23', 'Chi v5', 'PostgreSQL 17', 'React 19', 'Vite 8', 'TanStack Query v5'],
          modalLead:
            'Every layer favors predictable performance: pooled pgx connections in Go, strict TypeScript schemas, and optimistic cache sync in TanStack Query v5.',
          modalBullets: [
            'Clean domain boundaries across tenant gating, RBAC, check-in, billing, and theming.',
            'Live marketing landing page deployed at membera-landing.vercel.app (link in sidebar).',
            'Integrates directly with Kitsu for multi-channel WhatsApp and email member notifications.',
          ],
        },
      ],
    },
  },
];
