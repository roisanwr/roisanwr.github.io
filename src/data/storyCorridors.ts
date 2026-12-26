import type { ProjectDeepDiveConfig } from '../content/portfolio.config';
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
  links?: {
    github?: string;
    live?: string;
  };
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

function buildDeepDiveCorridor(
  project: TunnelProject,
  deepDive: ProjectDeepDiveConfig,
): StoryCorridor {
  return {
    id: deepDive.id,
    breadcrumbLabel: deepDive.breadcrumbLabel,
    skyTitle: deepDive.skyTitle,
    skySubtitle: deepDive.skySubtitle,
    accent: deepDive.accent,
    surfaceTint: deepDive.surfaceTint,
    year: project.year,
    indexLabel: 'DEEP-DIVE',
    cards: deepDive.stages.map((st) => ({
      id: st.id,
      shortLabel: st.shortLabel,
      kicker: st.kicker,
      title: st.title,
      subtitle: st.subtitle,
      summary: st.summary,
      flowNodes: st.flowNodes,
      highlights: st.highlights,
      tags: st.flowNodes || st.highlights ? undefined : st.tags,
      action: {
        type: 'modal',
        ctaLabel: `OPEN ${st.shortLabel.toUpperCase()} SPEC ->`,
        detail: {
          eyebrow: `${project.title.toUpperCase()} DEEP-DIVE // ${st.kicker}`,
          title: st.title,
          subtitle: st.subtitle,
          lead: st.modalLead,
          flowSummary: st.flowSummary,
          bullets: st.modalBullets,
          tags: st.tags,
          links: project.links,
        },
      },
    })),
  };
}

/**
 * Automatically builds the Level-2 Story Corridor (and optional Level-3 Nested Portal)
 * directly from a project entry in `portfolio.config.ts`.
 */
export function buildProjectCorridor(project: TunnelProject): StoryCorridor {
  const hasDeepDive = Boolean(project.deepDive);
  const archAction: StoryCardAction = project.deepDive
    ? {
        type: 'portal',
        ctaLabel: project.deepDive.ctaLabel,
        targetCorridor: buildDeepDiveCorridor(project, project.deepDive),
      }
    : {
        type: 'modal',
        ctaLabel: 'CLICK: OPEN ARCHITECTURE SHEET ->',
        detail: {
          eyebrow: `${project.indexLabel} // SYSTEM ARCHITECTURE`,
          title: `${project.title} Architecture`,
          subtitle: project.subtitle,
          lead: project.architecture,
          flowSummary: `${project.stack[0] ?? 'Frontend'} -> ${project.stack[1] ?? 'Core Engine'} -> ${project.stack[2] ?? 'Data Layer'}`,
          bullets: project.highlights,
          tags: project.stack,
          links: project.links,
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
    indexLabel: project.indexLabel,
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
            eyebrow: `${project.indexLabel} // OVERVIEW · ${project.year}`,
            title: project.title,
            subtitle: `${project.subtitle} (${project.role})`,
            lead: project.summary,
            bullets: project.highlights,
            tags: project.stack,
            image: project.image,
            links: project.links,
          },
        },
      },
      {
        id: `${project.id}-02-architecture`,
        shortLabel: hasDeepDive ? '02 Architecture (Portal)' : '02 Architecture',
        kicker: `02 ARCHITECTURE // ${project.title.toUpperCase()}`,
        title: project.deepDive ? project.deepDive.breadcrumbLabel : 'System Architecture',
        subtitle: project.deepDive
          ? 'Click this card to enter a Nested 3D Portal deep-dive'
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
            eyebrow: `${project.indexLabel} // ENGINEERING IMPACT`,
            title: `${project.title} Key Features`,
            subtitle: project.subtitle,
            lead: project.summary,
            bullets: project.highlights,
            flowSummary: project.architecture,
            tags: project.stack,
            links: project.links,
          },
        },
      },
      {
        id: `${project.id}-04-stack`,
        shortLabel: '04 Tech Stack',
        kicker: `04 TECH STACK // ${project.title.toUpperCase()}`,
        title: 'Core Tech Stack',
        subtitle: `Built as ${project.role} (${project.year})`,
        summary: project.architecture,
        tags: project.stack,
        action: {
          type: 'modal',
          ctaLabel: 'CLICK: VIEW FULL STACK SPEC ->',
          detail: {
            eyebrow: `${project.indexLabel} // TECH STACK & ROLE`,
            title: `${project.title} Stack Breakdown`,
            subtitle: `${project.category} · ${project.role} (${project.year})`,
            lead: project.architecture,
            bullets: project.highlights,
            tags: project.stack,
            links: project.links,
          },
        },
      },
    ],
  };
}
