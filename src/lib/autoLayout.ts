import {
  ERAS_CONFIG,
  PROJECTS_CONFIG,
  type ProjectCategory,
  type ProjectConfigItem,
  type ProjectMotif,
} from '../content/portfolio.config';

export type { ProjectCategory };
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

export interface MilestonePlaque {
  id: string;
  year: string;
  title: string;
  detail: string;
  u: number;
  side: -1 | 1;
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
  links?: {
    github?: string;
    live?: string;
  };
  motif: ProjectMotif;
  u: number;
  side: -1 | 1;
  verticalOffset: number;
  altitudeFt: number;
  experienceMode: ProjectExperienceMode;
  deepDive?: ProjectConfigItem['deepDive'];
}

export interface AltitudeStop {
  id: string;
  label: string;
  u: number;
}

/**
 * Automatic 3D Flight Layout Formula:
 * Converts the plain chronological arrays in `portfolio.config.ts` into balanced 3D curve
 * positions (`u`), alternating corridor sides (`-1` / `+1`), and climbing altitudes (`FT`)
 * without ever needing manual coordinate math when adding/removing projects!
 */
export function computeFlightLayout() {
  const MIN_U = 0.085;
  const MAX_U = 0.805;

  // Build ordered slots: each era header -> optional milestone -> all projects belonging to that era's year
  type Slot =
    | { kind: 'era'; eraIdx: number }
    | { kind: 'milestone'; eraIdx: number }
    | { kind: 'project'; project: ProjectConfigItem; projectIdx: number };

  const slots: Slot[] = [];
  const usedProjectIds = new Set<string>();

  ERAS_CONFIG.forEach((era, eraIdx) => {
    slots.push({ kind: 'era', eraIdx });
    if (era.milestone) {
      slots.push({ kind: 'milestone', eraIdx });
    }
    PROJECTS_CONFIG.forEach((proj, projectIdx) => {
      if (proj.year === era.year && !usedProjectIds.has(proj.id)) {
        usedProjectIds.add(proj.id);
        slots.push({ kind: 'project', project: proj, projectIdx });
      }
    });
  });

  // Automatically include any future-year projects (e.g. '2027') even if no era header was added yet
  PROJECTS_CONFIG.forEach((proj, projectIdx) => {
    if (!usedProjectIds.has(proj.id)) {
      usedProjectIds.add(proj.id);
      slots.push({ kind: 'project', project: proj, projectIdx });
    }
  });

  // Distribute slots cleanly along [MIN_U .. MAX_U]
  const totalSlots = Math.max(1, slots.length - 1);
  const slotU = (idx: number) => MIN_U + (idx / totalSlots) * (MAX_U - MIN_U);
  const uToAltitude = (u: number) => Math.round((3200 + u * 31800) / 100) * 100;

  const portalGates: PortalGateSpec[] = [];
  const milestonePlaques: MilestonePlaque[] = [];
  const tunnelProjects: TunnelProject[] = [];

  let mileCounter = 0;
  let projCounter = 0;

  slots.forEach((slot, idx) => {
    const u = Number(slotU(idx).toFixed(4));
    const alt = uToAltitude(u);

    if (slot.kind === 'era') {
      const era = ERAS_CONFIG[slot.eraIdx];
      portalGates.push({
        id: era.id,
        year: era.year,
        chapter: era.chapter,
        subtitle: era.subtitle,
        altitudeLabel: `${alt.toLocaleString()} FT`,
        u,
        accent: era.accent,
      });
    } else if (slot.kind === 'milestone') {
      const era = ERAS_CONFIG[slot.eraIdx];
      if (!era.milestone) return;
      const side: -1 | 1 = mileCounter % 2 === 0 ? -1 : 1;
      mileCounter++;
      milestonePlaques.push({
        id: era.milestone.id,
        year: era.year,
        title: era.milestone.title,
        detail: era.milestone.detail,
        u,
        side,
        accent: era.accent,
      });
    } else {
      const p = slot.project;
      const side: -1 | 1 = projCounter % 2 === 0 ? -1 : 1;
      const verticalOffset = side === -1 ? 0.35 : -0.15;
      projCounter++;
      const indexLabel = String(projCounter).padStart(2, '0');
      tunnelProjects.push({
        id: p.id,
        indexLabel,
        title: p.title,
        subtitle: p.subtitle,
        year: p.year,
        category: p.category,
        role: p.role,
        accent: p.accent,
        surfaceTint: p.surfaceTint,
        summary: p.summary,
        architecture: p.architecture,
        highlights: p.highlights,
        stack: p.stack,
        image: p.image,
        links: p.links,
        motif: p.motif,
        u,
        side,
        verticalOffset,
        altitudeFt: alt,
        experienceMode: p.mode === 'portal-story' ? '3c-plus' : '3c',
        deepDive: p.deepDive,
      });
    }
  });

  const altitudeStops: AltitudeStop[] = [
    { id: 'intro', label: 'INTRO', u: 0 },
    ...portalGates.map((g) => ({
      id: g.id,
      label: g.year.slice(0, 4),
      u: Math.max(0.04, Number((g.u - 0.022).toFixed(4))),
    })),
    { id: 'above', label: '35K FT', u: 0.93 },
  ];

  return { portalGates, milestonePlaques, tunnelProjects, altitudeStops };
}
