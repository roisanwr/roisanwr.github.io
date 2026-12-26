export const CLOUD_BREAK = 0.85;

export const flightState = {
  /** Normalized scroll progress along the main cloud corridor (0..1) */
  p: 0,
  /** Instantaneous scroll velocity for speed streaks & dynamic FOV */
  v: 0,
  /** Pointer parallax (-1..1) */
  mx: 0,
  my: 0,
  /** Set true once the WebGL scene and hero aircraft are warmed up */
  ready: false,
  /** Timestamp (performance.now()) when "Launch Jet to Sun" triggers */
  launch: 0,
  /** True when the 3D sky & UI are rendering in Night Flight mode */
  isNight: false,
  /** Global pause toggle for users who prefer a still 3D backdrop */
  paused: false,
  /** Lock-on inspection target for 3C dive-in */
  inspectU: null as number | null,
  inspectSide: 1 as -1 | 1,
  /** Timestamp (performance.now()) for 3C / 3C+ 3D Portal Dive-In sequence */
  divePulse: 0,
  /** Whether to materialize the transient dive-in portal ring (false when flying through an existing exit portal) */
  diveShowPortal: true,
  /** Accent color of the currently active connecting 3D portal */
  diveAccent: '#1A2FFB',
  /** True while flying inside a 3C+ Mini Flight Tour for a flagship project */
  tourActive: false,
  /** Continuous target scroll progress (0..1) inside the 3C+ Flight Tour */
  tourTargetP: 0,
  /** Smoothed live progress (0..1) inside the 3C+ Flight Tour */
  tourP: 0,
  /** Current nearest chapter index (0..3) reported to Tour HUD */
  tourStage: 0,
};

export function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
