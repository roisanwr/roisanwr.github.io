import { computeFlightLayout } from '../lib/autoLayout';

export type {
  AltitudeStop,
  MilestonePlaque,
  PortalGateSpec,
  ProjectCategory,
  ProjectExperienceMode,
  TunnelProject,
} from '../lib/autoLayout';

const computed = computeFlightLayout();

export const portalGates = computed.portalGates;
export const milestonePlaques = computed.milestonePlaques;
export const tunnelProjects = computed.tunnelProjects;
export const altitudeStops = computed.altitudeStops;
