import * as THREE from 'three';
import { CLOUD_BREAK, flightState, smoothstep } from './flightState';

export const SUN_DIRECTION = new THREE.Vector3(0.42, 0.12, -1).normalize();
export const CLOUD_LIGHT_BASE = new THREE.Vector3(0.35, 0.82, -0.45).normalize();
export const CLOUD_LIGHT_HIGH = SUN_DIRECTION.clone().add(new THREE.Vector3(0, 0.35, 0)).normalize();
export const WORLD_UP = new THREE.Vector3(0, 1, 0);

/**
 * 13-point centripetal flight spline climbing cleanly from 3,200 ft (Intro)
 * through Portal Gates (2021 -> 2024 -> 2025 -> 2026) and breaking out above the cloud deck at 35,000 ft.
 */
const WAYPOINTS: [number, number, number][] = [
  [0, 0, 42],
  [0, 0, 0],
  [6, 1.5, -75],
  [-7, -1.5, -155],
  [4, 2, -235],
  [10, 5, -315],
  [-4, 8, -395],
  [7, 13, -475],
  [-5, 19, -555],
  [3, 27, -635],
  [0, 39, -715],
  [0, 48, -800],
  [0, 50, -860],
];

export const flightCurve = new THREE.CatmullRomCurve3(
  WAYPOINTS.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  false,
  'centripetal',
);

const CURVE_END = flightCurve.getPointAt(1);
const CURVE_END_TANGENT = flightCurve.getTangentAt(1);
const CURVE_LENGTH = flightCurve.getLength();

export function sampleCurvePoint(u: number, target = new THREE.Vector3()): THREE.Vector3 {
  if (u <= 1) {
    return flightCurve.getPointAt(Math.max(0, u), target);
  }
  return target.copy(CURVE_END).addScaledVector(CURVE_END_TANGENT, (u - 1) * CURVE_LENGTH);
}

export function sampleCurveTangent(u: number, target = new THREE.Vector3()): THREE.Vector3 {
  if (u <= 1) {
    return flightCurve.getTangentAt(Math.max(0, u), target);
  }
  return target.copy(CURVE_END_TANGENT);
}

export function sampleCurveFrame(u: number) {
  const point = sampleCurvePoint(u, new THREE.Vector3());
  const tangent = sampleCurveTangent(u, new THREE.Vector3()).normalize();
  const side = new THREE.Vector3().crossVectors(tangent, WORLD_UP).normalize();
  const up = new THREE.Vector3().crossVectors(side, tangent).normalize();
  return { point, tangent, side, up };
}

interface AtmosphereKeyframe {
  at: number;
  top: THREE.Color;
  mid: THREE.Color;
  horizon: THREE.Color;
  below: THREE.Color;
  fog: THREE.Color;
  near: number;
  far: number;
  sun: THREE.Color;
  sunI: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiI: number;
  glow: number;
  lit: THREE.Color;
  shade: THREE.Color;
}

const RAW_KEYS = [
  {
    at: 0,
    top: '#9db6e0',
    mid: '#e6ebf5',
    horizon: '#f7f2f0',
    below: '#eceef5',
    fog: '#eef0f6',
    near: 18,
    far: 210,
    sun: '#ffe7cf',
    sunI: 1.25,
    hemiSky: '#ffffff',
    hemiGround: '#d5dae8',
    hemiI: 1.2,
    glow: 0.35,
    lit: '#ffffff',
    shade: '#c2c8dc',
  },
  {
    at: 0.48,
    top: '#759fd8',
    mid: '#d7e3f4',
    horizon: '#f5efe8',
    below: '#e4e9f2',
    fog: '#e7ecf5',
    near: 22,
    far: 235,
    sun: '#ffeedb',
    sunI: 1.35,
    hemiSky: '#ffffff',
    hemiGround: '#c6d0e3',
    hemiI: 1.18,
    glow: 0.45,
    lit: '#ffffff',
    shade: '#b5c1db',
  },
  {
    at: CLOUD_BREAK - 0.04,
    top: '#5f89ca',
    mid: '#dedeed',
    horizon: '#ffe1c6',
    below: '#f2e0d6',
    fog: '#f4e3d7',
    near: 28,
    far: 300,
    sun: '#ffd8ae',
    sunI: 1.5,
    hemiSky: '#fff8f0',
    hemiGround: '#e7c8b6',
    hemiI: 1.12,
    glow: 0.78,
    lit: '#fff6ec',
    shade: '#cfb7c0',
  },
  {
    at: 0.94,
    top: '#3463b0',
    mid: '#8eb1dd',
    horizon: '#ffd4a4',
    below: '#f2ccb2',
    fog: '#f6d6ba',
    near: 150,
    far: 1550,
    sun: '#ffcc94',
    sunI: 1.62,
    hemiSky: '#e9f0fb',
    hemiGround: '#f0c2a0',
    hemiI: 1.05,
    glow: 1.0,
    lit: '#ffe6ca',
    shade: '#b29abb',
  },
  {
    at: 1,
    top: '#2e5ca8',
    mid: '#8aaad9',
    horizon: '#ffcf9c',
    below: '#f0c7ac',
    fog: '#f5d2b3',
    near: 170,
    far: 1650,
    sun: '#ffc78e',
    sunI: 1.65,
    hemiSky: '#e9f0fb',
    hemiGround: '#f0be9e',
    hemiI: 1.05,
    glow: 1.0,
    lit: '#ffe2c2',
    shade: '#ab93b7',
  },
] as const;

const SKY_KEYS: AtmosphereKeyframe[] = RAW_KEYS.map((k) => ({
  ...k,
  top: new THREE.Color(k.top),
  mid: new THREE.Color(k.mid),
  horizon: new THREE.Color(k.horizon),
  below: new THREE.Color(k.below),
  fog: new THREE.Color(k.fog),
  sun: new THREE.Color(k.sun),
  hemiSky: new THREE.Color(k.hemiSky),
  hemiGround: new THREE.Color(k.hemiGround),
  lit: new THREE.Color(k.lit),
  shade: new THREE.Color(k.shade),
}));

/**
 * Moonlit Night Flight Atmosphere Keyframes:
 * Deep midnight indigo sky, cool silver-blue moonlight grazing volumetric cloud tops,
 * and electric twilight horizon at 35,000 FT.
 */
const RAW_NIGHT_KEYS = [
  {
    at: 0,
    top: '#060c1d',
    mid: '#101d3c',
    horizon: '#1f3561',
    below: '#0c152b',
    fog: '#101c36',
    near: 22,
    far: 240,
    sun: '#c8deff',
    sunI: 1.15,
    hemiSky: '#7da4e0',
    hemiGround: '#111a30',
    hemiI: 0.92,
    glow: 0.42,
    lit: '#9bb6e0',
    shade: '#1a2745',
  },
  {
    at: 0.48,
    top: '#040917',
    mid: '#0c1733',
    horizon: '#1a2f59',
    below: '#0a1224',
    fog: '#0d172e',
    near: 26,
    far: 265,
    sun: '#d2e4ff',
    sunI: 1.22,
    hemiSky: '#82ace8',
    hemiGround: '#0e172b',
    hemiI: 0.9,
    glow: 0.5,
    lit: '#a2bce6',
    shade: '#16223d',
  },
  {
    at: CLOUD_BREAK - 0.04,
    top: '#040814',
    mid: '#0e1a3a',
    horizon: '#283d70',
    below: '#0f1933',
    fog: '#132040',
    near: 34,
    far: 340,
    sun: '#dcebff',
    sunI: 1.32,
    hemiSky: '#90b6ed',
    hemiGround: '#172342',
    hemiI: 0.92,
    glow: 0.72,
    lit: '#b2c9ed',
    shade: '#1e2c50',
  },
  {
    at: 0.94,
    top: '#02050f',
    mid: '#0b1636',
    horizon: '#31457d',
    below: '#121d3b',
    fog: '#18264c',
    near: 150,
    far: 1550,
    sun: '#e6f0ff',
    sunI: 1.4,
    hemiSky: '#9ec0f2',
    hemiGround: '#1a284d',
    hemiI: 0.94,
    glow: 0.9,
    lit: '#c2d5f5',
    shade: '#212e54',
  },
  {
    at: 1,
    top: '#02040c',
    mid: '#0a1432',
    horizon: '#384c87',
    below: '#131e3d',
    fog: '#192850',
    near: 170,
    far: 1650,
    sun: '#eef4ff',
    sunI: 1.45,
    hemiSky: '#a4c4f5',
    hemiGround: '#1d2b52',
    hemiI: 0.95,
    glow: 0.95,
    lit: '#c8daf7',
    shade: '#233159',
  },
] as const;

const NIGHT_SKY_KEYS: AtmosphereKeyframe[] = RAW_NIGHT_KEYS.map((k) => ({
  ...k,
  top: new THREE.Color(k.top),
  mid: new THREE.Color(k.mid),
  horizon: new THREE.Color(k.horizon),
  below: new THREE.Color(k.below),
  fog: new THREE.Color(k.fog),
  sun: new THREE.Color(k.sun),
  hemiSky: new THREE.Color(k.hemiSky),
  hemiGround: new THREE.Color(k.hemiGround),
  lit: new THREE.Color(k.lit),
  shade: new THREE.Color(k.shade),
}));

export const atmosphere = {
  top: new THREE.Color('#9db6e0'),
  mid: new THREE.Color('#e6ebf5'),
  horizon: new THREE.Color('#f7f2f0'),
  below: new THREE.Color('#eceef5'),
  fog: new THREE.Color('#eef0f6'),
  near: 18,
  far: 210,
  sun: new THREE.Color('#ffe7cf'),
  sunI: 1.25,
  hemiSky: new THREE.Color('#ffffff'),
  hemiGround: new THREE.Color('#d5dae8'),
  hemiI: 1.2,
  glow: 0.35,
  lit: new THREE.Color('#ffffff'),
  shade: new THREE.Color('#c2c8dc'),
};

const COLOR_FIELDS = [
  'top',
  'mid',
  'horizon',
  'below',
  'fog',
  'sun',
  'hemiSky',
  'hemiGround',
  'lit',
  'shade',
] as const;

export function sampleAtmosphere(progress: number) {
  const keys = flightState.isNight ? NIGHT_SKY_KEYS : SKY_KEYS;
  let idx = 0;
  while (idx < keys.length - 2 && progress > keys[idx + 1].at) {
    idx++;
  }
  const a = keys[idx];
  const b = keys[idx + 1];
  const t = smoothstep(a.at, b.at, progress);

  for (const key of COLOR_FIELDS) {
    atmosphere[key].copy(a[key]).lerp(b[key], t);
  }
  atmosphere.near = a.near * Math.pow(b.near / a.near, t);
  atmosphere.far = a.far * Math.pow(b.far / a.far, t);
  atmosphere.sunI = a.sunI + (b.sunI - a.sunI) * t;
  atmosphere.hemiI = a.hemiI + (b.hemiI - a.hemiI) * t;
  atmosphere.glow = a.glow + (b.glow - a.glow) * t;
  return atmosphere;
}
