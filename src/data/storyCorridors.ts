import type { TunnelProject } from './flightTimeline';

export interface StoryModalDetail {
  eyebrow: string;
  title: string;
  subtitle: string;
  lead: string;
  bullets: string[];
  flowSummary?: string;
  tags: string[];
  image?: string;
}

export type StoryCardAction =
  | {
      type: 'modal';
      ctaLabel: string;
      detail: StoryModalDetail;
    }
  | {
      type: 'portal';
      ctaLabel: string;
      targetCorridor: StoryCorridor;
    };

export interface StoryCardNode {
  id: string;
  shortLabel: string;
  kicker: string;
  title: string;
  subtitle?: string;
  summary: string;
  highlights?: string[];
  flowNodes?: Array<{ label: string; detail: string }>;
  tags?: string[];
  image?: string;
  action: StoryCardAction;
}

export interface StoryCorridor {
  id: string;
  breadcrumbLabel: string;
  skyTitle: string;
  skySubtitle: string;
  accent: string;
  surfaceTint: string;
  year: string;
  indexLabel: string;
  cards: StoryCardNode[];
}

/**
 * Nested Level-3 Portal Corridor for 06. ArcWright:
 * Deep-dive into the 5-Phase Local RAG Pipeline & Qdrant Retrieval Architecture.
 */
const arcwrightRagCorridor: StoryCorridor = {
  id: 'arcwright-rag-deep-dive',
  breadcrumbLabel: '5-Phase Local RAG',
  skyTitle: 'LOCAL RAG PIPELINE',
  skySubtitle: 'Mining -> Enriching -> Outlining -> Validating -> Scripting',
  accent: '#4F46E5',
  surfaceTint: '#EEF2FF',
  year: '2026',
  indexLabel: 'DEEP-DIVE',
  cards: [
    {
      id: 'rag-01-ingestion',
      shortLabel: '01 PDF & Chunking',
      kicker: 'STAGE 01 // INGESTION',
      title: 'Semantic PDF Mining',
      subtitle: 'Extracting clean narrative evidence without cloud APIs',
      summary:
        'Raw research PDFs and reference drafts are parsed locally into overlapping semantic chunks with source metadata before embedding.',
      flowNodes: [
        { label: 'PDF PARSER', detail: 'Layout-Aware Text' },
        { label: 'CHUNKER', detail: 'Semantic Windows' },
        { label: 'QDRANT DB', detail: 'Local Vector Index' },
      ],
      action: {
        type: 'modal',
        ctaLabel: 'OPEN INGESTION SPEC ->',
        detail: {
          eyebrow: 'ARCWRIGHT DEEP-DIVE // STAGE 01',
          title: 'Semantic PDF Mining & Local Vector Indexing',
          subtitle: 'Keeping 100% of research documents private on local hardware',
          lead: 'Long-form scriptwriting fails when LLMs hallucinate facts or lose track of source documents. ArcWright starts by indexing every reference PDF locally into Qdrant.',
          flowSummary: 'PDF Upload -> Structure-Preserving Extraction -> Semantic Chunking (with page citations) -> Local Embeddings -> Qdrant Collection',
          bullets: [
            'Preserves chapter headers and page numbers so every downstream script claim stays traceable to source evidence.',
            'Runs completely locally with Qdrant vector search, eliminating cloud token costs and data leakage.',
            'Supports incremental document indexing per storytelling workspace without rebuilding the full collection.',
          ],
          tags: ['Python', 'Qdrant', 'PDF Extraction', 'Semantic Chunking'],
        },
      },
    },
    {
      id: 'rag-02-mining-enrich',
      shortLabel: '02 Mine & Enrich',
      kicker: 'STAGE 02 // PHASES 1-2',
      title: 'Mining & Enriching Context',
      subtitle: 'Separating fact retrieval from narrative expansion',
      summary:
        'Instead of one giant prompt, Phase 1 mines raw verified facts from Qdrant while Phase 2 enriches pacing, character angles, and thematic hooks.',
      highlights: [
        'Phase 1 (Mining): Queries top-K semantic chunks to extract grounded facts and quotes.',
        'Phase 2 (Enriching): Expands mined facts into dramatic beats without inventing unverified claims.',
        'Deterministic intermediate JSON artifacts let writers inspect or override every stage.',
      ],
      action: {
        type: 'modal',
        ctaLabel: 'OPEN MINING LOGIC ->',
        detail: {
          eyebrow: 'ARCWRIGHT DEEP-DIVE // STAGE 02',
          title: 'Two-Pass Mining & Enrichment',
          subtitle: 'Why single-shot prompting breaks on long-form scripts',
          lead: 'Asking a local LLM to research and write a 10-minute script in one pass causes shallow generic prose. Splitting Mining from Enriching keeps factual density high.',
          bullets: [
            'Mining strictly pulls verifiable statements, figures, and citations from Qdrant vectors.',
            'Enriching transforms dry facts into compelling story beats, analogies, and visual cues.',
            'Each phase writes structured outputs that remain editable inside the React developer workspace.',
          ],
          tags: ['RAG Pipeline', 'Local LLMs', 'Structured Output'],
        },
      },
    },
    {
      id: 'rag-03-outline-validate',
      shortLabel: '03 Outline & Validate',
      kicker: 'STAGE 03 // PHASES 3-4',
      title: 'Outlining & Evidence Validation',
      subtitle: 'Automated fact-checking gate before final scripting',
      summary:
        'Phase 3 builds the beat-by-beat narrative outline, then Phase 4 runs a validation pass cross-checking every beat against Qdrant source chunks.',
      highlights: [
        'Phase 3 (Outlining): Locks pacing, hook timing, and narrative transitions across acts.',
        'Phase 4 (Validating): Flags unsupported claims or weak transitions before prose generation.',
        'Cuts manual rewrite cycles dramatically during long-form video & story scripting.',
      ],
      action: {
        type: 'modal',
        ctaLabel: 'OPEN VALIDATOR DETAIL ->',
        detail: {
          eyebrow: 'ARCWRIGHT DEEP-DIVE // STAGE 03',
          title: 'Outline Generation & Evidence Validation Gate',
          subtitle: 'Catching hallucinations before a single script line is drafted',
          lead: 'The Validation phase acts as an automated editor: it checks every outline beat against the retrieved source evidence and highlights gaps so the writer can approve or regenerate.',
          bullets: [
            'Ensures narrative tension flows cleanly from opening hook to closing payoff.',
            'Cross-checks claims against stored Qdrant snippets to prevent fabricated statistics.',
            'Outputs clear pass/warn indicators directly inside the workspace UI.',
          ],
          tags: ['Validation Gate', 'Qdrant', 'Prompt Chaining'],
        },
      },
    },
    {
      id: 'rag-04-scriptcards',
      shortLabel: '04 ScriptCards UI',
      kicker: 'STAGE 04 // PHASE 5',
      title: 'Inline ScriptCards Studio',
      subtitle: 'Controllable final scripting in a dedicated React SPA',
      summary:
        'Phase 5 renders modular inline ScriptCards inside the chat and developer workspaces so creators can refine individual scenes without regenerating the whole script.',
      tags: ['React SPA', 'Inline ScriptCards', 'Local LLMs', 'Qdrant', 'Python', 'RAG Pipeline'],
      action: {
        type: 'modal',
        ctaLabel: 'OPEN STUDIO UI SPEC ->',
        detail: {
          eyebrow: 'ARCWRIGHT DEEP-DIVE // STAGE 04',
          title: 'Modular ScriptCards & Iterative Editing',
          subtitle: 'Built for human-in-the-loop creative control',
          lead: 'Instead of dumping a wall of chat text, Phase 5 streams structured ScriptCards where each scene can be edited, re-rolled, or locked independently.',
          bullets: [
            'Dual-mode interface: clean Chat workspace for fast ideation and Developer workspace for inspecting pipeline state.',
            'Scene-level regeneration preserves surrounding continuity while tuning tone or pacing.',
            'Export-ready scripts grounded in local source documents from start to finish.',
          ],
          tags: ['React', 'TypeScript', 'Inline ScriptCards', 'Local AI'],
        },
      },
    },
  ],
};

/**
 * Builds the Level-2 Story Corridor for any 3C+ project.
 * Every card opens a clean detail modal on click — and for 06. ArcWright,
 * card 02 (Architecture) opens a Nested Level-3 3D Portal into the 5-Phase Local RAG Deep-Dive!
 */
export function buildProjectCorridor(project: TunnelProject): StoryCorridor {
  const isArcWright = project.id === 'arcwright';

  const archAction: StoryCardAction = isArcWright
    ? {
        type: 'portal',
        ctaLabel: 'ENTER NESTED PORTAL: 5-PHASE RAG ->',
        targetCorridor: arcwrightRagCorridor,
      }
    : {
        type: 'modal',
        ctaLabel: 'CLICK: OPEN ARCHITECTURE SHEET ->',
        detail: {
          eyebrow: `${project.indexLabel} / 09 // SYSTEM ARCHITECTURE`,
          title: `${project.title} Architecture`,
          subtitle: project.subtitle,
          lead: project.architecture,
          flowSummary: `${project.stack[0] ?? 'Frontend'} -> ${project.stack[1] ?? 'Core Engine'} -> ${project.stack[2] ?? 'Data Layer'}`,
          bullets: project.highlights,
          tags: project.stack,
        },
      };

  return {
    id: `project-${project.id}`,
    breadcrumbLabel: `${project.indexLabel}. ${project.title}`,
    skyTitle: project.title.toUpperCase(),
    skySubtitle: project.subtitle,
    accent: project.accent,
    surfaceTint: project.surfaceTint,
    year: project.year,
    indexLabel: `${project.indexLabel} / 09`,
    cards: [
      {
        id: `${project.id}-01-overview`,
        shortLabel: '01 Overview',
        kicker: `01 OVERVIEW // ${project.title.toUpperCase()}`,
        title: project.title,
        subtitle: `${project.subtitle} · ${project.role}`,
        summary: project.summary,
        image: project.image,
        action: {
          type: 'modal',
          ctaLabel: 'CLICK: OPEN OVERVIEW SHEET ->',
          detail: {
            eyebrow: `${project.indexLabel} / 09 // OVERVIEW · ${project.year}`,
            title: project.title,
            subtitle: `${project.subtitle} (${project.role})`,
            lead: project.summary,
            bullets: project.highlights,
            tags: project.stack,
            image: project.image,
          },
        },
      },
      {
        id: `${project.id}-02-architecture`,
        shortLabel: isArcWright ? '02 Architecture (Portal)' : '02 Architecture',
        kicker: `02 ARCHITECTURE // ${project.title.toUpperCase()}`,
        title: isArcWright ? '5-Phase Local RAG Architecture' : 'System Architecture',
        subtitle: isArcWright
          ? 'Click this card to dive through a Nested 3D Portal into the RAG pipeline'
          : undefined,
        summary: project.architecture,
        flowNodes: [
          { label: 'INTERFACE LAYER', detail: project.stack[0] ?? 'Web Client' },
          { label: 'CORE ENGINE', detail: project.stack[1] ?? 'Application Logic' },
          { label: 'DATA & DELIVERY', detail: project.stack[2] ?? 'Persistent Store' },
        ],
        action: archAction,
      },
      {
        id: `${project.id}-03-features`,
        shortLabel: '03 Key Features',
        kicker: `03 KEY FEATURES // ${project.title.toUpperCase()}`,
        title: 'Key Features & Impact',
        summary: project.highlights[0] ?? project.summary,
        highlights: project.highlights,
        action: {
          type: 'modal',
          ctaLabel: 'CLICK: OPEN FEATURE DETAILS ->',
          detail: {
            eyebrow: `${project.indexLabel} / 09 // ENGINEERING IMPACT`,
            title: `${project.title} Key Features`,
            subtitle: project.subtitle,
            lead: project.summary,
            bullets: project.highlights,
            flowSummary: project.architecture,
            tags: project.stack,
          },
        },
      },
      {
        id: `${project.id}-04-stack`,
        shortLabel: '04 Tech Stack',
        kicker: `04 TECH STACK // ${project.title.toUpperCase()}`,
        title: 'Core Tech Stack',
        subtitle: `Engineered as ${project.role} (${project.year})`,
        summary: project.architecture,
        tags: project.stack,
        action: {
          type: 'modal',
          ctaLabel: 'CLICK: VIEW FULL STACK SPEC ->',
          detail: {
            eyebrow: `${project.indexLabel} / 09 // TECH STACK & ROLE`,
            title: `${project.title} Stack Breakdown`,
            subtitle: `${project.category} · ${project.role} (${project.year})`,
            lead: project.architecture,
            bullets: project.highlights,
            tags: project.stack,
          },
        },
      },
    ],
  };
}
