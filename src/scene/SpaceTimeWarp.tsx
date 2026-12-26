import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { flightState } from '../lib/flightState';

export const WARP_DURATION_MS = 920;

const WARP_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const WARP_FRAGMENT_SHADER = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform vec3 uAccent;

  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    // Cylinder UV: vUv.x wraps around circumference [0..1], vUv.y runs along tunnel depth [0..1]
    float angle = vUv.x * 6.2831853;
    float depth = vUv.y;

    // Envelope: explosive ramp up to peak at 0.5, crisp release toward 1.0
    float env = sin(uProgress * 3.14159265);
    float peak = pow(env, 0.72);
    float flash = exp(-pow((uProgress - 0.5) / 0.14, 2.0));

    // Hyper-speed scroll along tunnel axis
    float speed = uProgress * 16.0 + uTime * 2.2;

    // Subtle helical twist in spacetime
    float twistAngle = vUv.x * 36.0 + depth * 3.2 - uProgress * 4.5;

    // Layer 1: Blazing light-speed star streaks (high frequency angular, stretched along depth)
    float streakCell = floor(vUv.x * 96.0);
    float streakRand = hash(vec2(streakCell, 1.7));
    float streakSpeed = speed * (1.2 + streakRand * 1.6);
    float streakWave = fract(depth * (2.5 + streakRand * 3.0) - streakSpeed);
    float streakMask = smoothstep(0.0, 0.08, streakWave) * smoothstep(0.62, 0.08, streakWave);
    float streakSharp = pow(max(0.0, sin(vUv.x * 96.0 * 3.14159265)), 8.0);
    float streaks = streakMask * streakSharp * (0.55 + 0.9 * streakRand);

    // Layer 2: Chromatic RGB-split secondary streaks
    float streakR = pow(max(0.0, sin((vUv.x + 0.004) * 64.0 * 3.14159265)), 6.0)
      * smoothstep(0.45, 0.02, fract(depth * 3.2 - speed * 1.45 + hash(vec2(floor(vUv.x * 64.0), 3.1))));
    float streakB = pow(max(0.0, sin((vUv.x - 0.004) * 64.0 * 3.14159265)), 6.0)
      * smoothstep(0.45, 0.02, fract(depth * 3.2 - speed * 1.35 + hash(vec2(floor(vUv.x * 64.0), 5.3))));

    // Layer 3: Rippling spacetime shockwave rings rushing past the hull
    float rings = pow(max(0.0, sin(depth * 24.0 - speed * 3.4)), 10.0) * 0.65;

    // Layer 4: Cosmic nebula tunnel walls so sky temporarily tears into hyperspace
    float neb = noise(vec2(twistAngle * 0.45, depth * 5.0 - speed * 0.75));
    float neb2 = noise(vec2(twistAngle * 0.9, depth * 9.0 - speed * 1.25));
    float nebula = (neb * 0.6 + neb2 * 0.4);

    // Deep space-time base + electric accent + chromatic dispersion + white-hot core
    vec3 deepSpace = vec3(0.025, 0.04, 0.13);
    vec3 cyanWarp = vec3(0.22, 0.86, 1.0);
    vec3 hotWhite = vec3(1.0, 0.98, 0.94);

    vec3 col = mix(deepSpace, uAccent * 0.85, nebula * 0.72);
    col += mix(uAccent, cyanWarp, 0.45) * rings * 1.1;
    col += vec3(1.0, 0.45, 0.25) * streakR * 1.3;
    col += vec3(0.25, 0.72, 1.0) * streakB * 1.3;
    col += mix(uAccent, hotWhite, 0.72) * streaks * 1.85;

    // Singularity bright center ahead + peak dimension-swap flash
    float farGlow = smoothstep(0.55, 1.0, depth) * (0.45 + flash * 1.4);
    col += mix(uAccent, hotWhite, 0.78) * farGlow;
    col += hotWhite * flash * 0.65;

    // Fade cleanly at near/far cylinder ends
    float endFade = smoothstep(0.0, 0.14, depth) * smoothstep(1.0, 0.86, depth);
    float alpha = clamp((0.76 * peak + (streaks + rings) * 0.55 * peak + flash * 0.35) * endFade, 0.0, 0.98);

    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col * (1.1 + flash * 0.55), alpha);
  }
`;

export function SpaceTimeWarp() {
  const { camera } = useThree();
  const meshRef = useRef<THREE.Mesh>(null);
  const forward = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const quat = useMemo(() => new THREE.Quaternion(), []);
  const lastAccent = useRef(flightState.diveAccent);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: WARP_VERTEX_SHADER,
      fragmentShader: WARP_FRAGMENT_SHADER,
      uniforms: {
        uProgress: { value: 0 },
        uTime: { value: 0 },
        uAccent: { value: new THREE.Color(flightState.diveAccent) },
      },
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: THREE.BackSide,
      fog: false,
      toneMapped: false,
    });
  }, []);

  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const start = flightState.warpStart;
    if (!start) {
      mesh.visible = false;
      return;
    }

    const elapsed = performance.now() - start;
    const progress = elapsed / WARP_DURATION_MS;
    if (progress < 0 || progress >= 1) {
      mesh.visible = false;
      flightState.warpStart = 0;
      return;
    }

    mesh.visible = true;
    if (flightState.diveAccent !== lastAccent.current) {
      lastAccent.current = flightState.diveAccent;
      material.uniforms.uAccent.value.set(flightState.diveAccent);
    }

    material.uniforms.uProgress.value = progress;
    material.uniforms.uTime.value = clock.elapsedTime;

    // Lock cylinder directly around the camera's forward axis so it surrounds the viewport 360°
    camera.getWorldDirection(forward);
    mesh.position.copy(camera.position).addScaledVector(forward, 18);
    quat.setFromUnitVectors(up, forward);
    mesh.quaternion.copy(quat);
    // Spin the spacetime tunnel rapidly around its forward axis
    mesh.rotateY(progress * Math.PI * 1.4);
  });

  return (
    <mesh ref={meshRef} visible={false} renderOrder={99} frustumCulled={false} material={material}>
      <cylinderGeometry args={[12, 12, 56, 48, 1, true]} />
    </mesh>
  );
}
