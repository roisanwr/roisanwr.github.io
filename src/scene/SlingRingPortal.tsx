import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { flightState } from '../lib/flightState';

const VORTEX_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const VORTEX_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uIsNight;
  uniform vec3 uAccent;
  uniform vec3 uEmber;
  uniform vec3 uCore;

  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p = rot * p * 2.05 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 0.99) discard;

    float angle = atan(p.y, p.x);
    float t = uTime * uSpeed;

    // Ring radius normalized to plane UV (matches ~9.8 world units on a 31x31 plane)
    float ringR = 0.64;

    // Seamless angular coordinates for periodic FBM
    vec2 dir = vec2(cos(angle), sin(angle));

    // Rotating fiery corona along the sling-ring circumference
    float spinA = angle - t * 2.4;
    vec2 ringCoord1 = vec2(cos(spinA), sin(spinA)) * (3.2 + (r - ringR) * 5.0) + vec2(t * 0.65, -t * 0.45);
    float spinB = angle - t * 3.8 + 1.8;
    vec2 ringCoord2 = vec2(cos(spinB), sin(spinB)) * (5.6 - (r - ringR) * 6.0) + vec2(-t * 0.9, t * 0.5);

    float n1 = fbm(ringCoord1);
    float n2 = fbm(ringCoord2);
    float flameNoise = n1 * 0.6 + n2 * 0.4;

    // Distort ring radius with spinning flame tongues
    float warpedR = ringR + (flameNoise - 0.5) * 0.095;
    float distToRing = abs(r - warpedR);

    // Sharp incandescent core + glowing plasma halo + outer flame wisps
    float coreBand = exp(-pow(distToRing / 0.022, 2.0));
    float midBand = exp(-pow(distToRing / 0.068, 2.0)) * (0.65 + 0.75 * flameNoise);
    float outerWisps = exp(-pow(max(0.0, r - warpedR) / 0.16, 1.8))
      * smoothstep(ringR - 0.06, ringR + 0.02, r)
      * pow(flameNoise, 1.35) * 1.15;

    // Swirling inner vortex membrane (differential polar twist: inner spins faster)
    float swirlAngle = angle + 2.6 / (r + 0.24) - t * 2.9;
    vec2 swirlUv = vec2(cos(swirlAngle), sin(swirlAngle)) * (r * 4.2) + vec2(t * 0.35, -t * 0.25);
    float vortexNoise = fbm(swirlUv);

    // Spiral arms inside the aperture, open in the very center so sky/cards remain visible
    float spiralArms = sin(angle * 4.0 + 7.5 * r - t * 4.5) * 0.5 + 0.5;
    float innerMask = smoothstep(ringR + 0.02, ringR - 0.06, r) * smoothstep(0.06, 0.58, r);
    float innerVortex = innerMask * (0.22 + 0.55 * vortexNoise) * (0.55 + 0.45 * spiralArms);

    // Rotating spark notches right on the ring edge
    float sparkBeams = pow(max(0.0, sin(angle * 10.0 - t * 7.5 + n2 * 4.0)), 6.0)
      * exp(-pow(distToRing / 0.045, 2.0));

    // Combine colors: rich ember-orange + project accent + white-hot core
    vec3 ringColor = mix(uAccent, uEmber, 0.58 + 0.28 * n1);
    vec3 col = vec3(0.0);
    col += mix(uAccent, ringColor, 0.45) * innerVortex * (uIsNight > 0.5 ? 1.15 : 0.9);
    col += ringColor * (midBand * 1.25 + outerWisps * 1.1);
    col += mix(uEmber, uCore, 0.72) * (coreBand * 1.55 + sparkBeams * 1.4);

    // Extra HDR kick in Night Mode for Bloom, rich contrast in Day Mode
    float hdrBoost = mix(1.08, 1.48, uIsNight);
    col *= hdrBoost;

    float alpha = clamp(
      coreBand * 0.98 +
      midBand * 0.85 +
      outerWisps * 0.72 +
      innerVortex * mix(0.46, 0.52, uIsNight) +
      sparkBeams * 0.9,
      0.0,
      1.0
    );

    // Clean fade at plane boundary
    alpha *= smoothstep(0.99, 0.84, r);

    if (alpha < 0.015) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

interface SparkSeed {
  baseAngle: number;
  phase: number;
  speed: number;
  tangentSpeed: number;
  radialDrift: number;
  zOffset: number;
  zDrift: number;
  length: number;
  thickness: number;
  radiusJitter: number;
  colorMix: number;
}

const SPARK_COUNT = 220;
const RING_RADIUS = 9.9;

function createSparkSeeds(): SparkSeed[] {
  const seeds: SparkSeed[] = [];
  for (let i = 0; i < SPARK_COUNT; i++) {
    // Deterministic pseudo-random distribution so sparks look evenly rich around the ring
    const s1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
    const r1 = s1 - Math.floor(s1);
    const s2 = Math.sin(i * 78.233 + 4.56) * 24634.6345;
    const r2 = s2 - Math.floor(s2);
    const s3 = Math.sin(i * 39.425 + 7.89) * 19283.7465;
    const r3 = s3 - Math.floor(s3);
    const s4 = Math.sin(i * 91.113 + 2.34) * 31415.9265;
    const r4 = s4 - Math.floor(s4);

    seeds.push({
      baseAngle: (i / SPARK_COUNT) * Math.PI * 2 + (r1 - 0.5) * 0.35,
      phase: r2,
      speed: 0.75 + r3 * 0.95,
      tangentSpeed: 4.8 + r4 * 5.8,
      radialDrift: 1.4 + r1 * 3.4,
      zOffset: (r2 - 0.5) * 0.9,
      zDrift: (r3 - 0.5) * 2.8,
      length: 0.95 + r4 * 1.45,
      thickness: 0.09 + r1 * 0.11,
      radiusJitter: (r3 - 0.5) * 0.65,
      colorMix: r4,
    });
  }
  return seeds;
}

export function SlingRingPortal({
  position,
  quaternion,
  accent,
  scale = 1,
  isNight = false,
  dynamicDiveAccent = false,
}: {
  position: [number, number, number];
  quaternion?: THREE.Quaternion;
  accent: string;
  scale?: number;
  isNight?: boolean;
  dynamicDiveAccent?: boolean;
}) {
  const sparksRef = useRef<THREE.InstancedMesh>(null);
  const filamentARef = useRef<THREE.Mesh>(null);
  const filamentBRef = useRef<THREE.Mesh>(null);
  const lastAccentRef = useRef<string>(accent);

  const seeds = useMemo(() => createSparkSeeds(), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);
  const accentColor = useMemo(() => new THREE.Color(accent), [accent]);
  const emberColor = useMemo(() => new THREE.Color('#FF7A1A'), []);
  const hotColor = useMemo(() => new THREE.Color('#FFF4D2'), []);

  const vortexMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: VORTEX_VERTEX_SHADER,
      fragmentShader: VORTEX_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uSpeed: { value: 1.0 },
        uIsNight: { value: isNight ? 1.0 : 0.0 },
        uAccent: { value: new THREE.Color(accent) },
        uEmber: { value: new THREE.Color('#FF7A1A') },
        uCore: { value: new THREE.Color('#FFF6DC') },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
      toneMapped: false,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    vortexMaterial.uniforms.uIsNight.value = isNight ? 1.0 : 0.0;
    vortexMaterial.uniforms.uAccent.value.set(accent);
    lastAccentRef.current = accent;
  }, [accent, isNight, vortexMaterial]);

  useEffect(() => {
    return () => {
      vortexMaterial.dispose();
    };
  }, [vortexMaterial]);

  // Paint per-instance spark colors (hot white-gold + fiery ember + project accent)
  useEffect(() => {
    const mesh = sparksRef.current;
    if (!mesh) return;
    const baseAcc = new THREE.Color(accent);
    for (let i = 0; i < SPARK_COUNT; i++) {
      const m = seeds[i].colorMix;
      if (m < 0.35) {
        tmpColor.copy(hotColor).lerp(emberColor, m / 0.35);
      } else if (m < 0.72) {
        tmpColor.copy(emberColor).lerp(baseAcc, (m - 0.35) / 0.37);
      } else {
        tmpColor.copy(baseAcc).lerp(hotColor, 0.45);
      }
      if (isNight) {
        tmpColor.multiplyScalar(1.35);
      }
      mesh.setColorAt(i, tmpColor);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [accent, isNight, seeds, tmpColor, hotColor, emberColor]);

  useFrame(({ clock }) => {
    if (flightState.paused) return;
    const t = clock.elapsedTime;

    // Support imperative diveAccent changes on the FlightRig dive-in portal
    const liveAccent = dynamicDiveAccent ? flightState.diveAccent : accent;
    if (liveAccent !== lastAccentRef.current) {
      lastAccentRef.current = liveAccent;
      vortexMaterial.uniforms.uAccent.value.set(liveAccent);
      accentColor.set(liveAccent);
      const mesh = sparksRef.current;
      if (mesh) {
        for (let i = 0; i < SPARK_COUNT; i++) {
          const m = seeds[i].colorMix;
          if (m < 0.35) {
            tmpColor.copy(hotColor).lerp(emberColor, m / 0.35);
          } else if (m < 0.72) {
            tmpColor.copy(emberColor).lerp(accentColor, (m - 0.35) / 0.37);
          } else {
            tmpColor.copy(accentColor).lerp(hotColor, 0.45);
          }
          if (isNight) tmpColor.multiplyScalar(1.35);
          mesh.setColorAt(i, tmpColor);
        }
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    }

    // Spin faster as the aircraft scrolls closer to the armed portal or during warp
    const approachBoost = flightState.portalArmed ? flightState.portalApproach * 1.9 : 0;
    const warpActive = flightState.warpStart > 0 && performance.now() - flightState.warpStart < 950;
    const speedMult = (warpActive ? 2.4 : 1.0) + approachBoost;

    vortexMaterial.uniforms.uTime.value = t;
    vortexMaterial.uniforms.uSpeed.value = speedMult;

    // Counter-rotating 3D energy filaments for volumetric depth at oblique angles
    if (filamentARef.current) {
      filamentARef.current.rotation.z = t * 1.45 * speedMult;
      filamentARef.current.rotation.x = Math.sin(t * 0.9) * 0.08;
    }
    if (filamentBRef.current) {
      filamentBRef.current.rotation.z = -t * 1.95 * speedMult;
      filamentBRef.current.rotation.y = Math.cos(t * 0.8) * 0.08;
    }

    // Animate 220 tangential Sling-Ring spark streaks
    const mesh = sparksRef.current;
    if (!mesh) return;

    const ringSpin = t * 1.35 * speedMult;

    for (let i = 0; i < SPARK_COUNT; i++) {
      const s = seeds[i];
      const life = (t * s.speed * speedMult + s.phase) % 1.0;

      // Spawn angle rotates continuously around the sling-ring
      const theta = s.baseAngle + ringSpin;
      const r0 = RING_RADIUS + s.radiusJitter;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      // Tangential velocity (counter-clockwise spin) + outward centrifugal arc
      const tx = -sinT;
      const ty = cosT;

      const travel = s.tangentSpeed * life;
      const outward = s.radialDrift * life * life;

      const px = cosT * (r0 + outward) + tx * travel;
      const py = sinT * (r0 + outward) + ty * travel;
      const pz = s.zOffset + s.zDrift * life;

      // Velocity direction for orienting the spark streak
      const vx = tx * s.tangentSpeed + cosT * (2.0 * s.radialDrift * life);
      const vy = ty * s.tangentSpeed + sinT * (2.0 * s.radialDrift * life);
      const heading = Math.atan2(vy, vx);

      // Smooth fade-in and tail taper over spark lifetime
      const envelope = Math.sin(life * Math.PI);
      const stretch = s.length * (0.45 + 0.85 * envelope) * (1.0 + approachBoost * 0.35);
      const thick = s.thickness * (0.35 + 0.75 * envelope);

      dummy.position.set(px, py, pz);
      dummy.rotation.set(0, 0, heading);
      dummy.scale.set(stretch, thick, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group position={position} quaternion={quaternion} scale={scale}>
      {/* Layer 1: GLSL Rotating Sling-Ring Corona & Swirling Vortex Mist */}
      <mesh renderOrder={4} material={vortexMaterial}>
        <planeGeometry args={[31, 31]} />
      </mesh>

      {/* Layer 2: 220 GPU-Instanced Tangential Molten Spark Streaks */}
      <instancedMesh
        ref={sparksRef}
        args={[undefined, undefined, SPARK_COUNT]}
        renderOrder={5}
        frustumCulled={false}
      >
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          color="#FFFFFF"
          transparent
          opacity={isNight ? 0.95 : 0.92}
          blending={isNight ? THREE.AdditiveBlending : THREE.NormalBlending}
          side={THREE.DoubleSide}
          depthWrite={false}
          fog={false}
          toneMapped={false}
        />
      </instancedMesh>

      {/* Layer 3: Subtle Counter-Rotating 3D Energy Filaments for Depth */}
      <mesh ref={filamentARef} renderOrder={4}>
        <torusGeometry args={[RING_RADIUS + 0.15, 0.085, 10, 96]} />
        <meshBasicMaterial
          color="#FFB04C"
          transparent
          opacity={isNight ? 0.72 : 0.62}
          blending={isNight ? THREE.AdditiveBlending : THREE.NormalBlending}
          depthWrite={false}
          fog={false}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={filamentBRef} renderOrder={4}>
        <torusGeometry args={[RING_RADIUS - 0.25, 0.06, 10, 96]} />
        <meshBasicMaterial
          color={accent}
          transparent
          opacity={isNight ? 0.78 : 0.65}
          blending={isNight ? THREE.AdditiveBlending : THREE.NormalBlending}
          depthWrite={false}
          fog={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
