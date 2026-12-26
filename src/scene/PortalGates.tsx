import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { milestonePlaques, portalGates, type MilestonePlaque, type PortalGateSpec } from '../data/flightTimeline';
import { sampleCurveFrame } from '../lib/flightCurve';
import { flightState, smoothstep } from '../lib/flightState';
import { createMilestoneTexture } from './tunnelTextures';

/**
 * Option 1A Signature: Giant translucent floating sky year typography suspended in the clouds
 * (replacing the architectural portal rings of Option 1B).
 */
function createSkyYearTexture(gate: PortalGateSpec) {
  const w = 1400;
  const h = 440;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  // Giant translucent airy year watermark in sky with crisp readability
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.font = '800 220px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fillText(gate.year, w / 2, 178);
  ctx.restore();

  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(11, 14, 20, 0.24)';
  ctx.font = '800 220px "Plus Jakarta Sans", sans-serif';
  ctx.strokeText(gate.year, w / 2, 178);

  // Accent chapter eyebrow & subtitle floating cleanly beneath the giant year
  ctx.save();
  ctx.shadowColor = 'rgba(255, 255, 255, 0.45)';
  ctx.shadowBlur = 10;
  ctx.font = '600 30px "IBM Plex Mono", monospace';
  ctx.fillStyle = gate.accent;
  ctx.fillText(`${gate.chapter}  ·  ${gate.altitudeLabel}`, w / 2, 330);
  ctx.restore();

  ctx.save();
  ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(11, 14, 20, 0.35)';
  ctx.strokeText(gate.subtitle, w / 2, 386);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.fillText(gate.subtitle, w / 2, 386);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;

  return { texture, dispose: () => texture.dispose() };
}

function FloatingSkyYear({ gate }: { gate: PortalGateSpec }) {
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const { texture, dispose } = useMemo(() => createSkyYearTexture(gate), [gate]);

  useEffect(() => () => dispose(), [dispose]);

  const transform = useMemo(() => {
    const { point, tangent, side, up } = sampleCurveFrame(gate.u);
    const pos = point.clone().addScaledVector(up, 5.2);
    const rotMat = new THREE.Matrix4().makeBasis(side, up, tangent.clone().negate());
    const quaternion = new THREE.Quaternion().setFromRotationMatrix(rotMat);
    return { position: pos, quaternion, up };
  }, [gate.u]);

  useFrame(({ clock }) => {
    const grp = groupRef.current;
    const mat = matRef.current;
    if (!grp || !mat) return;

    const dist = Math.abs(flightState.p - gate.u);
    // Keep takeoff sky (p < 0.04) 100% unobstructed for the Frameless Editorial Hero
    const takeoffFade = smoothstep(0.025, 0.065, flightState.p);
    const reveal = (1 - smoothstep(0.03, 0.14, dist)) * takeoffFade;
    mat.opacity = takeoffFade * (0.22 + reveal * 0.78);
    grp.visible = mat.opacity > 0.01;

    const bob = flightState.paused ? 0 : Math.sin(clock.elapsedTime * 0.65 + gate.u * 20) * 0.35;
    grp.position.copy(transform.position).addScaledVector(transform.up, bob);
  });

  return (
    <group ref={groupRef} position={transform.position} quaternion={transform.quaternion}>
      <mesh renderOrder={5}>
        <planeGeometry args={[28, 8.8]} />
        <meshBasicMaterial
          ref={matRef}
          map={texture}
          transparent
          opacity={0.94}
          fog={false}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function MilestonePlaque3D({ item, isNight }: { item: MilestonePlaque; isNight: boolean }) {
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const { texture, dispose } = useMemo(
    () => createMilestoneTexture(item, isNight),
    [item, isNight],
  );
  useEffect(() => () => dispose(), [dispose]);

  const transform = useMemo(() => {
    const { point, tangent, side, up } = sampleCurveFrame(item.u);
    const pos = point.clone().addScaledVector(side, item.side * 9.6).addScaledVector(up, 0.4);
    const forwardToCam = tangent.clone().negate();
    const inward = side.clone().multiplyScalar(-item.side * 0.44);
    const faceDir = forwardToCam.add(inward).normalize();
    const right = new THREE.Vector3().crossVectors(up, faceDir).normalize();
    const trueUp = new THREE.Vector3().crossVectors(faceDir, right).normalize();
    const mat = new THREE.Matrix4().makeBasis(right, trueUp, faceDir);
    return {
      position: pos,
      quaternion: new THREE.Quaternion().setFromRotationMatrix(mat),
    };
  }, [item.u, item.side]);

  useFrame(() => {
    if (!matRef.current) return;
    const dist = Math.abs(flightState.p - (item.u - 0.025));
    const reveal = 1 - smoothstep(0.025, 0.1, dist);
    matRef.current.opacity = 0.3 + reveal * 0.7;
  });

  return (
    <group position={transform.position} quaternion={transform.quaternion}>
      <mesh renderOrder={6}>
        <planeGeometry args={[8.4, 4.1]} />
        <meshBasicMaterial ref={matRef} map={texture} transparent fog={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function PortalGates({ isNight = false }: { isNight?: boolean }) {
  return (
    <group>
      {portalGates.map((gate) => (
        <FloatingSkyYear key={gate.id} gate={gate} />
      ))}
      {milestonePlaques.map((item) => (
        <MilestonePlaque3D key={`${item.id}-${isNight ? 'n' : 'd'}`} item={item} isNight={isNight} />
      ))}
    </group>
  );
}
