import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import {
  atmosphere,
  sampleCurvePoint,
  sampleCurveTangent,
  WORLD_UP,
} from '../lib/flightCurve';
import { clamp01, flightState, smoothstep } from '../lib/flightState';

interface AircraftSpec {
  url: string;
  metres: number;
  engines: [number, number, number][];
  gear?: RegExp;
}

export type HeroAircraftId = 'glider' | 'g650';

/** Switch default hero aircraft here in 1 line: 'glider' (Option 2C) or 'g650' (Option 2A) */
export const DEFAULT_HERO_AIRCRAFT: HeroAircraftId = 'glider';

export const AIRCRAFT_SPECS: Record<'glider' | 'g650' | 'g7500' | 'a350', AircraftSpec> = {
  glider: {
    url: '/models/concept-glider.glb',
    metres: 28.5,
    engines: [
      [-0.08, 0.1, -0.36],
      [0.08, 0.1, -0.36],
    ],
  },
  g650: {
    url: '/models/g650.glb',
    metres: 30.4,
    engines: [
      [-0.12, 0.12, -0.28],
      [0.12, 0.12, -0.28],
    ],
  },
  g7500: {
    url: '/models/g7500.glb',
    metres: 33.8,
    engines: [
      [-0.11, 0.12, -0.28],
      [0.11, 0.12, -0.28],
    ],
    gear: /weel|wheel|gear/i,
  },
  a350: {
    url: '/models/a350.glb',
    metres: 66.8,
    engines: [
      [-0.32, -0.15, 0.06],
      [0.32, -0.15, 0.06],
    ],
  },
};

interface PassingSpec {
  model: 'g7500' | 'a350';
  from: number;
  to: number;
  at: number;
  offset: [number, number, number];
  heading: [number, number, number];
  run: number;
  scrolled: number;
  drift: number;
  bank: number;
  trailsAbove?: number;
  loop?: boolean;
}

const PASSING_ROUTES: PassingSpec[] = [
  {
    model: 'a350',
    from: 0.32,
    to: 0.48,
    at: 0.40,
    offset: [0, 8.5, 42],
    heading: [-1, 0.03, 0.15],
    run: 52,
    scrolled: 1,
    drift: 2.5,
    bank: 0.1,
  },
  {
    model: 'g7500',
    from: 0.72,
    to: 0.90,
    at: 0.82,
    offset: [-14, -5, 58],
    heading: [1, 0.22, 0.35],
    run: 64,
    scrolled: 1,
    drift: 3,
    bank: -0.16,
  },
  {
    model: 'a350',
    from: 0.84,
    to: 1,
    at: 1,
    offset: [-30, 34, 160],
    heading: [1, 0, 0.08],
    run: 150,
    scrolled: 0.5,
    drift: 6,
    trailsAbove: 0,
    loop: true,
    bank: 0,
  },
];

interface NormalizedAircraft {
  root: THREE.Group;
  span: number;
  length: number;
  height: number;
}

function normalizeAircraft(
  source: THREE.Object3D,
  spec: AircraftSpec,
  unitScale = 0.11,
  tintFactor = 0.88,
  disableFog = false,
): NormalizedAircraft {
  const clone = source.clone(true);
  clone.updateMatrixWorld(true);

  const bounds = new THREE.Box3().setFromObject(clone);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.z);
  const meshBox = new THREE.Box3();
  const meshCenter = new THREE.Vector3();
  const meshSize = new THREE.Vector3();

  clone.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    let isGear = false;
    for (let cur: THREE.Object3D | null = node; cur && cur !== clone; cur = cur.parent) {
      if (spec.gear?.test(cur.name)) isGear = true;
    }
    meshBox.setFromObject(node);
    meshBox.getCenter(meshCenter);
    meshBox.getSize(meshSize);
    if (
      isGear ||
      ((meshCenter.y - bounds.min.y) / Math.max(size.y, 1e-4) < 0.17 &&
        Math.max(meshSize.x, meshSize.z) / Math.max(maxDim, 1e-4) < 0.045)
    ) {
      node.visible = false;
      return;
    }

    const srcMat = node.material as THREE.MeshStandardMaterial;
    if (srcMat && typeof srcMat.clone === 'function') {
      const mat = srcMat.clone();
      const isEmissive = mat.name === 'ThrusterGlow' || mat.name === 'CobaltAccent';
      if (mat.name === 'CockpitGlass') {
        mat.envMapIntensity = 1.25;
      } else if (isEmissive) {
        mat.toneMapped = false;
      } else {
        mat.metalness = Math.max(mat.metalness, 0.18);
        mat.roughness = Math.min(mat.roughness, 0.28);
        mat.envMapIntensity = 0.95;
        mat.color.multiplyScalar(tintFactor);
      }
      if (disableFog) mat.fog = false;
      node.material = mat;
    }
  });

  const scaleFactor = (spec.metres * unitScale) / Math.max(size.z, 1e-4);
  clone.position.copy(center).multiplyScalar(-1);
  const root = new THREE.Group();
  root.scale.setScalar(scaleFactor);
  root.add(clone);

  return {
    root,
    span: size.x * scaleFactor,
    length: size.z * scaleFactor,
    height: size.y * scaleFactor,
  };
}

function useNavLights(aircraft: NormalizedAircraft, seed: number) {
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const halfSpan = aircraft.span / 2;
    const wingZ = -0.16 * aircraft.length;
    geo.setAttribute(
      'position',
      new THREE.BufferAttribute(
        new Float32Array([
          0.99 * halfSpan, 0.02, wingZ,
          -0.99 * halfSpan, 0.02, wingZ,
          0.97 * halfSpan, 0.02, wingZ - 0.05,
          -0.97 * halfSpan, 0.02, wingZ - 0.05,
          0, 0.32 * aircraft.height, 0,
        ]),
        3,
      ),
    );
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(15), 3));
    return geo;
  }, [aircraft]);

  const material = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 4.5,
        sizeAttenuation: false,
        vertexColors: true,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(({ clock }) => {
    const t = (flightState.paused ? 0 : clock.elapsedTime) + seed;
    const strobeCycle = t % 1.2;
    const strobe = strobeCycle < 0.06 || (strobeCycle > 0.14 && strobeCycle < 0.2) ? 1.4 : 0;
    const beacon = t % 1.0 < 0.12 ? 1.2 : 0.1;
    const col = geometry.getAttribute('color') as THREE.BufferAttribute;
    col.setXYZ(0, 0.9, 0.08, 0.06);
    col.setXYZ(1, 0.1, 0.9, 0.35);
    col.setXYZ(2, strobe, strobe, strobe);
    col.setXYZ(3, strobe, strobe, strobe);
    col.setXYZ(4, beacon, 0.12 * beacon, 0.08 * beacon);
    col.needsUpdate = true;
  });

  return { geometry, material };
}

export function HeroAircraftMesh({ aircraftId }: { aircraftId: HeroAircraftId }) {
  const spec = AIRCRAFT_SPECS[aircraftId];
  const { scene } = useGLTF(spec.url);
  const aircraft = useMemo(
    () =>
      normalizeAircraft(
        scene,
        spec,
        aircraftId === 'glider' ? 0.34 : 0.31,
        aircraftId === 'glider' ? 0.92 : 0.72,
        true,
      ),
    [scene, spec, aircraftId],
  );
  const lights = useNavLights(aircraft, 0.37);

  return (
    <>
      <primitive object={aircraft.root} />
      <points geometry={lights.geometry} material={lights.material} />
    </>
  );
}

function PassingJet({ pass, seed }: { pass: PassingSpec; seed: number }) {
  const spec = AIRCRAFT_SPECS[pass.model];
  const { scene } = useGLTF(spec.url);
  const aircraft = useMemo(() => normalizeAircraft(scene, spec, 0.11, 0.82, false), [scene, spec]);
  const groupRef = useRef<THREE.Group>(null);
  const lights = useNavLights(aircraft, seed);

  const contrails = useMemo(
    () =>
      spec.engines.map((_, idx) => ({
        material: new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          fog: false,
          uniforms: {
            uStart: { value: new THREE.Vector3() },
            uAxis: { value: new THREE.Vector3(0, 0, -1) },
            uLength: { value: 0 },
            uWidth: { value: 0.4 },
            uOpacity: { value: 0 },
            uColor: { value: new THREE.Color(1, 1, 1) },
            uSeed: { value: 3.1 * seed + idx },
          },
          vertexShader: `
            uniform vec3 uStart, uAxis;
            uniform float uLength, uWidth;
            varying vec2 vUv;
            varying float vT;
            void main() {
              vUv = uv;
              float t = 1.0 - uv.y;
              vec3 p = uStart + uAxis * (t * uLength);
              vec3 toCam = normalize(cameraPosition - p);
              vec3 right = normalize(cross(uAxis, toCam));
              float w = uWidth * (0.35 + 2.6 * t);
              p += right * (uv.x - 0.5) * w;
              vT = t;
              gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
            }
          `,
          fragmentShader: `
            uniform float uOpacity, uSeed;
            uniform vec3 uColor;
            varying vec2 vUv;
            varying float vT;
            void main() {
              float x = (vUv.x - 0.5) * 2.0;
              float core = exp(-x * x * 3.5);
              float along = smoothstep(0.0, 0.035, vT) * pow(1.0 - vT, 1.3);
              float breakup = 0.78 + 0.22 * sin(vT * 90.0 + uSeed * 6.3) * sin(vT * 37.0 + uSeed);
              gl_FragColor = vec4(uColor, core * along * breakup * uOpacity);
            }
          `,
        }),
      })),
    [spec.engines, seed],
  );

  const ribbonGeo = useMemo(() => new THREE.PlaneGeometry(1, 1, 1, 32), []);

  useEffect(() => {
    return () => {
      ribbonGeo.dispose();
      contrails.forEach((c) => c.material.dispose());
    };
  }, [ribbonGeo, contrails]);

  const path = useMemo(() => {
    const p = sampleCurvePoint(pass.at);
    const tangent = sampleCurveTangent(pass.at);
    const side = new THREE.Vector3().crossVectors(tangent, WORLD_UP).normalize();
    const up = new THREE.Vector3().crossVectors(side, tangent).normalize();
    const anchor = p
      .clone()
      .addScaledVector(side, pass.offset[0])
      .addScaledVector(up, pass.offset[1])
      .addScaledVector(tangent, pass.offset[2]);
    const dir = new THREE.Vector3()
      .addScaledVector(side, pass.heading[0])
      .addScaledVector(up, pass.heading[1])
      .addScaledVector(tangent, pass.heading[2])
      .normalize();
    return {
      start: anchor.clone().addScaledVector(dir, -pass.run),
      dir,
      length: 2 * pass.run,
    };
  }, [pass]);

  const state = useMemo(
    () => ({
      drift: 0,
      at: new THREE.Vector3(),
      engine: new THREE.Vector3(),
      tmp: new THREE.Vector3(),
    }),
    [],
  );

  useFrame(({ clock }, delta) => {
    const grp = groupRef.current;
    if (!grp) return;

    const p = flightState.p;
    const active = p > pass.from - 0.02;
    if (active) {
      if (!flightState.paused) {
        state.drift += Math.min(delta, 0.1) * pass.drift;
      }
    } else {
      state.drift = 0;
    }

    const scrollT = clamp01((p - pass.from) / (pass.to - pass.from)) * pass.scrolled;
    let progress = scrollT + state.drift / path.length;
    if (pass.loop && progress > 1.08) {
      state.drift -= 1.25 * path.length;
      progress = scrollT + state.drift / path.length;
    }

    const visible = active && progress > -0.05 && progress < 1.08;
    grp.visible = visible;
    if (!visible) {
      contrails.forEach((c) => {
        c.material.uniforms.uOpacity.value = 0;
      });
      return;
    }

    state.at.copy(path.start).addScaledVector(path.dir, progress * path.length);
    grp.position.copy(state.at);
    grp.lookAt(state.tmp.copy(state.at).add(path.dir));
    const idleTime = flightState.paused ? 0 : clock.elapsedTime;
    grp.rotateZ(pass.bank + 0.015 * Math.sin(0.4 * idleTime + seed));
    grp.updateMatrixWorld();

    const trailDist = Math.max(0, progress) * path.length;
    const trailFade =
      pass.trailsAbove === undefined
        ? 0
        : smoothstep(pass.trailsAbove, pass.trailsAbove + 14, state.at.y);

    contrails.forEach((c, idx) => {
      const u = c.material.uniforms;
      const eng = spec.engines[idx];
      state.engine.set(
        eng[0] * aircraft.span * 0.5,
        eng[1] * aircraft.height,
        eng[2] * aircraft.length,
      );
      grp.localToWorld(u.uStart.value.copy(state.engine));
      u.uAxis.value.copy(path.dir).multiplyScalar(-1);
      u.uLength.value = Math.min(trailDist, 230);
      u.uWidth.value = 0.05 * aircraft.span;
      u.uColor.value.copy(atmosphere.lit);
      u.uOpacity.value = pass.trailsAbove === undefined ? 0 : 0.9 * trailFade;
    });
  });

  return (
    <>
      <group ref={groupRef}>
        <primitive object={aircraft.root} />
        <points geometry={lights.geometry} material={lights.material} />
      </group>
      {pass.trailsAbove !== undefined &&
        contrails.map((c, idx) => (
          <mesh
            key={idx}
            geometry={ribbonGeo}
            material={c.material}
            frustumCulled={false}
            renderOrder={2}
          />
        ))}
    </>
  );
}

export function PassingFleet() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    let timer = 0;
    const mount = () => setMounted(true);
    const poll = () => {
      if (!flightState.ready) {
        timer = window.setTimeout(poll, 150);
        return;
      }
      useGLTF.preload(AIRCRAFT_SPECS.g7500.url);
      useGLTF.preload(AIRCRAFT_SPECS.a350.url);
      timer = window.setTimeout(mount, 2000);
    };
    poll();
    const onScroll = () => {
      if (flightState.p > 0.05) mount();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  if (!mounted) return null;

  return (
    <Suspense fallback={null}>
      {PASSING_ROUTES.map((pass, i) => (
        <PassingJet key={i} pass={pass} seed={i + 1} />
      ))}
    </Suspense>
  );
}

export function ReadySentinel() {
  useGLTF(AIRCRAFT_SPECS.g650.url);

  useEffect(() => {
    let frames = 0;
    let rafId = 0;
    const tick = () => {
      if (++frames < 3) {
        rafId = requestAnimationFrame(tick);
      } else {
        flightState.ready = true;
        document.documentElement.classList.add('ready');
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return null;
}

useGLTF.preload(AIRCRAFT_SPECS.glider.url);
useGLTF.preload(AIRCRAFT_SPECS.g650.url);
