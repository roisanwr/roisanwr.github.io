import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  atmosphere,
  CLOUD_LIGHT_BASE,
  sampleCurvePoint,
  sampleCurveTangent,
  WORLD_UP,
} from '../lib/flightCurve';
import { clamp01, CLOUD_BREAK, flightState, mulberry32, smoothstep } from '../lib/flightState';

const Z_AXIS = new THREE.Vector3(0, 0, 1);

export function SpeedStreaks() {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const particles = useMemo(() => {
    const rand = mulberry32(7);
    return Array.from({ length: 70 }, () => ({
      a: rand() * Math.PI * 2,
      r: 2.2 + 6.5 * rand(),
      z: -70 * rand(),
      len: 2 + 4 * rand(),
    }));
  }, []);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        fog: false,
        uniforms: { uOpacity: { value: 0 } },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uOpacity;
          varying vec2 vUv;
          void main() {
            float a = sin(vUv.y * 3.14159) * (1.0 - abs(vUv.x - 0.5) * 2.0);
            gl_FragColor = vec4(vec3(1.0), a * uOpacity);
          }
        `,
      }),
    [],
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ camera }, delta) => {
    const grp = groupRef.current;
    const mesh = meshRef.current;
    if (!grp || !mesh) return;

    grp.position.copy(camera.position);
    grp.quaternion.copy(camera.quaternion);

    const speed = Math.min(Math.abs(flightState.v), 60);
    const inClouds = 1 - smoothstep(CLOUD_BREAK - 0.02, CLOUD_BREAK + 0.1, flightState.p);
    material.uniforms.uOpacity.value = clamp01(speed / 28) * (0.2 + 0.34 * inClouds);

    const advance = flightState.paused ? 0 : (14 + 4.2 * speed) * Math.min(delta, 0.05);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.z += advance;
      if (p.z > 4) p.z -= 74;
      dummy.position.set(Math.cos(p.a) * p.r, Math.sin(p.a) * p.r * 0.7, p.z);
      dummy.quaternion.setFromAxisAngle(Z_AXIS, p.a - Math.PI / 2);
      dummy.rotateX(-Math.PI / 2);
      dummy.scale.set(1, p.len * (1 + speed / 18), 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={groupRef}>
      <instancedMesh ref={meshRef} args={[undefined, material, 70]} frustumCulled={false}>
        <planeGeometry args={[0.035, 1]} />
      </instancedMesh>
    </group>
  );
}

export function VolumetricGodRays() {
  const groupRef = useRef<THREE.Group>(null);

  const baseMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        fog: false,
        uniforms: {
          uOpacity: { value: 0 },
          uTime: { value: 0 },
          uSeed: { value: 0 },
          uColor: { value: new THREE.Color('#fff1dc') },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uOpacity, uTime, uSeed;
          uniform vec3 uColor;
          varying vec2 vUv;
          void main() {
            float x = (vUv.x - 0.5) * 2.0;
            float core = exp(-x * x * 4.5);
            core *= 0.75 + 0.25 * sin(x * 9.0 + uSeed * 7.0 + uTime * 0.25);
            float along = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.6, vUv.y);
            float breathe = 0.7 + 0.3 * sin(uTime * 0.45 + uSeed * 6.2831);
            gl_FragColor = vec4(uColor, core * along * breathe * uOpacity);
          }
        `,
      }),
    [],
  );

  const beams = useMemo(() => {
    const rand = mulberry32(91);
    const pt = new THREE.Vector3();
    const tan = new THREE.Vector3();
    const side = new THREE.Vector3();
    return Array.from({ length: 11 }, (_, idx) => {
      const u = 0.05 + (idx / 11) * (CLOUD_BREAK - 0.04) + 0.03 * rand();
      sampleCurvePoint(u, pt);
      sampleCurveTangent(u, tan);
      side.crossVectors(tan, WORLD_UP).normalize();
      const at = pt
        .clone()
        .addScaledVector(side, (rand() - 0.5) * 44)
        .addScaledVector(WORLD_UP, 6 + 10 * rand())
        .addScaledVector(tan, 14 + 16 * rand());
      const mat = baseMaterial.clone();
      mat.uniforms.uSeed.value = rand();
      return {
        at,
        width: 3 + 7 * rand(),
        length: 70 + 40 * rand(),
        material: mat,
        strength: 0.55 + 0.4 * rand(),
      };
    });
  }, [baseMaterial]);

  const scratch = useMemo(
    () => ({
      scale: new THREE.Vector3(),
      right: new THREE.Vector3(),
      normal: new THREE.Vector3(),
      toCam: new THREE.Vector3(),
    }),
    [],
  );

  useEffect(() => {
    return () => {
      baseMaterial.dispose();
      beams.forEach((b) => b.material.dispose());
    };
  }, [baseMaterial, beams]);

  useFrame(({ camera, clock }) => {
    const grp = groupRef.current;
    if (!grp) return;

    const p = flightState.p;
    const envelope =
      smoothstep(0.02, 0.14, p) *
      (1 - smoothstep(CLOUD_BREAK - 0.02, CLOUD_BREAK + 0.05, p)) *
      (0.55 + 0.45 * smoothstep(0.35, CLOUD_BREAK - 0.03, p));

    grp.visible = envelope > 0.001;
    if (!grp.visible) return;

    const t = flightState.paused ? 0 : clock.elapsedTime;
    grp.children.forEach((child, idx) => {
      const b = beams[idx];
      scratch.toCam.subVectors(camera.position, b.at);
      const dist = scratch.toCam.length();
      scratch.right.crossVectors(CLOUD_LIGHT_BASE, scratch.toCam).normalize();
      scratch.normal.crossVectors(scratch.right, CLOUD_LIGHT_BASE);
      child.matrix
        .makeBasis(scratch.right, CLOUD_LIGHT_BASE, scratch.normal)
        .scale(scratch.scale.set(b.width, b.length, 1))
        .setPosition(b.at);

      const u = b.material.uniforms;
      u.uTime.value = t;
      u.uColor.value.copy(atmosphere.sun).lerp(atmosphere.lit, 0.4);
      u.uOpacity.value =
        envelope *
        b.strength *
        0.26 *
        smoothstep(6, 26, dist) *
        (1 - smoothstep(140, 220, dist));
    });
  });

  return (
    <group ref={groupRef}>
      {beams.map((b, i) => (
        <mesh key={i} material={b.material} matrixAutoUpdate={false} frustumCulled={false}>
          <planeGeometry args={[1, 1]} />
        </mesh>
      ))}
    </group>
  );
}

export function CirclingBirds() {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const { geometry, material, birds } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [0, 0, 0.35, -1, 0.05, -0.15, 0, 0, -0.25, 0, 0, 0.35, 0, 0, -0.25, 1, 0.05, -0.15],
        3,
      ),
    );
    const rand = mulberry32(5);
    const flock = Array.from({ length: 15 }, () => ({
      r: 18 + 30 * rand(),
      a: rand() * Math.PI * 2,
      w: 0.12 + 0.06 * rand(),
      y: (rand() - 0.5) * 14,
      phase: 6.28 * rand(),
      s: 2.6 + 1.2 * rand(),
    }));
    geo.setAttribute(
      'aPhase',
      new THREE.InstancedBufferAttribute(new Float32Array(flock.map((b) => b.phase)), 1),
    );

    const timeUniform = { value: 0 };
    const mat = new THREE.MeshBasicMaterial({
      color: '#5a5068',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
    });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = timeUniform;
      shader.vertexShader = `attribute float aPhase;\nuniform float uTime;\n${shader.vertexShader}`.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ntransformed.y += sin(uTime * 7.0 + aPhase) * abs(position.x) * 0.7;',
      );
    };
    mat.userData.uTime = timeUniform;

    return { geometry: geo, material: mat, birds: flock };
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const anchor = useMemo(() => sampleCurvePoint(1).clone().add(new THREE.Vector3(70, 26, -230)), []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = flightState.paused ? 0 : clock.elapsedTime;
    material.userData.uTime.value = t;
    material.opacity = 0.85 * smoothstep(CLOUD_BREAK + 0.02, CLOUD_BREAK + 0.12, flightState.p);
    mesh.visible = material.opacity > 0.01;
    if (!mesh.visible) return;

    for (let i = 0; i < birds.length; i++) {
      const b = birds[i];
      const ang = b.a + t * b.w;
      dummy.position.set(
        anchor.x + Math.cos(ang) * b.r * 1.6,
        anchor.y + b.y + 1.5 * Math.sin(0.7 * t + b.phase),
        anchor.z + Math.sin(ang) * b.r,
      );
      dummy.lookAt(
        anchor.x + Math.cos(ang + 0.1) * b.r * 1.6,
        dummy.position.y,
        anchor.z + Math.sin(ang + 0.1) * b.r,
      );
      dummy.scale.setScalar(b.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, 15]} frustumCulled={false} />;
}
