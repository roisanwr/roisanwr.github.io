import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { tunnelProjects, type TunnelProject } from '../data/flightTimeline';
import { sampleCurveFrame } from '../lib/flightCurve';
import { flightState, smoothstep } from '../lib/flightState';
import { createTunnelProjectTexture } from './tunnelTextures';

interface TunnelProjectCardsProps {
  isNight: boolean;
  activeProjectId: string | null;
  hoveredProjectId: string | null;
  onHover: (project: TunnelProject | null) => void;
  onSelect: (project: TunnelProject) => void;
}

const CARD_W = 8.4;
const CARD_H = 5.1;

const VERTEX_SHADER = /* glsl */ `
  uniform float uHover;
  uniform float uSpeed;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.z += sin(uv.x * 3.14159265) * (uHover * 0.25 + clamp(uSpeed, 0.0, 2.0) * 0.07);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uHover;
  uniform float uSpeed;
  uniform float uReveal;
  uniform vec3 uAccent;
  varying vec2 vUv;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    float aspect = 1.647;
    vec2 centered = vUv - 0.5;
    vec2 scaled = vec2(centered.x * aspect, centered.y);
    float d = sdRoundedBox(scaled, vec2(0.5 * aspect, 0.5), 0.052);
    float mask = 1.0 - smoothstep(-0.004, 0.004, d);
    if (mask < 0.01) discard;

    vec2 uv = (vUv - 0.5) * (1.0 - uHover * 0.03) + 0.5;
    float split = clamp(uSpeed, 0.0, 1.8) * 0.007;
    float r = texture2D(uTexture, clamp(uv + vec2(split, 0.0), 0.002, 0.998)).r;
    float g = texture2D(uTexture, clamp(uv, 0.002, 0.998)).g;
    float b = texture2D(uTexture, clamp(uv - vec2(split, 0.0), 0.002, 0.998)).b;
    vec3 col = vec3(r, g, b);

    // High-contrast crisp rim so cards emerging from bright white cloud pockets stay razor-sharp
    float rim = smoothstep(-0.026, -0.004, d) * (1.0 - smoothstep(-0.004, 0.004, d));
    vec3 rimCol = mix(vec3(0.08, 0.11, 0.18), uAccent, 0.5 + uHover * 0.5);
    col = mix(col, rimCol, rim * 0.94);

    float alpha = mask * mix(0.28, 0.98, uReveal);
    gl_FragColor = vec4(col, alpha);
  }
`;

function CloudPocketProjectCard({
  isNight,
  project,
  isSelected,
  isHighlighted,
  onHover,
  onSelect,
}: {
  isNight: boolean;
  project: TunnelProject;
  isSelected: boolean;
  isHighlighted: boolean;
  onHover: (project: TunnelProject | null) => void;
  onSelect: (project: TunnelProject) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const backingRef = useRef<THREE.MeshStandardMaterial>(null);
  const [localHover, setLocalHover] = useState(false);
  const hoverAnim = useRef(0);
  const revealAnim = useRef(0.3);

  const { texture, dispose } = useMemo(
    () => createTunnelProjectTexture(project, isNight),
    [project, isNight],
  );
  useEffect(() => () => dispose(), [dispose]);

  const isPortrait = useThree((s) => s.size.width < s.size.height);

  const placement = useMemo(() => {
    const { point, tangent, side, up } = sampleCurveFrame(project.u);
    const lateralOffset = isPortrait ? 4.3 : 9.5;
    const basePos = point
      .clone()
      .addScaledVector(side, project.side * lateralOffset)
      .addScaledVector(up, project.verticalOffset);

    const toOncoming = tangent.clone().negate();
    const inward = side.clone().multiplyScalar(-project.side * (isPortrait ? 0.2 : 0.42));
    const faceDir = toOncoming.add(inward).normalize();
    const right = new THREE.Vector3().crossVectors(up, faceDir).normalize();
    const trueUp = new THREE.Vector3().crossVectors(faceDir, right).normalize();
    const mat = new THREE.Matrix4().makeBasis(right, trueUp, faceDir);
    const quaternion = new THREE.Quaternion().setFromRotationMatrix(mat);
    const inwardPull = side.clone().multiplyScalar(-project.side);

    return { basePos, quaternion, inwardPull, up };
  }, [project.u, project.side, project.verticalOffset, isPortrait]);

  const uniforms = useMemo(
    () => ({
      uTexture: { value: texture },
      uHover: { value: 0 },
      uSpeed: { value: 0 },
      uReveal: { value: 0.3 },
      uAccent: { value: new THREE.Color(project.accent) },
    }),
    [texture, project.accent],
  );

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const rate = 1 - Math.exp(-7 * dt);
    const targetHover = localHover || isHighlighted || isSelected ? 1 : 0;
    hoverAnim.current = THREE.MathUtils.lerp(hoverAnim.current, targetHover, rate);

    // Cloud-Pocket Proximity Reveal: emerges smoothly out of the mist as aircraft approaches
    const dist = Math.abs(flightState.p - (project.u - 0.025));
    const targetReveal = isSelected || localHover ? 1 : 1 - smoothstep(0.022, 0.095, dist);
    revealAnim.current = THREE.MathUtils.lerp(revealAnim.current, targetReveal, rate);

    uniforms.uHover.value = hoverAnim.current;
    uniforms.uReveal.value = revealAnim.current;
    uniforms.uSpeed.value = THREE.MathUtils.lerp(
      uniforms.uSpeed.value,
      flightState.paused ? 0 : Math.min(Math.abs(flightState.v) / 28, 1.8),
      rate,
    );

    if (backingRef.current) {
      backingRef.current.opacity = 0.12 + revealAnim.current * 0.5;
    }

    if (groupRef.current) {
      const floatY = flightState.paused ? 0 : Math.sin(clock.elapsedTime * 1.1 + project.u * 25) * 0.16;
      // Emerges subtly inward from its cloud pocket as it reveals
      const emergePull = (revealAnim.current - 1) * -1.4 + hoverAnim.current * 0.8;
      groupRef.current.position
        .copy(placement.basePos)
        .addScaledVector(placement.inwardPull, emergePull)
        .addScaledVector(placement.up, floatY);

      const s = 0.88 + revealAnim.current * 0.12 + hoverAnim.current * 0.055;
      groupRef.current.scale.setScalar(THREE.MathUtils.lerp(groupRef.current.scale.x, s, rate));
    }
  });

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setLocalHover(true);
    document.body.style.cursor = 'pointer';
    onHover(project);
  };

  const handleOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setLocalHover(false);
    document.body.style.cursor = 'auto';
    onHover(null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'auto';
    onSelect(project);
  };

  return (
    <group ref={groupRef} position={placement.basePos} quaternion={placement.quaternion}>
      {/* Subtle dark-frosted shadow backing so bright clouds behind never wash out the card */}
      <mesh position={[0, 0, -0.1]} renderOrder={5}>
        <planeGeometry args={[CARD_W + 0.22, CARD_H + 0.22]} />
        <meshStandardMaterial
          ref={backingRef}
          color="#1e293b"
          roughness={0.35}
          metalness={0.2}
          transparent
          fog={false}
          opacity={0.45}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Interactive cloud-pocket project glass panel (renders cleanly above surrounding cloud mist) */}
      <mesh renderOrder={6} onPointerOver={handleOver} onPointerOut={handleOut} onClick={handleClick}>
        <planeGeometry args={[CARD_W, CARD_H, 16, 10]} />
        <shaderMaterial
          vertexShader={VERTEX_SHADER}
          fragmentShader={FRAGMENT_SHADER}
          uniforms={uniforms}
          transparent
          fog={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

export function TunnelProjectCards({
  isNight,
  activeProjectId,
  hoveredProjectId,
  onHover,
  onSelect,
}: TunnelProjectCardsProps) {
  return (
    <group>
      {tunnelProjects.map((project) => (
        <CloudPocketProjectCard
          key={`${project.id}-${isNight ? 'n' : 'd'}`}
          isNight={isNight}
          project={project}
          isSelected={activeProjectId === project.id}
          isHighlighted={hoveredProjectId === project.id}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}
    </group>
  );
}
